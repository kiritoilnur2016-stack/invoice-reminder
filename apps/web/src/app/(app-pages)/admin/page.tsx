import { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { requirePayFlowAdmin } from '@/lib/payflow-admin';
import { updateUserPlan } from './actions';
import { AdminHistory } from './AdminHistory';

export const metadata: Metadata = {
  title: 'PayFlow Admin',
  robots: { index: false, follow: false },
};

const card = 'min-w-0 rounded-2xl border border-white/10 bg-[#101715] p-4 sm:p-6';

async function AdminContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { admin, user } = await requirePayFlowAdmin();
  const params = await searchParams;

  const page = Math.max(
    1,
    Math.min(100000, Math.floor(Number(params.page) || 1))
  );

  const perPage = 50;
  const now = new Date().toISOString();

  const [accounts, clients, invoices, unpaid, pro] =
    await Promise.all([
      admin.auth.admin.listUsers({ page, perPage }),
      admin.from('clients').select('id', { count: 'exact', head: true }),
      admin.from('invoices').select('id', { count: 'exact', head: true }),
      admin.from('invoices').select('id', { count: 'exact', head: true })
        .eq('status', 'unpaid'),
      admin.from('user_plans')
        .select('user_id', { count: 'exact', head: true })
        .eq('plan', 'pro')
        .or(`expires_at.is.null,expires_at.gt.${now}`),
    ]);

  if (
    accounts.error || clients.error || invoices.error ||
    unpaid.error || pro.error
  ) {
    throw new Error('Unable to load admin statistics');
  }

  const users = accounts.data.users;
  const total = accounts.data.total ?? null;
  const activePro = pro.count ?? 0;

  const { data: plans, error: plansError } = users.length
    ? await admin.from('user_plans')
        .select('user_id, plan, expires_at')
        .in('user_id', users.map(item => item.id))
    : { data: [], error: null };

  if (plansError) {
    throw new Error('Unable to load subscriptions');
  }

  type PlanInfo = {
    user_id: string;
    plan: string;
    expires_at: string | null;
  };

  const planMap = new Map<string, PlanInfo>();

  for (const item of plans ?? []) {
    planMap.set(item.user_id, item);
  }

  const stats = [
    { label: 'Пользователи', value: total ?? '—' },
    { label: 'Активные Pro', value: activePro },
    { label: 'Free', value: total === null ? '—' : Math.max(0, total - activePro) },
    { label: 'Клиенты', value: clients.count ?? 0 },
    { label: 'Всего счетов', value: invoices.count ?? 0 },
    { label: 'Неоплаченные счета', value: unpaid.count ?? 0 },
  ];

  return (
    <main className="min-h-screen bg-[#0b100f] p-4 text-white md:p-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-emerald-400">
              PayFlow / Управление
            </p>
            <h1 className="mt-2 text-3xl font-bold">
              Панель администратора
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Пользователи, подписки и статистика сервиса
            </p>
          </div>

          <Link href="/dashboard"
            className="rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5">
            Вернуться в кабинет
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {stats.map(item => (
            <div key={item.label} className={card}>
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className="mt-3 text-3xl font-bold text-emerald-400">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#101715]">
          <div className="border-b border-white/10 p-6">
            <h2 className="text-xl font-semibold">
              Управление подписками
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Ручная активация Pro без списания денег
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="block w-full text-left text-sm lg:table">
              <thead className="hidden text-slate-400 lg:table-header-group">
                <tr>
                  <th className="p-4">Пользователь</th>
                  <th className="p-4">Регистрация</th>
                  <th className="p-4">Тариф</th>
                  <th className="p-4">Действует до</th>
                  <th className="p-4">Управление</th>
                </tr>
              </thead>
              <tbody className="block space-y-3 p-3 lg:table-row-group lg:space-y-0 lg:p-0">
                {users.map(item => {
                  const plan = planMap.get(item.id);

                  const isPro = plan?.plan === 'pro' &&
                    (!plan.expires_at ||
                      Date.parse(plan.expires_at) > Date.parse(now));

                  const unlimited = isPro && !plan?.expires_at;

                  return (
                    <tr key={item.id} className="block min-w-0 rounded-xl border border-white/10 lg:table-row lg:rounded-none lg:border-0 lg:border-t">
                      <td className="block break-all px-4 py-2 lg:table-cell lg:break-normal lg:p-4">
                        <p>{item.email ?? '—'}</p>
                        {item.id === user.id && (
                          <p className="mt-1 text-xs text-emerald-400">
                            Ваш аккаунт
                          </p>
                        )}
                      </td>

                      <td className="block px-4 py-2 text-slate-300 lg:table-cell lg:p-4">
                        <span className="mr-2 text-xs text-slate-400 lg:hidden">Регистрация:</span>{new Date(item.created_at).toLocaleDateString('ru-RU')}
                      </td>

                      <td className="block break-all px-4 py-2 lg:table-cell lg:break-normal lg:p-4">
                        <span className={isPro
                          ? 'rounded-full bg-emerald-500/10 px-3 py-1 text-emerald-400'
                          : 'rounded-full bg-white/5 px-3 py-1 text-slate-300'}>
                          {isPro ? 'PRO' : 'FREE'}
                        </span>
                      </td>

                      <td className="block px-4 py-2 text-slate-300 lg:table-cell lg:p-4">
                        {isPro
                          ? plan?.expires_at
                            ? new Date(plan.expires_at).toLocaleDateString('ru-RU')
                            : 'Бессрочно'
                          : '—'}
                      </td>

                      <td className="block break-all px-4 py-2 lg:table-cell lg:break-normal lg:p-4">
                        <form action={updateUserPlan} className="flex flex-wrap gap-2">
                          <input type="hidden" name="userId" value={item.id} />

                          {!unlimited && (
                            <button
                              name="operation"
                              value={isPro ? 'extend' : 'pro'}
                              className="rounded-lg bg-emerald-500 px-3 py-2 font-medium text-black hover:bg-emerald-400">
                              {isPro ? 'Продлить +30 дней' : 'Выдать Pro'}
                            </button>
                          )}

                          {isPro && (
                            <button
                              name="operation"
                              value="free"
                              className="rounded-lg border border-white/10 px-3 py-2 hover:bg-white/5">
                              Вернуть Free
                            </button>
                          )}
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-white/10 p-4">
            <p className="text-sm text-slate-400">
              Страница {page}
            </p>
            <div className="flex gap-4 text-sm text-emerald-400">
              {page > 1 && (
                <Link href={`/admin?page=${page - 1}`}>Назад</Link>
              )}
              {(total === null
                ? users.length === perPage
                : page * perPage < total) && (
                <Link href={`/admin?page=${page + 1}`}>Далее</Link>
              )}
            </div>
          </div>
        </section>

        <AdminHistory />
      </div>
    </main>
  );
}

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8 text-white">Загрузка...</div>}>
      <AdminContent searchParams={searchParams} />
    </Suspense>
  );
}
