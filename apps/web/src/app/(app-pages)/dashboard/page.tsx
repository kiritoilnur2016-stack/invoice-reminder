
'use client'

import { createClient } from '@/supabase-clients/client'
import { useCallback, useEffect, useState, useRef, type FormEvent } from 'react'
import {
  sendReminderEmail,
  getInvoiceReminderHistory
} from './actions'
import { Pencil, Trash2, Undo2 } from 'lucide-react'
import Link from 'next/link'

type Client = {
  id: string
  name: string
  email: string | null
}

type Invoice = {
  id: string
  client_id: string | null
  client_name: string
  client_email: string | null
  amount: number
  due_date: string
  status: string | null
  auto_reminder_enabled: boolean
  last_reminded_at: string | null
}
type Reminder = {
  id: string
  recipient_email: string
  status: string
  resend_id: string | null
  error_message: string | null
  sent_at: string | null
  created_at: string
}

const money = (n: number) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' }).format(n)
const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}
const status = (i: Invoice) => i.status === 'paid' ? 'paid' : i.due_date < today() ? 'overdue' : 'pending'
const formatDate = (value: string) => value.slice(0,10).split('-').reverse().join('.')
const formatReminderDate = (value: string) =>
  new Date(value).toLocaleString('ru-RU', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
const labels = { paid: 'Оплачен', overdue: 'Просрочен', pending: 'Ожидается' }
const field = 'w-full rounded-xl border border-white/15 bg-[#101816] px-4 py-3 text-white outline-none focus:border-emerald-400'
const primary = 'rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-[#071b13] hover:bg-emerald-300 disabled:opacity-50'
const secondary = 'rounded-lg border border-white/15 px-3 py-2 text-sm text-white hover:bg-white/10 disabled:opacity-50'

export default function DashboardPage() {
  const [supabase] = useState(createClient)
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [selectedClientId, setSelectedClientId] = useState('')
  const [loading, setLoading] = useState(true)
  const [plan, setPlan] = useState<'free' | 'pro' | null>(null)
  const [unpaidCount, setUnpaidCount] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const lock = useRef(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [amount, setAmount] = useState('')
  const [due, setDue] = useState('')
const [historyInvoice, setHistoryInvoice] = useState<Invoice | null>(null)
const [reminders, setReminders] = useState<Reminder[]>([])
const [historyLoading, setHistoryLoading] = useState(false)
const [historyError, setHistoryError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser()

      if (authError || !user) {
        throw new Error('Не удалось подтвердить авторизацию')
      }

      const [invoiceResult, clientResult, planResult, countResult] = await Promise.all([
        supabase
          .from('invoices')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),

        supabase
          .from('clients')
          .select('id, name, email')
          .eq('user_id', user.id)
          .order('name'),

        supabase.rpc('get_effective_plan', {
          p_user_id: user.id
        }),

        supabase
          .from('invoices')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('status', 'unpaid')
      ])

      if (invoiceResult.error) throw invoiceResult.error
      if (clientResult.error) throw clientResult.error
      if (planResult.error) throw planResult.error
      if (countResult.error) throw countResult.error

      if (planResult.data !== 'free' && planResult.data !== 'pro') {
        throw new Error('Не удалось определить тариф')
      }

      setPlan(planResult.data)
      setUnpaidCount(countResult.count)

      setInvoices((invoiceResult.data ?? []) as Invoice[])
      setClients((clientResult.data ?? []) as Client[])

    } catch (e) {
      setError(getPayFlowError(e, 'Не удалось загрузить данные'))
    } finally {
      setLoading(false)
    }
  }, [supabase])

  useEffect(() => {
    void refresh()
  }, [refresh])

  function resetForm() {
    setEditing(null)
    setSelectedClientId('')
    setAmount('')
    setDue('')
    setOpen(false)
  }

  function edit(i: Invoice) {
    const matchingClient = clients.find(c =>
      c.id === i.client_id ||
      (!i.client_id && c.name === i.client_name && c.email === i.client_email)
    )

    setEditing(i.id)
    setSelectedClientId(matchingClient?.id ?? '')
    setAmount(String(i.amount))
    setDue(i.due_date.slice(0, 10))
    setOpen(true)
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (lock.current) return

    lock.current = true
    setError('')
    setNotice('')
    setBusy('save')

    try {
      const selectedClient = clients.find(c => c.id === selectedClientId)

      if (!selectedClient) {
        throw new Error('Выберите клиента из списка')
      }

      if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        throw new Error('Укажите положительную сумму')
      }

      if (!due) {
        throw new Error('Укажите срок оплаты')
      }

      const { data: { user } } = await supabase.auth.getUser()

      if (!user) throw new Error('Войдите в аккаунт')

      if (!editing && plan === 'free' && unpaidCount !== null && unpaidCount >= 5) {
        throw new Error('Достигнут лимит бесплатного тарифа: 5 неоплаченных счетов.')
      }

      const values = {
        client_id: selectedClient.id,
        client_name: selectedClient.name,
        client_email: selectedClient.email,
        amount: Number(amount),
        due_date: due
      }

      const { error } = editing
        ? await supabase
            .from('invoices')
            .update(values)
            .eq('id', editing)
            .eq('user_id', user.id)
            .select('id')
            .single()
        : await supabase
            .from('invoices')
            .insert({ ...values, user_id: user.id })

      if (error) throw error

      setNotice(editing ? 'Счёт обновлён' : 'Счёт создан')
      resetForm()
      await refresh()

    } catch (e) {
      setError(getPayFlowError(e, 'Не удалось сохранить счёт'))
    } finally {
      lock.current = false
      setBusy('')
    }
  }

  async function paid(i: Invoice) {
    if (lock.current) return

    lock.current = true
    setBusy(i.id)
    setError('')
    setNotice('')

    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) throw new Error('Войдите в аккаунт')

      const { error } = await supabase
        .from('invoices')
        .update({ status: i.status === 'paid' ? 'unpaid' : 'paid' })
        .eq('id', i.id)
        .eq('user_id', user.id)
        .select('id')
        .single()

      if (error) throw error

      setNotice(i.status === 'paid' ? 'Отметка об оплате отменена' : 'Оплата отмечена')
      await refresh()

    } catch (e) {
      setError(getPayFlowError(e, 'Не удалось обновить счёт'))
    } finally {
      lock.current = false
      setBusy('')
    }
  }

  async function remove(i: Invoice) {
    if (lock.current || !window.confirm(`Удалить счёт клиента ${i.client_name}?`)) return

    lock.current = true
    setBusy(i.id)
    setError('')
    setNotice('')

    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) throw new Error('Войдите в аккаунт')

      const { error } = await supabase
        .from('invoices')
        .delete()
        .eq('id', i.id)
        .eq('user_id', user.id)
        .select('id')
        .single()

      if (error) throw error

      if (editing === i.id) resetForm()

      setNotice('Счёт удалён')
      await refresh()

    } catch (e) {
      setError(getPayFlowError(e, 'Не удалось удалить счёт'))
    } finally {
      lock.current = false
      setBusy('')
    }
  }

  async function toggleAutoReminder(i: Invoice) {
    if (lock.current) return

    const enabled = !i.auto_reminder_enabled

    if (enabled && plan !== 'pro') {
      setNotice('')
      setError('Автоматические напоминания доступны на тарифе Pro.')
      return
    }

    if (enabled && (i.status !== 'unpaid' || !i.client_email?.trim())) return

    lock.current = true
    setBusy(i.id)
    setError('')
    setNotice('')

    try {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser()

      if (authError || !user) {
        throw new Error('Необходимо войти в аккаунт')
      }

      const { error } = await supabase
        .from('invoices')
        .update({ auto_reminder_enabled: enabled })
        .eq('id', i.id)
        .eq('user_id', user.id)
        .select('id')
        .single()

      if (error) throw error

      setNotice(
        enabled
          ? 'Автоматические напоминания включены для счёта'
          : 'Автоматические напоминания отключены'
      )

      await refresh()

    } catch (e) {
      setError(
        getPayFlowError(e, 'Не удалось изменить настройку напоминаний')
      )
    } finally {
      lock.current = false
      setBusy('')
    }
  }

  async function remind(i: Invoice) {
    if (plan !== 'pro') {
      setNotice('')
      setError('Отправка напоминаний доступна на тарифе Pro.')
      return
    }
    if (lock.current || !i.client_email || !window.confirm(`Отправить напоминание на ${i.client_email}?`)) return

    lock.current = true
    setBusy(i.id)
    setError('')
    setNotice('')

    try {
      const result = await sendReminderEmail(i.id)

      if (!result.success) throw new Error(String(result.error ?? 'Ошибка отправки'))

      setNotice('Напоминание отправлено')
await refresh()

    } catch (e) {
      setError(getPayFlowError(e, 'Ошибка отправки'))
    } finally {
      lock.current = false
      setBusy('')
    }
  }

