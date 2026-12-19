import Link from "next/link";

const features = [
  { icon: "📦", title: "Для заказчиков", text: "Создайте заявку, получите цены от нескольких перевозчиков и выберите лучшее предложение." },
  { icon: "🚚", title: "Для перевозчиков", text: "Смотрите открытые заявки, ищите по городам и типу груза, отправляйте свою цену." },
  { icon: "🔔", title: "Статусы и уведомления", text: "Обе стороны видят, на каком этапе перевозка, и получают уведомления." },
  { icon: "⭐", title: "Отзывы", text: "После доставки заказчик оценивает перевозчика, и рейтинг помогает выбирать." },
];

const steps = [
  "Заказчик создаёт заявку: откуда, куда, какой груз.",
  "Перевозчики присылают цены.",
  "Заказчик выбирает предложение.",
  "Перевозчик везёт груз и меняет статус.",
  "Заказчик подтверждает получение и оставляет отзыв.",
];

export default function Home() {
  return (
    <main>
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 px-6 py-16 text-center text-white sm:py-24">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-5">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">D-Cargo</h1>
          <p className="text-lg text-blue-100">
            Платформа грузоперевозок Казахстана: заказчики и перевозчики в одном месте.
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50 active:scale-95">Регистрация</Link>
            <Link href="/login" className="rounded-lg border border-white/60 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 active:scale-95">Войти</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <h2 className="mb-6 text-center text-2xl font-bold">Что умеет D-Cargo</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="card">
              <div className="text-3xl">{f.icon}</div>
              <h3 className="mt-3 font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="mb-6 text-center text-2xl font-bold">Как это работает</h2>
        <ol className="grid gap-3">
          {steps.map((s, i) => (
            <li key={s} className="card flex items-center gap-4 py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">{i + 1}</span>
              <span className="text-sm">{s}</span>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
