BEGIN;

CREATE OR REPLACE FUNCTION public.reserve_reminder(
    p_invoice_id uuid,
    p_user_id uuid,
    p_mode text
)
RETURNS text
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_invoice public.invoices%ROWTYPE;
    v_now timestamptz;
    v_count integer;
    v_cooldown interval;
BEGIN
    IF p_mode IS NULL
       OR p_mode NOT IN ('manual', 'automatic') THEN
        RETURN 'invalid_mode';
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            p_user_id::text, 0
        )
    );

    v_now := clock_timestamp();

    SELECT *
    INTO v_invoice
    FROM public.invoices
    WHERE id = p_invoice_id
      AND user_id = p_user_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN 'not_found';
    END IF;

    IF v_invoice.status IS DISTINCT FROM 'unpaid' THEN
        RETURN 'not_unpaid';
    END IF;

    IF v_invoice.client_email IS NULL
       OR trim(v_invoice.client_email) = '' THEN
        RETURN 'no_email';
    END IF;

    IF p_mode = 'automatic' THEN
        IF v_invoice.auto_reminder_enabled IS DISTINCT FROM true THEN
            RETURN 'automatic_disabled';
        END IF;

        IF v_invoice.due_date >=
           (v_now AT TIME ZONE 'Europe/Moscow')::date THEN
            RETURN 'not_overdue';
        END IF;

        v_cooldown := interval '3 days';
    ELSE
        v_cooldown := interval '5 minutes';
    END IF;

    IF v_invoice.last_reminded_at IS NOT NULL
       AND v_invoice.last_reminded_at >
           v_now - v_cooldown THEN
        RETURN 'cooldown';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.reminder_attempts
        WHERE invoice_id = p_invoice_id
          AND user_id = p_user_id
          AND created_at > v_now - v_cooldown
    ) THEN
        RETURN 'cooldown';
    END IF;

    SELECT count(*)
    INTO v_count
    FROM public.reminder_attempts
    WHERE user_id = p_user_id
      AND created_at > v_now - interval '24 hours';

    IF v_count >= 20 THEN
        RETURN 'daily_limit';
    END IF;

    INSERT INTO public.reminder_attempts (
        invoice_id,
        user_id,
        mode,
        created_at
    )
    VALUES (
        p_invoice_id,
        p_user_id,
        p_mode,
        v_now
    );

    RETURN 'ok';
END;
$$;

REVOKE ALL ON FUNCTION public.reserve_reminder(uuid, uuid, text)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.reserve_reminder(uuid, uuid, text)
TO service_role;

COMMIT;