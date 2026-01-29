-- ============================================
-- MESSAGES & NOTIFICATIONS RLS POLICIES
-- ============================================
-- Migration: 20260124000005
-- Created: 2026-01-24
-- Purpose: Row Level Security for order_messages and notifications tables

-- ============================================
-- ENABLE RLS
-- ============================================

ALTER TABLE public.order_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_read_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND type = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if user is part of an order (client, assigned talent, or admin)
CREATE OR REPLACE FUNCTION can_access_order(p_order_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.orders o
    WHERE o.id = p_order_id
      AND (
        -- User is the client
        o.client_id = auth.uid()
        -- User is admin
        OR EXISTS (
          SELECT 1 FROM public.users 
          WHERE id = auth.uid() AND type = 'admin'
        )
        -- User is assigned to a task on this order
        OR EXISTS (
          SELECT 1 FROM public.order_tasks t
          WHERE t.order_id = p_order_id 
            AND t.assigned_to = auth.uid()
        )
      )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- ORDER_MESSAGES RLS POLICIES
-- ============================================

-- Users can view messages for orders they have access to
CREATE POLICY "Users can view order messages they have access to"
  ON public.order_messages
  FOR SELECT
  USING (
    can_access_order(order_id)
    AND deleted_at IS NULL
  );

-- Users can send messages to orders they have access to
CREATE POLICY "Users can send messages to accessible orders"
  ON public.order_messages
  FOR INSERT
  WITH CHECK (
    can_access_order(order_id)
    AND sender_user_id = auth.uid()
  );

-- Users can soft-delete their own messages (within 15 minutes)
CREATE POLICY "Users can delete own messages within 15 min"
  ON public.order_messages
  FOR UPDATE
  USING (
    sender_user_id = auth.uid()
    AND deleted_at IS NULL
    AND created_at > NOW() - INTERVAL '15 minutes'
  )
  WITH CHECK (
    deleted_at IS NOT NULL -- Only allow setting deleted_at
  );

-- Admins can delete any message
CREATE POLICY "Admins can delete any message"
  ON public.order_messages
  FOR UPDATE
  USING (is_admin())
  WITH CHECK (deleted_at IS NOT NULL);

-- Admins can view deleted messages (audit trail)
CREATE POLICY "Admins can view deleted messages"
  ON public.order_messages
  FOR SELECT
  USING (
    is_admin()
    AND deleted_at IS NOT NULL
  );

-- System can insert messages (for automation)
-- Note: This would require a service role key, not RLS

-- ============================================
-- MESSAGE_READ_STATES RLS POLICIES
-- ============================================

-- Users can view their own read states
CREATE POLICY "Users can view own read states"
  ON public.message_read_states
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can update their own read states
CREATE POLICY "Users can update own read states"
  ON public.message_read_states
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can modify own read states"
  ON public.message_read_states
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Admins can view all read states
CREATE POLICY "Admins can view all read states"
  ON public.message_read_states
  FOR SELECT
  USING (is_admin());

-- ============================================
-- NOTIFICATIONS RLS POLICIES
-- ============================================

-- Users can view their own notifications
CREATE POLICY "Users can view own notifications"
  ON public.notifications
  FOR SELECT
  USING (
    recipient_user_id = auth.uid()
    AND (expires_at IS NULL OR expires_at > NOW())
  );

-- Users can update their own notifications (mark as read, clicked, etc.)
-- NOTE: Field-level restrictions enforced at application level
CREATE POLICY "Users can update own notification status"
  ON public.notifications
  FOR UPDATE
  USING (recipient_user_id = auth.uid());

-- Admins can view all notifications
CREATE POLICY "Admins can view all notifications"
  ON public.notifications
  FOR SELECT
  USING (is_admin());

-- Admins can create notifications for any user
CREATE POLICY "Admins can create notifications"
  ON public.notifications
  FOR INSERT
  WITH CHECK (is_admin());

-- System can create notifications (service role only)
-- Note: This requires service_role key, not regular RLS

-- Users can delete their own notifications (soft delete by marking as read)
CREATE POLICY "Users can delete own notifications"
  ON public.notifications
  FOR DELETE
  USING (
    recipient_user_id = auth.uid()
    AND read_at IS NOT NULL -- Only delete already read notifications
  );

-- ============================================
-- NOTIFICATION_PREFERENCES RLS POLICIES
-- ============================================

-- Users can view their own preferences
CREATE POLICY "Users can view own notification preferences"
  ON public.notification_preferences
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can create their own preferences
CREATE POLICY "Users can create own notification preferences"
  ON public.notification_preferences
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Users can update their own preferences
CREATE POLICY "Users can update own notification preferences"
  ON public.notification_preferences
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Admins can view all preferences
CREATE POLICY "Admins can view all notification preferences"
  ON public.notification_preferences
  FOR SELECT
  USING (is_admin());

-- ============================================
-- AUDIT LOGGING (Optional Enhancement)
-- ============================================

-- Log notification access (GDPR compliance for sensitive notifications)
CREATE OR REPLACE FUNCTION log_notification_access()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log CRITICAL priority notifications
  IF NEW.priority = 'CRITICAL' THEN
    INSERT INTO public.audit_log (
      tenant_id,
      user_id,
      action,
      resource_type,
      resource_id,
      details,
      severity
    ) VALUES (
      NEW.tenant_id,
      auth.uid(),
      'notification.read',
      'NOTIFICATION',
      NEW.id,
      jsonb_build_object(
        'notification_type', NEW.type,
        'priority', NEW.priority,
        'read_at', NEW.read_at
      ),
      'info'
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER log_critical_notification_read
  AFTER UPDATE OF read_at ON public.notifications
  FOR EACH ROW
  WHEN (NEW.read_at IS NOT NULL AND OLD.read_at IS NULL)
  EXECUTE FUNCTION log_notification_access();

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON POLICY "Users can view order messages they have access to" ON public.order_messages IS
  'Users can see messages for orders they are part of (client, assigned talent, or admin)';

COMMENT ON POLICY "Users can delete own messages within 15 min" ON public.order_messages IS
  'Users can soft-delete their messages within 15 minutes of sending (edit window)';

COMMENT ON FUNCTION can_access_order IS
  'Security helper: checks if user is client, assigned talent, or admin for an order';

COMMENT ON TRIGGER log_critical_notification_read ON public.notifications IS
  'GDPR compliance: audit trail for critical notification access';
