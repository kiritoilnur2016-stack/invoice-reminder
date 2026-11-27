'use server'

import { Resend } from 'resend';

export async function sendReminderEmail(email: string, clientName: string, amount: number, dueDate: string) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  
  try {
    const { data, error } = await resend.emails.send({
      from: 'Acme <onboarding@resend.dev>', 
      to: [email],
      subject: 'Напоминание об оплате счета',
      html: `
        <div>
          <h2>Здравствуйте, ${clientName}!</h2>
          <p>Напоминаем, что счет на сумму <strong>${amount} руб.</strong> должен быть оплачен до <strong>${dueDate}</strong>.</p>
        </div>
      `,
    });

    if (error) return { error: error.message };
    return { success: true };
  } catch (e: any) {
    return { error: e.message };
  }
}