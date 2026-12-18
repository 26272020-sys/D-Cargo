import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

// Общая с перевозчиком сессия; здесь проверяется роль заказчика.
export async function requireCustomer() {
  const session = await getSession();
  if (!session || (session.role !== "CUSTOMER" && session.role !== "ADMIN")) redirect("/login");
  const user = await db.user.findUnique({ where: { id: session.userId } });
  if (!user) redirect("/login");
  return { user };
}
