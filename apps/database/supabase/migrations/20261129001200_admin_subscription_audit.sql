BEGIN;

CREATE OR REPLACE FUNCTION public.admin_update_user_plan(
    p_admin_id uuid,
    p_user_id uuid,
    p_operation text
)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
    v_plan text;
    v_expires_at timestamptz;
    v_now timestamptz;
    v_new_expiry timestamptz;
    v_new_plan text;
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM public.payflow_admins
        WHERE user_id = p_admin_id
    ) THEN
        RAISE EXCEPTION 'ADMIN_REQUIRED';
    END IF;

    IF p_operation IS NULL
       OR p_operation NOT IN ('pro', 'extend', 'free')
    THEN
        RAISE EXCEPTION 'INVALID_OPERATION';
    END IF;

    IF p_user_id IS NULL THEN
        RAISE EXCEPTION 'INVALID_USER';
    END IF;

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
            p_user_id::text, 0
        )
    );

    v_now := clock_timestamp();

    SELECT plan, expires_at
    INTO v_plan, v_expires_at
    FROM public.user_plans
    WHERE user_id = p_user_id
    FOR UPDATE;

    v_plan := COALESCE(v_plan, 'free');

    IF p_operation = 'free' THEN
        v_new_plan := 'free';
        v_new_expiry := NULL;
    ELSE
        v_new_plan := 'pro';

        IF v_plan = 'pro'
           AND v_expires_at IS NULL
        THEN
            RAISE EXCEPTION 'UNLIMITED_PRO';
        END IF;

        v_new_expiry := GREATEST(
            v_now,
            CASE
                WHEN v_plan = 'pro'
                THEN v_expires_at
                ELSE v_now
            END
        ) + interval '720 hours';
    END IF;

    INSERT INTO public.user_plans (
        user_id,
        plan,
        expires_at,
        updated_at
    )
    VALUES (
        p_user_id,
        v_new_plan,
        v_new_expiry,
        v_now
    )
    ON CONFLICT (user_id)
    DO UPDATE SET
        plan = EXCLUDED.plan,
        expires_at = EXCLUDED.expires_at,
        updated_at = EXCLUDED.updated_at;

    INSERT INTO public.payflow_admin_logs (
        admin_user_id,
        target_user_id,
        action,
        old_plan,
        new_plan,
        old_expires_at,
        new_expires_at,
        created_at
    )
    VALUES (
        p_admin_id,
        p_user_id,
        p_operation,
        v_plan,
        v_new_plan,
        v_expires_at,
        v_new_expiry,
        v_now
    );
END;
$function$;

REVOKE ALL ON FUNCTION
public.admin_update_user_plan(uuid, uuid, text)
FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION
public.admin_update_user_plan(uuid, uuid, text)
TO service_role;

COMMIT;
