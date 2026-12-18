import { requireCustomer } from "../../../lib/customer";
import { updateCustomerProfileAction } from "../../../actions/customer";

export default async function CustomerProfile({ searchParams }: { searchParams: Promise<{ success?: string; error?: string }> }) {
  const { user } = await requireCustomer();
  const query = await searchParams;
  return <div className="max-w-xl"><h1 className="text-2xl font-bold">Мой профиль</h1><p className="mt-1 text-sm text-slate-500">Контактные данные заказчика.</p>
    {query.success && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">Данные сохранены.</p>}
    {query.error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{query.error}</p>}
    <form action={updateCustomerProfileAction} className="card mt-5 grid gap-3">
      <div><label className="label">Имя</label><input name="name" required minLength={2} defaultValue={user.name} className="input"/></div>
      <div><label className="label">Email</label><input value={user.email} disabled className="input bg-slate-50"/></div>
      <div><label className="label">Телефон</label><input name="phone" defaultValue={user.phone ?? ""} className="input" placeholder="+7 ..."/></div>
      <button className="btn justify-self-start">Сохранить изменения</button>
    </form>
  </div>;
}
