import Link from "next/link";
import { db } from "@/lib/db";
import { requireCustomer } from "@/lib/customer";
import { offerStatusLabels } from "@/lib/labels";

function ratingText(list: { rating: number }[]) {
  if (list.length === 0) return "Нет отзывов";
  const avg = list.reduce((sum, r) => sum + r.rating, 0) / list.length;
  return `★ ${avg.toFixed(1)} (${list.length})`;
}

export default async function CustomerOffers() {
  const { user } = await requireCustomer();
  const offers = await db.offer.findMany({ where: { order: { customerId: user.id } }, include: { order: true, carrier: { include: { company: true, reviewsReceived: { select: { rating: true } } } } }, orderBy: { createdAt: "desc" } });
  return <div className="flex flex-col gap-4"><div><h1 className="text-2xl font-bold">Предложения перевозчиков</h1><p className="mt-1 text-sm text-slate-500">Все ценовые предложения по вашим заявкам.</p></div>
    <div className="grid gap-3">{offers.length === 0 ? <div className="card text-sm text-slate-500">Пока нет предложений. После публикации заявки перевозчики смогут откликнуться.</div> : offers.map(o => <div key={o.id} className="card flex flex-wrap items-center justify-between gap-3"><div><p className="font-semibold">{o.order.fromCity} → {o.order.toCity}</p><p className="text-sm text-slate-600">{o.carrier.company?.name ?? o.carrier.name} <span className="font-medium text-amber-600">{ratingText(o.carrier.reviewsReceived)}</span> · {o.price.toLocaleString("ru-RU")} ₸</p><p className="text-xs text-slate-500">{o.comment ?? "Без комментария"} · {offerStatusLabels[o.status]}</p></div><Link href={`/customer/orders/${o.orderId}`} className="text-sm text-blue-700 hover:underline">Открыть заявку →</Link></div>)}</div>
  </div>;
}
