
'use client';

import { KeyRound } from 'lucide-react';
import { useAction } from 'next-safe-action/hooks';
import Link from 'next/link';
import { useState } from 'react';

import { AuthCard } from '@/components/Auth/AuthCard';
import { Button } from '@/components/ui/button';
import { resetPasswordAction } from '@/data/auth/auth';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const { execute, status } = useAction(resetPasswordAction, {
    onSuccess: () => setSent(true),
    onError: () => {
      setMessage(
        'Не удалось отправить запрос. Попробуйте немного позже.'
      );
    },
  });

  const isLoading = status === 'executing';

  if (sent) {
    return (
      <AuthCard
        title="Проверьте почту"
        description="Если аккаунт с таким адресом существует, вы получите письмо для восстановления пароля."
      >
        <Button asChild className="w-full">
          <Link href="/login">Вернуться ко входу</Link>
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Восстановление пароля"
      description="Введите электронную почту вашего аккаунта PayFlow."
      icon={<KeyRound aria-hidden="true" />}
      footer={
        <Link
          href="/login"
          className="mx-auto text-sm text-emerald-400"
        >
          Вернуться ко входу
        </Link>
      }
    >
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          setMessage('');
          execute({ email: email.trim() });
        }}
      >
        <div className="space-y-2">
          <label htmlFor="reset-email" className="text-sm font-medium">
            Электронная почта
          </label>
          <input
            id="reset-email"
            type="email"
            autoComplete="email"
            placeholder="email@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isLoading}
            required
            className="w-full rounded-lg border bg-background px-4 py-3 text-sm"
          />
        </div>

        {message && (
          <p role="alert" className="text-sm text-red-400">
            {message}
          </p>
        )}

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
        >
          {isLoading ? 'Отправляем...' : 'Восстановить пароль'}
        </Button>
      </form>
    </AuthCard>
  );
}
