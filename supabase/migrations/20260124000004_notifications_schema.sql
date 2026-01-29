-- ============================================
-- NOTIFICATIONS SCHEMA
-- ============================================
-- Migration: 20260124000004
-- Created: 2026-01-24
-- Purpose: Enable in-app notification system with priority levels

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  
  -- Recipient
  recipient_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  recipient_type TEXT CHECK (recipient_type IN ('CLIENT', 'TALENT', 'ADMIN')),
  
  -- Notification details
  type VARCHAR(100) NOT NULL,
  -- Types: CHANGE_ORDER_CREATED, EXPENSE_APPROVED, TASK_OVERDUE, etc. (see NOTIFICATION_PRIORITY_SYSTEM_README.md)
  
  priority VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
  -- Priorities: LOW, NORMAL, HIGH, URGENT, CRITICAL
  
  channel VARCHAR(20) NOT NULL DEFAULT 'IN_APP',
  -- Channels: IN_APP, EMAIL, PUSH, SMS
  
  -- Content
  subject TEXT NOT NULL,
  subject_en TEXT,
  message TEXT NOT NULL,
  message_en TEXT,
  
  -- Action (CTA)
  action_url TEXT,
  action_label TEXT,
  action_label_en TEXT,
  
  -- Related entities
  related_entity_type TEXT,
  -- Types: ORDER, TASK, CHANGE_ORDER, EXPENSE, CONSULTATION, etc.
  
  related_entity_id UUID,
  -- ID of related entity (order_id, task_id, etc.)
  
  related_order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  -- Shortcut for order-related notifications
  
  related_task_id UUID REFERENCES public.order_tasks(id) ON DELETE SET NULL,
  -- Shortcut for task-related notifications
  
  -- Metadata (flexible JSONB)
  -- Example: { "order_number": "#12345", "pm_name": "Anna", "amount": "$540" }
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Delivery status
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  -- Status: PENDING, SENT, DELIVERED, READ, CLICKED, ACTED, FAILED
  
  error_message TEXT,
  
  -- Tracking
  sent_at TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE,
  read_at TIMESTAMP WITH TIME ZONE,
  clicked_at TIMESTAMP WITH TIME ZONE,
  acted_at TIMESTAMP WITH TIME ZONE,
  
  -- Retry logic
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 3,
  next_retry_at TIMESTAMP WITH TIME ZONE,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  
  -- User created (for manual admin notifications)
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL
);

-- ============================================
-- INDEXES
-- ============================================

-- Primary lookup: Get all notifications for a user
CREATE INDEX IF NOT EXISTS idx_notifications_recipient 
  ON public.notifications(recipient_user_id, created_at DESC);

-- Unread notifications (most common query)
CREATE INDEX IF NOT EXISTS idx_notifications_unread 
  ON public.notifications(recipient_user_id, created_at DESC) 
  WHERE read_at IS NULL AND status != 'FAILED';

-- Priority filtering
CREATE INDEX IF NOT EXISTS idx_notifications_priority 
  ON public.notifications(recipient_user_id, priority, created_at DESC);

-- Type filtering (for notification preferences)
CREATE INDEX IF NOT EXISTS idx_notifications_type 
  ON public.notifications(type);

-- Related entities
CREATE INDEX IF NOT EXISTS idx_notifications_order 
  ON public.notifications(related_order_id) 
  WHERE related_order_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_notifications_task 
  ON public.notifications(related_task_id) 
  WHERE related_task_id IS NOT NULL;

-- Multi-tenancy
CREATE INDEX IF NOT EXISTS idx_notifications_tenant 
  ON public.notifications(tenant_id);

-- Metadata search (GIN for JSONB)
CREATE INDEX IF NOT EXISTS idx_notifications_metadata 
  ON public.notifications USING GIN (metadata);

-- Retry queue (for failed notifications)
CREATE INDEX IF NOT EXISTS idx_notifications_retry 
  ON public.notifications(next_retry_at) 
  WHERE status = 'FAILED' AND retry_count < max_retries;

-- Expiration cleanup
CREATE INDEX IF NOT EXISTS idx_notifications_expires 
  ON public.notifications(expires_at) 
  WHERE expires_at IS NOT NULL;

-- ============================================
-- NOTIFICATION PREFERENCES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  
  -- Channel preferences
  in_app_enabled BOOLEAN DEFAULT TRUE,
  email_enabled BOOLEAN DEFAULT TRUE,
  push_enabled BOOLEAN DEFAULT FALSE,
  sms_enabled BOOLEAN DEFAULT FALSE,
  
  -- Priority filters (minimum priority to receive)
  min_priority_in_app VARCHAR(20) DEFAULT 'LOW',
  min_priority_email VARCHAR(20) DEFAULT 'NORMAL',
  min_priority_push VARCHAR(20) DEFAULT 'HIGH',
  min_priority_sms VARCHAR(20) DEFAULT 'CRITICAL',
  
  -- Type-specific opt-outs (JSONB array of notification types)
  -- Example: ["TASK_COMPLETED", "COMMENT_ADDED"]
  muted_types JSONB DEFAULT '[]'::jsonb,
  
  -- Quiet hours (do not disturb)
  quiet_hours_start TIME,
  quiet_hours_end TIME,
  quiet_hours_timezone TEXT DEFAULT 'UTC',
  
  -- Digest preferences
  digest_enabled BOOLEAN DEFAULT FALSE,
  digest_frequency VARCHAR(20) DEFAULT 'DAILY',
  -- Frequency: HOURLY, DAILY, WEEKLY
  digest_time TIME DEFAULT '09:00:00',
  
  -- Last digest sent
  last_digest_sent_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Unique: one preference per user
  UNIQUE(user_id)
);

