import Link from "next/link";
import { logoutAction } from "../../actions/auth";
import { requireCustomer } from "../../lib/customer";

const links = [
  { href: "/customer/dashboard", label: "Обзор" },
  { href: "/customer/create-order", label: "Создать заявку" },
  { href: "/customer/orders", label: "Мои заявки" },
  { href: "/customer/offers", label: "Предложения" },
  { href: "/customer/carriers", label: "Перевозчики" },
  { href: "/customer/profile", label: "Профиль" },
];

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireCustomer();
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
          <Link href="/customer/dashboard" className="text-lg font-bold tracking-tight">D-Cargo</Link>
          <nav className="flex flex-1 flex-wrap gap-1">
            {links.map((l) => <Link key={l.href} href={l.href} className="rounded-lg px-3 py-1.5 text-sm hover:bg-slate-100">{l.label}</Link>)}
          </nav>
          <span className="text-sm text-slate-500">{user.name}</span>
          <form action={logoutAction}><button className="btn-light">Выйти</button></form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4 sm:p-6">{children}</main>
    </div>
  );
}
