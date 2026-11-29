'use client'

import { useState, useEffect, type FormEvent } from 'react'
import Link from 'next/link'
import { Pencil, Trash2, Undo2, RotateCcw, FileText } from 'lucide-react'

type Invoice = {
  id: string
  client: string
  amount: number
  due: string
  paid: boolean
  auto: boolean
  history: string[]
}

const clients = [
  { name: 'Студия Вектор', email: 'vector@example.com' },
  { name: 'Агентство Спектр', email: 'spectr@example.com' },
  { name: 'Компания Горизонт', email: 'horizon@example.com' },
  { name: 'Дизайн Бюро', email: 'design@example.com' },
  { name: 'Проект Альфа', email: 'alpha@example.com' }
]

function dateOffset(days = 0) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function initialInvoices(): Invoice[] {
  return [
    { id: '1', client: clients[0].name, amount: 85000, due: dateOffset(-12), paid: true, auto: false, history: [] },
    { id: '2', client: clients[1].name, amount: 45000, due: dateOffset(-5), paid: false, auto: true, history: [] },
    { id: '3', client: clients[2].name, amount: 120000, due: dateOffset(10), paid: false, auto: false, history: [] },
    { id: '4', client: clients[3].name, amount: 65000, due: dateOffset(-8), paid: true, auto: false, history: [] },
    { id: '5', client: clients[4].name, amount: 35000, due: dateOffset(-3), paid: false, auto: false, history: [] }
  ]
}

const money = (n: number) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 2
  }).format(n)

const status = (i: Invoice, today: string) =>
  i.paid ? 'paid' : i.due < today ? 'overdue' : 'pending'

const labels = {
  paid: 'Оплачен',
  overdue: 'Просрочен',
  pending: 'Ожидается'
}

const colors = {
  paid: 'bg-emerald-500/10 text-emerald-300',
  overdue: 'bg-red-500/10 text-red-300',
  pending: 'bg-amber-500/10 text-amber-300'
}

const panel = 'rounded-2xl border border-white/10 bg-[#141c19] p-5'
const field = 'w-full rounded-xl border border-white/15 bg-[#101816] px-4 py-3 text-white outline-none focus:border-emerald-400'
const primary = 'rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-[#071b13] hover:bg-emerald-300 disabled:opacity-50'
const secondary = 'rounded-lg border border-white/15 px-3 py-2 text-sm text-white hover:bg-white/10 disabled:opacity-50'

