"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "../lib/db";
import { requireCarrier } from "../lib/carrier";

export async function updateCompanyAction(formData: FormData) {
  const { company } = await requireCarrier();
  if (!company) return;
  const d = z
    .object({
      name: z.string().trim().min(2),
      bin: z.string().trim().optional(),
      city: z.string().trim().optional(),
      phone: z.string().trim().optional(),
      description: z.string().trim().optional(),
    })
    .parse(Object.fromEntries(formData));

  await db.company.update({
    where: { id: company.id },
    data: {
      name: d.name,
      bin: d.bin || null,
      city: d.city || null,
      phone: d.phone || null,
      description: d.description || null,
    },
  });
  revalidatePath("/carrier/profile");
}

export async function addVehicleAction(formData: FormData) {
  const { company } = await requireCarrier();
  if (!company) return;
  const d = z
    .object({
      type: z.enum(["TENT", "REFRIGERATOR", "FLATBED", "VAN", "TANKER", "CONTAINER", "OTHER"]),
      plateNumber: z.string().trim().optional(),
      capacityKg: z.coerce.number().int().positive(),
      volumeM3: z.coerce.number().positive().optional().or(z.literal("").transform(() => undefined)),
    })
    .parse(Object.fromEntries(formData));

  await db.vehicle.create({
    data: {
      companyId: company.id,
      type: d.type,
      plateNumber: d.plateNumber || null,
      capacityKg: d.capacityKg,
      volumeM3: d.volumeM3 ?? null,
    },
  });
  revalidatePath("/carrier/vehicles");
}

export async function deleteVehicleAction(formData: FormData) {
  const { company } = await requireCarrier();
  if (!company) return;
  const id = String(formData.get("id"));
  // Удаляем только свою машину
  await db.vehicle.deleteMany({ where: { id, companyId: company.id } });
  revalidatePath("/carrier/vehicles");
}

function carrierFail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function createOfferAction(formData: FormData) {
  const { user, company } = await requireCarrier();
  if (!company) carrierFail("/carrier/loads", "Сначала заполните профиль компании");
  const parsed = z.object({
    orderId: z.string().min(1),
    price: z.coerce.number().int().positive("Цена должна быть больше нуля").max(2_000_000_000),
    comment: z.string().trim().max(1000).optional(),
    vehicleId: z.string().optional(),
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) carrierFail("/carrier/loads", parsed.error.issues[0]?.message ?? "Проверьте данные");
  const d = parsed.data;
  const order = await db.order.findUnique({ where: { id: d.orderId } });
  if (!order || order.status !== "OPEN" || order.customerId === user.id) carrierFail("/carrier/loads", "Эта заявка больше недоступна");
  const existing = await db.offer.findUnique({ where: { orderId_carrierId: { orderId: order.id, carrierId: user.id } } });
  if (existing) carrierFail("/carrier/my-offers", "Вы уже отправляли предложение по этой заявке");
  let vehicleId: string | null = null;
  if (d.vehicleId) {
    const vehicle = await db.vehicle.findFirst({ where: { id: d.vehicleId, companyId: company.id } });
    if (!vehicle) carrierFail("/carrier/loads", "Выбранный транспорт не найден");
    if (vehicle.capacityKg < order.weightKg) carrierFail("/carrier/loads", "Груз превышает грузоподъёмность выбранной машины");
    if (order.volumeM3 && vehicle.volumeM3 && vehicle.volumeM3 < order.volumeM3) carrierFail("/carrier/loads", "Объём груза превышает объём выбранной машины");
    vehicleId = vehicle.id;
  }
  await db.$transaction(async (tx) => {
    await tx.offer.create({ data: { orderId: order.id, carrierId: user.id, price: d.price, comment: d.comment || null, vehicleId } });
    await tx.notification.create({ data: { userId: order.customerId, text: `Перевозчик ${company.name} отправил предложение по вашей заявке.`, link: `/customer/orders/${order.id}` } });
  });
  revalidatePath("/carrier/loads");
  revalidatePath("/carrier/my-offers");
  revalidatePath("/customer/orders");
  redirect("/carrier/my-offers?success=sent");
}

export async function withdrawOfferAction(formData: FormData) {
  const { user } = await requireCarrier();
  const id = String(formData.get("offerId") ?? "");
  const offer = await db.offer.findFirst({ where: { id, carrierId: user.id }, include: { order: true } });
  if (!offer || offer.status !== "PENDING" || offer.order.status !== "OPEN") carrierFail("/carrier/my-offers", "Это предложение уже нельзя отозвать");
  await db.offer.update({ where: { id }, data: { status: "WITHDRAWN" } });
  revalidatePath("/carrier/my-offers");
  revalidatePath("/carrier/loads");
  revalidatePath(`/customer/orders/${offer.orderId}`);
  redirect("/carrier/my-offers?success=withdrawn");
}

export async function startOrderAction(formData: FormData) {
  const { user } = await requireCarrier();
  const id = String(formData.get("orderId") ?? "");
  const order = await db.order.findFirst({ where: { id, carrierId: user.id, status: "ASSIGNED" } });
  if (!order) carrierFail("/carrier/active-orders", "Заказ не найден или его статус уже изменён");
  await db.order.update({ where: { id }, data: { status: "IN_TRANSIT" } });
  await db.notification.create({ data: { userId: order.customerId, text: "Перевозчик начал доставку вашего груза.", link: `/customer/orders/${id}` } });
  revalidatePath("/carrier/active-orders");
  revalidatePath(`/customer/orders/${id}`);
  redirect("/carrier/active-orders?success=started");
}

export async function deliverOrderAction(formData: FormData) {
  const { user } = await requireCarrier();
  const id = String(formData.get("orderId") ?? "");
  const order = await db.order.findFirst({ where: { id, carrierId: user.id, status: "IN_TRANSIT" } });
  if (!order) carrierFail("/carrier/active-orders", "Заказ не найден или его статус уже изменён");
  await db.order.update({ where: { id }, data: { status: "DELIVERED" } });
  await db.notification.create({ data: { userId: order.customerId, text: "Перевозчик отметил груз как доставленный. Подтвердите получение.", link: `/customer/orders/${id}` } });
  revalidatePath("/carrier/active-orders");
  revalidatePath(`/customer/orders/${id}`);
  redirect("/carrier/active-orders?success=delivered");
}
