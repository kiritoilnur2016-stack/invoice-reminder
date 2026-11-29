BEGIN;

ALTER TABLE public.invoices
ALTER COLUMN status SET NOT NULL;

CREATE INDEX IF NOT EXISTS invoices_unpaid_user_idx
ON public.invoices (user_id)
WHERE status = 'unpaid';

CREATE OR REPLACE FUNCTION public.enforce_invoice_plan()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_plan text;
    v_count integer;
    v_check_limit boolean := false;
    v_check_auto boolean := false;
BEGIN
    IF TG_OP = 'UPDATE' THEN
        IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
            RAISE EXCEPTION 'INVOICE_OWNER_IMMUTABLE';
        END IF;
    END IF;

    IF TG_OP = 'INSERT' THEN
        v_check_limit := NEW.status = 'unpaid';
        v_check_auto := NEW.auto_reminder_enabled;
    ELSE
        v_check_limit :=
            NEW.status = 'unpaid'
            AND OLD.status IS DISTINCT FROM 'unpaid';

        v_check_auto :=
            NEW.auto_reminder_enabled
            AND OLD.auto_reminder_enabled IS DISTINCT FROM true;
    END IF;

    IF NOT v_check_limit AND NOT v_check_auto THEN
        RETURN NEW;
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            NEW.user_id::text, 0
        )
    );

    IF current_setting('transaction_isolation')
       <> 'read committed' THEN
        RAISE EXCEPTION 'UNSUPPORTED_TRANSACTION_ISOLATION';
    END IF;

    v_plan := public.get_effective_plan(NEW.user_id);

    IF v_plan = 'pro' THEN
        RETURN NEW;
    END IF;

    IF v_check_auto THEN
        RAISE EXCEPTION 'PRO_REQUIRED_AUTO';
    END IF;

    IF v_check_limit THEN
        SELECT count(*)
        INTO v_count
        FROM public.invoices
        WHERE user_id = NEW.user_id
          AND status = 'unpaid';

        IF v_count >= 5 THEN
            RAISE EXCEPTION 'FREE_INVOICE_LIMIT';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.enforce_invoice_plan()
FROM PUBLIC, anon, authenticated;

CREATE TRIGGER enforce_invoice_plan_trigger
BEFORE INSERT OR UPDATE
ON public.invoices
FOR EACH ROW
EXECUTE FUNCTION public.enforce_invoice_plan();

COMMIT;