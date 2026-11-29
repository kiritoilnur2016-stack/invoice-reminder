import 'server-only';

import { requirePayFlowAdmin } from '@/lib/payflow-admin';

const actionLabels: Record<string, string> = {
  pro: 'Выдача Pro',
  extend: 'Продление Pro',
  free: 'Возврат Free',
};

function formatDate(value: string | null) {
  if (!value) return '—';

  return new Date(value).toLocaleString('ru-RU', {
    timeZone: 'Europe/Moscow',
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

export async function AdminHistory() {
  const { admin } = await requirePayFlowAdmin();

  const { data: logs, error } = await admin
    .from('payflow_admin_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    return (
      <p className="text-sm text-red-400">
        Не удалось загрузить журнал действий.
      </p>
    );
  }

  const ids = [...new Set(
    (logs ?? []).flatMap(log => [
      log.admin_user_id,
      log.target_user_id,
    ])
  )];

  const emails = new Map<string, string>();

  for (let i = 0; i < ids.length; i += 10) {
    await Promise.all(
      ids.slice(i, i + 10).map(async id => {
        const { data, error } =
          await admin.auth.admin.getUserById(id);

        if (!error && data.user?.email) {
          emails.set(id, data.user.email);
        }
      })
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#101715]">
      <div className="border-b border-white/10 p-6">
        <h2 className="text-xl font-semibold">
          Журнал действий
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Последние 50 изменений подписок. Время московское.
        </p>
      </div>

      {!logs?.length ? (
        <p className="p-6 text-sm text-slate-400">
          История пока пуста.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="block w-full text-left text-sm lg:table">
            <thead className="hidden text-slate-400 lg:table-header-group">
              <tr>
                <th className="p-4">Дата</th>
                <th className="p-4">Администратор</th>
                <th className="p-4">Пользователь</th>
                <th className="p-4">Действие</th>
                <th className="p-4">Тариф</th>
                <th className="p-4">Срок подписки</th>
              </tr>
            </thead>
            <tbody className="block space-y-3 p-3 lg:table-row-group lg:space-y-0 lg:p-0">
              {logs.map(log => (
                <tr key={log.id} className="block min-w-0 rounded-xl border border-white/10 lg:table-row lg:rounded-none lg:border-0 lg:border-t">
                  <td className="block px-4 py-2 text-slate-300 lg:table-cell lg:whitespace-nowrap lg:p-4">
                    {formatDate(log.created_at)}
                  </td>
                  <td className="block break-all px-4 py-2 lg:table-cell lg:break-normal lg:p-4">
                    <span className="block text-xs text-slate-400 lg:hidden">Администратор</span>{emails.get(log.admin_user_id) ?? log.admin_user_id}
                  </td>
                  <td className="block break-all px-4 py-2 lg:table-cell lg:break-normal lg:p-4">
                    <span className="block text-xs text-slate-400 lg:hidden">Пользователь</span>{emails.get(log.target_user_id) ?? log.target_user_id}
                  </td>
                  <td className="block px-4 py-2 text-emerald-400 lg:table-cell lg:p-4">
                    {actionLabels[log.action] ?? log.action}
                  </td>
                  <td className="block px-4 py-2 lg:table-cell lg:whitespace-nowrap lg:p-4">
                    {log.old_plan.toUpperCase()} → {log.new_plan.toUpperCase()}
                  </td>
                  <td className="block px-4 py-2 text-slate-300 lg:table-cell lg:whitespace-nowrap lg:p-4">
                    <p>Было: {log.old_plan === 'pro' && !log.old_expires_at
                      ? 'Бессрочно'
                      : formatDate(log.old_expires_at)}</p>
                    <p>Стало: {log.new_plan === 'pro' && !log.new_expires_at
                      ? 'Бессрочно'
                      : formatDate(log.new_expires_at)}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
