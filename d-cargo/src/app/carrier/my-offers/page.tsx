import Link from "next/link";
import { withdrawOfferAction } from "../../../actions/carrier";
import { db } from "../../../lib/db";
import { requireCarrier } from "../../../lib/carrier";
import { offerStatusLabels, orderStatusLabels } from "../../../lib/labels";

export default async function CarrierOffers({ searchParams }: { searchParams: Promise<{ success?: string; error?: string }> }) {
  const { user } = await requireCarrier();
  const q = await searchParams;
  const offers = await db.offer.findMany({ where: { carrierId: user.id }, include: { order: true, vehicle: true }, orderBy: { createdAt: "desc" } });
  const messages: Record<string, string> = { sent: "Предложение отправлено заказчику.", withdrawn: "Предложение отозвано." };
  return <div className="flex flex-col gap-4">
    <div><h1 className="text-2xl font-bold">Мои предложения</h1><p className="mt-1 text-sm text-slate-500">Отслеживайте ответы заказчиков и управляйте отправленными ценами.</p></div>
    {q.success && messages[q.success] && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{messages[q.success]}</p>}
    {q.error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{q.error}</p>}
    {offers.length === 0 ? <div className="card py-12 text-center"><h2 className="font-semibold">Вы ещё не отправляли предложения</h2><p className="mt-1 text-sm text-slate-500">Откройте каталог грузов, чтобы найти заявку.</p><Link href="/carrier/loads" className="btn mt-4 inline-block">Перейти к грузам</Link></div> : <div className="grid gap-3">{offers.map(o => <article key={o.id} className="card"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">{o.order.fromCity} → {o.order.toCity}</h2><p className="mt-1 text-sm text-slate-500">{o.order.cargoType} · {o.order.weightKg.toLocaleString("ru-RU")} кг · доставка до {o.order.deliveryDate.toLocaleDateString("ru-RU")}</p></div><div className="text-right"><p className="text-xl font-bold">{o.price.toLocaleString("ru-RU")} ₸</p><span className="text-xs text-slate-500">{offerStatusLabels[o.status]}</span></div></div><div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3"><p className="text-xs text-slate-500">Заявка: {orderStatusLabels[o.order.status]}{o.vehicle ? ` · ${o.vehicle.plateNumber || "Транспорт выбран"}` : ""}</p>{o.status === "PENDING" && o.order.status === "OPEN" && <form action={withdrawOfferAction}><input type="hidden" name="offerId" value={o.id}/><button className="btn-light text-red-700">Отозвать предложение</button></form>}{o.status === "ACCEPTED" && <Link href="/carrier/active-orders" className="text-sm font-medium text-blue-700 hover:underline">Открыть заказ →</Link>}</div>{o.comment && <p className="mt-2 text-sm text-slate-600">{o.comment}</p>}</article>)}</div>}
  </div>;
}
