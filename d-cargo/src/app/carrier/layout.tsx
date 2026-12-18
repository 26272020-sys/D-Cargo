import Link from "next/link";
import { logoutAction } from "../../../actions/auth";
import { requireCarrier } from "../../../lib/carrier";

const links = [
  { href: "/carrier/dashboard", label: "Главная" },
  { href: "/carrier/loads", label: "Грузы" },
  { href: "/carrier/my-offers", label: "Мои предложения" },
  { href: "/carrier/active-orders", label: "Активные заказы" },
  { href: "/carrier/vehicles", label: "Транспорт" },
  { href: "/carrier/profile", label: "Профиль" },
];

export default async function CarrierLayout({ children }: { children: React.ReactNode }) {
  const { user, company } = await requireCarrier();
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
          <span className="text-lg font-bold">D-Cargo</span>
          <nav className="flex flex-1 flex-wrap gap-1">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-lg px-3 py-1.5 text-sm hover:bg-slate-100">
                {l.label}
              </Link>
            ))}
          </nav>
          <span className="text-sm text-slate-500">{company?.name ?? user.name}</span>
          <form action={logoutAction}>
            <button className="btn-light">Выйти</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4">{children}</main>
    </div>
  );
}
