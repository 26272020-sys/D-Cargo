import Link from "next/link";
import { loginAction } from "../../actions/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">Вход в D-Cargo</h1>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <form action={loginAction} className="card flex flex-col gap-3">
        <div>
          <label className="label">Email</label>
          <input name="email" type="email" required className="input" />
        </div>
        <div>
          <label className="label">Пароль</label>
          <input name="password" type="password" required className="input" />
        </div>
        <button className="btn">Войти</button>
      </form>
      <p className="text-sm text-slate-600">
        Нет аккаунта? <Link href="/register" className="text-blue-600">Регистрация</Link>
      </p>
    </main>
  );
}
