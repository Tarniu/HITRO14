-- Migration: Add rush_minimum_notice_hours to talent_profiles
-- Remove old rush_policy_enabled and rush_fee_percent (DEPRECATED)
-- Add pricing_breakdown JSONB to orders

-- 1. Update talent_profiles table
ALTER TABLE talent_profiles
  ADD COLUMN IF NOT EXISTS rush_minimum_notice_hours INTEGER
  CHECK (rush_minimum_notice_hours IN (12, 24, 48));

-- Add comment
COMMENT ON COLUMN talent_profiles.rush_minimum_notice_hours IS 
  'Talent rush preference: 12h/24h/48h minimum notice. NULL = accepts any deadline. System calculates rush premium automatically.';

-- Migrate existing data (if rush_policy_enabled exists)
-- Map old rush_fee_percent to new rush_minimum_notice_hours
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'talent_profiles' 
    AND column_name = 'rush_policy_enabled'
  ) THEN
    UPDATE talent_profiles
    SET rush_minimum_notice_hours = 
      CASE 
        WHEN rush_fee_percent >= 50 THEN 12  -- High fee preference → prefers long notice (12h)
        WHEN rush_fee_percent >= 30 THEN 24  -- Medium fee → standard notice (24h)
        WHEN rush_fee_percent >= 20 THEN 48  -- Low fee → flexible (48h)
        ELSE 48                               -- Default
      END
    WHERE rush_policy_enabled = true
      AND rush_minimum_notice_hours IS NULL;
    
    -- Optional: Mark old columns as deprecated (don't drop yet for rollback safety)
    -- ALTER TABLE talent_profiles 
    --   DROP COLUMN IF EXISTS rush_policy_enabled,
    --   DROP COLUMN IF EXISTS rush_fee_percent;
  END IF;
END $$;

-- 2. Update orders table - add pricing_breakdown JSONB
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS pricing_breakdown JSONB;

-- Add comment
COMMENT ON COLUMN orders.pricing_breakdown IS 
  'Complete pricing breakdown including rush premium, PM overhead, margin, risk buffer. See OrderPricingBreakdown type.';

-- Create index for rush premium queries
CREATE INDEX IF NOT EXISTS idx_orders_pricing_breakdown_rush 
  ON orders ((pricing_breakdown->'rushPremium'->>'isRush'))
  WHERE (pricing_breakdown->'rushPremium'->>'isRush')::boolean = true;

-- Create index for urgency level
CREATE INDEX IF NOT EXISTS idx_orders_pricing_breakdown_urgency
  ON orders ((pricing_breakdown->'rushPremium'->>'urgencyLevel'))
  WHERE pricing_breakdown->'rushPremium' IS NOT NULL;

-- 3. Add helper function for rush calculation (optional - can be done in app layer)
CREATE OR REPLACE FUNCTION calculate_hours_until_deadline(deadline_date TIMESTAMPTZ)
RETURNS NUMERIC AS $$
BEGIN
  RETURN EXTRACT(EPOCH FROM (deadline_date - NOW())) / 3600;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

COMMENT ON FUNCTION calculate_hours_until_deadline IS 
  'Helper function to calculate hours until deadline. Used for rush tier determination.';

-- 4. Add view for orders with rush premium (simplified - only uses pricing_breakdown)
CREATE OR REPLACE VIEW orders_with_rush AS
SELECT 
  o.id,
  o.status,
  o.created_at,
  o.updated_at,
  (o.pricing_breakdown->'rushPremium'->>'isRush')::boolean as is_rush,
  (o.pricing_breakdown->'rushPremium'->>'urgencyLevel')::text as urgency_level,
  (o.pricing_breakdown->'rushPremium'->>'orderDeadlineHours')::numeric as order_deadline_hours,
  (o.pricing_breakdown->'rushPremium'->>'clientRushMultiplier')::numeric as client_rush_multiplier,
  (o.pricing_breakdown->'rushPremium'->>'clientRushAmount')::numeric as client_rush_amount,
  (o.pricing_breakdown->'rushPremium'->>'talentRushMultiplier')::numeric as talent_rush_multiplier,
  (o.pricing_breakdown->'rushPremium'->>'talentRushAmount')::numeric as talent_rush_amount,
  (o.pricing_breakdown->'rushPremium'->>'reason')::text as rush_reason
FROM orders o
WHERE o.pricing_breakdown IS NOT NULL;

COMMENT ON VIEW orders_with_rush IS 
  'View for easy querying of orders with rush premium information extracted from pricing_breakdown JSONB.';

-- 5. Add analytics query helpers
CREATE OR REPLACE VIEW rush_analytics AS
SELECT
  DATE_TRUNC('day', created_at) as day,
  COUNT(*) FILTER (WHERE (pricing_breakdown->'rushPremium'->>'isRush')::boolean = true) as rush_orders_count,
  COUNT(*) as total_orders_count,
  ROUND(
    COUNT(*) FILTER (WHERE (pricing_breakdown->'rushPremium'->>'isRush')::boolean = true)::numeric / 
    NULLIF(COUNT(*), 0) * 100, 
    2
  ) as rush_percentage,
  AVG((pricing_breakdown->'rushPremium'->>'clientRushAmount')::numeric) 
    FILTER (WHERE (pricing_breakdown->'rushPremium'->>'isRush')::boolean = true) as avg_client_rush_amount,
  AVG((pricing_breakdown->'rushPremium'->>'talentRushAmount')::numeric)
    FILTER (WHERE (pricing_breakdown->'rushPremium'->>'isRush')::boolean = true) as avg_talent_rush_amount,
  COUNT(*) FILTER (WHERE (pricing_breakdown->'rushPremium'->>'urgencyLevel')::text = 'ULTRA_RUSH') as ultra_rush_count,
  COUNT(*) FILTER (WHERE (pricing_breakdown->'rushPremium'->>'urgencyLevel')::text = 'HIGH_RUSH') as high_rush_count,
  COUNT(*) FILTER (WHERE (pricing_breakdown->'rushPremium'->>'urgencyLevel')::text = 'RUSH') as rush_count
FROM orders
WHERE pricing_breakdown IS NOT NULL
  AND created_at >= NOW() - INTERVAL '90 days'
GROUP BY DATE_TRUNC('day', created_at)
ORDER BY day DESC;

COMMENT ON VIEW rush_analytics IS 
  'Daily analytics for rush orders: counts, percentages, average premiums by urgency level.';

-- 6. Rollback safety - create backup columns (optional)
-- Uncomment if you want to keep old data for rollback
/*
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'talent_profiles' 
    AND column_name = 'rush_policy_enabled'
  ) THEN
    ALTER TABLE talent_profiles
      RENAME COLUMN rush_policy_enabled TO rush_policy_enabled_deprecated;
    ALTER TABLE talent_profiles
      RENAME COLUMN rush_fee_percent TO rush_fee_percent_deprecated;
  END IF;
END $$;
*/

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Migration complete: rush_minimum_notice_hours added to talent_profiles, pricing_breakdown added to orders';
END $$;
