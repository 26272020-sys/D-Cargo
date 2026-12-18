import { createOfferAction } from "../../../../actions/carrier";
import { db } from "../../../../lib/db";
import { requireCarrier } from "../../../../lib/carrier";

const money = (n: number) => `${n.toLocaleString("ru-RU")} ₸`;

export default async function CarrierLoads({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; cargo?: string; error?: string }> }) {
  const { user, company } = await requireCarrier();
  const q = await searchParams;
  const [loads, vehicles] = await Promise.all([
    db.order.findMany({
      where: {
        status: "OPEN",
        customerId: { not: user.id },
        ...(q.from ? { fromCity: { contains: q.from, mode: "insensitive" as const } } : {}),
        ...(q.to ? { toCity: { contains: q.to, mode: "insensitive" as const } } : {}),
        ...(q.cargo ? { cargoType: { contains: q.cargo, mode: "insensitive" as const } } : {}),
      },
      include: { customer: { select: { name: true, phone: true } }, offers: { where: { carrierId: user.id }, select: { id: true } } },
      orderBy: [{ pickupDate: "asc" }, { createdAt: "desc" }],
    }),
    company ? db.vehicle.findMany({ where: { companyId: company.id }, orderBy: { capacityKg: "desc" } }) : [],
  ]);
  return <div className="flex flex-col gap-5">
    <div><p className="text-sm font-medium text-blue-700">Биржа перевозок</p><h1 className="mt-1 text-2xl font-bold">Каталог грузов</h1><p className="mt-1 text-sm text-slate-500">Открытые заявки заказчиков. Выберите подходящий груз и предложите свою цену.</p></div>
    {q.error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{q.error}</p>}
    <form className="card grid gap-3 sm:grid-cols-4 sm:items-end" action="/carrier/loads">
      <div><label className="label">Откуда</label><input name="from" defaultValue={q.from} className="input" placeholder="Город отправления" /></div>
      <div><label className="label">Куда</label><input name="to" defaultValue={q.to} className="input" placeholder="Город назначения" /></div>
      <div><label className="label">Тип груза</label><input name="cargo" defaultValue={q.cargo} className="input" placeholder="Например, мебель" /></div>
      <button className="btn">Найти грузы</button>
    </form>
    {loads.length === 0 ? <div className="card py-12 text-center"><div className="text-3xl">⌕</div><h2 className="mt-2 font-semibold">Подходящих заявок пока нет</h2><p className="mt-1 text-sm text-slate-500">Измените параметры поиска или загляните позже.</p></div> : <div className="grid gap-4 lg:grid-cols-2">
      {loads.map((o) => <article key={o.id} className="card flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Маршрут</p><h2 className="mt-1 text-lg font-bold">{o.fromCity} <span className="text-blue-600">→</span> {o.toCity}</h2></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Открыта</span></div>
        <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-sm"><div><p className="text-slate-500">Груз</p><p className="font-semibold">{o.cargoType}</p></div><div><p className="text-slate-500">Вес</p><p className="font-semibold">{o.weightKg.toLocaleString("ru-RU")} кг</p></div><div><p className="text-slate-500">Объём</p><p className="font-semibold">{o.volumeM3 ? `${o.volumeM3} м³` : "Не указан"}</p></div><div><p className="text-slate-500">Доставка до</p><p className="font-semibold">{o.deliveryDate.toLocaleDateString("ru-RU")}</p></div><div><p className="text-slate-500">Погрузка</p><p className="font-semibold">{o.pickupDate?.toLocaleDateString("ru-RU") ?? "Не указана"}</p></div><div><p className="text-slate-500">Заказчик</p><p className="font-semibold">{o.customer.name}</p></div></div>
        {o.description && <p className="text-sm text-slate-600">{o.description}</p>}
        {o.offers.length ? <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">Вы уже отправили предложение по этой заявке.</p> : <form action={createOfferAction} className="mt-auto border-t border-slate-100 pt-4"><input type="hidden" name="orderId" value={o.id}/><div className="grid gap-3 sm:grid-cols-2"><div><label className="label">Ваша цена, ₸</label><input name="price" type="number" min="1" step="1" required className="input" placeholder="Например, 250000"/></div><div><label className="label">Ваш транспорт</label><select name="vehicleId" className="input" defaultValue=""><option value="">Не указывать</option>{vehicles.map(v => <option key={v.id} value={v.id}>{v.plateNumber || "Без номера"} · {v.capacityKg.toLocaleString("ru-RU")} кг</option>)}</select></div></div><div className="mt-3"><label className="label">Комментарий (необязательно)</label><textarea name="comment" rows={2} maxLength={1000} className="input" placeholder="Условия перевозки, сроки и детали"/></div><button className="btn mt-3 w-full">Отправить предложение</button></form>}
      </article>)}
    </div>}
  </div>;
}
