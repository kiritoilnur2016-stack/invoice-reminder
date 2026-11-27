import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

// Создаем Supabase клиент с правами администратора, чтобы видеть счета ВСЕХ пользователей
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Нам понадобится этот ключ (см. ниже)
);

export async function GET(req: Request) {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Ищем неоплаченные счета, у которых дата оплаты сегодня или уже прошла
    const { data: invoices, error } = await supabaseAdmin
      .from('invoices')
      .select('*')
      .eq('status', 'unpaid')
      .lte('due_date', today);

    if (error) throw error;
    if (!invoices || invoices.length === 0) {
      return NextResponse.json({ message: 'Нет счетов для напоминания' });
    }

    let sentCount = 0;

    for (const inv of invoices) {
      // Если письмо уже отправляли сегодня, пропускаем
      if (inv.last_reminded_at && inv.last_reminded_at.startsWith(today)) continue;

      // Отправляем письмо
      if (inv.client_email) {
        await resend.emails.send({
          from: 'Acme <onboarding@resend.dev>',
          to: [inv.client_email],
          subject: 'Автоматическое напоминание об оплате счета',
          html: `
            <div>
              <h2>Здравствуйте, ${inv.client_name}!</h2>
              <p>Напоминаем, что счет на сумму <strong>${inv.amount} руб.</strong> должен быть оплачен до <strong>${inv.due_date}</strong>.</p>
            </div>
          `,
        });

        // Записываем, что напоминание отправлено
        await supabaseAdmin
          .from('invoices')
          .update({ last_reminded_at: new Date().toISOString() })
          .eq('id', inv.id);
          
        sentCount++;
      }
    }

    return NextResponse.json({ success: true, sent: sentCount });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}