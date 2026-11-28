CREATE TABLE public.clients (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL DEFAULT auth.uid()
        REFERENCES auth.users(id) ON DELETE CASCADE,
    name text NOT NULL,
    company text,
    email text,
    phone text,
    notes text,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT clients_id_user_id_key UNIQUE (id, user_id)
);

CREATE TABLE public.invoices (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,
    client_name text NOT NULL,
    client_email text,
    amount numeric NOT NULL,
    due_date date NOT NULL,
    status text DEFAULT 'unpaid',
    created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
    last_reminded_at timestamptz,
    client_id uuid,
    CONSTRAINT invoices_id_user_id_key UNIQUE (id, user_id),
    CONSTRAINT invoices_status_check
        CHECK (status IN ('unpaid', 'paid')),
    CONSTRAINT invoices_client_owner_fk
        FOREIGN KEY (client_id, user_id)
        REFERENCES public.clients(id, user_id)
        ON DELETE SET NULL (client_id)
);

CREATE TABLE public.invoice_reminders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id uuid NOT NULL,
    user_id uuid NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,
    recipient_email text NOT NULL,
    status text NOT NULL DEFAULT 'sent',
    resend_id text,
    error_message text,
    sent_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT invoice_reminders_status_check
        CHECK (status IN ('sent', 'failed')),
    CONSTRAINT invoice_reminders_invoice_owner_fk
        FOREIGN KEY (invoice_id, user_id)
        REFERENCES public.invoices(id, user_id)
        ON DELETE CASCADE
);

CREATE INDEX clients_user_id_idx
    ON public.clients(user_id);

CREATE INDEX invoices_client_id_idx
    ON public.invoices(client_id);

CREATE INDEX invoice_reminders_invoice_id_idx
    ON public.invoice_reminders(invoice_id);

CREATE INDEX invoice_reminders_user_id_idx
    ON public.invoice_reminders(user_id);

ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own clients"
ON public.clients FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own clients"
ON public.clients FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own clients"
ON public.clients FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own clients"
ON public.clients FOR DELETE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own invoices"
ON public.invoices FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own invoices"
ON public.invoices FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own invoices"
ON public.invoices FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own invoices"
ON public.invoices FOR DELETE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own reminders"
ON public.invoice_reminders FOR SELECT TO authenticated
USING (auth.uid() = user_id);

REVOKE ALL ON TABLE
    public.clients,
    public.invoices,
    public.invoice_reminders
FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.clients TO authenticated;

GRANT SELECT, DELETE
ON public.invoices TO authenticated;

GRANT INSERT (
    id,
    user_id,
    client_name,
    client_email,
    amount,
    due_date,
    status
)
ON public.invoices TO authenticated;

GRANT INSERT (client_id)
ON public.invoices TO authenticated;

GRANT UPDATE (
    client_name,
    client_email,
    client_id,
    amount,
    due_date,
    status
)
ON public.invoices TO authenticated;

GRANT SELECT
ON public.invoice_reminders TO authenticated;

GRANT ALL
ON public.invoices TO service_role;

GRANT SELECT, INSERT
ON public.invoice_reminders TO service_role;

GRANT TRUNCATE, REFERENCES, TRIGGER
ON public.clients, public.invoice_reminders
TO service_role;