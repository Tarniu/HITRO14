-- ============================================================================
-- HOLIDAYS SCHEMA MIGRATION
-- ============================================================================
-- Purpose: Store Polish statutory holidays for surcharge calculations
-- Author: HITRO Development Team
-- Date: 2025-01-07
-- ============================================================================

-- Drop existing table if exists (for development)
DROP TABLE IF EXISTS holidays CASCADE;

-- Create holidays table
CREATE TABLE public.holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Date & Name
  date DATE NOT NULL UNIQUE,
  name TEXT NOT NULL,
  name_en TEXT,
  
  -- Type Classification
  type TEXT NOT NULL CHECK (type IN ('STATUTORY', 'MOVABLE', 'CUSTOM')),
  
  -- Location
  country TEXT DEFAULT 'PL' NOT NULL,
  
  -- Surcharge Configuration
  premium_percentage INTEGER DEFAULT 100 NOT NULL,
  
  -- Status
  is_active BOOLEAN DEFAULT true NOT NULL,
  
  -- Metadata
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_holidays_date ON public.holidays(date);
CREATE INDEX idx_holidays_country ON public.holidays(country);
CREATE INDEX idx_holidays_type ON public.holidays(type);
CREATE INDEX idx_holidays_active ON public.holidays(is_active);
CREATE INDEX idx_holidays_date_country ON public.holidays(date, country) WHERE is_active = true;

-- Updated timestamp trigger
CREATE OR REPLACE FUNCTION update_holidays_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER holidays_updated_at_trigger
  BEFORE UPDATE ON public.holidays
  FOR EACH ROW
  EXECUTE FUNCTION update_holidays_updated_at();

-- ============================================================================
-- SEED DATA: Polish Statutory Holidays 2025-2027
-- ============================================================================

-- 2025 Holidays
INSERT INTO public.holidays (date, name, name_en, type, country, premium_percentage) VALUES
  -- Statutory (fixed dates)
  ('2025-01-01', 'Nowy Rok', 'New Year''s Day', 'STATUTORY', 'PL', 100),
  ('2025-01-06', 'Święto Trzech Króli', 'Epiphany', 'STATUTORY', 'PL', 100),
  ('2025-05-01', 'Święto Pracy', 'Labour Day', 'STATUTORY', 'PL', 100),
  ('2025-05-03', 'Święto Konstytucji 3 Maja', 'Constitution Day', 'STATUTORY', 'PL', 100),
  ('2025-08-15', 'Wniebowzięcie Najświętszej Maryi Panny', 'Assumption of Mary', 'STATUTORY', 'PL', 100),
  ('2025-11-01', 'Wszystkich Świętych', 'All Saints'' Day', 'STATUTORY', 'PL', 100),
  ('2025-11-11', 'Narodowe Święto Niepodległości', 'Independence Day', 'STATUTORY', 'PL', 100),
  ('2025-12-25', 'Boże Narodzenie (pierwszy dzień)', 'Christmas Day', 'STATUTORY', 'PL', 100),
  ('2025-12-26', 'Boże Narodzenie (drugi dzień)', 'Boxing Day', 'STATUTORY', 'PL', 100),
  
  -- Movable holidays (Easter-dependent)
  ('2025-04-20', 'Niedziela Wielkanocna', 'Easter Sunday', 'MOVABLE', 'PL', 100),
  ('2025-04-21', 'Poniedziałek Wielkanocny', 'Easter Monday', 'MOVABLE', 'PL', 100),
  ('2025-06-08', 'Zielone Świątki', 'Pentecost', 'MOVABLE', 'PL', 100),
  ('2025-06-19', 'Boże Ciało', 'Corpus Christi', 'MOVABLE', 'PL', 100);

-- 2026 Holidays
INSERT INTO public.holidays (date, name, name_en, type, country, premium_percentage) VALUES
  -- Statutory (fixed dates)
  ('2026-01-01', 'Nowy Rok', 'New Year''s Day', 'STATUTORY', 'PL', 100),
  ('2026-01-06', 'Święto Trzech Króli', 'Epiphany', 'STATUTORY', 'PL', 100),
  ('2026-05-01', 'Święto Pracy', 'Labour Day', 'STATUTORY', 'PL', 100),
  ('2026-05-03', 'Święto Konstytucji 3 Maja', 'Constitution Day', 'STATUTORY', 'PL', 100),
  ('2026-08-15', 'Wniebowzięcie Najświętszej Maryi Panny', 'Assumption of Mary', 'STATUTORY', 'PL', 100),
  ('2026-11-01', 'Wszystkich Świętych', 'All Saints'' Day', 'STATUTORY', 'PL', 100),
  ('2026-11-11', 'Narodowe Święto Niepodległości', 'Independence Day', 'STATUTORY', 'PL', 100),
  ('2026-12-25', 'Boże Narodzenie (pierwszy dzień)', 'Christmas Day', 'STATUTORY', 'PL', 100),
  ('2026-12-26', 'Boże Narodzenie (drugi dzień)', 'Boxing Day', 'STATUTORY', 'PL', 100),
  
  -- Movable holidays (Easter-dependent)
  ('2026-04-05', 'Niedziela Wielkanocna', 'Easter Sunday', 'MOVABLE', 'PL', 100),
  ('2026-04-06', 'Poniedziałek Wielkanocny', 'Easter Monday', 'MOVABLE', 'PL', 100),
  ('2026-05-24', 'Zielone Świątki', 'Pentecost', 'MOVABLE', 'PL', 100),
  ('2026-06-04', 'Boże Ciało', 'Corpus Christi', 'MOVABLE', 'PL', 100);

