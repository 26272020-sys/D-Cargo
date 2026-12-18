// Тестовые данные: перевозчик, заказчик и 3 заявки.
// Запуск: npm run db:seed
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("123456", 10);

  await db.user.upsert({
    where: { email: "carrier@test.kz" },
    update: {},
    create: {
      email: "carrier@test.kz",
      name: "Тест Перевозчик",
      passwordHash,
      role: "CARRIER",
      company: {
        create: {
          name: "Test Trans",
          city: "Алматы",
          vehicles: { create: [{ type: "TENT", capacityKg: 20000, volumeM3: 82, plateNumber: "123ABC02" }] },
        },
      },
    },
  });

  const customer = await db.user.upsert({
    where: { email: "customer@test.kz" },
    update: {},
    create: { email: "customer@test.kz", name: "Тест Заказчик", passwordHash, role: "CUSTOMER" },
  });

  if ((await db.order.count()) === 0) {
    const day = 86400000;
    await db.order.createMany({
      data: [
        { customerId: customer.id, fromCity: "Астана", toCity: "Алматы", cargoType: "Мебель", weightKg: 3000, volumeM3: 20, deliveryDate: new Date(Date.now() + 5 * day) },
        { customerId: customer.id, fromCity: "Шымкент", toCity: "Астана", cargoType: "Продукты", weightKg: 8000, volumeM3: 40, deliveryDate: new Date(Date.now() + 7 * day) },
        { customerId: customer.id, fromCity: "Алматы", toCity: "Караганда", cargoType: "Стройматериалы", weightKg: 15000, deliveryDate: new Date(Date.now() + 10 * day) },
      ],
    });
  }
  console.log("Готово. Вход: carrier@test.kz / customer@test.kz, пароль 123456");
}

main().finally(() => db.$disconnect());
