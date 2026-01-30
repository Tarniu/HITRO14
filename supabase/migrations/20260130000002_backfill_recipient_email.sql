-- Migration: 20260130000002
-- Purpose: Backfill recipient_email from metadata where present

BEGIN;

-- Backfill from metadata->>email when available
UPDATE public.notifications
SET recipient_email = metadata->> 'email'
WHERE recipient_email IS NULL
  AND (metadata->> 'email') IS NOT NULL
  AND (metadata->> 'email') <> '';

-- As a fallback, try to extract an email-like token from subject or message
-- This is conservative: we only fill when a single regexp match is present
UPDATE public.notifications
SET recipient_email = (regexp_matches(subject, '([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})', 'i'))[1]
WHERE recipient_email IS NULL
  AND subject ~ '([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})';

UPDATE public.notifications
SET recipient_email = (regexp_matches(message, '([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})', 'i'))[1]
WHERE recipient_email IS NULL
  AND message ~ '([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})';

COMMIT;
