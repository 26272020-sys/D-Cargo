import Link from "next/link";
import { registerAction } from "../../actions/auth";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">Регистрация</h1>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <form action={registerAction} className="card flex flex-col gap-3">
        <div>
          <label className="label">Я</label>
          <select name="role" className="input" defaultValue="CARRIER">
            <option value="CARRIER">Перевозчик</option>
            <option value="CUSTOMER">Заказчик</option>
          </select>
        </div>
        <div>
          <label className="label">Имя</label>
          <input name="name" required className="input" />
        </div>
        <div>
          <label className="label">Название компании (только для перевозчика)</label>
          <input name="companyName" className="input" />
        </div>
        <div>
          <label className="label">Email</label>
          <input name="email" type="email" required className="input" />
        </div>
        <div>
          <label className="label">Телефон</label>
          <input name="phone" className="input" placeholder="+7 ..." />
        </div>
        <div>
          <label className="label">Пароль</label>
          <input name="password" type="password" required minLength={6} className="input" />
        </div>
        <button className="btn">Создать аккаунт</button>
      </form>
      <p className="text-sm text-slate-600">
        Уже есть аккаунт? <Link href="/login" className="text-blue-600">Войти</Link>
      </p>
    </main>
  );
}
