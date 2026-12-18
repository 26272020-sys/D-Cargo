import Link from "next/link";
import { db } from "../../../lib/db";
import { requireCarrier } from "../../../lib/carrier";

export default async function CarrierDashboard() {
  const { user, company } = await requireCarrier();

  const [vehicles, pendingOffers, activeOrders, openLoads] = await Promise.all([
    company ? db.vehicle.count({ where: { companyId: company.id } }) : 0,
    db.offer.count({ where: { carrierId: user.id, status: "PENDING" } }),
    db.order.count({ where: { carrierId: user.id, status: { in: ["ASSIGNED", "IN_TRANSIT"] } } }),
    db.order.count({ where: { status: "OPEN" } }),
  ]);

  const cards = [
    { label: "Открытые грузы", value: openLoads, href: "/carrier/loads" },
    { label: "Мои предложения (ждут ответа)", value: pendingOffers, href: "/carrier/my-offers" },
    { label: "Активные заказы", value: activeOrders, href: "/carrier/active-orders" },
    { label: "Машины", value: vehicles, href: "/carrier/vehicles" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Здравствуйте, {user.name}</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="card hover:border-blue-400">
            <div className="text-3xl font-bold">{c.value}</div>
            <div className="mt-1 text-sm text-slate-600">{c.label}</div>
          </Link>
        ))}
      </div>
      {vehicles === 0 && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Добавьте хотя бы одну машину в разделе «Транспорт», чтобы отправлять предложения.
        </p>
      )}
    </div>
  );
}
