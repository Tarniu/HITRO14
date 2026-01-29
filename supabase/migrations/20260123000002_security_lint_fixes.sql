-- Fix Supabase security lints
-- 1) Lock down function search_path
ALTER FUNCTION public.update_holidays_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.is_holiday(date, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_holiday(date, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_holidays_by_year(integer, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.update_updated_at_column() SET search_path = public, pg_temp;

-- 2) Tighten permissive RLS policies
DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_log;
CREATE POLICY "System can insert audit logs"
  ON public.audit_log
  FOR INSERT
  WITH CHECK (auth.role() = 'service_role');

DROP POLICY IF EXISTS "System can insert backup metadata" ON public.backup_metadata;
CREATE POLICY "System can insert backup metadata"
  ON public.backup_metadata
  FOR INSERT
  WITH CHECK (auth.role() = 'service_role');

-- Replace overly-permissive users insert policy (if present)
DROP POLICY IF EXISTS "Enable insert for service role during registration" ON public.users;
CREATE POLICY "Enable insert for service role during registration"
  ON public.users
  FOR INSERT
  WITH CHECK (auth.role() = 'service_role');
