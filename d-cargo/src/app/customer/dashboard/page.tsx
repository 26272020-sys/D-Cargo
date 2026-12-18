import Link from "next/link";
import { db } from "../../../lib/db";
import { requireCustomer } from "../../../lib/customer";
import { orderStatusLabels } from "../../../lib/labels";

export default async function CustomerDashboard() {
  const { user } = await requireCustomer();
  const [total, open, active, completed, recent] = await Promise.all([
    db.order.count({ where: { customerId: user.id } }),
    db.order.count({ where: { customerId: user.id, status: "OPEN" } }),
    db.order.count({ where: { customerId: user.id, status: { in: ["ASSIGNED", "IN_TRANSIT", "DELIVERED"] } } }),
    db.order.count({ where: { customerId: user.id, status: "COMPLETED" } }),
    db.order.findMany({ where: { customerId: user.id }, orderBy: { createdAt: "desc" }, take: 5, include: { _count: { select: { offers: true } } } }),
  ]);
  const cards = [
    { label: "Всего заявок", value: total },
    { label: "Ожидают предложений", value: open },
    { label: "Активные перевозки", value: active },
    { label: "Завершено", value: completed },
  ];
  return <div className="flex flex-col gap-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-sm text-slate-500">Личный кабинет заказчика</p><h1 className="mt-1 text-2xl font-bold">Здравствуйте, {user.name}!</h1><p className="mt-1 text-sm text-slate-600">Управляйте перевозками и выбирайте подходящие предложения.</p></div>
      <Link href="/customer/create-order" className="btn">＋ Создать заявку</Link>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{cards.map(c => <div className="card" key={c.label}><p className="text-sm text-slate-500">{c.label}</p><p className="mt-2 text-3xl font-bold">{c.value}</p></div>)}</div>
    <section className="card">
      <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Последние заявки</h2><Link className="text-sm text-blue-700 hover:underline" href="/customer/orders">Все заявки →</Link></div>
      {recent.length === 0 ? <div className="rounded-lg bg-slate-50 p-6 text-center"><p className="font-medium">Заявок пока нет</p><p className="mt-1 text-sm text-slate-500">Создайте первую заявку на перевозку.</p><Link href="/customer/create-order" className="btn mt-4 inline-block">Создать заявку</Link></div> :
      <div className="divide-y divide-slate-100">{recent.map(o => <Link key={o.id} href={`/customer/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 py-3 hover:bg-slate-50"><div><p className="font-medium">{o.fromCity} → {o.toCity}</p><p className="text-xs text-slate-500">{o.cargoType} · {o.weightKg.toLocaleString("ru-RU")} кг · {o._count.offers} предложений</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs">{orderStatusLabels[o.status]}</span></Link>)}</div>}
    </section>
  </div>;
}
