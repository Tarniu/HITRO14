-- Migration: 20260130000001
-- Purpose: Allow notifications to be created for emails without an associated user

BEGIN;

-- Make recipient_user_id nullable so we can record notifications for external emails
ALTER TABLE public.notifications ALTER COLUMN recipient_user_id DROP NOT NULL;

-- Add a dedicated recipient_email column (for lookups and indexing)
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS recipient_email TEXT;

-- Index recipient_email for fast lookup by email
CREATE INDEX IF NOT EXISTS idx_notifications_recipient_email ON public.notifications(recipient_email);

COMMIT;