CREATE INDEX IF NOT EXISTS idx_notification_prefs_user 
  ON public.notification_preferences(user_id);

-- ============================================
-- UPDATED_AT TRIGGERS
-- ============================================

CREATE TRIGGER update_notifications_updated_at 
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notification_prefs_updated_at 
  BEFORE UPDATE ON public.notification_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Get unread notification count for user
CREATE OR REPLACE FUNCTION get_unread_notification_count(
  p_user_id UUID
) RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM public.notifications
  WHERE recipient_user_id = p_user_id 
    AND read_at IS NULL
    AND status != 'FAILED'
    AND (expires_at IS NULL OR expires_at > NOW());
  
  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Mark notification as read
CREATE OR REPLACE FUNCTION mark_notification_read(
  p_notification_id UUID,
  p_user_id UUID
) RETURNS BOOLEAN AS $$
DECLARE
  v_updated BOOLEAN;
BEGIN
  UPDATE public.notifications
  SET 
    read_at = NOW(),
    status = 'READ',
    updated_at = NOW()
  WHERE id = p_notification_id 
    AND recipient_user_id = p_user_id
    AND read_at IS NULL;
  
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Mark all notifications as read for user
CREATE OR REPLACE FUNCTION mark_all_notifications_read(
  p_user_id UUID
) RETURNS INTEGER AS $$
DECLARE
  v_updated_count INTEGER;
BEGIN
  UPDATE public.notifications
  SET 
    read_at = NOW(),
    status = 'READ',
    updated_at = NOW()
  WHERE recipient_user_id = p_user_id
    AND read_at IS NULL
    AND status != 'FAILED';
  
  GET DIAGNOSTICS v_updated_count = ROW_COUNT;
  RETURN v_updated_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Delete old read notifications (cleanup job)
CREATE OR REPLACE FUNCTION delete_old_read_notifications(
  p_days_old INTEGER DEFAULT 30
) RETURNS INTEGER AS $$
DECLARE
  v_deleted_count INTEGER;
BEGIN
  DELETE FROM public.notifications
  WHERE read_at IS NOT NULL
    AND read_at < NOW() - INTERVAL '1 day' * p_days_old;
  
  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RETURN v_deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if notification should be sent based on preferences
CREATE OR REPLACE FUNCTION should_send_notification(
  p_user_id UUID,
  p_channel VARCHAR(20),
  p_priority VARCHAR(20),
  p_type VARCHAR(100)
) RETURNS BOOLEAN AS $$
DECLARE
  v_prefs RECORD;
  v_min_priority VARCHAR(20);
  v_priority_levels TEXT[] := ARRAY['LOW', 'NORMAL', 'HIGH', 'URGENT', 'CRITICAL'];
  v_user_priority_index INTEGER;
  v_min_priority_index INTEGER;
BEGIN
  -- Get user preferences (or use defaults)
  SELECT * INTO v_prefs
  FROM public.notification_preferences
  WHERE user_id = p_user_id;
  
  -- If no preferences, allow all
  IF v_prefs IS NULL THEN
    RETURN TRUE;
  END IF;
  
  -- Check channel enabled
  IF p_channel = 'IN_APP' AND NOT v_prefs.in_app_enabled THEN RETURN FALSE; END IF;
  IF p_channel = 'EMAIL' AND NOT v_prefs.email_enabled THEN RETURN FALSE; END IF;
  IF p_channel = 'PUSH' AND NOT v_prefs.push_enabled THEN RETURN FALSE; END IF;
  IF p_channel = 'SMS' AND NOT v_prefs.sms_enabled THEN RETURN FALSE; END IF;
  
  -- Check priority threshold
  v_min_priority := CASE p_channel
    WHEN 'IN_APP' THEN v_prefs.min_priority_in_app
    WHEN 'EMAIL' THEN v_prefs.min_priority_email
    WHEN 'PUSH' THEN v_prefs.min_priority_push
    WHEN 'SMS' THEN v_prefs.min_priority_sms
    ELSE 'LOW'
  END;
  
  v_user_priority_index := array_position(v_priority_levels, p_priority);
  v_min_priority_index := array_position(v_priority_levels, v_min_priority);
  
  IF v_user_priority_index < v_min_priority_index THEN
    RETURN FALSE;
  END IF;
  
  -- Check if type is muted
  IF v_prefs.muted_types ? p_type THEN
    RETURN FALSE;
  END IF;
  
  -- All checks passed
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- COMMENTS (documentation)
-- ============================================

COMMENT ON TABLE public.notifications IS 
  'In-app notification system with multi-channel support and priority levels';

COMMENT ON COLUMN public.notifications.priority IS 
  'Priority levels: LOW (bulk updates), NORMAL (routine), HIGH (action needed), URGENT (time-sensitive), CRITICAL (emergency)';

COMMENT ON COLUMN public.notifications.status IS 
  'Lifecycle: PENDING → SENT → DELIVERED → READ → CLICKED → ACTED (or FAILED)';

COMMENT ON COLUMN public.notifications.metadata IS 
  'Flexible JSONB for template variables (order_number, amount, names, etc.)';

COMMENT ON TABLE public.notification_preferences IS 
  'User preferences for notification channels, priorities, and quiet hours';

COMMENT ON FUNCTION get_unread_notification_count IS 
  'Returns count of unread, non-failed, non-expired notifications for user';

COMMENT ON FUNCTION should_send_notification IS 
  'Business logic: check if notification should be sent based on user preferences';