-- 2027 Holidays
INSERT INTO public.holidays (date, name, name_en, type, country, premium_percentage) VALUES
  -- Statutory (fixed dates)
  ('2027-01-01', 'Nowy Rok', 'New Year''s Day', 'STATUTORY', 'PL', 100),
  ('2027-01-06', 'Święto Trzech Króli', 'Epiphany', 'STATUTORY', 'PL', 100),
  ('2027-05-01', 'Święto Pracy', 'Labour Day', 'STATUTORY', 'PL', 100),
  ('2027-05-03', 'Święto Konstytucji 3 Maja', 'Constitution Day', 'STATUTORY', 'PL', 100),
  ('2027-08-15', 'Wniebowzięcie Najświętszej Maryi Panny', 'Assumption of Mary', 'STATUTORY', 'PL', 100),
  ('2027-11-01', 'Wszystkich Świętych', 'All Saints'' Day', 'STATUTORY', 'PL', 100),
  ('2027-11-11', 'Narodowe Święto Niepodległości', 'Independence Day', 'STATUTORY', 'PL', 100),
  ('2027-12-25', 'Boże Narodzenie (pierwszy dzień)', 'Christmas Day', 'STATUTORY', 'PL', 100),
  ('2027-12-26', 'Boże Narodzenie (drugi dzień)', 'Boxing Day', 'STATUTORY', 'PL', 100),
  
  -- Movable holidays (Easter-dependent)
  ('2027-03-28', 'Niedziela Wielkanocna', 'Easter Sunday', 'MOVABLE', 'PL', 100),
  ('2027-03-29', 'Poniedziałek Wielkanocny', 'Easter Monday', 'MOVABLE', 'PL', 100),
  ('2027-05-16', 'Zielone Świątki', 'Pentecost', 'MOVABLE', 'PL', 100),
  ('2027-05-27', 'Boże Ciało', 'Corpus Christi', 'MOVABLE', 'PL', 100);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS
ALTER TABLE public.holidays ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read active holidays
CREATE POLICY "Everyone can read active holidays"
  ON public.holidays
  FOR SELECT
  USING (is_active = true);

-- Policy: Only admins can insert holidays
CREATE POLICY "Only admins can insert holidays"
  ON public.holidays
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE public.users.id = auth.uid()
      AND public.users.type = 'admin'
    )
  );

-- Policy: Only admins can update holidays
CREATE POLICY "Only admins can update holidays"
  ON public.holidays
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE public.users.id = auth.uid()
      AND public.users.type = 'admin'
    )
  );

-- Policy: Only admins can delete holidays (soft delete via is_active)
CREATE POLICY "Only admins can delete holidays"
  ON public.holidays
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE public.users.id = auth.uid()
      AND public.users.type = 'admin'
    )
  );

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function: Check if a date is a holiday
CREATE OR REPLACE FUNCTION is_holiday(check_date DATE, check_country TEXT DEFAULT 'PL')
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.holidays
    WHERE date = check_date
    AND country = check_country
    AND is_active = true
  );
END;
$$ LANGUAGE plpgsql STABLE;

-- Function: Get holiday details for a date
CREATE OR REPLACE FUNCTION get_holiday(check_date DATE, check_country TEXT DEFAULT 'PL')
RETURNS TABLE (
  id UUID,
  name TEXT,
  name_en TEXT,
  type TEXT,
  premium_percentage INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT h.id, h.name, h.name_en, h.type, h.premium_percentage
  FROM public.holidays h
  WHERE h.date = check_date
  AND h.country = check_country
  AND h.is_active = true
  LIMIT 1;
END;
$$ LANGUAGE plpgsql STABLE;

-- Function: Get all holidays for a year
CREATE OR REPLACE FUNCTION get_holidays_by_year(year_num INTEGER, check_country TEXT DEFAULT 'PL')
RETURNS TABLE (
  id UUID,
  date DATE,
  name TEXT,
  name_en TEXT,
  type TEXT,
  premium_percentage INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT h.id, h.date, h.name, h.name_en, h.type, h.premium_percentage
  FROM public.holidays h
  WHERE EXTRACT(YEAR FROM h.date) = year_num
  AND h.country = check_country
  AND h.is_active = true
  ORDER BY h.date ASC;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE holidays IS 'Polish statutory holidays for surcharge calculations';
COMMENT ON COLUMN holidays.date IS 'Holiday date (YYYY-MM-DD)';
COMMENT ON COLUMN holidays.name IS 'Holiday name in Polish';
COMMENT ON COLUMN holidays.name_en IS 'Holiday name in English (optional)';
COMMENT ON COLUMN holidays.type IS 'STATUTORY (fixed), MOVABLE (Easter-dependent), or CUSTOM';
COMMENT ON COLUMN holidays.country IS 'Country code (ISO 3166-1 alpha-2)';
COMMENT ON COLUMN holidays.premium_percentage IS 'Surcharge percentage (default 100 = +100%)';
COMMENT ON COLUMN holidays.is_active IS 'Whether this holiday is active (soft delete)';

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- Count holidays by year
SELECT 
  EXTRACT(YEAR FROM date) AS year,
  COUNT(*) AS holiday_count
FROM holidays
WHERE is_active = true
GROUP BY EXTRACT(YEAR FROM date)
ORDER BY year;

-- List all holidays
SELECT 
  date,
  name,
  type,
  premium_percentage
FROM holidays
WHERE is_active = true
ORDER BY date;

-- ============================================================================
-- MIGRATION COMPLETE
-- ============================================================================
