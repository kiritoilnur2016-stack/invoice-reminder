
'use client';

import { ShieldCheck } from 'lucide-react';
import { useAction } from 'next-safe-action/hooks';
import { useState } from 'react';

import { AuthCard } from '@/components/Auth/AuthCard';
import { Button } from '@/components/ui/button';
import { updatePasswordAction } from '@/data/user/security';

export function UpdatePassword() {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');

  const { execute, status } = useAction(updatePasswordAction, {
    onSuccess: () => {
      window.location.replace('/dashboard');
    },
    onError: () => {
      setMessage(
        'Не удалось обновить пароль. Попробуйте восстановить доступ повторно.'
      );
    },
  });

  const isLoading = status === 'executing';

  return (
    <AuthCard
      title="Создайте новый пароль"
      description="Установите новый пароль для вашего аккаунта PayFlow."
      icon={<ShieldCheck aria-hidden="true" />}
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

          if (password !== confirmation) {
            setMessage('Пароли не совпадают.');
            return;
          }

          execute({ password });
        }}
      >
        <div className="space-y-2">
          <label htmlFor="new-password" className="text-sm font-medium">
            Новый пароль
          </label>

          <input
            id="new-password"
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

        <div className="space-y-2">
          <label htmlFor="confirm-password" className="text-sm font-medium">
            Повторите пароль
          </label>

          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            placeholder="Повторите новый пароль"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            minLength={8}
            disabled={isLoading}
            required
            className="w-full rounded-lg border bg-background px-4 py-3 text-sm"
          />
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
          {isLoading ? 'Сохраняем...' : 'Сохранить новый пароль'}
        </Button>
      </form>
    </AuthCard>
  );
}
