-- DEV ONLY: helper RPCs for local development

-- 1) Get or create default tenant (avoids requiring VITE_TENANT_ID)
CREATE OR REPLACE FUNCTION public.get_default_tenant()
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  tenant_id UUID;
BEGIN
  SELECT id INTO tenant_id FROM public.tenants ORDER BY created_at ASC LIMIT 1;

  IF tenant_id IS NULL THEN
    INSERT INTO public.tenants (name, subdomain)
    VALUES ('Hitro', 'hitro')
    RETURNING id INTO tenant_id;
  END IF;

  RETURN tenant_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_default_tenant() TO anon;
GRANT EXECUTE ON FUNCTION public.get_default_tenant() TO authenticated;

-- 2) DEV: list users with app_data for impersonation
CREATE OR REPLACE FUNCTION public.get_dev_users_full()
RETURNS TABLE (
  id UUID,
  email TEXT,
  type TEXT,
  first_name TEXT,
  last_name TEXT,
  app_data JSONB
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, email, type, first_name, last_name, app_data
  FROM public.users
  ORDER BY created_at DESC;
$$;

GRANT EXECUTE ON FUNCTION public.get_dev_users_full() TO anon;
GRANT EXECUTE ON FUNCTION public.get_dev_users_full() TO authenticated;
