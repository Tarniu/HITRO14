-- HITRO Database Schema - Initial Migration
-- Created: 2025-12-11
-- Description: Core tables for HITRO platform with GDPR compliance

-- ============================================
-- TENANTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  subdomain TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE
);

-- Create index
CREATE INDEX IF NOT EXISTS idx_tenants_subdomain ON public.tenants(subdomain);
CREATE INDEX IF NOT EXISTS idx_tenants_active ON public.tenants(is_active);

-- ============================================
-- USERS TABLE (extends Supabase auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  type TEXT NOT NULL CHECK (type IN ('client', 'talent', 'admin')),
  
  -- Personal Data (PII - subject to deletion)
  first_name TEXT,
  last_name TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  date_of_birth DATE,
  gender TEXT,
  nationality TEXT,
  
  -- Business Data
  preferred_language TEXT DEFAULT 'en',
  preferred_currency TEXT DEFAULT 'USD',
  
  -- Deletion tracking (GDPR Article 17)
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMP WITH TIME ZONE,
  deletion_reason TEXT,
  pseudonym_id TEXT, -- e.g., "Deleted User #ABC123"
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_tenant_id ON public.users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_users_deleted ON public.users(is_deleted);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_type ON public.users(type);

-- ============================================
-- AUDIT LOG TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL, -- NULL if user deleted
  action TEXT NOT NULL, -- 'user.delete', 'data.export', 'order.create', etc.
  resource_type TEXT, -- 'user', 'order', 'task', etc.
  resource_id UUID,
  details JSONB DEFAULT '{}'::jsonb, -- Flexible storage for action details
  ip_address INET,
  user_agent TEXT,
  severity TEXT CHECK (severity IN ('info', 'warning', 'critical')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_audit_tenant ON public.audit_log(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_user ON public.audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_action ON public.audit_log(action);
CREATE INDEX IF NOT EXISTS idx_audit_created ON public.audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_severity ON public.audit_log(severity);

-- ============================================
-- DATA EXPORTS TABLE (GDPR Article 20)
-- ============================================
CREATE TABLE IF NOT EXISTS public.data_exports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  status TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'ready', 'expired', 'error')),
  export_type TEXT NOT NULL, -- 'gdpr_full', 'profile_only', 'orders_only', etc.
  included_data JSONB DEFAULT '{}'::jsonb, -- { "profile": true, "orders": true, "messages": true }
  file_url TEXT, -- Signed URL to download (expires after 7 days)
  file_size_bytes BIGINT,
  encryption_verified BOOLEAN DEFAULT FALSE,
  error_message TEXT,
  expires_at TIMESTAMP WITH TIME ZONE,
  downloaded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_exports_user ON public.data_exports(user_id);
CREATE INDEX IF NOT EXISTS idx_exports_status ON public.data_exports(status);
CREATE INDEX IF NOT EXISTS idx_exports_expires ON public.data_exports(expires_at);
CREATE INDEX IF NOT EXISTS idx_exports_tenant ON public.data_exports(tenant_id);

-- ============================================
-- ORDERS TABLE (with tenant isolation)
-- ============================================
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  client_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT, -- Prevent deletion if has orders
  
  -- Order details
  package_id TEXT NOT NULL,
  status TEXT NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  
  -- Client info (preserved even if client deletes account)
  client_name_snapshot TEXT, -- Name at time of order
  client_email_snapshot TEXT, -- Email at time of order
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_tenant ON public.orders(tenant_id);
CREATE INDEX IF NOT EXISTS idx_orders_client ON public.orders(client_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON public.orders(created_at DESC);

-- ============================================
-- ORDER TASKS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.order_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES public.users(id) ON DELETE SET NULL, -- NULL if talent deleted
  
  -- Task details
  template_id TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL,
  
  -- Talent info snapshot (preserved if talent deleted)
  assignee_name_snapshot TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.order_tasks
  ADD COLUMN IF NOT EXISTS tenant_id UUID,
  ADD COLUMN IF NOT EXISTS order_id UUID,
  ADD COLUMN IF NOT EXISTS template_id TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT,
  ADD COLUMN IF NOT EXISTS assignee_name_snapshot TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_order_tasks_tenant ON public.order_tasks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_order_tasks_order ON public.order_tasks(order_id);
CREATE INDEX IF NOT EXISTS idx_order_tasks_assigned ON public.order_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_order_tasks_status ON public.order_tasks(status);

-- ============================================
-- BACKUPS METADATA TABLE (for tracking)
-- ============================================
CREATE TABLE IF NOT EXISTS public.backup_metadata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_type TEXT NOT NULL CHECK (backup_type IN ('full', 'incremental', 'transaction_log')),
  storage_location TEXT NOT NULL, -- S3/Azure blob URL
  file_size_bytes BIGINT,
  encryption_key_id TEXT, -- KMS key ID used
  backup_started_at TIMESTAMP WITH TIME ZONE NOT NULL,
  backup_completed_at TIMESTAMP WITH TIME ZONE,
  retention_expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  verified_at TIMESTAMP WITH TIME ZONE, -- Last verification test
  status TEXT CHECK (status IN ('in_progress', 'completed', 'failed', 'expired')),
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_backups_type ON public.backup_metadata(backup_type);
CREATE INDEX IF NOT EXISTS idx_backups_retention ON public.backup_metadata(retention_expires_at);
CREATE INDEX IF NOT EXISTS idx_backups_status ON public.backup_metadata(status);

-- ============================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON public.tenants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_order_tasks_updated_at BEFORE UPDATE ON public.order_tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- COMMENTS (documentation)
-- ============================================
COMMENT ON TABLE public.users IS 'User accounts with GDPR pseudonymization support';
COMMENT ON COLUMN public.users.is_deleted IS 'User requested account deletion (GDPR Article 17)';
COMMENT ON COLUMN public.users.pseudonym_id IS 'Pseudonymized identity after deletion';
COMMENT ON TABLE public.audit_log IS 'Security audit trail (retained 5 years)';
COMMENT ON TABLE public.data_exports IS 'GDPR Article 20 data export requests';
COMMENT ON TABLE public.backup_metadata IS 'Backup tracking for compliance (7-year retention)';
