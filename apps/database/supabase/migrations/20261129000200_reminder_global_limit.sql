BEGIN;

CREATE FUNCTION public.check_reminder_global_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_now timestamptz;
    v_daily bigint;
    v_monthly bigint;
BEGIN
    PERFORM pg_catalog.pg_advisory_xact_lock(
        842901761::bigint
    );

    v_now := clock_timestamp();

    SELECT count(*)
    INTO v_daily
    FROM public.reminder_attempts
    WHERE created_at > v_now - interval '24 hours';

    IF v_daily >= 50 THEN
        RAISE EXCEPTION 'GLOBAL_DAILY_LIMIT';
    END IF;

    SELECT count(*)
    INTO v_monthly
    FROM public.reminder_attempts
    WHERE created_at > v_now - interval '30 days';

    IF v_monthly >= 1000 THEN
        RAISE EXCEPTION 'GLOBAL_MONTHLY_LIMIT';
    END IF;

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION
public.check_reminder_global_limit()
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
public.check_reminder_global_limit()
TO service_role;

CREATE INDEX reminder_attempts_created_at_idx
ON public.reminder_attempts (created_at);

CREATE TRIGGER enforce_reminder_global_limit
BEFORE INSERT ON public.reminder_attempts
FOR EACH ROW
EXECUTE FUNCTION public.check_reminder_global_limit();

COMMIT;