export default function DemoPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [today, setToday] = useState('')
  const [plan, setPlan] = useState<'free' | 'pro'>('pro')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [notice, setNotice] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [client, setClient] = useState('')
  const [amount, setAmount] = useState('')
  const [due, setDue] = useState('')
  const [historyId, setHistoryId] = useState<string | null>(null)

  useEffect(() => {
    setToday(dateOffset())
    setInvoices(initialInvoices())
  }, [])

  const unpaid = invoices.filter(i => !i.paid).length
  const total = invoices.reduce((s, i) => s + i.amount, 0)
  const received = invoices.filter(i => i.paid).reduce((s, i) => s + i.amount, 0)
  const outstanding = total - received
  const overdue = invoices.filter(i => status(i, today) === 'overdue').reduce((s, i) => s + i.amount, 0)
  const percent = total ? Math.round(received / total * 100) : 0

  const visible = invoices.filter(i =>
    (filter === 'all' || status(i, today) === filter) &&
    `${i.client} ${clients.find(c => c.name === i.client)?.email ?? ''}`
      .toLowerCase().includes(query.toLowerCase())
  )

  const historyInvoice = invoices.find(i => i.id === historyId)

  function resetForm() {
    setOpen(false)
    setEditing(null)
    setClient('')
    setAmount('')
    setDue('')
  }

  function resetDemo() {
    setInvoices(initialInvoices())
    setToday(dateOffset())
    setPlan('pro')
    setQuery('')
    setFilter('all')
    setHistoryId(null)
    resetForm()
    setNotice('Демонстрационные данные восстановлены.')
  }

  function edit(i: Invoice) {
    setEditing(i.id)
    setClient(i.client)
    setAmount(String(i.amount))
    setDue(i.due)
    setOpen(true)
    setNotice('')
  }

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const value = Number(amount)

    if (!client || !due || !Number.isFinite(value) || value <= 0) {
      setNotice('Заполните все поля корректно.')
      return
    }

    if (!editing && plan === 'free' && unpaid >= 5) {
      setNotice('Лимит Free: 5 неоплаченных счетов.')
      return
    }

    if (editing) {
      setInvoices(prev => prev.map(i =>
        i.id === editing ? { ...i, client, amount: value, due } : i
      ))
    } else {
      setInvoices(prev => [
        {
          id: crypto.randomUUID(),
          client,
          amount: value,
          due,
          paid: false,
          auto: false,
          history: []
        },
        ...prev
      ])
    }

    setNotice(editing ? 'Счёт обновлён.' : 'Счёт создан.')
    resetForm()
  }

  function togglePaid(i: Invoice) {
    if (i.paid && plan === 'free' && unpaid >= 5) {
      setNotice('Лимит Free: 5 неоплаченных счетов.')
      return
    }

    setInvoices(prev => prev.map(x =>
      x.id === i.id ? { ...x, paid: !x.paid } : x
    ))

    setNotice(i.paid ? 'Оплата отменена.' : 'Оплата отмечена.')
  }

  function remove(i: Invoice) {
    if (!window.confirm(`Удалить счёт клиента ${i.client}?`)) return

    setInvoices(prev => prev.filter(x => x.id !== i.id))

    if (editing === i.id) resetForm()
    if (historyId === i.id) setHistoryId(null)

    setNotice('Счёт удалён.')
  }

  function remind(i: Invoice) {
    if (plan !== 'pro') {
      setNotice('Напоминания доступны на тарифе Pro.')
      return
    }

    if (i.paid) return

    const stamp = new Date().toLocaleString('ru-RU')

    setInvoices(prev => prev.map(x =>
      x.id === i.id
        ? { ...x, history: [stamp, ...x.history] }
        : x
    ))

    setNotice('Демо: отправка напоминания имитирована. Реальное письмо не отправлено.')
  }

  function toggleAuto(i: Invoice) {
    if (!i.auto && plan !== 'pro') {
      setNotice('Автоматические напоминания доступны на тарифе Pro.')
      return
    }

    if (!i.auto && i.paid) return

    setInvoices(prev => prev.map(x =>
      x.id === i.id ? { ...x, auto: !x.auto } : x
    ))

    setNotice(i.auto ? 'Автонапоминания выключены.' : 'Демо: автонапоминания включены.')
  }

  function exportCsv() {
    const escapeCell = (value: string) => {
      const safe = /^[\s\uFEFF]*[=+\-@\t\r\n]/.test(value)
        ? "'" + value
        : value
      return '"' + safe.replace(/"/g, '""') + '"'
    }

    const rows = [
      ['Клиент', 'Email', 'Срок оплаты', 'Сумма (RUB)', 'Статус', 'Автонапоминания'],
      ...visible.map(i => [
        i.client,
        clients.find(c => c.name === i.client)?.email ?? '',
        i.due,
        i.amount.toFixed(2).replace('.', ','),
        labels[status(i, today)],
        i.auto ? 'Включены' : 'Выключены'
      ])
    ]

    const csv = '\uFEFF' + rows.map(row =>
      row.map(escapeCell).join(';')
    ).join('\r\n')

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    )

    const link = document.createElement('a')
    link.href = url
    link.download = 'PayFlow-demo.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()

    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function actions(i: Invoice) {
    return (
      <div className="flex flex-wrap gap-2">
        {!i.paid && (
          <button className={secondary} onClick={() => remind(i)}>
            Напомнить
          </button>
        )}

        <button
          className={secondary}
          aria-label={i.paid ? 'Отменить оплату' : 'Отметить оплату'}
          onClick={() => togglePaid(i)}
        >
          {i.paid ? <Undo2 size={16} /> : 'Оплачено'}
        </button>

        <button
          role="switch"
          aria-checked={i.auto}
          disabled={i.paid && !i.auto}
          className={secondary + (i.auto ? ' border-emerald-400/40 text-emerald-300' : '')}
          onClick={() => toggleAuto(i)}
        >
          Авто: {i.auto ? 'вкл' : 'выкл'}
        </button>

        <button className={secondary} onClick={() => setHistoryId(i.id)}>
          История
        </button>

        <button className={secondary} aria-label="Редактировать" onClick={() => edit(i)}>
          <Pencil size={16} />
        </button>

        <button className={secondary + ' text-red-300'} aria-label="Удалить" onClick={() => remove(i)}>
          <Trash2 size={16} />
        </button>
      </div>
    )
  }

  return (
    <main className="dark min-h-screen bg-[#0b100f] p-4 text-white sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <FileText className="text-emerald-400" />
            PayFlow
          </Link>

          <div className="flex flex-wrap gap-2">
            <Link href="/" className={secondary}>На главную</Link>
            <Link href="/sign-up" className={primary}>Создать аккаунт</Link>
          </div>
        </div>

        <section className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-5">
          <p className="text-xs font-bold tracking-widest text-emerald-400">
            PAYFLOW / LIVE DEMO
          </p>

          <h1 className="mt-3 text-3xl font-bold">
            Попробуйте PayFlow
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Интерактивная демонстрация без регистрации.
            Все данные вымышлены. Письма не отправляются,
            платежи не проводятся, изменения сбрасываются при перезагрузке.
          </p>

          <button className={secondary + ' mt-4 inline-flex items-center gap-2'} onClick={resetDemo}>
            <RotateCcw size={16} />
            Сбросить демо
          </button>
        </section>

        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">Обзор финансов</h2>
            <p className="mt-2 text-sm text-slate-400">
              Управляйте счетами и контролируйте поступления.
            </p>
          </div>

          <button className={primary} onClick={() => {
            if (open) resetForm()
            else {
              setDue(dateOffset(7))
              setOpen(true)
            }
          }}>
            {open ? 'Закрыть форму' : '+ Новый счёт'}
          </button>
        </header>

        <section className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-emerald-400">
                ДЕМОНСТРАЦИЯ ТАРИФА
              </p>
              <h2 className="mt-2 text-xl font-bold">
                {plan === 'pro' ? 'PayFlow Pro' : 'Бесплатный тариф'}
              </h2>
            </div>

            <div className="flex gap-2">
              {(['free', 'pro'] as const).map(p => (
                <button
                  key={p}
                  aria-pressed={plan === p}
                  className={plan === p ? primary : secondary}
                  onClick={() => {
                    setPlan(p)
                    setNotice(`Демо: выбран тариф ${p.toUpperCase()}.`)
                  }}
                >
                  {p.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-300">
            Неоплаченные счета: {unpaid}{plan === 'free' ? ' из 5' : ''}
          </p>

          {plan === 'free' ? (
            <>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-emerald-400" style={{ width: `${Math.min(100, unpaid / 5 * 100)}%` }} />
              </div>
              <p className="mt-3 text-sm text-slate-400">
                Доступно ещё счетов: {Math.max(0, 5 - unpaid)}
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-emerald-400">
              Безлимитные счета, ручные и автоматические напоминания.
            </p>
          )}

          <p className="mt-4 border-t border-white/10 pt-4 text-sm text-slate-400">
            Free — бесплатно. Pro — 490 ₽ / месяц. Переключение в демо бесплатно.
          </p>
        </section>

        {notice && (
          <div role="status" className="flex items-start justify-between gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 text-sm text-emerald-300">
            {notice}
            <button aria-label="Закрыть уведомление" onClick={() => setNotice('')}>×</button>
          </div>
        )}

        <section className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Выставлено', value: total, color: 'text-white' },
            { label: 'Оплачено', value: received, color: 'text-emerald-400' },
            { label: 'Ожидается всего', value: outstanding, color: 'text-amber-300' },
            { label: 'Из них просрочено', value: overdue, color: 'text-red-400' }
          ].map(c => (
            <div key={c.label} className={panel + ' min-w-0'}>
              <p className="text-sm text-slate-400">{c.label}</p>
              <p className={`mt-3 break-words text-lg font-bold sm:text-2xl ${c.color}`}>
                {money(c.value)}
              </p>
              <p className="mt-2 text-xs text-slate-400">За всё время</p>
            </div>
          ))}
        </section>

        <section className={panel}>
          <div className="flex justify-between gap-3">
            <h2 className="font-semibold">Доля оплаченных счетов по сумме</h2>
            <span className="text-emerald-400">{percent}%</span>
          </div>

          <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${percent}%` }} />
          </div>
        </section>

        {open && (
          <form onSubmit={save} className={panel + ' space-y-5'}>
            <h2 className="text-xl font-bold">
              {editing ? 'Редактирование счёта' : 'Новый счёт'}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm">
                Клиент
                <select className={field} required value={client} onChange={e => setClient(e.target.value)}>
                  <option value="">Выберите клиента</option>
                  {clients.map(c => <option key={c.name}>{c.name}</option>)}
                </select>
              </label>

              <label className="space-y-2 text-sm">
                Email клиента
                <input className={field} readOnly value={clients.find(c => c.name === client)?.email ?? ''} />
              </label>

              <label className="space-y-2 text-sm">
                Сумма, ₽
                <input className={field} type="number" min="0.01" max="1000000000" step="0.01" required value={amount} onChange={e => setAmount(e.target.value)} />
              </label>

              <label className="space-y-2 text-sm">
                Срок оплаты
                <input className={field} type="date" required value={due} onChange={e => setDue(e.target.value)} />
              </label>
            </div>

            <div className="flex flex-wrap gap-3">
              <button type="submit" className={primary}>Сохранить счёт</button>
              <button type="button" className={secondary} onClick={resetForm}>Отмена</button>
            </div>
          </form>
        )}

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#141c19]">
          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <h2 className="text-xl font-bold">
              Счета <span className="text-sm text-slate-400">{invoices.length}</span>
            </h2>

            <div className="flex flex-wrap gap-2">
              <input className={field + ' sm:w-52'} aria-label="Поиск клиента" placeholder="Поиск клиента..." value={query} onChange={e => setQuery(e.target.value)} />

              <select className={field + ' sm:w-44'} aria-label="Статус счёта" value={filter} onChange={e => setFilter(e.target.value)}>
                <option value="all">Все статусы</option>
                <option value="paid">Оплаченные</option>
                <option value="pending">Ожидаются</option>
                <option value="overdue">Просроченные</option>
              </select>

              <button className={secondary} disabled={!visible.length} onClick={exportCsv}>
                Скачать CSV
              </button>
            </div>
          </div>

          {!visible.length && (
            <p className="border-t border-white/10 p-8 text-center text-slate-400">
              Счета не найдены.
            </p>
          )}

          <div className="grid gap-3 p-3 lg:hidden">
            {visible.map(i => (
              <article key={i.id} className="space-y-4 rounded-xl border border-white/10 bg-[#101816] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{i.client}</p>
                    <p className="mt-1 break-all text-xs text-slate-400">
                      {clients.find(c => c.name === i.client)?.email}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs ${colors[status(i, today)]}`}>
                    {labels[status(i, today)]}
                  </span>
                </div>

                <p className="text-2xl font-bold">{money(i.amount)}</p>
                <p className="text-sm text-slate-400">
                  Срок оплаты: {i.due.split('-').reverse().join('.')}
                </p>

                {actions(i)}
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-left text-sm">
              <thead className="border-y border-white/10 text-slate-400">
                <tr>
                  {['Клиент', 'Срок оплаты', 'Сумма', 'Статус', 'Действия'].map(h => (
                    <th key={h} className="px-5 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {visible.map(i => (
                  <tr key={i.id} className="border-b border-white/5">
                    <td className="px-5 py-4">
                      <p className="font-medium">{i.client}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        {clients.find(c => c.name === i.client)?.email}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {i.due.split('-').reverse().join('.')}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold">
                      {money(i.amount)}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs ${colors[status(i, today)]}`}>
                        {labels[status(i, today)]}
                      </span>
                    </td>

                    <td className="px-5 py-4">{actions(i)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={panel}>
          <h2 className="text-xl font-bold">Клиенты</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {clients.map(c => (
              <div key={c.name} className="rounded-xl border border-white/10 bg-[#101816] p-4">
                <p className="font-semibold">{c.name}</p>
                <p className="mt-1 break-all text-sm text-slate-400">{c.email}</p>
                <p className="mt-3 text-sm text-emerald-400">
                  Счетов: {invoices.filter(i => i.client === c.name).length}
                </p>
              </div>
            ))}
          </div>
        </section>

        {historyInvoice && (
          <section className={panel} role="region" aria-label="История напоминаний">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold">История напоминаний</h2>
              <button className={secondary} onClick={() => setHistoryId(null)}>Закрыть</button>
            </div>

            <p className="mt-2 text-slate-400">{historyInvoice.client}</p>

            {historyInvoice.history.length ? (
              <div className="mt-4 space-y-2">
                {historyInvoice.history.map((h, index) => (
                  <div key={`${h}-${index}`} className="rounded-xl border border-white/10 p-4">
                    <p className="text-emerald-400">Демо: отправка имитирована</p>
                    <p className="mt-1 text-sm text-slate-400">{h}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-slate-400">История пока пуста.</p>
            )}
          </section>
        )}

        <section className="rounded-2xl border border-emerald-400/20 bg-[#141c19] p-8 text-center">
          <h2 className="text-2xl font-bold">Готовы управлять своими финансами?</h2>
          <p className="mt-3 text-slate-400">Начните пользоваться PayFlow бесплатно.</p>
          <Link href="/sign-up" className={primary + ' mt-5 inline-block'}>
            Начать бесплатно
          </Link>
        </section>

      </div>
    </main>
  )
}
