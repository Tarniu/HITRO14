-- HITRO - Talent Profiles Schema
-- Created: 2026-01-24
-- Description: Complete schema for talent onboarding data with proper normalization

-- ============================================
-- TALENT PROFILES TABLE
-- ============================================
-- Core professional information for talents
CREATE TABLE IF NOT EXISTS public.talent_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  
  -- Roles & Skills (stored as JSONB for flexibility)
  roles_with_levels JSONB DEFAULT '[]'::jsonb, -- [{ roleId: 'photographer', level: 'senior' }]
  selected_tools TEXT[] DEFAULT ARRAY[]::TEXT[], -- ['davinci', 'premiere', 'photoshop']
  selected_specialties TEXT[] DEFAULT ARRAY[]::TEXT[], -- ['ads', 'explainers', 'documentaries']
  skill_proof_link TEXT, -- Portfolio/reel URL for verification
  skill_proof_note TEXT, -- Additional context about proof
  
  -- Rates & Pricing
  expected_hourly_rate DECIMAL(10,2),
  min_day_rate DECIMAL(10,2),
  rush_multiplier DECIMAL(3,2) DEFAULT 1.5, -- 1.5 = 50% premium
  weekend_premium_percent INT DEFAULT 50,
  holiday_premium_percent INT DEFAULT 100,
  night_premium_percent INT DEFAULT 30,
  travel_premium_percent INT DEFAULT 20,
  
  -- Work Mode Preferences
  gear_mode TEXT CHECK (gear_mode IN ('on_site', 'remote_only', 'hybrid')),
  travel_radius_km INT DEFAULT 50,
  has_driving_license BOOLEAN DEFAULT FALSE,
  has_car_access BOOLEAN DEFAULT FALSE,
  accepts_international_travel BOOLEAN DEFAULT FALSE,
  
  -- Profile Status
  profile_completeness_score INT DEFAULT 0 CHECK (profile_completeness_score >= 0 AND profile_completeness_score <= 100),
  is_active BOOLEAN DEFAULT TRUE,
  is_verified BOOLEAN DEFAULT FALSE,
  verified_at TIMESTAMPTZ,
  verified_by UUID REFERENCES public.users(id), -- Admin who verified
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  UNIQUE(user_id),
  CONSTRAINT positive_rates CHECK (
    (expected_hourly_rate IS NULL OR expected_hourly_rate > 0) AND
    (min_day_rate IS NULL OR min_day_rate > 0)
  )
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_talent_profiles_user ON public.talent_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_talent_profiles_tenant ON public.talent_profiles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_talent_profiles_active ON public.talent_profiles(is_active);
CREATE INDEX IF NOT EXISTS idx_talent_profiles_verified ON public.talent_profiles(is_verified);

-- GIN indexes for JSONB and array searches
CREATE INDEX IF NOT EXISTS idx_talent_profiles_roles ON public.talent_profiles USING GIN(roles_with_levels);
CREATE INDEX IF NOT EXISTS idx_talent_profiles_tools ON public.talent_profiles USING GIN(selected_tools);
CREATE INDEX IF NOT EXISTS idx_talent_profiles_specialties ON public.talent_profiles USING GIN(selected_specialties);

