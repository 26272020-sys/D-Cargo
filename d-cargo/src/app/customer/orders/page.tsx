import Link from "next/link";
import { db } from "../../../lib/db";
import { requireCustomer } from "../../../lib/customer";
import { orderStatusLabels } from "../../../lib/labels";

export default async function CustomerOrders() {
  const { user } = await requireCustomer();
  const orders = await db.order.findMany({ where: { customerId: user.id }, orderBy: { createdAt: "desc" }, include: { _count: { select: { offers: true } }, carrier: { select: { name: true } } } });
  return <div className="flex flex-col gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold">Мои заявки</h1><p className="mt-1 text-sm text-slate-500">Все созданные вами заявки и перевозки.</p></div><Link href="/customer/create-order" className="btn">＋ Новая заявка</Link></div>
    <div className="card overflow-x-auto p-0"><table className="w-full min-w-[650px] text-left text-sm">
      <thead className="border-b bg-slate-50 text-slate-600"><tr><th className="p-3">Маршрут</th><th className="p-3">Груз</th><th className="p-3">Доставка</th><th className="p-3">Предложения</th><th className="p-3">Статус</th><th className="p-3"/></tr></thead>
      <tbody>{orders.length === 0 ? <tr><td colSpan={6} className="p-8 text-center text-slate-500">Заявок пока нет. Создайте первую заявку.</td></tr> : orders.map(o => <tr key={o.id} className="border-b border-slate-100"><td className="p-3 font-medium">{o.fromCity} → {o.toCity}</td><td className="p-3">{o.cargoType}<div className="text-xs text-slate-500">{o.weightKg.toLocaleString("ru-RU")} кг</div></td><td className="p-3">{o.deliveryDate.toLocaleDateString("ru-RU")}</td><td className="p-3">{o._count.offers}</td><td className="p-3"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs">{orderStatusLabels[o.status]}</span></td><td className="p-3 text-right"><Link className="text-blue-700 hover:underline" href={`/customer/orders/${o.id}`}>Открыть</Link></td></tr>)}</tbody>
    </table></div>
  </div>;
}
