BEGIN;

ALTER TABLE public.invoices
ADD COLUMN auto_reminder_enabled boolean
NOT NULL DEFAULT false;

GRANT INSERT (auto_reminder_enabled)
ON public.invoices
TO authenticated;

GRANT UPDATE (auto_reminder_enabled)
ON public.invoices
TO authenticated;

CREATE INDEX invoices_auto_reminder_idx
ON public.invoices (due_date)
WHERE auto_reminder_enabled = true
AND status = 'unpaid';

COMMIT;