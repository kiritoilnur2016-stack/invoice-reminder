import { timingSafeEqual } from 'node:crypto';
import { deliverReminder } from '@/lib/reminder-email';
import { createSupabaseAdminClient } from '@/supabase-clients/admin';

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;

  if (!secret) {
    return Response.json(
      { error: 'Cron is not configured' },
      { status: 503 }
    );
  }

  const authorization =
    request.headers.get('authorization') ?? '';

  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(authorization);

  if (
    expected.length !== received.length ||
    !timingSafeEqual(expected, received)
  ) {
    return Response.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  const headers = { 'Cache-Control': 'no-store' };

  try {
    const admin = createSupabaseAdminClient();

    const today = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/Moscow',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());

    const enabled =
      process.env.AUTOMATIC_REMINDERS_ENABLED === 'true';

    const testRecipient =
      process.env.AUTOMATIC_REMINDERS_TEST_EMAIL?.trim();

    const cutoff = new Date(
      Date.now() - 3 * 24 * 60 * 60 * 1000
    ).toISOString();

    let query = admin
      .from('invoices')
      .select('id, user_id')
      .eq('status', 'unpaid')
      .eq('auto_reminder_enabled', true)
      .lt('due_date', today)
      .not('client_email', 'is', null)
      .neq('client_email', '')
      .or(
        `last_reminded_at.is.null,last_reminded_at.lte.${cutoff}`
      )
      .order('last_reminded_at', {
        ascending: true,
        nullsFirst: true,
      })
      .order('id')
      .limit(50);

    if (testRecipient) {
      query = query.eq('client_email', testRecipient);
    }

    const { data: candidates, error } = await query;

    if (error) {
      throw error;
    }

    if (!enabled) {
      return Response.json({
        success: true,
        mode: 'dry-run',
        date: today,
        overdueCandidates: candidates.length,
        sent: 0,
      }, { headers });
    }

    if (
      !process.env.RESEND_API_KEY ||
      (!process.env.RESEND_FROM_EMAIL && !testRecipient)
    ) {
      return Response.json(
        { error: 'Email sender is not configured' },
        { status: 503, headers }
      );
    }

    let sent = 0;
    let skipped = 0;
    let failed = 0;
    let warnings = 0;
    let reserved = 0;
    let limitReached = false;

    for (const candidate of candidates) {
      if (reserved >= 10) break;

      try {
        const { data: reservation, error: reserveError } =
          await admin.rpc('reserve_reminder', {
            p_invoice_id: candidate.id,
            p_user_id: candidate.user_id,
            p_mode: 'automatic',
          });

        if (reserveError) {
          if (
            reserveError.message.includes('GLOBAL_DAILY_LIMIT') ||
            reserveError.message.includes('GLOBAL_MONTHLY_LIMIT')
          ) {
            limitReached = true;
            break;
          }

          throw reserveError;
        }

        if (reservation !== 'ok') {
          skipped++;
          continue;
        }

        reserved++;

        const { data: invoice, error: invoiceError } =
          await admin
            .from('invoices')
            .select(
              'id, user_id, client_name, client_email, amount, due_date, status, auto_reminder_enabled'
            )
            .eq('id', candidate.id)
            .eq('user_id', candidate.user_id)
            .maybeSingle();

        if (invoiceError) throw invoiceError;

        if (
          !invoice ||
          invoice.status !== 'unpaid' ||
          !invoice.auto_reminder_enabled ||
          !invoice.client_email?.trim() ||
          invoice.due_date >= today ||
          (testRecipient &&
            invoice.client_email !== testRecipient)
        ) {
          skipped++;
          continue;
        }

        const { data: emailData, error: emailError } =
          await deliverReminder({
            client_name: invoice.client_name,
            client_email: invoice.client_email,
            amount: invoice.amount,
            due_date: invoice.due_date,
          });

        if (emailError) {
          failed++;

          const { error: logError } = await admin
            .from('invoice_reminders')
            .insert({
              invoice_id: invoice.id,
              user_id: invoice.user_id,
              recipient_email: invoice.client_email,
              status: 'failed',
              error_message: emailError.message,
            });

          if (logError) warnings++;

          continue;
        }

        sent++;

        const sentAt = new Date().toISOString();

        const { error: updateError } = await admin
          .from('invoices')
          .update({ last_reminded_at: sentAt })
          .eq('id', invoice.id)
          .eq('user_id', invoice.user_id);

        const { error: logError } = await admin
          .from('invoice_reminders')
          .insert({
            invoice_id: invoice.id,
            user_id: invoice.user_id,
            recipient_email: invoice.client_email,
            status: 'sent',
            resend_id: emailData?.id ?? null,
            sent_at: sentAt,
          });

        if (logError || updateError) {
          warnings++;
          console.error('Reminder persistence failed');
        }

      } catch {
        failed++;
        console.error('Automatic reminder processing failed');
      }
    }

    return Response.json({
      success: true,
      mode: testRecipient ? 'test' : 'automatic',
      date: today,
      overdueCandidates: candidates.length,
      reserved,
      sent,
      skipped,
      failed,
      warnings,
      limitReached,
    }, { headers });

  } catch {
    console.error('Cron execution failed');

    return Response.json(
      { error: 'Cron execution failed' },
      { status: 500, headers }
    );
  }
}