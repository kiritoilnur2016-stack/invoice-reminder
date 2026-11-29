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
          <table className="w-full text-left text-sm">
            <thead className="text-slate-400">
              <tr>
                <th className="p-4">Дата</th>
                <th className="p-4">Администратор</th>
                <th className="p-4">Пользователь</th>
                <th className="p-4">Действие</th>
                <th className="p-4">Тариф</th>
                <th className="p-4">Срок подписки</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} className="border-t border-white/5">
                  <td className="whitespace-nowrap p-4 text-slate-300">
                    {formatDate(log.created_at)}
                  </td>
                  <td className="p-4">
                    {emails.get(log.admin_user_id) ?? log.admin_user_id}
                  </td>
                  <td className="p-4">
                    {emails.get(log.target_user_id) ?? log.target_user_id}
                  </td>
                  <td className="p-4 text-emerald-400">
                    {actionLabels[log.action] ?? log.action}
                  </td>
                  <td className="whitespace-nowrap p-4">
                    {log.old_plan.toUpperCase()} → {log.new_plan.toUpperCase()}
                  </td>
                  <td className="whitespace-nowrap p-4 text-slate-300">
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
