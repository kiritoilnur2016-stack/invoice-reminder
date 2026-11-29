import Link from 'next/link';

import { Brand } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const footerLinks = [
  { href: '/privacy', label: 'Конфиденциальность' },
  { href: '/terms', label: 'Условия использования' },
  { href: '/contacts', label: 'Контакты' },
  { href: '/about', label: 'О сервисе' },
  { href: '/login', label: 'Войти' },
  { href: '/sign-up', label: 'Создать аккаунт' },
];

export default function Footer() {
  return (
    <footer className="dark border-t border-white/10 bg-[#0b100f] text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-start">
          <div className="max-w-md space-y-3">
            <Link href="/" aria-label="PayFlow — главная" className="inline-flex">
              <Brand showTagline />
            </Link>
            <p className="text-sm leading-6 text-slate-400">
              PayFlow помогает управлять счетами, клиентами и задолженностями в едином рабочем пространстве.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 md:justify-end">
            {footerLinks.map((item) => (
              <Button key={item.href} variant="ghost" size="sm" className="text-slate-300 hover:bg-white/10 hover:text-white" asChild>
                <Link href={item.href}>{item.label}</Link>
              </Button>
            ))}

          </div>
        </div>
        <Separator className="my-8 bg-white/10" />
        <div className="flex flex-col gap-2 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 PayFlow</p>
          <p>Меньше рутины. Больше контроля.</p>
        </div>
      </div>
    </footer>
  );
}
