
'use server';

import { Resend } from 'resend';
import { createSupabaseAdminClient } from '@/supabase-clients/admin';
import { createSupabaseClient } from '@/supabase-clients/server';

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  })[char] ?? char);
}

export async function sendReminderEmail(invoiceId: string) {
  let supabase: Awaited<ReturnType<typeof createSupabaseClient>>;

  try {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      throw new Error('Не настроен RESEND_API_KEY');
    }

    supabase = await createSupabaseClient();

    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error('Необходимо войти в аккаунт');
    }

    const { data: invoice, error: invoiceError } = await supabase
      .from('invoices')
      .select('id, user_id, client_name, client_email, amount, due_date, status, last_reminded_at')
      .eq('id', invoiceId)
      .eq('user_id', user.id)
      .single();

    if (invoiceError || !invoice) {
      throw new Error('Счёт не найден');
    }

    if (invoice.status === 'paid') {
      throw new Error('Этот счёт уже оплачен');
    }

    if (!invoice.client_email) {
      throw new Error('У клиента не указан Email');
    }

    if (invoice.last_reminded_at) {
      const lastSent = new Date(invoice.last_reminded_at).getTime();

      if (Date.now() - lastSent < 5 * 60 * 1000) {
        throw new Error(
          'Напоминание уже отправлялось. Повторите через 5 минут.'
        );
      }
    }

    const admin = createSupabaseAdminClient();
    const { data: reservation, error: reservationError } =
      await admin.rpc('reserve_reminder', {
        p_invoice_id: invoice.id,
        p_user_id: user.id,
        p_mode: 'manual',
      });

    if (reservationError) {
      throw new Error('Не удалось проверить лимит отправки');
    }

    if (reservation !== 'ok') {
      const messages: Record<string, string> = {
        cooldown: 'Повторите отправку через 5 минут.',
        daily_limit: 'Достигнут лимит: 20 попыток за 24 часа.',
        not_found: 'Счёт не найден.',
        not_unpaid: 'Счёт не является неоплаченным.',
        no_email: 'У клиента не указан Email.',
      };

      throw new Error(
        messages[reservation ?? ''] ||
        'Отправка напоминания недоступна'
      );
    }

    const resend = new Resend(apiKey);

    const dueDate = new Date(
      `${invoice.due_date}T00:00:00`
    ).toLocaleDateString('ru-RU');

    const amount = new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
    }).format(Number(invoice.amount));

    const { data: emailData, error: emailError } =
      await resend.emails.send({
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

    if (emailError) {
      const { error: logError } = await admin
        .from('invoice_reminders')
        .insert({
          invoice_id: invoice.id,
          user_id: user.id,
          recipient_email: invoice.client_email,
          status: 'failed',
          error_message: emailError.message,
        });

      if (logError) {
        throw new Error(
          `Ошибка отправки: ${emailError.message}. Ошибка журнала: ${logError.message}`
        );
      }

      return { error: emailError.message };
    }

    const { error: logError } = await admin
      .from('invoice_reminders')
      .insert({
        invoice_id: invoice.id,
        user_id: user.id,
        recipient_email: invoice.client_email,
        status: 'sent',
        resend_id: emailData?.id ?? null,
        sent_at: new Date().toISOString(),
      });

    if (logError) {
      throw new Error(
        'Письмо отправлено, но история не сохранена: ' +
        logError.message
      );
    }

    const { error: updateError } = await admin
      .from('invoices')
      .update({
        last_reminded_at: new Date().toISOString(),
      })
      .eq('id', invoice.id)
      .eq('user_id', user.id);

    if (updateError) {
      throw new Error(
        'Письмо отправлено, но дата напоминания не обновлена: ' +
        updateError.message
      );
    }

    return { success: true };

  } catch (error) {
    return {
      error: error instanceof Error
        ? error.message
        : 'Не удалось отправить напоминание',
    };
  }
}

export async function getInvoiceReminderHistory(invoiceId: string) {
  try {
    const supabase = await createSupabaseClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error('Необходимо войти в аккаунт');
    }

    const { data, error } = await supabase
      .from('invoice_reminders')
      .select(
        'id, recipient_email, status, resend_id, error_message, sent_at, created_at'
      )
      .eq('invoice_id', invoiceId)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { reminders: data ?? [] };

  } catch (error) {
    return {
      error: error instanceof Error
        ? error.message
        : 'Не удалось получить историю напоминаний',
    };
  }
}

