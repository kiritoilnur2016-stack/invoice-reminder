import {
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  Clock3,
  FileText,
  Mail,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
} from 'lucide-react';
import Link from 'next/link';

const features = [
  {
    icon: Zap,
    title: 'Автоматические напоминания',
    description:
      'Система сама отслеживает сроки оплаты и отправляет клиентам письма в нужный день.',
  },
  {
    icon: Mail,
    title: 'Вежливая коммуникация',
    description:
      'Готовые шаблоны помогают напоминать о долгах профессионально, без неловких разговоров.',
  },
  {
    icon: ShieldCheck,
    title: 'Все счета под контролем',
    description:
      'Следите за статусами платежей и управляйте задолженностями в одном месте.',
  },
];

const steps = [
  {
    number: '01',
    title: 'Добавьте счёт',
    description: 'Укажите клиента, сумму и дату, к которой ожидается оплата.',
  },
  {
    number: '02',
    title: 'Настройте напоминания',
    description: 'Система автоматически подготовит письма и отправит их вовремя.',
  },
  {
    number: '03',
    title: 'Получите оплату',
    description: 'Отслеживайте статус счёта и отмечайте поступившие платежи.',
  },
];

const faqs = [
  {
    question: 'Нужна ли банковская карта для регистрации?',
    answer:
      'Нет. Бесплатный тариф доступен без ограничения срока и позволяет вести до 5 неоплаченных счетов. Банковская карта не нужна.',
  },
  {
    question: 'Нужно ли самостоятельно отправлять напоминания?',
    answer:
      'Нет. После добавления счёта система сможет автоматически отправлять письма клиентам по заданным срокам.',
  },
  {
    question: 'Можно ли отметить счёт как оплаченный?',
    answer:
      'Да. Вы сможете управлять статусами счетов в личном кабинете.',
  },
  {
    question: 'Кому подойдёт PayFlow?',
    answer:
      'Сервис подойдёт фрилансерам, самозанятым специалистам и небольшим агентствам, которые регулярно выставляют счета клиентам.',
  },
];

