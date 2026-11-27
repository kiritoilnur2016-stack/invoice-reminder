'use client'

import { createClient } from '@/supabase-clients/client'
import { useEffect, useState } from 'react'
import { sendReminderEmail } from './actions'

export default function DashboardPage() {
  const [invoices, setInvoices] = useState<any[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const supabase = createClient()

  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState('')

  const fetchInvoices = async () => {
    const { data } = await supabase.from('invoices').select('*').order('created_at', { ascending: false })
    if (data) setInvoices(data)
  }

  useEffect(() => {
    fetchInvoices()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return alert('Вы не авторизованы')

    const { error } = await supabase.from('invoices').insert({
      user_id: user.id,
      client_name: clientName,
      client_email: clientEmail,
      amount: parseFloat(amount),
      due_date: dueDate,
    })

    if (error) {
      alert('Ошибка: ' + error.message)
    } else {
      setIsFormOpen(false)
      setClientName(''); setClientEmail(''); setAmount(''); setDueDate('')
      fetchInvoices()
    }
  }

  const handleMarkAsPaid = async (id: string) => {
    const { error } = await supabase.from('invoices').update({ status: 'paid' }).eq('id', id)
    if (error) {
      alert('Ошибка: ' + error.message)
    } else {
      fetchInvoices()
    }
  }

  const handleSendReminder = async (inv: any) => {
    if (!inv.client_email) {
      return alert('У этого клиента не указан Email!')
    }

    try {
      alert('Отправляем письмо... Пожалуйста, подождите.')

      const result = await sendReminderEmail(inv.client_email, inv.client_name, inv.amount, inv.due_date)

      if (result.success) {
        alert('Напоминание успешно отправлено на ' + inv.client_email)
      } else {
        alert('Ошибка при отправке: ' + result.error)
      }
    } catch (error: any) {
      alert('Критическая ошибка: ' + error.message)
    }
  }

  return (
    <div className="p-10 max-w-4xl mx-auto font-sans">
      <h1 className="text-3xl font-bold mb-2">Счета</h1>
      <p className="text-gray-500 mb-6">Создавайте счета и следите за сроками оплаты.</p>

      <button
        onClick={() => setIsFormOpen(!isFormOpen)}
        className="bg-black text-white px-6 py-2 rounded-md font-medium mb-6 hover:bg-gray-800"
      >
        {isFormOpen ? 'Отменить' : '+ Создать новый счет'}
      </button>

      {isFormOpen && (
        <form onSubmit={handleSave} className="border p-6 rounded-lg mb-8 space-y-4 shadow-sm">
          <div>
            <label className="block text-sm font-medium mb-1">Имя клиента</label>
            <input required value={clientName} onChange={e => setClientName(e.target.value)} className="w-full border p-2 rounded" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email клиента</label>
            <input type="email" value={clientEmail} onChange={e => setClientEmail(e.target.value)} className="w-full border p-2 rounded" />
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">Сумма</label>
              <input required type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full border p-2 rounded" />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">Дата оплаты</label>
              <input required type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full border p-2 rounded" />
            </div>
          </div>
          <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-md font-medium">Сохранить</button>
        </form>
      )}

      <div className="border rounded-lg p-6 bg-gray-50">
        <h2 className="text-lg font-semibold mb-4">Существующие счета</h2>

        {invoices.length === 0 ? (
          <p className="text-gray-500">Счетов пока нет.</p>
        ) : (
          <ul className="space-y-3">
            {invoices.map((inv) => (
              <li key={inv.id} className="p-4 bg-white border rounded-md flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <p className="font-medium">{inv.client_name}</p>
                  <p className="text-sm text-gray-500">{inv.client_email} • До: {inv.due_date}</p>
                </div>

                <div className="flex items-center gap-3">
                  <p className="font-bold whitespace-nowrap">{inv.amount} ₽</p>

                  {inv.status !== 'paid' ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-700 whitespace-nowrap">Ожидает</span>

                      <button
                        onClick={() => handleSendReminder(inv)}
                        className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 whitespace-nowrap"
                      >
                        Напомнить
                      </button>

                      <button
                        onClick={() => handleMarkAsPaid(inv.id)}
                        className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 whitespace-nowrap"
                      >
                        Оплачено
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-700 whitespace-nowrap">Оплачен</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}