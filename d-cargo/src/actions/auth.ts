"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "../lib/db";
import { createSession, destroySession } from "../lib/session";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Введите имя"),
  email: z.string().trim().toLowerCase().email("Неверный email"),
  phone: z.string().trim().optional(),
  password: z.string().min(6, "Пароль минимум 6 символов"),
  role: z.enum(["CUSTOMER", "CARRIER"]),
  companyName: z.string().trim().optional(),
});

function goBack(path: string, error: string): never {
  redirect(`${path}?error=${encodeURIComponent(error)}`);
}

export async function registerAction(formData: FormData) {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) goBack("/register", parsed.error.issues[0].message);
  const d = parsed.data;

  const exists = await db.user.findUnique({ where: { email: d.email } });
  if (exists) goBack("/register", "Этот email уже занят");

  const user = await db.user.create({
    data: {
      name: d.name,
      email: d.email,
      phone: d.phone || null,
      passwordHash: await bcrypt.hash(d.password, 10),
      role: d.role,
      // У перевозчика сразу создаётся компания
      ...(d.role === "CARRIER"
        ? { company: { create: { name: d.companyName || d.name, phone: d.phone || null } } }
        : {}),
    },
  });

  await createSession({ userId: user.id, role: user.role });
  redirect(user.role === "CARRIER" ? "/carrier/dashboard" : "/customer/dashboard");
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    goBack("/login", "Неверный email или пароль");
  }

  await createSession({ userId: user.id, role: user.role });
  redirect(user.role === "CARRIER" ? "/carrier/dashboard" : "/customer/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
