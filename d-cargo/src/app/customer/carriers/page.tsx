import { db } from "../../../lib/db";
import { requireCustomer } from "../../../lib/customer";

export default async function CustomerCarriers() {
  await requireCustomer();
  const carriers = await db.user.findMany({
    where: { role: "CARRIER", company: { isNot: null } },
    include: { company: { include: { vehicles: true } }, reviewsReceived: { select: { rating: true } } },
    orderBy: { createdAt: "desc" },
  });
  return <div className="flex flex-col gap-4"><div><h1 className="text-2xl font-bold">Перевозчики</h1><p className="mt-1 text-sm text-slate-500">Компании, зарегистрированные на платформе D-Cargo.</p></div>
    <div className="grid gap-3 md:grid-cols-2">{carriers.length === 0 ? <div className="card text-sm text-slate-500">Пока нет зарегистрированных компаний-перевозчиков.</div> : carriers.map(c => {
      const ratings = c.reviewsReceived.map(r => r.rating);
      const avg = ratings.length ? (ratings.reduce((a,b)=>a+b,0)/ratings.length).toFixed(1) : null;
      return <article className="card" key={c.id}><div className="flex items-start justify-between gap-2"><div><h2 className="font-semibold">{c.company?.name ?? c.name}</h2><p className="mt-1 text-sm text-slate-500">{c.company?.city ?? "Город не указан"}</p></div><span className="rounded-full bg-slate-50 px-2 py-1 text-sm">★ {avg ?? "—"}</span></div><p className="mt-3 text-sm text-slate-600">{c.company?.description ?? "Информация о компании пока не добавлена."}</p><div className="mt-3 border-t pt-3 text-sm text-slate-600"><p>{c.company?.phone ?? c.phone ?? "Телефон не указан"}</p><p className="mt-1">{c.company?.vehicles.length ?? 0} транспортных средств · {ratings.length} отзывов</p></div></article>;
    })}</div>
  </div>;
}
