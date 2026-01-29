-- Add onboarding completion tracking to users table
-- Created: 2026-01-25

-- Add onboarding_completed field to track if talent completed onboarding
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS onboarding_completed_at TIMESTAMPTZ;

-- Index for quick filtering
CREATE INDEX IF NOT EXISTS idx_users_onboarding_completed 
ON public.users(onboarding_completed) 
WHERE type = 'talent';

-- Comment
COMMENT ON COLUMN public.users.onboarding_completed IS 'Tracks whether talent has completed the onboarding wizard';
COMMENT ON COLUMN public.users.onboarding_completed_at IS 'Timestamp when onboarding was completed';
