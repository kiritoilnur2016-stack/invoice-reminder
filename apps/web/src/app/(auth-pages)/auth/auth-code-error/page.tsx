
import { CircleAlert } from 'lucide-react';
import Link from 'next/link';

import { AuthCard } from '@/components/Auth/AuthCard';
import { Button } from '@/components/ui/button';

export default function AuthErrorPage() {
  return (
    <AuthCard
      title="Ошибка авторизации"
      description="Ссылка недействительна, устарела или уже была использована."
      icon={<CircleAlert aria-hidden="true" />}
    >
      <div className="grid gap-3">
        <Button
          asChild
          className="bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <Link href="/login">Попробовать войти снова</Link>
        </Button>

        <Button variant="ghost" asChild>
          <Link href="/forgot-password">
            Восстановить пароль
          </Link>
        </Button>

        <Button variant="ghost" asChild>
          <Link href="/">На главную</Link>
        </Button>
      </div>
    </AuthCard>
  );
}
