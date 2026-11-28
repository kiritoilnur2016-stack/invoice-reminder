import 'server-only';

import { Resend } from 'resend';

type ReminderInvoice = {
  client_name: string;
  client_email: string;
  amount: number;
  due_date: string;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  })[char] ?? char);
}

export async function deliverReminder(
  invoice: ReminderInvoice
) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error('Не настроен RESEND_API_KEY');
  }

  const resend = new Resend(apiKey);

  const dueDate = new Date(
    `${invoice.due_date}T00:00:00Z`
  ).toLocaleDateString('ru-RU', {
    timeZone: 'UTC',
  });

  const amount = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
  }).format(Number(invoice.amount));

  return resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL ||
      'PayFlow <onboarding@resend.dev>',
    to: [invoice.client_email],
    subject: 'Напоминание об оплате счёта — PayFlow',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px;">
        <h2>Здравствуйте, ${escapeHtml(invoice.client_name)}!</h2>
        <p>Напоминаем вам о необходимости оплаты счёта.</p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 12px;">
          <p>Сумма: <strong>${amount}</strong></p>
          <p>Срок оплаты: <strong>${dueDate}</strong></p>
        </div>
        <p>Будем благодарны за своевременную оплату.</p>
        <p>С уважением,<br>Команда PayFlow</p>
      </div>
    `,
  });
}