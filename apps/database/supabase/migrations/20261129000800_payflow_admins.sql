BEGIN;

CREATE TABLE public.payflow_admins (
    user_id uuid PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.payflow_admins
    ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.payflow_admins
    FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT ON TABLE public.payflow_admins
    TO service_role;

COMMIT;
