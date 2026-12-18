import { updateCompanyAction } from "../../../actions/carrier";
import { requireCarrier } from "../../../lib/carrier";

export default async function CarrierProfile() {
  const { user, company } = await requireCarrier();
  if (!company) return <p>Компания не найдена.</p>;

  return (
    <div className="flex max-w-xl flex-col gap-4">
      <h1 className="text-2xl font-bold">Профиль компании</h1>
      <p className="text-sm text-slate-600">Email: {user.email}</p>
      <form action={updateCompanyAction} className="card flex flex-col gap-3">
        <div>
          <label className="label">Название</label>
          <input name="name" required defaultValue={company.name} className="input" />
        </div>
        <div>
          <label className="label">БИН / ИИН</label>
          <input name="bin" defaultValue={company.bin ?? ""} className="input" />
        </div>
        <div>
          <label className="label">Город</label>
          <input name="city" defaultValue={company.city ?? ""} className="input" />
        </div>
        <div>
          <label className="label">Телефон</label>
          <input name="phone" defaultValue={company.phone ?? ""} className="input" />
        </div>
        <div>
          <label className="label">О компании</label>
          <textarea name="description" rows={4} defaultValue={company.description ?? ""} className="input" />
        </div>
        <button className="btn self-start">Сохранить</button>
      </form>
    </div>
  );
}
