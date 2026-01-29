-- Patch policies and functions to use order_tasks

-- Ensure RLS enabled on order_tasks
ALTER TABLE public.order_tasks ENABLE ROW LEVEL SECURITY;

-- Update orders policy to reference order_tasks
DROP POLICY IF EXISTS "Clients see own orders" ON public.orders;
CREATE POLICY "Clients see own orders"
  ON public.orders
  FOR SELECT
  USING (
    client_id = auth.uid() OR
    -- Admins can see all orders in their tenant
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    ) OR
    -- Talents can see orders they're assigned to (via order_tasks)
    EXISTS (
      SELECT 1 FROM public.order_tasks 
      WHERE order_tasks.order_id = orders.id 
      AND order_tasks.assigned_to = auth.uid()
    )
  );

-- Update GDPR deletion function to use order_tasks
CREATE OR REPLACE FUNCTION delete_user_account(
  target_user_id UUID,
  deletion_reason_param TEXT DEFAULT 'user_request'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_record RECORD;
  pseudonym TEXT;
  affected_orders INT;
  affected_tasks INT;
  result JSONB;
BEGIN
  SELECT * INTO user_record FROM public.users WHERE id = target_user_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'User not found');
  END IF;
  IF user_record.is_deleted THEN
    RETURN jsonb_build_object('success', false, 'error', 'User already deleted');
  END IF;

  pseudonym := 'Deleted User #' || substring(target_user_id::text from 1 for 8);

  SELECT COUNT(*) INTO affected_orders
  FROM public.orders
  WHERE client_id = target_user_id;

  SELECT COUNT(*) INTO affected_tasks
  FROM public.order_tasks
  WHERE assigned_to = target_user_id;

  UPDATE public.users
  SET
    is_deleted = TRUE,
    deleted_at = NOW(),
    deletion_reason = deletion_reason_param,
    pseudonym_id = pseudonym,
    first_name = 'Deleted',
    last_name = 'User',
    email = 'deleted-' || substring(target_user_id::text from 1 for 8) || '@anonymized.hitro.local',
    phone = NULL,
    avatar_url = '/default-deleted-avatar.png',
    date_of_birth = NULL,
    gender = NULL,
    nationality = NULL,
    updated_at = NOW()
  WHERE id = target_user_id;

  UPDATE public.orders
  SET
    client_name_snapshot = COALESCE(client_name_snapshot, user_record.first_name || ' ' || user_record.last_name),
    client_email_snapshot = COALESCE(client_email_snapshot, user_record.email),
    updated_at = NOW()
  WHERE client_id = target_user_id;

  UPDATE public.order_tasks
  SET
    assignee_name_snapshot = COALESCE(assignee_name_snapshot, user_record.first_name || ' ' || user_record.last_name),
    updated_at = NOW()
  WHERE assigned_to = target_user_id;

  INSERT INTO public.audit_log (
    tenant_id,
    user_id,
    action,
    resource_type,
    resource_id,
    details,
    severity
  ) VALUES (
    user_record.tenant_id,
    target_user_id,
    'user.account_deleted',
    'user',
    target_user_id,
    jsonb_build_object(
      'deletion_reason', deletion_reason_param,
      'affected_orders', affected_orders,
      'affected_tasks', affected_tasks,
      'pseudonym', pseudonym,
      'original_email', user_record.email,
      'original_name', user_record.first_name || ' ' || user_record.last_name
    ),
    'critical'
  );

  result := jsonb_build_object(
    'success', true,
    'user_id', target_user_id,
    'pseudonym', pseudonym,
    'affected_records', jsonb_build_object('orders', affected_orders, 'tasks', affected_tasks),
    'deleted_at', NOW()
  );

  RETURN result;
END;
$$;

GRANT EXECUTE ON FUNCTION delete_user_account TO authenticated;
