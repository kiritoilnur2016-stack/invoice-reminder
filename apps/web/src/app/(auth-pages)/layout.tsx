
import {
  FileText,
  CheckCircle2,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

const benefits = [
  'Все счета и клиенты в одном месте',
  'Контроль оплат и задолженностей',
  'Напоминания клиентам об оплате',
];

export default function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="dark grid min-h-svh bg-[#0c1210] text-white lg:grid-cols-2">
      <div className="flex min-h-svh flex-col">
        <header className="flex h-20 items-center px-6 lg:px-10">
          <Link
            href="/"
            aria-label="PayFlow — главная страница"
            className="flex items-center gap-3"
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-500 text-white">
              <FileText className="size-6" />
            </div>
            <div>
              <div className="text-xl font-bold">
                Pay<span className="text-emerald-400">Flow</span>
              </div>
              <div className="text-xs text-slate-400">
                Управление финансами
              </div>
            </div>
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
          <div className="w-full max-w-md">
            {children}
          </div>
        </main>

        <footer className="px-6 py-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} PayFlow
        </footer>
      </div>

      <aside className="relative hidden overflow-hidden border-l border-white/10 bg-[#131e19] lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.12),transparent_55%)]" />

        <div className="relative w-fit rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-400">
          Финансы под контролем
        </div>

        <div className="relative max-w-xl space-y-8">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <Wallet className="size-8" />
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Меньше рутины.
            <span className="mt-2 block text-emerald-400">
              Больше контроля.
            </span>
          </h1>

          <p className="text-lg leading-8 text-slate-400">
            Управляйте счетами, отслеживайте платежи
            и контролируйте задолженности клиентов
            в едином рабочем пространстве.
          </p>

          <div className="space-y-3">
            {benefits.map((benefit) => (
              <div
                key={benefit}
                className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-5"
              >
                <CheckCircle2 className="size-5 shrink-0 text-emerald-400" />
                <span className="text-sm font-medium">
                  {benefit}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-sm text-slate-400">
          <ShieldCheck className="size-5 text-emerald-400" />
          Персональное рабочее пространство
        </div>
      </aside>
    </div>
  );
}
