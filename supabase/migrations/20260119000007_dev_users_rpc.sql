-- DEV ONLY: RPC to list users without login
-- WARNING: Exposes user list to anon/authenticated. Use only in dev/staging.

CREATE OR REPLACE FUNCTION public.get_dev_users()
RETURNS TABLE (
  id UUID,
  email TEXT,
  type TEXT,
  first_name TEXT,
  last_name TEXT
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, email, type, first_name, last_name
  FROM public.users
  ORDER BY created_at DESC;
$$;

GRANT EXECUTE ON FUNCTION public.get_dev_users() TO anon;
GRANT EXECUTE ON FUNCTION public.get_dev_users() TO authenticated;