async function showHistory(i: Invoice) {
  setHistoryInvoice(i)
  setReminders([])
  setHistoryError('')
  setHistoryLoading(true)

  try {
    const result = await getInvoiceReminderHistory(i.id)

    if ('error' in result) {
      throw new Error(result.error)
    }

    setReminders(result.reminders as Reminder[])
  } catch (e) {
    setHistoryError(
      getPayFlowError(e, 'Ошибка загрузки истории')
    )
  } finally {
    setHistoryLoading(false)
  }
}



  function exportCsv() {
    if (loading || visible.length === 0) return

    const escapeCell = (value: string | number) => {
      let text = String(value)

      if (typeof value === 'string' && /^[\s\uFEFF]*[=+\-@\t\r\n]/.test(text)) {
        text = "'" + text
      }

      return '"' + text.replace(/"/g, '""') + '"'
    }

    const rows = [
      ['Клиент', 'Email', 'Срок оплаты', 'Сумма (RUB)', 'Статус', 'Автонапоминания'],
      ...visible.map(i => [
        i.client_name,
        i.client_email ?? '',
        formatDate(i.due_date),
        Number(i.amount).toFixed(2).replace('.', ','),
        labels[status(i)],
        i.auto_reminder_enabled ? 'Включены' : 'Выключены'
      ])
    ]

    const csv = '\uFEFF' + rows
      .map(row => row.map(escapeCell).join(';'))
      .join('\r\n')

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;'
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `PayFlow-invoices-${today()}.csv`

    document.body.appendChild(link)
    link.click()
    link.remove()

    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function renderInvoiceActions(i: Invoice) {
    return (
      <div className="flex flex-wrap gap-2">
          {status(i) !== 'paid' && (
            <>
              <button
                type="button"
                className={secondary}
                disabled={!!busy || !i.client_email}
                onClick={() => void remind(i)}
              >
                Напомнить
              </button>

              <button
                type="button"
                className={secondary}
                disabled={!!busy}
                onClick={() => void paid(i)}
              >
                Оплачено
              </button>
            </>
          )}

          <button
            type="button"
            role="switch"
            aria-checked={i.auto_reminder_enabled}
            aria-label="Автоматические напоминания"
            disabled={
              !!busy ||
              (!i.auto_reminder_enabled &&
                (i.status !== 'unpaid' || !i.client_email?.trim()))
            }
            onClick={() => void toggleAutoReminder(i)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs disabled:opacity-50 ${
              i.auto_reminder_enabled
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-white/15 text-slate-400'
            }`}
          >
            <span
              className={`relative h-5 w-9 rounded-full transition-colors ${
                i.auto_reminder_enabled
                  ? 'bg-emerald-500'
                  : 'bg-slate-600'
              }`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
                  i.auto_reminder_enabled
                    ? 'left-[18px]'
                    : 'left-0.5'
                }`}
              />
            </span>
            {i.auto_reminder_enabled ? 'Авто: вкл' : 'Авто: выкл'}
          </button>

          {status(i) === 'paid' && (
            <button
              type="button"
              className={secondary}
              disabled={!!busy}
              title="Отменить оплату"
              onClick={() => void paid(i)}
            >
              <Undo2 size={16} />
            </button>
          )}

          <button
            type="button"
            className={secondary}
            disabled={!!busy}
            onClick={() => void showHistory(i)}
          >
            История
          </button>

          <button
            type="button"
            className={secondary}
            disabled={!!busy}
            title="Редактировать"
            onClick={() => edit(i)}
          >
            <Pencil size={16} />
          </button>

          <button
            type="button"
            className={secondary + ' text-red-300'}
            disabled={!!busy}
            title="Удалить"
            onClick={() => void remove(i)}
          >
            <Trash2 size={16} />
          </button>
        </div>
    )
  }

  const sum = (f: (i: Invoice) => boolean) =>
    invoices.filter(f).reduce((s, i) => s + Number(i.amount), 0)

  const total = sum(() => true)
  const received = sum(i => status(i) === 'paid')
  const outstanding = sum(i => status(i) !== 'paid')
  const overdue = sum(i => status(i) === 'overdue')

  const visible = invoices.filter(i =>
    (filter === 'all' || status(i) === filter) &&
    `${i.client_name} ${i.client_email ?? ''}`.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <main className="min-h-screen bg-[#0b100f] p-4 text-white sm:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-widest text-emerald-400">
              PAYFLOW / ФИНАНСЫ
            </p>
            <h1 className="text-3xl font-bold tracking-tight">Обзор финансов</h1>
            <p className="mt-2 text-sm text-slate-400">
              Управляйте счетами и контролируйте поступления.
            </p>
          </div>

          <button
            className={primary}
            disabled={!!busy}
            onClick={() => {
              if (open) resetForm()
              else {
                setError('')
                setOpen(true)
              }
            }}
          >
            {open ? 'Закрыть форму' : '+ Новый счёт'}
          </button>
        </header>

          <section className="rounded-2xl border border-emerald-400/20 bg-[#141c19] p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                  Ваш тариф
                </p>
                <h2 className="mt-2 text-xl font-bold">
                  {loading || plan === null
                    ? 'Тариф PayFlow'
                    : plan === 'pro'
                      ? 'PayFlow Pro'
                      : 'Бесплатный тариф'}
                </h2>
              </div>

              {plan !== null && !loading && (
                <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  {plan.toUpperCase()}
                </span>
              )}
            </div>

            {loading ? (
              <p className="mt-4 text-sm text-slate-400">
                Загружаем информацию о тарифе...
              </p>
            ) : plan === null || unpaidCount === null ? (
              <p className="mt-4 text-sm text-slate-400">
                Информация о тарифе недоступна.
              </p>
            ) : plan === 'free' ? (
              <>
                <div className="mt-5 flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-300">
                    Неоплаченные счета
                  </span>
                  <span className="font-semibold">
                    {unpaidCount} из 5
                  </span>
                </div>

                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all"
                    style={{
                      width: `${Math.min(100, unpaidCount / 5 * 100)}%`
                    }}
                  />
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Доступно ещё счетов: {Math.max(0, 5 - unpaidCount)}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <div>
                    <p className="font-semibold">PayFlow Pro</p>
                    <p className="mt-1 text-sm text-slate-400">
                      Счета без ограничения количества и email-напоминания
                    </p>
                  </div>

                  <div>
                    <p className="font-bold text-emerald-400">
                      490 ₽ / месяц
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Подключение скоро
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-4 space-y-2 text-sm text-slate-300">
                <p>Неоплаченные счета: {unpaidCount}</p>
                <p className="text-emerald-400">
                  Лимит количества счетов отсутствует
                </p>
                <p>Доступ к ручным и автоматическим напоминаниям</p>
              </div>
            )}
          </section>

        {error && (
          <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-red-300">
            {error}
            <button className="ml-3 underline" onClick={() => {
              setError('')
              void refresh()
            }}>
              Обновить
            </button>
          </div>
        )}

        {notice && (
          <div role="status" className="rounded-xl bg-emerald-500/10 p-4 text-emerald-300">
            {notice}
          </div>
        )}

        <section className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {[
            { label: 'Выставлено', value: total, color: 'text-white' },
            { label: 'Оплачено', value: received, color: 'text-emerald-400' },
            { label: 'Ожидается всего', value: outstanding, color: 'text-amber-300' },
            { label: 'Из них просрочено', value: overdue, color: 'text-red-400' }
          ].map(c => (
            <div key={c.label} className="min-w-0 rounded-2xl border border-white/10 bg-[#141c19] p-4 sm:p-5">
              <p className="text-sm text-slate-400">{c.label}</p>
              <p className={`mt-3 break-words text-lg font-bold tabular-nums sm:text-2xl ${c.color}`}>
                {loading || error && !invoices.length ? '—' : money(c.value)}
              </p>
              <p className="mt-2 text-xs text-slate-400">За всё время</p>
            </div>
          ))}
        </section>

        <section className="min-w-0 rounded-2xl border border-white/10 bg-[#141c19] p-4 sm:p-5">
          <div className="flex justify-between gap-3">
            <h2 className="font-semibold">Доля оплаченных счетов по сумме</h2>
            <span className="text-emerald-400">
              {loading || error && !invoices.length ? '—' : `${total ? Math.round(received / total * 100) : 0}%`}
            </span>
          </div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{ width: `${total ? Math.min(100, received / total * 100) : 0}%` }}
            />
          </div>
        </section>

        {open && (
          <form onSubmit={save} className="space-y-5 rounded-2xl border border-emerald-500/30 bg-[#141c19] p-6">

            <h2 className="text-xl font-semibold">
              {editing ? 'Редактирование счёта' : 'Новый счёт'}
            </h2>

            {clients.length === 0 ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-300">
                Сначала добавьте хотя бы одного клиента.
                <Link href="/dashboard/clients" className="ml-2 underline">
                  Перейти к клиентам
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">

                <label className="space-y-2 text-sm">
                  Клиент
                  <select
                    className={field}
                    required
                    value={selectedClientId}
                    onChange={e => setSelectedClientId(e.target.value)}
                  >
                    <option value="">Выберите клиента</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-2 text-sm">
                  Email клиента
                  <input
                    className={field}
                    value={clients.find(c => c.id === selectedClientId)?.email ?? 'Email не указан'}
                    readOnly
                  />
                </label>

                <label className="space-y-2 text-sm">
                  Сумма, ₽
                  <input
                    className={field}
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                  />
                </label>

                <label className="space-y-2 text-sm">
                  Срок оплаты
                  <input
                    className={field}
                    type="date"
                    required
                    value={due}
                    onChange={e => setDue(e.target.value)}
                  />
                </label>

              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                disabled={!!busy || clients.length === 0}
                className={primary}
                type="submit"
              >
                {busy === 'save' ? 'Сохранение…' : 'Сохранить счёт'}
              </button>

              <button
                type="button"
                disabled={!!busy}
                onClick={resetForm}
                className={secondary}
              >
                Отмена
              </button>
            </div>
          </form>
        )}

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#141c19]">

          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <h2 className="text-xl font-semibold">
              Счета <span className="ml-2 text-sm text-slate-400">{invoices.length}</span>
            </h2>

            <div className="flex flex-wrap gap-2">
              <input
                aria-label="Поиск клиента"
                placeholder="Поиск клиента…"
                className={field + ' sm:w-52'}
                value={query}
                onChange={e => setQuery(e.target.value)}
              />

              <select
                aria-label="Статус счёта"
                className={field + ' sm:w-44'}
                value={filter}
                onChange={e => setFilter(e.target.value)}
              >
                <option value="all">Все статусы</option>
                <option value="paid">Оплаченные</option>
                <option value="pending">Ожидаются</option>
                <option value="overdue">Просроченные</option>
              </select>
              <button
                type="button"
                className={secondary + ' w-full sm:w-auto'}
                disabled={loading || visible.length === 0}
                onClick={exportCsv}
              >
                Скачать CSV
              </button>
            </div>
          </div>

          {loading ? (
            <p className="p-8 text-slate-400">Загрузка счетов…</p>
          ) : visible.length === 0 ? (
            <div className="border-t border-white/10 p-10 text-center text-slate-400">
              {error ? 'Не удалось получить данные.' : invoices.length ? 'По вашему запросу ничего не найдено.' : 'Пока нет счетов. Создайте первый счёт.'}
            </div>
          ) : (
                        <>
              <div className="grid gap-3 border-t border-white/10 p-3 lg:hidden">
                {visible.map(i => (
                  <article
                    key={i.id}
                    className="min-w-0 space-y-4 rounded-xl border border-white/10 bg-[#101816] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-semibold">
                          {i.client_name}
                        </p>
                        <p className="mt-1 break-all text-xs text-slate-400">
                          {i.client_email || 'Email не указан'}
                        </p>
                      </div>

                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${
                        status(i) === 'paid'
                          ? 'bg-emerald-500/10 text-emerald-300'
                          : status(i) === 'overdue'
                            ? 'bg-red-500/10 text-red-300'
                            : 'bg-amber-500/10 text-amber-300'
                      }`}>
                        {labels[status(i)]}
                      </span>
                    </div>

                    <div>
                      <p className="break-words text-2xl font-bold tabular-nums">
                        {money(Number(i.amount))}
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Срок оплаты: {formatDate(i.due_date)}
                      </p>
                    </div>

                    <div className="border-t border-white/10 pt-3">
                      {renderInvoiceActions(i)}
                    </div>
                  </article>
                ))}
              </div>

              <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead className="border-y border-white/10 bg-black/10 text-slate-400">
                  <tr>
                    {['Клиент', 'Срок оплаты', 'Сумма', 'Статус', 'Действия'].map(h => (
                      <th key={h} className="px-5 py-3 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>

                <tbody>
  {visible.map(i => (
    <tr key={i.id} className="border-b border-white/5 last:border-0">
      <td className="px-5 py-4">
        <div className="font-medium">{i.client_name}</div>
        <div className="mt-1 text-xs text-slate-400">
          {i.client_email || 'Email не указан'}
        </div>
      </td>

      <td className="px-5 py-4 whitespace-nowrap">
        {formatDate(i.due_date)}
      </td>

      <td className="px-5 py-4 font-semibold whitespace-nowrap">
        {money(Number(i.amount))}
      </td>

      <td className="px-5 py-4">
        <span className={`rounded-full px-3 py-1 text-xs ${
          status(i) === 'paid'
            ? 'bg-emerald-500/10 text-emerald-300'
            : status(i) === 'overdue'
              ? 'bg-red-500/10 text-red-300'
              : 'bg-amber-500/10 text-amber-300'
        }`}>
          {labels[status(i)]}
        </span>
      </td>

      <td className="px-5 py-4">{renderInvoiceActions(i)}</td>
    </tr>
  ))}
</tbody>
              </table>
            </div>
            </>
          )}
        </section>

        {historyInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#141c19] p-6 shadow-2xl">

              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">
                    История напоминаний
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {historyInvoice.client_name}
                  </p>
                </div>

                <button
                  type="button"
                  className={secondary}
                  onClick={() => setHistoryInvoice(null)}
                >
                  Закрыть
                </button>
              </div>

              {historyLoading ? (
                <p className="py-8 text-center text-slate-400">
                  Загрузка истории...
                </p>
              ) : historyError ? (
                <div className="rounded-xl bg-red-500/10 p-4 text-red-300">
                  {historyError}
                </div>
              ) : reminders.length === 0 ? (
                <p className="py-8 text-center text-slate-400">
                  История напоминаний пока пуста.
                </p>
              ) : (
                <div className="max-h-96 space-y-3 overflow-y-auto">
                  {reminders.map(reminder => (
                    <div
                      key={reminder.id}
                      className="rounded-xl border border-white/10 bg-[#0b100f] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="break-all text-sm text-slate-300">
                          {reminder.recipient_email}
                        </span>

                        <span className={`rounded-full px-3 py-1 text-xs ${
                          reminder.status === 'sent'
                            ? 'bg-emerald-500/10 text-emerald-300'
                            : 'bg-red-500/10 text-red-300'
                        }`}>
                          {reminder.status === 'sent'
                            ? 'Отправлено'
                            : 'Ошибка'}
                        </span>
                      </div>

                      <p className="mt-3 text-xs text-slate-400">
                        Дата: {formatReminderDate(
                          reminder.sent_at ?? reminder.created_at
                        )}
                      </p>

                      {reminder.error_message && (
                        <p className="mt-2 text-sm text-red-300">
                          {reminder.error_message}
                        </p>
                      )}

                      {reminder.resend_id && (
                        <p className="mt-2 break-all text-xs text-slate-500">
                          ID письма: {reminder.resend_id}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </main>
  )
}

function getPayFlowError(error: unknown, fallback: string) {
  const message =
    typeof error === 'object' &&
    error !== null &&
    'message' in error
      ? String(error.message)
      : ''

  if (message.includes('FREE_INVOICE_LIMIT')) {
    return 'На тарифе Free доступно до 5 неоплаченных счетов. Для увеличения лимита необходим Pro.'
  }

  if (message.includes('PRO_REQUIRED_AUTO')) {
    return 'Автоматические напоминания доступны на тарифе Pro.'
  }

  return message || fallback
}
