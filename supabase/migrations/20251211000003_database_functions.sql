-- HITRO Database Functions
-- Created: 2025-12-11
-- Description: GDPR compliance functions (deletion, export, audit)

-- ============================================
-- FUNCTION: Delete User Account (GDPR Article 17)
-- ============================================
CREATE OR REPLACE FUNCTION delete_user_account(
  target_user_id UUID,
  deletion_reason_param TEXT DEFAULT 'user_request'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- Run with elevated privileges
SET search_path = public
AS $$
DECLARE
  user_record RECORD;
  pseudonym TEXT;
  affected_orders INT;
  affected_tasks INT;
  result JSONB;
BEGIN
  -- 1. Fetch user data
  SELECT * INTO user_record FROM public.users WHERE id = target_user_id;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false, 
      'error', 'User not found'
    );
  END IF;
  
  IF user_record.is_deleted THEN
    RETURN jsonb_build_object(
      'success', false, 
      'error', 'User already deleted'
    );
  END IF;
  
  -- 2. Generate pseudonym
  pseudonym := 'Deleted User #' || substring(target_user_id::text from 1 for 8);
  
  -- 3. Count affected records
  SELECT COUNT(*) INTO affected_orders 
  FROM public.orders 
  WHERE client_id = target_user_id;
  
  SELECT COUNT(*) INTO affected_tasks 
  FROM public.order_tasks 
  WHERE assigned_to = target_user_id;
  
  -- 4. Update user record - PSEUDONYMIZE PII
  UPDATE public.users
  SET
    -- Mark as deleted
    is_deleted = TRUE,
    deleted_at = NOW(),
    deletion_reason = deletion_reason_param,
    pseudonym_id = pseudonym,
    
    -- Remove PII (GDPR Article 17)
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
  
  -- 5. Update orders - preserve with snapshot
  UPDATE public.orders
  SET
    client_name_snapshot = COALESCE(
      client_name_snapshot, 
      user_record.first_name || ' ' || user_record.last_name
    ),
    client_email_snapshot = COALESCE(
      client_email_snapshot, 
      user_record.email
    ),
    updated_at = NOW()
  WHERE client_id = target_user_id;
  
  -- 6. Update order tasks - preserve with snapshot
  UPDATE public.order_tasks
  SET
    assignee_name_snapshot = COALESCE(
      assignee_name_snapshot, 
      user_record.first_name || ' ' || user_record.last_name
    ),
    updated_at = NOW()
  WHERE assigned_to = target_user_id;
  
  -- 7. Delete extended profile data (if you have additional tables)
  -- Example:
  -- DELETE FROM public.user_addresses WHERE user_id = target_user_id;
  -- DELETE FROM public.user_social_links WHERE user_id = target_user_id;
  -- DELETE FROM public.user_gear WHERE user_id = target_user_id;
  -- DELETE FROM public.user_brands WHERE user_id = target_user_id;
  
  -- 8. Insert audit log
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
  
  -- 9. Return result
  result := jsonb_build_object(
    'success', true,
    'user_id', target_user_id,
    'pseudonym', pseudonym,
    'affected_records', jsonb_build_object(
      'orders', affected_orders,
      'tasks', affected_tasks
    ),
    'deleted_at', NOW()
  );
  
  RETURN result;
END;
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION delete_user_account TO authenticated;

COMMENT ON FUNCTION delete_user_account IS 'GDPR Article 17 - Right to Erasure with pseudonymization';

