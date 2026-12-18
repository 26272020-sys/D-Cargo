"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "../lib/db";
import { requireCustomer } from "../lib/customer";

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

const orderSchema = z.object({
  fromCity: z.string().trim().min(2, "Укажите город отправления"),
  toCity: z.string().trim().min(2, "Укажите город назначения"),
  cargoType: z.string().trim().min(2, "Укажите тип груза"),
  weightKg: z.coerce.number().positive("Вес должен быть больше нуля"),
  volumeM3: z.union([z.coerce.number().positive(), z.literal("")]).optional(),
  description: z.string().trim().max(2000).optional(),
  pickupDate: z.string().optional(),
  deliveryDate: z.string().min(1, "Укажите дату доставки"),
});

export async function createOrderAction(formData: FormData) {
  const { user } = await requireCustomer();
  const parsed = orderSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) fail("/customer/create-order", parsed.error.issues[0]?.message ?? "Проверьте поля");

  const d = parsed.data;
  const deliveryDate = new Date(d.deliveryDate);
  const pickupDate = d.pickupDate ? new Date(d.pickupDate) : null;
  if (Number.isNaN(deliveryDate.getTime())) fail("/customer/create-order", "Некорректная дата доставки");
  if (pickupDate && Number.isNaN(pickupDate.getTime())) fail("/customer/create-order", "Некорректная дата погрузки");
  if (pickupDate && pickupDate > deliveryDate) fail("/customer/create-order", "Погрузка не может быть позже доставки");
  if (d.fromCity.toLowerCase() === d.toCity.toLowerCase()) fail("/customer/create-order", "Города отправления и назначения должны отличаться");

  const order = await db.order.create({
    data: {
      customerId: user.id,
      fromCity: d.fromCity,
      toCity: d.toCity,
      cargoType: d.cargoType,
      weightKg: d.weightKg,
      volumeM3: d.volumeM3 === "" || d.volumeM3 === undefined ? null : Number(d.volumeM3),
      description: d.description || null,
      pickupDate,
      deliveryDate,
    },
  });
  revalidatePath("/customer/dashboard");
  revalidatePath("/customer/orders");
  redirect(`/customer/orders/${order.id}`);
}

export async function acceptOfferAction(formData: FormData) {
  const { user } = await requireCustomer();
  const offerId = String(formData.get("offerId") ?? "");
  const offer = await db.offer.findUnique({ where: { id: offerId }, include: { order: true } });
  if (!offer || offer.order.customerId !== user.id) fail("/customer/orders", "Предложение не найдено");
  if (offer.order.status !== "OPEN" || offer.status !== "PENDING") fail(`/customer/orders/${offer.orderId}`, "Это предложение уже нельзя принять");

  const accepted = await db.$transaction(async (tx) => {
    // Условное обновление не позволяет принять два предложения одновременно.
    const claimed = await tx.order.updateMany({
      where: { id: offer.orderId, customerId: user.id, status: "OPEN" },
      data: { status: "ASSIGNED", carrierId: offer.carrierId, agreedPrice: offer.price },
    });
    if (claimed.count !== 1) return false;
    await tx.offer.update({ where: { id: offer.id }, data: { status: "ACCEPTED" } });
    await tx.offer.updateMany({
      where: { orderId: offer.orderId, id: { not: offer.id }, status: "PENDING" },
      data: { status: "REJECTED" },
    });
    await tx.notification.create({
      data: { userId: offer.carrierId, text: "Ваше предложение принято заказчиком.", link: "/carrier/active-orders" },
    });
    return true;
  });
  if (!accepted) fail(`/customer/orders/${offer.orderId}`, "Заявка уже была назначена другому перевозчику");
  revalidatePath(`/customer/orders/${offer.orderId}`);
  revalidatePath("/customer/offers");
  revalidatePath("/carrier/active-orders");
  redirect(`/customer/orders/${offer.orderId}?success=offer-accepted`);
}

export async function cancelOrderAction(formData: FormData) {
  const { user } = await requireCustomer();
  const id = String(formData.get("orderId") ?? "");
  const order = await db.order.findFirst({ where: { id, customerId: user.id } });
  if (!order) fail("/customer/orders", "Заявка не найдена");
  if (order.status !== "OPEN") fail(`/customer/orders/${id}`, "Отменить можно только заявку, ожидающую предложений");
  await db.order.update({ where: { id }, data: { status: "CANCELLED" } });
  await db.offer.updateMany({ where: { orderId: id, status: "PENDING" }, data: { status: "REJECTED" } });
  revalidatePath("/customer/orders");
  revalidatePath("/carrier/loads");
  redirect("/customer/orders");
}

export async function confirmDeliveryAction(formData: FormData) {
  const { user } = await requireCustomer();
  const id = String(formData.get("orderId") ?? "");
  const order = await db.order.findFirst({ where: { id, customerId: user.id } });
  if (!order) fail("/customer/orders", "Заказ не найден");
  if (order.status !== "DELIVERED") fail(`/customer/orders/${id}`, "Подтвердить можно только доставленный груз");
  await db.order.update({ where: { id }, data: { status: "COMPLETED" } });
  revalidatePath("/customer/orders");
  redirect(`/customer/orders/${id}?success=completed`);
}

export async function createReviewAction(formData: FormData) {
  const { user } = await requireCustomer();
  const orderId = String(formData.get("orderId") ?? "");
  const rating = Number(formData.get("rating"));
  const comment = String(formData.get("comment") ?? "").trim();
  const order = await db.order.findFirst({ where: { id: orderId, customerId: user.id } });
  if (!order || order.status !== "COMPLETED" || !order.carrierId) fail(`/customer/orders/${orderId}`, "Отзыв доступен после завершения заказа");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) fail(`/customer/orders/${orderId}`, "Оценка должна быть от 1 до 5");
  const existing = await db.review.findUnique({ where: { orderId_authorId: { orderId, authorId: user.id } } });
  if (existing) fail(`/customer/orders/${orderId}`, "Вы уже оставили отзыв");
  await db.review.create({
    data: { orderId, authorId: user.id, targetId: order.carrierId, rating, comment: comment || null },
  });
  revalidatePath(`/customer/orders/${orderId}`);
  redirect(`/customer/orders/${orderId}?success=review`);
}

export async function updateCustomerProfileAction(formData: FormData) {
  const { user } = await requireCustomer();
  const parsed = z.object({
    name: z.string().trim().min(2, "Имя должно содержать минимум 2 символа"),
    phone: z.string().trim().optional(),
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) fail("/customer/profile", parsed.error.issues[0]?.message ?? "Проверьте данные");
  await db.user.update({
    where: { id: user.id },
    data: { name: parsed.data.name, phone: parsed.data.phone || null },
  });
  revalidatePath("/customer/profile");
  revalidatePath("/customer/dashboard");
  redirect("/customer/profile?success=saved");
}
