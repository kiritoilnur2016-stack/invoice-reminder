BEGIN;

CREATE TABLE public.user_plans (
    user_id uuid PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,
    plan text NOT NULL DEFAULT 'free'
        CHECK (plan IN ('free', 'pro')),
    expires_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_plans
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.user_plans
FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT ON public.user_plans
TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.user_plans
TO service_role;

CREATE POLICY "Users can read their own plan"
ON public.user_plans
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE FUNCTION public.get_effective_plan(
    p_user_id uuid
)
RETURNS text
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
    SELECT COALESCE(
        (
            SELECT CASE
                WHEN plan = 'pro'
                 AND (
                    expires_at IS NULL
                    OR expires_at > now()
                 )
                THEN 'pro'
                ELSE 'free'
            END
            FROM public.user_plans
            WHERE user_id = p_user_id
        ),
        'free'
    );
$$;

REVOKE ALL ON FUNCTION
public.get_effective_plan(uuid)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
public.get_effective_plan(uuid)
TO authenticated, service_role;

COMMIT;