function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[600px]">
      <div className="absolute -inset-10 rounded-full bg-emerald-600/20 blur-[100px]" />

      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#141918] shadow-2xl shadow-emerald-950/40">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500">
              <FileText className="size-4 text-white" />
            </div>
            <span className="font-semibold text-white">Мои счета · Демо</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span className="size-2 rounded-full bg-emerald-400" />
            Все системы работают
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="mb-3 flex items-center gap-2 text-xs text-gray-400">
              <Wallet className="size-4 text-emerald-400" />
              Выставлено
            </div>
            <div className="text-xl font-bold text-white">248 500 ₽</div>
            <div className="mt-1 text-xs text-gray-500">За этот месяц</div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="mb-3 flex items-center gap-2 text-xs text-gray-400">
              <TrendingUp className="size-4 text-emerald-400" />
              Оплачено
            </div>
            <div className="text-xl font-bold text-white">186 000 ₽</div>
            <div className="mt-1 text-xs text-emerald-400">75% от выставленного</div>
          </div>

          <div className="col-span-2 rounded-xl border border-white/10 bg-white/[0.04] p-4 sm:col-span-1">
            <div className="mb-3 flex items-center gap-2 text-xs text-gray-400">
              <Clock3 className="size-4 text-orange-400" />
              Ожидают оплаты
            </div>
            <div className="text-xl font-bold text-white">62 500 ₽</div>
            <div className="mt-1 text-xs text-orange-400">3 активных счёта</div>
          </div>
        </div>

        <div className="px-5 pb-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-white">Последние счета</span>
            <span className="text-xs text-emerald-400">Все счета →</span>
          </div>

          <div className="overflow-hidden rounded-xl border border-white/10">
            {[
              { name: 'ООО «Дизайн Студия»', id: '#INV-024', amount: '45 000 ₽', status: 'Оплачен', color: 'text-emerald-400 bg-emerald-400/10' },
              { name: 'Александр Петров', id: '#INV-023', amount: '12 500 ₽', status: 'Ожидает', color: 'text-orange-400 bg-orange-400/10' },
              { name: 'Маркетинг Про', id: '#INV-022', amount: '28 000 ₽', status: 'Напоминание', color: 'text-emerald-400 bg-emerald-400/10' },
            ].map((invoice) => (
              <div
                key={invoice.id}
                className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-3 py-4 last:border-0 sm:px-4"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-gray-200">
                    {invoice.name}
                  </div>
                  <div className="mt-1 text-xs text-gray-500">{invoice.id}</div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-sm font-semibold text-white">{invoice.amount}</div>
                  <span className={`mt-1 inline-block rounded-full px-2 py-1 text-[10px] ${invoice.color}`}>
                    {invoice.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-5 mb-5 flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20">
            <Bell className="size-4 text-emerald-400" />
          </div>
          <div>
            <div className="text-xs font-semibold text-white">Напоминание отправлено</div>
            <div className="mt-1 text-xs text-gray-400">
              Клиент получил письмо об оплате счёта
            </div>
          </div>
          <CheckCircle2 className="ml-auto size-5 shrink-0 text-emerald-400" />
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#090b0b] font-sans text-white selection:bg-emerald-500/30">
      {/* Навигация */}
      <header className="relative z-10 border-b border-white/[0.08] bg-[#090b0b]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/20">
              <FileText className="size-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Pay<span className="text-emerald-400">Flow</span>
            </span>
          </Link>

          <nav className="flex items-center gap-3 sm:gap-6">
            <Link
              href="/login"
              className="text-sm font-medium text-gray-300 transition hover:text-white"
            >
              Войти
            </Link>
            <Link
              href="/sign-up"
              className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-emerald-100"
            >
              Попробовать
            </Link>
          </nav>
        </div>
      </header>

      {/* Главный экран */}
      <section className="relative">
        <div className="pointer-events-none absolute -left-40 top-10 size-[500px] rounded-full bg-emerald-600/10 blur-[130px]" />
        <div className="pointer-events-none absolute -right-40 top-40 size-[500px] rounded-full bg-teal-600/10 blur-[130px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:py-28">
          <div>
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
              <Sparkles className="size-4" />
              Финансовый контроль для бизнеса
            </div>

            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Ваши счета. Ваши деньги.{' '}
              <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
                Под контролем.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-gray-400">
              Автоматизируйте напоминания об оплате счетов. Добавьте счёт —
              система сама напомнит клиенту о платеже в нужный день.
              Сохраните время, нервы и отношения.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/sign-up"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-emerald-400 px-7 py-4 font-semibold text-gray-950 shadow-xl shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-500"
              >
                Начать бесплатно
                <ArrowRight className="size-5" />
              </Link>
              <Link
                href="#features"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 px-7 py-4 font-semibold text-gray-200 transition hover:border-white/30 hover:bg-white/5"
              >
                Узнать больше
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-gray-500">
              <span className="flex items-center gap-2">
                <Check className="size-4 text-emerald-400" />
                Бесплатный тариф
              </span>
              <span className="flex items-center gap-2">
                <Check className="size-4 text-emerald-400" />
                Без банковской карты
              </span>
            </div>
          </div>

          <DashboardPreview />
        </div>
      </section>

      {/* Преимущества */}
      <section id="features" className="border-y border-white/[0.06] bg-[#101413] py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-400">
              Возможности
            </div>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Меньше рутины. Больше контроля.
            </h2>
            <p className="mt-4 leading-7 text-gray-400">
              Всё необходимое, чтобы получать оплату вовремя и не тратить
              часы на переписки с должниками.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-7 transition duration-300 hover:-translate-y-1 hover:border-emerald-400/30 hover:bg-emerald-500/[0.04]"
                >
                  <div className="mb-6 flex size-12 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-500/10">
                    <Icon className="size-6 text-emerald-400" />
                  </div>
                  <h3 className="text-xl font-semibold">{feature.title}</h3>
                  <p className="mt-3 leading-7 text-gray-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Как это работает */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-400">
              Просто и понятно
            </div>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Три шага до порядка в счетах
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="relative border-l border-emerald-500/30 pl-6">
                <div className="text-4xl font-extrabold text-emerald-400/50">
                  {step.number}
                </div>
                <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 leading-7 text-gray-400">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

            {/* Тарифы */}
      <section id="pricing" className="border-y border-white/10 bg-[#101413] py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <div className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
              Тарифы
            </div>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Выберите свой тариф
            </h2>
            <p className="mt-4 text-gray-400">
              Начните бесплатно и переходите на Pro, когда ваш бизнес вырастет.
            </p>
          </div>

          <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
            <div className="flex flex-col rounded-3xl border border-white/10 bg-[#141918] p-8">
              <h3 className="text-xl font-semibold">Free</h3>
              <p className="mt-2 text-sm text-gray-400">
                Для начала работы
              </p>

              <div className="mt-8 flex items-end gap-2">
                <span className="text-5xl font-extrabold">0 ₽</span>
                <span className="pb-2 text-gray-400">/ месяц</span>
              </div>

              <div className="my-8 h-px bg-white/10" />

              <ul className="flex-1 space-y-4 text-sm text-gray-300">
                {[
                  'До 5 неоплаченных счетов',
                  'База клиентов',
                  'Финансовая статистика',
                  'Контроль статусов платежей',
                  'Экспорт счетов в CSV',
                ].map(item => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckCircle2 className="size-5 shrink-0 text-emerald-400" />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                href="/sign-up"
                className="mt-9 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-4 font-semibold transition hover:bg-white/10"
              >
                Начать бесплатно
                <ArrowRight className="size-4" />
              </Link>
              <p className="mt-4 text-center text-xs text-gray-400">
                Без ограничения срока. Карта не нужна.
              </p>
            </div>

            <div className="relative flex flex-col rounded-3xl border border-emerald-400/30 bg-gradient-to-b from-emerald-500/10 to-[#141918] p-8">
              <div className="absolute -top-3 right-6 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white">
                Для бизнеса
              </div>

              <h3 className="text-xl font-semibold">Pro</h3>
              <p className="mt-2 text-sm text-gray-400">
                Для активной работы с клиентами
              </p>

              <div className="mt-8 flex items-end gap-2">
                <span className="text-5xl font-extrabold">490 ₽</span>
                <span className="pb-2 text-gray-400">/ месяц</span>
              </div>

              <div className="my-8 h-px bg-white/10" />

              <ul className="flex-1 space-y-4 text-sm text-gray-300">
                {[
                  'Все возможности Free',
                  'Неограниченное количество счетов',
                  'Ручные email-напоминания',
                  'Автоматические напоминания',
                  'До 20 попыток отправки за 24 часа с учетом общих лимитов',
                ].map(item => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckCircle2 className="size-5 shrink-0 text-emerald-400" />
                    {item}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled
                className="mt-9 w-full rounded-xl bg-emerald-400/20 py-4 font-semibold text-emerald-300"
              >
                Подключение скоро
              </button>

              <p className="mt-4 text-center text-xs text-gray-400">
                Платная подписка готовится к запуску.
              </p>
            </div>
          </div>
        </div>
      </section>
{/* FAQ */}
      <section className="py-24">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <div className="mb-12 text-center">
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-400">
              FAQ
            </div>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Частые вопросы
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-xl border border-white/10 bg-white/[0.025] p-5 open:border-emerald-400/30"
              >
                <summary className="cursor-pointer list-none font-semibold text-gray-200 marker:hidden">
                  <span className="flex items-center justify-between gap-4">
                    {faq.question}
                    <span className="text-xl text-emerald-400 transition group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-4 pr-8 text-sm leading-7 text-gray-400">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Финальный призыв */}
      <section className="px-5 pb-24 sm:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-emerald-600/20 via-teal-600/10 to-cyan-600/20 px-6 py-16 text-center sm:px-12">
          <div className="pointer-events-none absolute left-1/2 top-0 size-80 -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[100px]" />
          <div className="relative">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Перестаньте напоминать вручную
            </h2>
            <p className="mx-auto mt-5 max-w-xl leading-7 text-gray-300">
              Начните управлять оплатами спокойно. Пусть PayFlow
              занимается напоминаниями, пока вы занимаетесь бизнесом.
            </p>
            <Link
              href="/sign-up"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 font-semibold text-gray-950 transition hover:bg-emerald-100"
            >
              Создать аккаунт
              <ArrowRight className="size-5" />
            </Link>
          </div>
        </div>
      </section>
      <footer className="border-t border-white/10 px-5 py-8 text-sm text-gray-400">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <span className="font-semibold text-white">PayFlow</span>
          <span>Управление счетами и оплатами</span>
          <Link href="/login" className="hover:text-white">Войти в кабинет</Link>
        </div>
      </footer>
    </main>
  );
}
