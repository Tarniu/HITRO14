-- Add JSONB app_data to users table for full user profile storage
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS app_data JSONB DEFAULT '{}'::jsonb;
