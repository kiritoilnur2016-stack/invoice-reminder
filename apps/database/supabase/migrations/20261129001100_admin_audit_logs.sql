BEGIN;

CREATE TABLE public.payflow_admin_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_user_id uuid NOT NULL,
    target_user_id uuid NOT NULL,
    action text NOT NULL CHECK (
        action IN ('pro', 'extend', 'free')
    ),
    old_plan text NOT NULL CHECK (
        old_plan IN ('free', 'pro')
    ),
    new_plan text NOT NULL CHECK (
        new_plan IN ('free', 'pro')
    ),
    old_expires_at timestamptz,
    new_expires_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX payflow_admin_logs_created_idx
ON public.payflow_admin_logs (created_at DESC);

CREATE INDEX payflow_admin_logs_target_idx
ON public.payflow_admin_logs (target_user_id);

ALTER TABLE public.payflow_admin_logs
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.payflow_admin_logs
FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT, INSERT
ON TABLE public.payflow_admin_logs
TO service_role;

COMMIT;
