import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function AboutHero() {
  return (
    <section className="mx-auto max-w-3xl py-10 text-center sm:py-16">
      <Badge variant="secondary" className="rounded-full px-3 py-1">
        О сервисе PayFlow
      </Badge>
      <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
        Ваши финансы под контролем
      </h1>
      <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
        PayFlow — сервис для предпринимателей и специалистов, которым важно контролировать счета, сроки оплаты и задолженности клиентов.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button size="lg" asChild>
          <Link href="/sign-up">
            Создать аккаунт
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>

      </div>
    </section>
  );
}
