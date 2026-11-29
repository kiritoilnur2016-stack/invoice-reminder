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
AS $$
DECLARE
    v_plan text;
    v_expires_at timestamptz;
    v_now timestamptz;
    v_new_expiry timestamptz;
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

    IF p_operation = 'free' THEN
        v_new_expiry := NULL;
    ELSE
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
        CASE
            WHEN p_operation = 'free'
            THEN 'free'
            ELSE 'pro'
        END,
        v_new_expiry,
        v_now
    )
    ON CONFLICT (user_id)
    DO UPDATE SET
        plan = EXCLUDED.plan,
        expires_at = EXCLUDED.expires_at,
        updated_at = EXCLUDED.updated_at;
END;
$$;

REVOKE ALL ON FUNCTION
public.admin_update_user_plan(uuid, uuid, text)
FROM PUBLIC, anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION
public.admin_update_user_plan(uuid, uuid, text)
TO service_role;

COMMIT;
