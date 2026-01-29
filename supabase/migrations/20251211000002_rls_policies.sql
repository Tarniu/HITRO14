-- HITRO Row Level Security Policies
-- Created: 2025-12-11
-- Description: Tenant isolation and access control policies

-- ============================================
-- ENABLE RLS ON ALL TABLES
-- ============================================
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_exports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_metadata ENABLE ROW LEVEL SECURITY;

-- ============================================
-- USERS TABLE RLS
-- ============================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON public.users
  FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile (except deleted users)
CREATE POLICY "Users can update own profile"
  ON public.users
  FOR UPDATE
  USING (
    auth.uid() = id AND 
    is_deleted = FALSE
  );

-- Admins can view all users in their tenant
CREATE POLICY "Admins can view tenant users"
  ON public.users
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    )
  );

-- Prevent viewing deleted users' PII (except admins)
CREATE POLICY "Hide deleted users PII from non-admins"
  ON public.users
  FOR SELECT
  USING (
    is_deleted = FALSE OR 
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    )
  );

-- ============================================
-- TENANTS TABLE RLS
-- ============================================

-- Users can view their own tenant
CREATE POLICY "Users can view own tenant"
  ON public.tenants
  FOR SELECT
  USING (
    id IN (
      SELECT tenant_id FROM public.users WHERE id = auth.uid()
    )
  );

-- Only admins can modify tenants
CREATE POLICY "Admins can modify tenants"
  ON public.tenants
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    )
  );

-- ============================================
-- ORDERS TABLE RLS
-- ============================================

-- Tenant isolation for orders
CREATE POLICY "Tenant isolation for orders"
  ON public.orders
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM public.users WHERE id = auth.uid()
    )
  );

-- Clients can only see their own orders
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

-- Clients can create orders
CREATE POLICY "Clients can create orders"
  ON public.orders
  FOR INSERT
  WITH CHECK (
    client_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND type IN ('client', 'admin')
    )
  );

-- Only admins can update/delete orders
CREATE POLICY "Admins can update orders"
  ON public.orders
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    )
  );

CREATE POLICY "Admins can delete orders"
  ON public.orders
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    )
  );

-- ============================================
-- ORDER TASKS TABLE RLS
-- ============================================

-- Tenant isolation for order tasks
CREATE POLICY "Tenant isolation for order tasks"
  ON public.order_tasks
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM public.users WHERE id = auth.uid()
    )
  );

-- Talents can only see tasks assigned to them
CREATE POLICY "Talents see assigned order tasks"
  ON public.order_tasks
  FOR SELECT
  USING (
    assigned_to = auth.uid() OR
    -- Admins can see all tasks in their tenant
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    ) OR
    -- Clients can see tasks for their orders
    EXISTS (
      SELECT 1 FROM public.orders 
      WHERE orders.id = order_tasks.order_id 
      AND orders.client_id = auth.uid()
    )
  );

-- Talents can update status of their assigned tasks
CREATE POLICY "Talents can update assigned order tasks"
  ON public.order_tasks
  FOR UPDATE
  USING (
    assigned_to = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    )
  );

-- Only admins can create/delete tasks
CREATE POLICY "Admins can manage order tasks"
  ON public.order_tasks
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    )
  );

CREATE POLICY "Admins can delete order tasks"
  ON public.order_tasks
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    )
  );

-- ============================================
-- AUDIT LOG RLS
-- ============================================

-- Only admins can view audit logs for their tenant
CREATE POLICY "Admins view tenant audit logs"
  ON public.audit_log
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    )
  );

-- System can always insert audit logs (no RLS restriction)
CREATE POLICY "System can insert audit logs"
  ON public.audit_log
  FOR INSERT
  WITH CHECK (TRUE);

-- Users can view their own audit events
CREATE POLICY "Users can view own audit events"
  ON public.audit_log
  FOR SELECT
  USING (user_id = auth.uid());

-- ============================================
-- DATA EXPORTS RLS (GDPR)
-- ============================================

-- Users can only see their own exports
CREATE POLICY "Users see own exports"
  ON public.data_exports
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can request exports
CREATE POLICY "Users can request exports"
  ON public.data_exports
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Users can update their own export requests (e.g., mark as downloaded)
CREATE POLICY "Users can update own exports"
  ON public.data_exports
  FOR UPDATE
  USING (user_id = auth.uid());

-- Admins can view all exports in their tenant (for monitoring)
CREATE POLICY "Admins can view tenant exports"
  ON public.data_exports
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    )
  );

-- ============================================
-- BACKUP METADATA RLS
-- ============================================

-- Only admins can view backup metadata
CREATE POLICY "Admins can view backup metadata"
  ON public.backup_metadata
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    )
  );

-- System can insert backup metadata
CREATE POLICY "System can insert backup metadata"
  ON public.backup_metadata
  FOR INSERT
  WITH CHECK (TRUE);

-- ============================================
-- COMMENTS (documentation)
-- ============================================
COMMENT ON POLICY "Users can view own profile" ON public.users IS 'GDPR Article 15 - Right to Access';
COMMENT ON POLICY "Users can request exports" ON public.data_exports IS 'GDPR Article 20 - Data Portability';
COMMENT ON POLICY "Tenant isolation for orders" ON public.orders IS 'Critical security: Prevent cross-tenant data leakage';
COMMENT ON POLICY "Admins view tenant audit logs" ON public.audit_log IS 'Security compliance: 5-year retention';
