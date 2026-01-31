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
-- Use substring(... from ...) because set-returning functions (regexp_matches) cannot be used directly in UPDATE
UPDATE public.notifications
SET recipient_email = substring(subject from '([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})')
WHERE recipient_email IS NULL
  AND subject ~ '([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})';

UPDATE public.notifications
SET recipient_email = substring(message from '([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})')
WHERE recipient_email IS NULL
  AND message ~ '([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})';

COMMIT;
