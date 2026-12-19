import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireCustomer } from "@/lib/customer";
import { orderStatusLabels } from "@/lib/labels";

export default async function CustomerOrders({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { user } = await requireCustomer();
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 50);
  const status = params.status && Object.keys(orderStatusLabels).includes(params.status) ? (params.status as OrderStatus) : undefined;
  const filtered = Boolean(q || status);
  const orders = await db.order.findMany({
    where: {
      customerId: user.id,
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ fromCity: { contains: q, mode: "insensitive" } }, { toCity: { contains: q, mode: "insensitive" } }, { cargoType: { contains: q, mode: "insensitive" } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { offers: true } }, carrier: { select: { name: true } } },
  });
  return <div className="flex flex-col gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold">Мои заявки</h1><p className="mt-1 text-sm text-slate-500">Все созданные вами заявки и перевозки.</p></div><Link href="/customer/create-order" className="btn">＋ Новая заявка</Link></div>
    <form action="/customer/orders" className="card flex flex-wrap items-end gap-3">
      <div className="min-w-[200px] flex-1"><label className="label">Поиск</label><input name="q" defaultValue={q} maxLength={50} placeholder="Город или тип груза" className="input" /></div>
      <div className="min-w-[180px]"><label className="label">Статус</label><select name="status" defaultValue={status ?? ""} className="input"><option value="">Все статусы</option>{Object.entries(orderStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
      <button className="btn">Найти</button>
      {filtered && <Link href="/customer/orders" className="btn-light">Сбросить</Link>}
    </form>
    <div className="card overflow-x-auto p-0"><table className="w-full min-w-[650px] text-left text-sm">
      <thead className="border-b bg-slate-50 text-slate-600"><tr><th className="p-3">Маршрут</th><th className="p-3">Груз</th><th className="p-3">Доставка</th><th className="p-3">Предложения</th><th className="p-3">Статус</th><th className="p-3"/></tr></thead>
      <tbody>{orders.length === 0 ? <tr><td colSpan={6} className="p-8 text-center text-slate-500">{filtered ? "Ничего не найдено. Измените поиск или сбросьте фильтры." : "Заявок пока нет. Создайте первую заявку."}</td></tr> : orders.map(o => <tr key={o.id} className="border-b border-slate-100"><td className="p-3 font-medium">{o.fromCity} → {o.toCity}</td><td className="p-3">{o.cargoType}<div className="text-xs text-slate-500">{o.weightKg.toLocaleString("ru-RU")} кг</div></td><td className="p-3">{o.deliveryDate.toLocaleDateString("ru-RU")}</td><td className="p-3">{o._count.offers}</td><td className="p-3"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs">{orderStatusLabels[o.status]}</span></td><td className="p-3 text-right"><Link className="text-blue-700 hover:underline" href={`/customer/orders/${o.id}`}>Открыть</Link></td></tr>)}</tbody>
    </table></div>
  </div>;
}
