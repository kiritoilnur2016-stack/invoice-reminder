
'use client';

import { useAction } from 'next-safe-action/hooks';
import Link from 'next/link';
import { useState } from 'react';

import { AuthCard } from '@/components/Auth/AuthCard';
import { Button } from '@/components/ui/button';
import { signInWithPasswordAction } from '@/data/auth/auth';

export function Login({ next }: { next?: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const { execute, status } = useAction(
    signInWithPasswordAction,
    {
      onSuccess: () => {
        window.location.replace('/dashboard');
      },
      onError: () => {
        setMessage(
          'Не удалось войти. Проверьте электронную почту и пароль.'
        );
      },
    }
  );

  const isLoading = status === 'executing';

  return (
    <AuthCard
      title="Вход в PayFlow"
      description="Войдите в личный кабинет для управления финансами."
      footer={
        <p className="w-full text-center text-sm text-muted-foreground">
          Нет аккаунта?{' '}
          <Link
            href="/sign-up"
            className="font-medium text-emerald-400"
          >
            Зарегистрироваться
          </Link>
        </p>
      }
    >
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          setMessage('');
          execute({
            email: email.trim(),
            password,
          });
        }}
      >
        <div className="space-y-2">
          <label htmlFor="login-email" className="text-sm font-medium">
            Электронная почта
          </label>
          <input
            id="login-email"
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
          <label htmlFor="login-password" className="text-sm font-medium">
            Пароль
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Введите пароль"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isLoading}
            required
            className="w-full rounded-lg border bg-background px-4 py-3 text-sm"
          />
        </div>

        <div className="text-right">
          <Link
            href="/forgot-password"
            className="text-sm text-emerald-400 hover:underline"
          >
            Забыли пароль?
          </Link>
        </div>

        {message && (
          <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
            {message}
          </p>
        )}

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
        >
          {isLoading ? 'Выполняется вход...' : 'Войти'}
        </Button>
      </form>
    </AuthCard>
  );
}
