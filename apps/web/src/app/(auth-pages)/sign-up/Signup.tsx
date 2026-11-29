
'use client';

import { useAction } from 'next-safe-action/hooks';
import Link from 'next/link';
import { useState } from 'react';

import { AuthCard } from '@/components/Auth/AuthCard';
import { Button } from '@/components/ui/button';
import { signUpAction } from '@/data/auth/auth';

export function SignUp({ next }: { next?: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const { execute, status } = useAction(signUpAction, {
    onSuccess: ({ data }) => {
      if (data?.requiresEmailConfirmation === false) {
        window.location.replace('/dashboard');
        return;
      }

      if (data?.requiresEmailConfirmation === true) {
        setConfirmed(true);
        return;
      }

      setMessage('Не удалось проверить результат регистрации.');
    },
    onError: () => {
      setMessage(
        'Не удалось создать аккаунт. Проверьте данные или попробуйте войти.'
      );
    },
  });

  const isLoading = status === 'executing';

  if (confirmed) {
    return (
      <AuthCard
        title="Проверьте электронную почту"
        description="Для завершения регистрации перейдите по ссылке в письме."
      >
        <Button asChild className="w-full">
          <Link href="/login">Перейти ко входу</Link>
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Создайте аккаунт PayFlow"
      description="Управляйте счетами и получайте оплату вовремя."
      footer={
        <p className="w-full text-center text-sm text-muted-foreground">
          Уже есть аккаунт?{' '}
          <Link
            href="/login"
            className="font-medium text-emerald-500"
          >
            Войти
          </Link>
        </p>
      }
    >
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          setMessage('');

          if (password.length < 8) {
            setMessage('Пароль должен содержать минимум 8 символов.');
            return;
          }

          execute({
            email: email.trim(),
            password,
          });
        }}
      >
        <div className="space-y-2">
          <label htmlFor="signup-email" className="text-sm font-medium">
            Электронная почта
          </label>

          <input
            id="signup-email"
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

        <div className="space-y-2">
          <label htmlFor="signup-password" className="text-sm font-medium">
            Пароль
          </label>

          <input
            id="signup-password"
            type="password"
            autoComplete="new-password"
            placeholder="Минимум 8 символов"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            disabled={isLoading}
            required
            className="w-full rounded-lg border bg-background px-4 py-3 text-sm"
          />
        </div>

        <div className="rounded-lg border border-white/10 p-3 text-xs leading-5 text-slate-400">
          PayFlow находится на этапе подготовки к запуску.
          Ознакомьтесь с предварительными документами:
          {' '}
          <Link href="/terms" target="_blank" rel="noopener noreferrer" className="text-emerald-400 underline">
            условия использования
          </Link>
          {' '}и{' '}
          <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="text-emerald-400 underline">
            политика конфиденциальности
          </Link>.
          Не используйте реальные данные клиентов для тестирования.
        </div>

        {message && (
          <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-500">
            {message}
          </p>
        )}

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
        >
          {isLoading ? 'Создаём аккаунт...' : 'Создать аккаунт'}
        </Button>
      </form>
    </AuthCard>
  );
}
