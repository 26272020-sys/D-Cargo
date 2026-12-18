import Link from "next/link";
import { createOrderAction } from "../../../actions/customer";
import { requireCustomer } from "../../../lib/customer";

export default async function CreateOrderPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireCustomer();
  const { error } = await searchParams;
  return <div className="mx-auto max-w-3xl">
    <Link href="/customer/dashboard" className="text-sm text-blue-700 hover:underline">← Назад в кабинет</Link>
    <h1 className="mt-3 text-2xl font-bold">Новая заявка на перевозку</h1>
    <p className="mt-1 text-sm text-slate-600">Укажите параметры груза — перевозчики смогут отправить вам свои предложения.</p>
    {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <form action={createOrderAction} className="card mt-5 grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Город отправления *</label><input name="fromCity" required className="input" placeholder="Например, Алматы"/></div>
        <div><label className="label">Город назначения *</label><input name="toCity" required className="input" placeholder="Например, Астана"/></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Тип груза *</label><input name="cargoType" required className="input" placeholder="Мебель, продукты, стройматериалы..."/></div>
        <div><label className="label">Вес, кг *</label><input name="weightKg" type="number" min="0.1" step="0.1" required className="input" placeholder="Например, 3000"/></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Объём, м³</label><input name="volumeM3" type="number" min="0.1" step="0.1" className="input" placeholder="Необязательно"/></div>
        <div><label className="label">Дата погрузки</label><input name="pickupDate" type="date" className="input"/></div>
      </div>
      <div><label className="label">Желаемая дата доставки *</label><input name="deliveryDate" type="date" required className="input"/></div>
      <div><label className="label">Дополнительная информация</label><textarea name="description" rows={4} maxLength={2000} className="input" placeholder="Особенности груза, условия погрузки и доставки..."/></div>
      <div className="flex flex-wrap gap-2"><button className="btn">Опубликовать заявку</button><Link href="/customer/orders" className="btn-light">Отмена</Link></div>
    </form>
  </div>;
}
