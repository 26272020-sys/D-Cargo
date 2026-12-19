import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireCustomer } from "@/lib/customer";
import { acceptOfferAction, cancelOrderAction, confirmDeliveryAction, createReviewAction } from "@/actions/customer";
import { offerStatusLabels, orderStatusLabels, vehicleTypeLabels } from "@/lib/labels";

function ratingText(list: { rating: number }[]) {
  if (list.length === 0) return "Нет отзывов";
  const avg = list.reduce((sum, r) => sum + r.rating, 0) / list.length;
  return `★ ${avg.toFixed(1)} (${list.length})`;
}

export default async function CustomerOrderDetails({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ success?: string; error?: string }> }) {
  const { user } = await requireCustomer();
  const { id } = await params;
  const query = await searchParams;
  const order = await db.order.findFirst({ where: { id, customerId: user.id }, include: { carrier: { include: { company: true } }, offers: { include: { carrier: { include: { company: true, reviewsReceived: { select: { rating: true } } } }, vehicle: true }, orderBy: { price: "asc" } }, reviews: true } });
  if (!order) notFound();
  const reviewExists = order.reviews.some(r => r.authorId === user.id);
  return <div className="mx-auto max-w-4xl">
    <Link href="/customer/orders" className="text-sm text-blue-700 hover:underline">← Все заявки</Link>
    <div className="mt-3 flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm text-slate-500">Заявка D-Cargo</p><h1 className="text-2xl font-bold">{order.fromCity} → {order.toCity}</h1></div><span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm">{orderStatusLabels[order.status]}</span></div>
    {query.success && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{query.success === "completed" ? "Получение груза подтверждено." : query.success === "review" ? "Спасибо за отзыв!" : "Перевозчик выбран."}</p>}
    {query.error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{query.error}</p>}
    <section className="card mt-5"><h2 className="font-semibold">Параметры груза</h2><dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
      <div><dt className="text-slate-500">Тип груза</dt><dd className="font-medium">{order.cargoType}</dd></div><div><dt className="text-slate-500">Вес</dt><dd className="font-medium">{order.weightKg.toLocaleString("ru-RU")} кг</dd></div>
      <div><dt className="text-slate-500">Объём</dt><dd className="font-medium">{order.volumeM3 ? `${order.volumeM3} м³` : "Не указан"}</dd></div><div><dt className="text-slate-500">Дата доставки</dt><dd className="font-medium">{order.deliveryDate.toLocaleDateString("ru-RU")}</dd></div>
      <div><dt className="text-slate-500">Дата погрузки</dt><dd className="font-medium">{order.pickupDate?.toLocaleDateString("ru-RU") ?? "Не указана"}</dd></div><div><dt className="text-slate-500">Согласованная цена</dt><dd className="font-medium">{order.agreedPrice ? `${order.agreedPrice.toLocaleString("ru-RU")} ₸` : "Пока не согласована"}</dd></div>
    </dl>{order.description && <p className="mt-4 border-t pt-3 text-sm text-slate-600">{order.description}</p>}</section>
    {order.carrier && <section className="card mt-4"><h2 className="font-semibold">Выбранный перевозчик</h2><p className="mt-2 font-medium">{order.carrier.company?.name ?? order.carrier.name}</p><p className="text-sm text-slate-600">{order.carrier.phone ?? order.carrier.company?.phone ?? "Телефон не указан"} · {order.carrier.email}</p></section>}
    <section className="mt-5"><h2 className="mb-3 text-lg font-semibold">Предложения перевозчиков ({order.offers.length})</h2>
      {order.offers.length === 0 ? <div className="card text-sm text-slate-500">Предложений пока нет. Проверяйте страницу позже.</div> : <div className="grid gap-3">{order.offers.map(o => <div key={o.id} className="card">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-semibold">{o.carrier.company?.name ?? o.carrier.name} <span className="ml-1 text-sm font-medium text-amber-600">{ratingText(o.carrier.reviewsReceived)}</span></p><p className="text-xs text-slate-500">{o.carrier.company?.city ?? "Город не указан"} · {o.carrier.phone ?? o.carrier.company?.phone ?? o.carrier.email}</p></div><p className="text-xl font-bold">{o.price.toLocaleString("ru-RU")} ₸</p></div>
        {o.vehicle && <p className="mt-2 text-sm text-slate-600">Транспорт: {vehicleTypeLabels[o.vehicle.type]} · {o.vehicle.capacityKg.toLocaleString("ru-RU")} кг</p>}
        {o.comment && <p className="mt-2 text-sm text-slate-600">{o.comment}</p>}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-slate-500">{offerStatusLabels[o.status]}</span>{order.status === "OPEN" && o.status === "PENDING" && <form action={acceptOfferAction}><input type="hidden" name="offerId" value={o.id}/><button className="btn">Выбрать перевозчика</button></form>}</div>
      </div>)}</div>}
    </section>
    <div className="mt-5 flex flex-wrap gap-2">
      {order.status === "OPEN" && <form action={cancelOrderAction}><input type="hidden" name="orderId" value={order.id}/><button className="btn-light text-red-700">Отменить заявку</button></form>}
      {order.status === "DELIVERED" && <form action={confirmDeliveryAction}><input type="hidden" name="orderId" value={order.id}/><button className="btn">Подтвердить получение груза</button></form>}
    </div>
    {order.status === "COMPLETED" && order.carrierId && !reviewExists && <section className="card mt-5"><h2 className="font-semibold">Оцените перевозчика</h2><form action={createReviewAction} className="mt-3 grid gap-3 sm:max-w-md"><input type="hidden" name="orderId" value={order.id}/><div><label className="label">Оценка</label><select name="rating" className="input" defaultValue="5"><option value="5">5 — Отлично</option><option value="4">4 — Хорошо</option><option value="3">3 — Нормально</option><option value="2">2 — Плохо</option><option value="1">1 — Очень плохо</option></select></div><div><label className="label">Комментарий</label><textarea name="comment" rows={3} className="input" maxLength={1000}/></div><button className="btn justify-self-start">Отправить отзыв</button></form></section>}
    {reviewExists && <p className="mt-4 text-sm text-green-700">Вы уже оставили отзыв по этой перевозке.</p>}
  </div>;
}
