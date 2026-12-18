import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-4xl font-bold">D-Cargo</h1>
      <p className="text-slate-600">Платформа грузоперевозок Казахстана: заказчики и перевозчики в одном месте.</p>
      <div className="flex gap-3">
        <Link href="/login" className="btn">Войти</Link>
        <Link href="/register" className="btn-light">Регистрация</Link>
      </div>
    </main>
  );
}
