import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

// Для страниц и действий перевозчика: проверяет вход и находит компанию.
export async function requireCarrier() {
  const session = await getSession();
  if (!session || session.role !== "CARRIER") redirect("/login");
  const user = await db.user.findUnique({
    where: { id: session.userId },
    include: { company: true },
  });
  if (!user) redirect("/login");
  return { user, company: user.company };
}
