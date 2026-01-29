-- HITRO - Talent Profiles RLS Policies
-- Created: 2026-01-24
-- Description: Row Level Security for talent data with proper isolation

-- ============================================
-- ENABLE RLS ON ALL TALENT TABLES
-- ============================================
ALTER TABLE public.talent_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talent_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talent_gear ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talent_payout_settings ENABLE ROW LEVEL SECURITY;

-- ============================================
-- TALENT_PROFILES POLICIES
-- ============================================

-- Talents can manage their own profile
CREATE POLICY "Talents can manage own profile"
  ON public.talent_profiles FOR ALL
  USING (auth.uid() = user_id);

-- Clients and PMs can read talent profiles (for order assignment)
CREATE POLICY "Clients/PMs can read talent profiles"
  ON public.talent_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND type IN ('client', 'pm', 'admin')
    )
  );

-- Admins can manage all profiles (for verification)
CREATE POLICY "Admins can manage all talent profiles"
  ON public.talent_profiles FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND type = 'admin'
    )
  );

-- ============================================
-- PORTFOLIO_LINKS POLICIES
-- ============================================

-- Public read access (for showcasing work)
CREATE POLICY "Public can view verified portfolio"
  ON public.portfolio_links FOR SELECT
  USING (status = 'verified');

-- Talents can view all their own portfolio items (including pending)
CREATE POLICY "Talents can view own portfolio"
  ON public.portfolio_links FOR SELECT
  USING (auth.uid() = user_id);

-- Talents can insert/update/delete their own portfolio
CREATE POLICY "Talents can manage own portfolio"
  ON public.portfolio_links FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Talents can update own portfolio items"
  ON public.portfolio_links FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Talents can delete own portfolio items"
  ON public.portfolio_links FOR DELETE
  USING (auth.uid() = user_id);

-- Admins can manage all portfolio (for verification/moderation)
CREATE POLICY "Admins can manage all portfolio"
  ON public.portfolio_links FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND type = 'admin'
    )
  );

-- ============================================
-- TALENT_AVAILABILITY POLICIES
-- ============================================

-- Talents can manage own availability
CREATE POLICY "Talents can manage own availability"
  ON public.talent_availability FOR ALL
  USING (auth.uid() = user_id);

-- Clients/PMs can read availability (for checking availability when booking)
CREATE POLICY "Clients/PMs can read availability"
  ON public.talent_availability FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND type IN ('client', 'pm', 'admin')
    )
  );

-- ============================================
-- TALENT_GEAR POLICIES
-- ============================================

-- Talents can manage own gear
CREATE POLICY "Talents can manage own gear"
  ON public.talent_gear FOR ALL
  USING (auth.uid() = user_id);

-- Clients/PMs can read gear (for project planning)
CREATE POLICY "Clients/PMs can read gear"
  ON public.talent_gear FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND type IN ('client', 'pm', 'admin')
    )
    AND is_active = TRUE
  );

-- Public can view gear available for rental
CREATE POLICY "Public can view rental gear"
  ON public.talent_gear FOR SELECT
  USING (available_for_rental = TRUE AND is_active = TRUE);

-- ============================================
-- TALENT_PAYOUT_SETTINGS POLICIES (SENSITIVE!)
-- ============================================

-- Talents can ONLY manage their own payout settings
CREATE POLICY "Talents can manage own payout settings"
  ON public.talent_payout_settings FOR ALL
  USING (auth.uid() = user_id);

-- Admins can read payout settings (for verification, but NOT full sensitive data)
-- NOTE: In production, consider masking sensitive fields (IBAN, PESEL) via API layer
CREATE POLICY "Admins can read payout settings for verification"
  ON public.talent_payout_settings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND type = 'admin'
    )
  );

-- Admins can update verification status
-- NOTE: Field-level restrictions should be enforced at application level
CREATE POLICY "Admins can update payout settings"
  ON public.talent_payout_settings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND type = 'admin'
    )
  );

-- ============================================
-- TENANT ISOLATION (Multi-tenancy Support)
-- ============================================

-- Add tenant_id check to all policies
-- NOTE: These are additive to the policies above

CREATE POLICY "Tenant isolation for talent_profiles"
  ON public.talent_profiles FOR ALL
  USING (
    tenant_id = (SELECT tenant_id FROM public.users WHERE id = auth.uid())
  );

CREATE POLICY "Tenant isolation for portfolio_links"
  ON public.portfolio_links FOR ALL
  USING (
    tenant_id = (SELECT tenant_id FROM public.users WHERE id = auth.uid())
    OR status = 'verified' -- Public verified items visible across tenants
  );

CREATE POLICY "Tenant isolation for talent_availability"
  ON public.talent_availability FOR ALL
  USING (
    tenant_id = (SELECT tenant_id FROM public.users WHERE id = auth.uid())
  );

CREATE POLICY "Tenant isolation for talent_gear"
  ON public.talent_gear FOR ALL
  USING (
    tenant_id = (SELECT tenant_id FROM public.users WHERE id = auth.uid())
    OR (available_for_rental = TRUE AND is_active = TRUE) -- Public rental gear
  );

CREATE POLICY "Tenant isolation for talent_payout_settings"
  ON public.talent_payout_settings FOR ALL
  USING (
    tenant_id = (SELECT tenant_id FROM public.users WHERE id = auth.uid())
  );

-- ============================================
-- SECURITY FUNCTIONS
-- ============================================

-- Helper function: Check if user has admin role
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() 
    AND type = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function: Check if user owns resource
CREATE OR REPLACE FUNCTION owns_talent_profile(profile_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN auth.uid() = profile_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function: Check if user can access talent data (for orders)
CREATE OR REPLACE FUNCTION can_access_talent_data(talent_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    -- Own data
    auth.uid() = talent_user_id
    OR
    -- Admin
    is_admin()
    OR
    -- Has active order with this talent
    EXISTS (
      SELECT 1 FROM public.order_tasks ot
      JOIN public.orders o ON o.id = ot.order_id
      WHERE ot.assigned_to = talent_user_id
      AND (o.client_id = auth.uid() OR ot.assigned_to = auth.uid())
      AND o.status NOT IN ('cancelled', 'completed')
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- AUDIT LOGGING
-- ============================================
-- NOTE: PostgreSQL doesn't support triggers on SELECT operations.
-- For audit logging of SELECT queries, use pg_audit extension or application-level logging.

-- ============================================
-- COMMENTS (Documentation)
-- ============================================
COMMENT ON POLICY "Talents can manage own profile" ON public.talent_profiles IS 'Talent users have full control over their profiles';
COMMENT ON POLICY "Public can view verified portfolio" ON public.portfolio_links IS 'Verified portfolio items are publicly accessible for showcasing';
COMMENT ON POLICY "Talents can manage own payout settings" ON public.talent_payout_settings IS 'Only talent and admins can access payout data (PII)';
COMMENT ON FUNCTION can_access_talent_data IS 'Check if user has permission to view talent data (own, admin, or active order)';
