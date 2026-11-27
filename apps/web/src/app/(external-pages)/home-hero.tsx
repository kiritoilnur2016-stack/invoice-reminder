
import {
  ArrowRight,
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  Clock3,
  FileText,
  MoreHorizontal,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const stats = [
  {
    label: 'Получено оплат',
    value: '₽128 450',
    change: '+12.8%',
    icon: Wallet,
  },
  {
    label: 'Ожидают оплаты',
    value: '₽24 800',
    change: '8 счетов',
    icon: Clock3,
  },
];

const invoices = [
  {
    name: 'Дизайн сайта',
    client: 'Александр Иванов',
    amount: '₽45 000',
    status: 'Оплачен',
    paid: true,
  },
  {
    name: 'Разработка проекта',
    client: 'ООО «Технологии»',
    amount: '₽32 500',
    status: 'Ожидает',
    paid: false,
  },
  {
    name: 'Техническая поддержка',
    client: 'Мария Смирнова',
    amount: '₽18 000',
    status: 'Оплачен',
    paid: true,
  },
];

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#090D18] text-white">
      {/* Фоновые свечения */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-blue-600/20 blur-[140px]" />
        <div className="absolute right-0 top-1/2 h-80 w-80 rounded-full bg-indigo-600/10 blur-[120px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:py-32">

        {/* Левая часть */}
        <div className="relative z-10 max-w-2xl">
          <Badge className="mb-8 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-2 text-blue-300 hover:bg-blue-500/10">
            <span className="mr-2 inline-block size-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
            Умная автоматизация платежей
          </Badge>

          <h1 className="text-balance text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
            Хватит выпрашивать деньги у клиентов.
            <span className="mt-3 block bg-gradient-to-r from-blue-400 via-indigo-400 to-cyan-300 bg-clip-text text-transparent">
              Пора получать оплату вовремя.
            </span>
          </h1>

          <p className="mt-8 max-w-xl text-lg leading-8 text-slate-400 sm:text-xl">
            Invoice Ninja автоматически напоминает клиентам об оплате,
            отправляет вежливые письма и помогает контролировать каждый счёт.
            Больше никаких неловких разговоров о деньгах.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="h-14 rounded-xl bg-blue-600 px-8 text-base font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-1 hover:bg-blue-500"
            >
              <Link href="/sign-up">
                Начать бесплатно
                <ArrowRight className="ml-2 size-5" />
              </Link>
            </Button>

            <div className="flex items-center gap-3 px-2 text-sm text-slate-400">
              <CheckCircle2 className="size-5 text-emerald-400" />
              Первые 7 дней бесплатно
            </div>
          </div>

          <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/10 pt-7 text-sm text-slate-400">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-400" />
              Без банковской карты
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-400" />
              Автоматические письма
            </span>
          </div>
        </div>

        {/* Правая часть — демонстрация интерфейса */}
        <div className="relative mx-auto w-full max-w-2xl">
          <div className="absolute -inset-8 rounded-full bg-blue-500/10 blur-[90px]" />

          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111827]/95 shadow-2xl shadow-black/50 backdrop-blur-xl">

            {/* Заголовок панели */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-5 sm:px-7">
              <div>
                <div className="text-sm font-semibold text-white">
                  Обзор платежей
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Демонстрация интерфейса
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-emerald-400" />
                <span className="text-xs text-emerald-400">Активен</span>
                <MoreHorizontal className="ml-2 size-5 text-slate-500" />
              </div>
            </div>

            <div className="space-y-6 p-5 sm:p-7">

              {/* Статистика */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:p-5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">
                          {stat.label}
                        </span>
                        <Icon className="size-4 text-blue-400" />
                      </div>

                      <div className="mt-4 text-xl font-bold text-white sm:text-2xl">
                        {stat.value}
                      </div>

                      <div className="mt-2 flex items-center gap-1 text-xs text-emerald-400">
                        <TrendingUp className="size-3.5" />
                        {stat.change}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Список счетов */}
              <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.025]">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
                  <div className="font-semibold text-white">
                    Последние счета
                  </div>
                  <span className="text-xs text-blue-400">
                    Все счета <ArrowUpRight className="inline size-3" />
                  </span>
                </div>

                <div className="divide-y divide-white/5">
                  {invoices.map((invoice) => (
                    <div
                      key={invoice.name}
                      className="flex items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-white/[0.035]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10">
                          <FileText className="size-5 text-blue-400" />
                        </div>

                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-white">
                            {invoice.name}
                          </div>
                          <div className="mt-1 truncate text-xs text-slate-500">
                            {invoice.client}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <div className="text-sm font-semibold text-white">
                          {invoice.amount}
                        </div>
                        <div
                          className={`mt-1 inline-flex items-center gap-1 text-xs ${invoice.paid
                              ? 'text-emerald-400'
                              : 'text-amber-400'
                            }`}
                        >
                          {invoice.paid ? (
                            <CheckCircle2 className="size-3" />
                          ) : (
                            <Clock3 className="size-3" />
                          )}
                          {invoice.status}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Уведомление */}
              <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] p-4">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15">
                  <BellRing className="size-4 text-emerald-400" />
                </div>

                <div>
                  <div className="text-sm font-medium text-emerald-300">
                    Напоминание отправлено
                  </div>
                  <div className="mt-1 text-xs leading-5 text-slate-400">
                    Клиент получил вежливое письмо о предстоящей оплате.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Декоративная плавающая карточка */}
          <div className="absolute -bottom-7 -left-5 hidden rounded-xl border border-white/10 bg-[#172033] p-4 shadow-2xl sm:block lg:-left-10">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/15">
                <CheckCircle2 className="size-5 text-emerald-400" />
              </div>
              <div>
                <div className="text-xs text-slate-400">
                  Оплата получена
                </div>
                <div className="mt-1 font-bold text-white">
                  + ₽12 500
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
