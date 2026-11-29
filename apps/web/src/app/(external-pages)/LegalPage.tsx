import Link from 'next/link';
import type { ReactNode } from 'react';

export default function LegalPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="dark min-h-screen bg-[#0b100f] text-white">
      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-16">
        <Link
          href="/"
          className="text-sm font-medium text-emerald-400 hover:text-emerald-300"
        >
          ← На главную
        </Link>

        <div className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            PayFlow / Документы
          </p>

          <h1 className="mt-3 break-words text-3xl font-bold sm:text-4xl">
            {title}
          </h1>

          <p className="mt-4 text-sm text-slate-400">
            Предварительная редакция
          </p>
        </div>

        <div className="my-8 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm leading-6 text-amber-200">
          PayFlow находится на этапе подготовки к коммерческому запуску.
          Документ требует утверждения владельцем сервиса и юридической проверки.
          Не является окончательной редакцией.
        </div>

        <article className="space-y-6 rounded-2xl border border-white/10 bg-[#141c19] p-5 text-sm leading-7 text-slate-300 sm:p-8 [&_h2]:mb-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white">
          {children}
        </article>

        <nav className="mt-8 flex flex-wrap gap-4 text-sm text-emerald-400">
          <Link href="/privacy">Конфиденциальность</Link>
          <Link href="/terms">Условия использования</Link>
          <Link href="/contacts">Контакты</Link>
          <Link href="/demo">Демоверсия</Link>
        </nav>
      </div>
    </div>
  );
}