-- ============================================
-- PORTFOLIO LINKS TABLE
-- ============================================
-- Shareable work samples with metadata
CREATE TABLE IF NOT EXISTS public.portfolio_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  
  -- Link Details
  type TEXT NOT NULL CHECK (type IN ('website', 'vimeo', 'youtube', 'behance', 'instagram', 'drive', 'dropbox', 'other')),
  url TEXT NOT NULL,
  title TEXT,
  description TEXT,
  thumbnail_url TEXT, -- For previews
  
  -- Project Metadata
  role TEXT, -- e.g., 'director', 'editor', 'cinematographer'
  categories TEXT[] DEFAULT ARRAY[]::TEXT[], -- ['ads', 'explainer', 'music_video']
  client_name TEXT, -- Optional - client who commissioned the work
  project_date DATE,
  
  -- Display Options
  is_pinned BOOLEAN DEFAULT FALSE, -- Show prominently
  display_order INT DEFAULT 0,
  
  -- Verification Status
  status TEXT CHECK (status IN ('pending', 'verified', 'broken', 'rejected')) DEFAULT 'pending',
  verified_at TIMESTAMPTZ,
  rejected_reason TEXT,
  
  -- Case Study (optional expanded view)
  case_study_problem TEXT, -- "Client needed..."
  case_study_solution TEXT, -- "We created..."
  case_study_result TEXT, -- "Achieved 2M views..."
  case_study_metrics JSONB DEFAULT '{}'::jsonb, -- { "views": 2000000, "engagement": "4.5%" }
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_portfolio_user ON public.portfolio_links(user_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_tenant ON public.portfolio_links(tenant_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_pinned ON public.portfolio_links(is_pinned);
CREATE INDEX IF NOT EXISTS idx_portfolio_status ON public.portfolio_links(status);
CREATE INDEX IF NOT EXISTS idx_portfolio_order ON public.portfolio_links(display_order);
CREATE INDEX IF NOT EXISTS idx_portfolio_categories ON public.portfolio_links USING GIN(categories);

-- Constraint: Max 3 pinned items per user
CREATE OR REPLACE FUNCTION check_max_pinned_portfolio()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_pinned = TRUE THEN
    IF (SELECT COUNT(*) FROM public.portfolio_links 
        WHERE user_id = NEW.user_id AND is_pinned = TRUE AND id != NEW.id) >= 3 THEN
      RAISE EXCEPTION 'User can have maximum 3 pinned portfolio items';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_max_pinned_portfolio
  BEFORE INSERT OR UPDATE ON public.portfolio_links
  FOR EACH ROW
  EXECUTE FUNCTION check_max_pinned_portfolio();

-- ============================================
-- TALENT AVAILABILITY TABLE
-- ============================================
-- Weekly schedules, vacations, blackout dates
CREATE TABLE IF NOT EXISTS public.talent_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  
  -- Weekly Schedule (recurring)
  weekly_slots JSONB DEFAULT '[]'::jsonb, -- [{ dayOfWeek: 1, from: '09:00', to: '17:00', type: 'available' }]
  timezone TEXT DEFAULT 'Europe/Warsaw',
  hours_per_week INT, -- Optional: target weekly hours
  
  -- One-Time Exceptions
  exceptions JSONB DEFAULT '[]'::jsonb, -- [{ date: '2026-02-15', type: 'unavailable', reason: 'vacation', from: null, to: null }]
  blackout_dates TEXT[] DEFAULT ARRAY[]::TEXT[], -- ['2026-12-24', '2026-12-25'] - full day blocks
  
  -- Premium Availability (for pricing multipliers)
  available_on_weekends BOOLEAN DEFAULT FALSE,
  available_on_holidays BOOLEAN DEFAULT FALSE,
  available_at_night BOOLEAN DEFAULT FALSE, -- 22:00-06:00
  available_for_travel BOOLEAN DEFAULT FALSE,
  
  -- Buffer Settings
  min_notice_hours INT DEFAULT 24, -- Minimum booking notice
  max_booking_advance_days INT DEFAULT 90, -- How far ahead can book
  
  -- Metadata
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  UNIQUE(user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_availability_user ON public.talent_availability(user_id);
CREATE INDEX IF NOT EXISTS idx_availability_tenant ON public.talent_availability(tenant_id);
CREATE INDEX IF NOT EXISTS idx_availability_weekends ON public.talent_availability(available_on_weekends);
CREATE INDEX IF NOT EXISTS idx_availability_holidays ON public.talent_availability(available_on_holidays);

-- GIN indexes for JSONB queries
CREATE INDEX IF NOT EXISTS idx_availability_weekly_slots ON public.talent_availability USING GIN(weekly_slots);
CREATE INDEX IF NOT EXISTS idx_availability_exceptions ON public.talent_availability USING GIN(exceptions);
CREATE INDEX IF NOT EXISTS idx_availability_blackout ON public.talent_availability USING GIN(blackout_dates);

-- ============================================
-- TALENT GEAR INVENTORY TABLE
-- ============================================
-- Equipment owned by talents (camera, audio, lights, etc.)
CREATE TABLE IF NOT EXISTS public.talent_gear (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  
  -- Item Details
  category TEXT NOT NULL CHECK (category IN ('camera', 'audio', 'light', 'grip', 'drone', 'other')),
  item_name TEXT NOT NULL, -- e.g., "Sony A7S III"
  brand TEXT, -- "Sony"
  model TEXT, -- "A7S III"
  level TEXT CHECK (level IN ('basic', 'pro', 'cinema')),
  condition TEXT CHECK (condition IN ('excellent', 'good', 'fair', 'needs_repair')) DEFAULT 'good',
  purchase_year INT,
  
  -- Rental Options
  available_for_rental BOOLEAN DEFAULT FALSE,
  rental_rate_per_day DECIMAL(10,2),
  rental_rate_per_week DECIMAL(10,2),
  insurance_required BOOLEAN DEFAULT FALSE,
  replacement_value DECIMAL(10,2), -- For insurance
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  last_maintenance_date DATE,
  notes TEXT, -- Free-form notes
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_gear_user ON public.talent_gear(user_id);
CREATE INDEX IF NOT EXISTS idx_gear_tenant ON public.talent_gear(tenant_id);
CREATE INDEX IF NOT EXISTS idx_gear_category ON public.talent_gear(category);
CREATE INDEX IF NOT EXISTS idx_gear_rental ON public.talent_gear(available_for_rental);
CREATE INDEX IF NOT EXISTS idx_gear_active ON public.talent_gear(is_active);

-- ============================================
-- TALENT PAYOUT SETTINGS TABLE
-- ============================================
-- Payment & legal information (sensitive data - extra security)
CREATE TABLE IF NOT EXISTS public.talent_payout_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  
  -- Settlement Type
  settlement_type TEXT CHECK (settlement_type IN ('b2b', 'uod', 'employment_contract', 'other')),
  
  -- B2B Data (for companies/freelancers)
  company_name TEXT,
  nip TEXT, -- Polish tax ID (NIP)
  regon TEXT, -- Polish business registry number
  krs TEXT, -- Polish court registry number (for companies)
  company_address TEXT,
  invoice_email TEXT,
  vat_status TEXT CHECK (vat_status IN ('vat_payer', 'vat_exempt', 'vat_margin')),
  
  -- UoD Data (contract of mandate - Umowa o Dzieło)
  full_legal_name TEXT,
  pesel TEXT, -- Polish personal ID number
  id_card_number TEXT,
  personal_address TEXT,
  
  -- Payout Method
  payout_method TEXT CHECK (payout_method IN ('bank_transfer', 'wise', 'paypal', 'stripe', 'revolut')),
  iban TEXT,
  swift_bic TEXT,
  bank_name TEXT,
  account_holder_name TEXT,
  
  -- Alternative Payout Details (JSONB for flexibility)
  alternative_payout_details JSONB DEFAULT '{}'::jsonb, -- For Wise, PayPal, etc.
  
  -- Legal Consents
  terms_agreed BOOLEAN DEFAULT FALSE,
  terms_agreed_at TIMESTAMPTZ,
  terms_version TEXT, -- e.g., "v2.1"
  data_processing_agreed BOOLEAN DEFAULT FALSE,
  marketing_agreed BOOLEAN DEFAULT FALSE,
  
  -- Verification Status
  payout_ready BOOLEAN DEFAULT FALSE, -- All required fields filled
  verified_at TIMESTAMPTZ,
  verified_by UUID REFERENCES public.users(id), -- Admin who verified
  rejection_reason TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  UNIQUE(user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_payout_user ON public.talent_payout_settings(user_id);
CREATE INDEX IF NOT EXISTS idx_payout_tenant ON public.talent_payout_settings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_payout_ready ON public.talent_payout_settings(payout_ready);
CREATE INDEX IF NOT EXISTS idx_payout_verified ON public.talent_payout_settings(verified_at);

-- Mask sensitive data in logs (PII protection)
COMMENT ON COLUMN public.talent_payout_settings.nip IS 'PII - Polish tax ID';
COMMENT ON COLUMN public.talent_payout_settings.pesel IS 'PII - Polish personal ID (SENSITIVE)';
COMMENT ON COLUMN public.talent_payout_settings.iban IS 'PII - Bank account number';
COMMENT ON COLUMN public.talent_payout_settings.id_card_number IS 'PII - ID card number';

-- ============================================
-- UPDATED_AT TRIGGERS
-- ============================================
CREATE TRIGGER update_talent_profiles_updated_at 
  BEFORE UPDATE ON public.talent_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_portfolio_links_updated_at 
  BEFORE UPDATE ON public.portfolio_links
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_talent_availability_updated_at 
  BEFORE UPDATE ON public.talent_availability
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_talent_gear_updated_at 
  BEFORE UPDATE ON public.talent_gear
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_talent_payout_settings_updated_at 
  BEFORE UPDATE ON public.talent_payout_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- HELPER FUNCTION: Calculate Profile Completeness
-- ============================================
CREATE OR REPLACE FUNCTION calculate_profile_completeness(user_uuid UUID)
RETURNS INT AS $$
DECLARE
  score INT := 0;
  profile_exists BOOLEAN;
  portfolio_count INT;
  availability_exists BOOLEAN;
  gear_count INT;
  payout_ready BOOLEAN;
BEGIN
  -- Check talent_profiles (30 points)
  SELECT EXISTS(
    SELECT 1 FROM public.talent_profiles 
    WHERE user_id = user_uuid AND is_active = TRUE
  ) INTO profile_exists;
  
  IF profile_exists THEN
    score := score + 30;
  END IF;
  
  -- Check portfolio_links (20 points)
  SELECT COUNT(*) INTO portfolio_count 
  FROM public.portfolio_links 
  WHERE user_id = user_uuid AND status = 'verified';
  
  score := score + LEAST(portfolio_count * 5, 20); -- Max 20 points (4+ items)
  
  -- Check availability (20 points)
  SELECT EXISTS(
    SELECT 1 FROM public.talent_availability 
    WHERE user_id = user_uuid AND weekly_slots IS NOT NULL
  ) INTO availability_exists;
  
  IF availability_exists THEN
    score := score + 20;
  END IF;
  
  -- Check gear (15 points)
  SELECT COUNT(*) INTO gear_count 
  FROM public.talent_gear 
  WHERE user_id = user_uuid AND is_active = TRUE;
  
  score := score + LEAST(gear_count * 5, 15); -- Max 15 points (3+ items)
  
  -- Check payout settings (15 points)
  SELECT payout_ready INTO payout_ready 
  FROM public.talent_payout_settings 
  WHERE user_id = user_uuid;
  
  IF payout_ready THEN
    score := score + 15;
  END IF;
  
  RETURN score;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- COMMENTS (Documentation)
-- ============================================
COMMENT ON TABLE public.talent_profiles IS 'Core professional info for talents (skills, rates, work mode)';
COMMENT ON TABLE public.portfolio_links IS 'Talent work samples with verification status';
COMMENT ON TABLE public.talent_availability IS 'Weekly schedules, blackout dates, premium availability';
COMMENT ON TABLE public.talent_gear IS 'Equipment inventory with rental options';
COMMENT ON TABLE public.talent_payout_settings IS 'Payment & legal data (PII - extra security required)';
COMMENT ON FUNCTION calculate_profile_completeness IS 'Calculate profile completeness score (0-100)';
