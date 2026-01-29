-- ============================================
-- ORDER MESSAGES SCHEMA
-- ============================================
-- Migration: 20260124000003
-- Created: 2026-01-24
-- Purpose: Enable persistent chat/messaging for orders

-- ============================================
-- ORDER_MESSAGES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.order_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  
  -- Sender info
  sender_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL, -- NULL if user deleted
  sender_role TEXT NOT NULL CHECK (sender_role IN ('CLIENT', 'TALENT', 'ADMIN', 'SYSTEM')),
  sender_name_snapshot TEXT, -- Preserved if user deleted
  
  -- Message details
  type TEXT NOT NULL CHECK (type IN ('USER', 'SYSTEM')) DEFAULT 'USER',
  content TEXT NOT NULL,
  
  -- Optional references
  related_task_id UUID REFERENCES public.order_tasks(id) ON DELETE SET NULL,
  
  -- Attachments (JSONB array)
  -- Format: [{ "id": "uuid", "name": "file.pdf", "url": "https://...", "size": 12345, "type": "application/pdf" }]
  attachments JSONB DEFAULT '[]'::jsonb,
  
  -- Soft delete
  deleted_at TIMESTAMP WITH TIME ZONE,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================

-- Primary lookup: Get all messages for an order
CREATE INDEX IF NOT EXISTS idx_order_messages_order_id 
  ON public.order_messages(order_id, created_at DESC);

-- Filter by sender
CREATE INDEX IF NOT EXISTS idx_order_messages_sender 
  ON public.order_messages(sender_user_id);

-- Multi-tenancy isolation
CREATE INDEX IF NOT EXISTS idx_order_messages_tenant 
  ON public.order_messages(tenant_id);

-- Task-related messages
CREATE INDEX IF NOT EXISTS idx_order_messages_task 
  ON public.order_messages(related_task_id) 
  WHERE related_task_id IS NOT NULL;

-- Soft delete filter (exclude deleted)
CREATE INDEX IF NOT EXISTS idx_order_messages_not_deleted 
  ON public.order_messages(order_id, created_at DESC) 
  WHERE deleted_at IS NULL;

-- Attachments search (GIN for JSONB)
CREATE INDEX IF NOT EXISTS idx_order_messages_attachments 
  ON public.order_messages USING GIN (attachments);

-- ============================================
-- MESSAGE READ STATE TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.message_read_states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  
  -- Last read timestamp
  last_read_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  
  -- Last message ID read (for exact tracking)
  last_message_id UUID REFERENCES public.order_messages(id) ON DELETE SET NULL,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Unique constraint: one read state per user per order
  UNIQUE(order_id, user_id)
);

-- Indexes for read state
CREATE INDEX IF NOT EXISTS idx_message_read_states_order 
  ON public.message_read_states(order_id);

CREATE INDEX IF NOT EXISTS idx_message_read_states_user 
  ON public.message_read_states(user_id);

-- ============================================
-- UPDATED_AT TRIGGERS
-- ============================================

CREATE TRIGGER update_order_messages_updated_at 
  BEFORE UPDATE ON public.order_messages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_message_read_states_updated_at 
  BEFORE UPDATE ON public.message_read_states
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Get unread message count for a user on an order
CREATE OR REPLACE FUNCTION get_unread_message_count(
  p_order_id UUID,
  p_user_id UUID
) RETURNS INTEGER AS $$
DECLARE
  v_last_read_at TIMESTAMP WITH TIME ZONE;
  v_unread_count INTEGER;
BEGIN
  -- Get last read timestamp
  SELECT last_read_at INTO v_last_read_at
  FROM public.message_read_states
  WHERE order_id = p_order_id AND user_id = p_user_id;
  
  -- If no read state, all messages are unread
  IF v_last_read_at IS NULL THEN
    SELECT COUNT(*) INTO v_unread_count
    FROM public.order_messages
    WHERE order_id = p_order_id 
      AND deleted_at IS NULL
      AND sender_user_id != p_user_id; -- Don't count own messages
    
    RETURN v_unread_count;
  END IF;
  
  -- Count messages after last read time
  SELECT COUNT(*) INTO v_unread_count
  FROM public.order_messages
  WHERE order_id = p_order_id 
    AND created_at > v_last_read_at
    AND deleted_at IS NULL
    AND sender_user_id != p_user_id;
  
  RETURN v_unread_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Mark messages as read for a user on an order
CREATE OR REPLACE FUNCTION mark_messages_read(
  p_order_id UUID,
  p_user_id UUID
) RETURNS VOID AS $$
BEGIN
  INSERT INTO public.message_read_states (order_id, user_id, last_read_at)
  VALUES (p_order_id, p_user_id, NOW())
  ON CONFLICT (order_id, user_id) 
  DO UPDATE SET 
    last_read_at = NOW(),
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- COMMENTS (documentation)
-- ============================================

COMMENT ON TABLE public.order_messages IS 
  'Chat messages for orders - supports user messages and system notifications';

COMMENT ON COLUMN public.order_messages.sender_name_snapshot IS 
  'Preserved sender name if user account is deleted (GDPR compliance)';

COMMENT ON COLUMN public.order_messages.attachments IS 
  'JSONB array of file attachments with metadata (name, url, size, type)';

COMMENT ON COLUMN public.order_messages.deleted_at IS 
  'Soft delete - message hidden but retained for audit trail';

COMMENT ON TABLE public.message_read_states IS 
  'Tracks last read position per user per order for unread badges';

COMMENT ON FUNCTION get_unread_message_count IS 
  'Returns count of messages created after user last read time (excludes own messages)';

COMMENT ON FUNCTION mark_messages_read IS 
  'Updates or creates read state for user on order to current timestamp';