-- ============================================
-- FUNCTION: Log Audit Event
-- ============================================
CREATE OR REPLACE FUNCTION log_audit_event(
  p_action TEXT,
  p_resource_type TEXT,
  p_resource_id UUID,
  p_details JSONB DEFAULT '{}'::jsonb,
  p_severity TEXT DEFAULT 'info'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  log_id UUID;
  current_tenant UUID;
BEGIN
  -- Get current user's tenant
  SELECT tenant_id INTO current_tenant 
  FROM public.users 
  WHERE id = auth.uid();
  
  -- Insert audit log
  INSERT INTO public.audit_log (
    tenant_id,
    user_id,
    action,
    resource_type,
    resource_id,
    details,
    severity
  ) VALUES (
    current_tenant,
    auth.uid(),
    p_action,
    p_resource_type,
    p_resource_id,
    p_details,
    p_severity
  )
  RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$;

GRANT EXECUTE ON FUNCTION log_audit_event TO authenticated;

COMMENT ON FUNCTION log_audit_event IS 'Security audit trail logging (5-year retention)';

-- ============================================
-- FUNCTION: Request Data Export (GDPR Article 20)
-- ============================================
CREATE OR REPLACE FUNCTION request_data_export(
  export_type_param TEXT,
  included_data_param JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  export_id UUID;
  current_tenant UUID;
  recent_export_count INT;
BEGIN
  -- Get current user's tenant
  SELECT tenant_id INTO current_tenant 
  FROM public.users 
  WHERE id = auth.uid();
  
  -- Check rate limit: max 1 export per hour
  SELECT COUNT(*) INTO recent_export_count
  FROM public.data_exports 
  WHERE user_id = auth.uid() 
  AND created_at > NOW() - INTERVAL '1 hour';
  
  IF recent_export_count > 0 THEN
    RAISE EXCEPTION 'Rate limit exceeded: You can only request 1 export per hour';
  END IF;
  
  -- Create export request
  INSERT INTO public.data_exports (
    user_id,
    tenant_id,
    status,
    export_type,
    included_data,
    expires_at
  ) VALUES (
    auth.uid(),
    current_tenant,
    'pending',
    export_type_param,
    included_data_param,
    NOW() + INTERVAL '7 days'
  )
  RETURNING id INTO export_id;
  
  -- Log audit event
  PERFORM log_audit_event(
    'data.export_requested',
    'data_export',
    export_id,
    jsonb_build_object(
      'export_type', export_type_param,
      'included_data', included_data_param
    ),
    'info'
  );
  
  RETURN export_id;
END;
$$;

GRANT EXECUTE ON FUNCTION request_data_export TO authenticated;

COMMENT ON FUNCTION request_data_export IS 'GDPR Article 20 - Data Portability (1 request per hour limit)';

-- ============================================
-- FUNCTION: Cleanup Expired Exports
-- ============================================
CREATE OR REPLACE FUNCTION cleanup_expired_exports()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  -- Update expired exports
  UPDATE public.data_exports
  SET status = 'expired'
  WHERE status = 'ready'
  AND expires_at < NOW();
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  
  -- Log cleanup
  INSERT INTO public.audit_log (
    tenant_id,
    user_id,
    action,
    resource_type,
    details,
    severity
  ) VALUES (
    NULL,
    NULL,
    'system.cleanup_expired_exports',
    'data_export',
    jsonb_build_object('expired_count', deleted_count),
    'info'
  );
  
  RETURN deleted_count;
END;
$$;

COMMENT ON FUNCTION cleanup_expired_exports IS 'Scheduled cleanup of expired data exports (run daily via cron)';

-- ============================================
-- FUNCTION: Cleanup Expired Backups
-- ============================================
CREATE OR REPLACE FUNCTION cleanup_expired_backups()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  expired_count INTEGER;
BEGIN
  -- Mark expired backups
  UPDATE public.backup_metadata
  SET status = 'expired'
  WHERE status = 'completed'
  AND retention_expires_at < NOW();
  
  GET DIAGNOSTICS expired_count = ROW_COUNT;
  
  -- Log cleanup
  INSERT INTO public.audit_log (
    tenant_id,
    user_id,
    action,
    resource_type,
    details,
    severity
  ) VALUES (
    NULL,
    NULL,
    'system.cleanup_expired_backups',
    'backup',
    jsonb_build_object('expired_count', expired_count),
    'info'
  );
  
  RETURN expired_count;
END;
$$;

COMMENT ON FUNCTION cleanup_expired_backups IS 'Scheduled cleanup of expired backups (run daily via cron)';

-- ============================================
-- CRON JOBS (using pg_cron extension)
-- ============================================
-- Note: Requires pg_cron extension to be enabled in Supabase

-- Cleanup expired exports daily at 3 AM UTC
-- SELECT cron.schedule('cleanup-expired-exports', '0 3 * * *', 'SELECT cleanup_expired_exports()');

-- Cleanup expired backups daily at 4 AM UTC
-- SELECT cron.schedule('cleanup-expired-backups', '0 4 * * *', 'SELECT cleanup_expired_backups()');
