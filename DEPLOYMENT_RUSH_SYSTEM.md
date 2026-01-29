# 🚀 DEPLOYMENT GUIDE: Rush System Implementation

**Status:** ✅ READY TO DEPLOY  
**Date:** 2025-01-25  
**Prompt:** #5 - Rush system (system-controlled pricing)

---

## 📋 OVERVIEW

### What Changed?

**BEFORE (Talent-Controlled):**
- Talent sets `rushPolicyEnabled` (on/off)
- Talent sets `rushFeePercent` (20%, 30%, 50%, 75%)
- Inconsistent pricing, talent may overprice/underprice

**AFTER (System-Controlled):**
- Talent sets `rushMinimumNoticeHours` (12h / 24h / 48h / Dowolny)
- System automatically calculates rush premium based on:
  - Order deadline (hours until deadline)
  - Talent's minimum notice preference
  - Automatic tier selection (ULTRA_RUSH / HIGH_RUSH / RUSH / NORMAL)
  - Different multipliers for client (+25-60%) vs talent (+20-50%)

### Rush Tiers

| Tier | Hours Until Deadline | Client Multiplier | Talent Multiplier |
|------|---------------------|-------------------|-------------------|
| **ULTRA_RUSH** | ≤12h | +60% (1.6x) | +50% (1.5x) |
| **HIGH_RUSH** | ≤24h | +40% (1.4x) | +35% (1.35x) |
| **RUSH** | ≤48h | +25% (1.25x) | +20% (1.2x) |
| **NORMAL** | >48h | No premium (1.0x) | No premium (1.0x) |

---

## ✅ PRE-DEPLOYMENT CHECKLIST

### Frontend (Already Deployed ✅)
- [x] `src/utils/rushPremium.ts` - Calculation engine (212 lines)
- [x] `src/types/pricing.ts` - OrderPricingBreakdown interface
- [x] `src/components/onboarding/steps/AvailabilityStepEnhanced.tsx` - UI updated (4 buttons)
- [x] `src/components/onboarding/TalentOnboardingWizard.tsx` - OnboardingData interface
- [x] `src/services/supabase/talentProfileService.ts` - Service layer updated

### Backend (Ready to Deploy 🔄)
- [x] SQL migration created: `supabase/migrations/20260125000003_rush_system_implementation.sql`
- [ ] Migration not yet applied to database

---

## 🗄️ DATABASE MIGRATION

### Step 1: Review Migration File

Location: `supabase/migrations/20260125000003_rush_system_implementation.sql`

**What it does:**
1. Adds `rush_minimum_notice_hours` to `talent_profiles` (12/24/48/null)
2. Migrates existing `rush_fee_percent` data to new format
3. Adds `pricing_breakdown` JSONB column to `orders`
4. Creates indexes for rush queries
5. Creates analytics views (`orders_with_rush`, `rush_analytics`, `talent_rush_preferences`)

### Step 2: Apply Migration

**Option A: Supabase CLI (Recommended)**
```bash
# Navigate to project root
cd "/Users/tarniu/Downloads/Figma Hitro 1.2"

# Apply migration
supabase db push

# Or apply specific migration
supabase migration up
```

**Option B: Supabase Dashboard**
1. Go to Supabase Dashboard → SQL Editor
2. Copy contents of `supabase/migrations/20260125000003_rush_system_implementation.sql`
3. Paste and execute

**Option C: psql Direct**
```bash
psql -h <YOUR_SUPABASE_HOST> \
     -U postgres \
     -d postgres \
     -f supabase/migrations/20260125000003_rush_system_implementation.sql
```

### Step 3: Verify Migration

```sql
-- 1. Check column exists
SELECT rush_minimum_notice_hours 
FROM talent_profiles 
LIMIT 1;

-- 2. Check data migrated (should see distribution)
SELECT 
  rush_minimum_notice_hours,
  COUNT(*) as talent_count
FROM talent_profiles 
GROUP BY rush_minimum_notice_hours
ORDER BY rush_minimum_notice_hours NULLS LAST;

-- Expected result:
-- rush_minimum_notice_hours | talent_count
-- NULL                      | X (talents accepting any notice)
-- 12                        | Y (prefer 12h+ notice)
-- 24                        | Z (prefer 24h+ notice)
-- 48                        | W (prefer 48h+ notice)

-- 3. Check indexes created
\di idx_orders_pricing_breakdown_*
\di idx_talent_profiles_rush_notice

-- 4. Check views created
\dv orders_with_rush
\dv rush_analytics
\dv talent_rush_preferences

-- 5. Check pricing_breakdown column
SELECT pricing_breakdown 
FROM orders 
WHERE pricing_breakdown IS NOT NULL 
LIMIT 1;
```

---

## 🔧 INTEGRATION TASKS

### 1. Update Order Creation Flow

**File:** `src/services/orderService.ts` (or equivalent)

**Add rush premium calculation when creating order:**

```typescript
import { calculateRushPremium } from '../utils/rushPremium';

async function createOrder(orderData: CreateOrderInput) {
  // ... existing code ...
  
  // Calculate rush premium
  const rushPremium = calculateRushPremium(
    orderData.deadline,
    talentProfile.rush_minimum_notice_hours,
    basePrice,
    'client' // or 'talent' depending on context
  );
  
  // Build pricing breakdown
  const pricingBreakdown: OrderPricingBreakdown = {
    orderId: orderId,
    baseTalentPay: basePrice,
    baseClientPrice: basePrice * 1.2, // Add your margin calculation
    rushPremium: rushPremium.isRush ? {
      isRush: true,
      orderDeadlineHours: rushPremium.hoursUntilDeadline,
      urgencyLevel: rushPremium.urgencyLevel,
      clientRushMultiplier: rushPremium.rushMultiplier,
      clientRushAmount: rushPremium.premiumAmount,
      talentRushMultiplier: rushPremium.rushMultiplier, // recalculate for talent
      talentRushAmount: rushPremium.premiumAmount,
      reason: rushPremium.message
    } : undefined,
    // ... add pmOverhead, margin, totals
  };
  
  // Save order with pricing_breakdown
  await supabase
    .from('orders')
    .insert({
      ...orderData,
      pricing_breakdown: pricingBreakdown
    });
}
```

### 2. Update Order Update Flow (Deadline Changes)

**When deadline changes, recalculate rush premium:**

```typescript
async function updateOrderDeadline(orderId: string, newDeadline: Date) {
  // Fetch order and talent
  const order = await getOrder(orderId);
  const talent = await getTalentProfile(order.talent_id);
  
  // Recalculate rush premium with new deadline
  const rushPremium = calculateRushPremium(
    newDeadline,
    talent.rush_minimum_notice_hours,
    order.base_price,
    'client'
  );
  
  // Update pricing_breakdown
  const updatedBreakdown = {
    ...order.pricing_breakdown,
    rushPremium: rushPremium.isRush ? {
      // ... same as above
    } : undefined
  };
  
  await supabase
    .from('orders')
    .update({ 
      deadline: newDeadline,
      pricing_breakdown: updatedBreakdown 
    })
    .eq('id', orderId);
}
```

### 3. Display Rush Information in UI

**File:** `src/components/orders/OrderDetailsView.tsx`

```tsx
function OrderDetailsView({ order }: { order: Order }) {
  const rushInfo = order.pricing_breakdown?.rushPremium;
  
  return (
    <div>
      {/* ... existing order details ... */}
      
      {rushInfo?.isRush && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-600" />
            <span className="font-medium text-orange-900">
              Zlecenie Rush ({rushInfo.urgencyLevel})
            </span>
          </div>
          <p className="text-sm text-orange-700 mt-2">
            {rushInfo.reason}
          </p>
          <div className="mt-3 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Dopłata rush (klient):</span>
              <span className="font-medium text-orange-900">
                +{rushInfo.clientRushAmount} PLN (+{((rushInfo.clientRushMultiplier - 1) * 100).toFixed(0)}%)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Dopłata rush (talent):</span>
              <span className="font-medium text-green-700">
                +{rushInfo.talentRushAmount} PLN (+{((rushInfo.talentRushMultiplier - 1) * 100).toFixed(0)}%)
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

### 4. Update Invoice/Quote Preview

**File:** `src/components/orders/InvoicePreview.tsx`

```tsx
function InvoicePreview({ order }: { order: Order }) {
  const breakdown = order.pricing_breakdown;
  
  return (
    <div className="invoice">
      <div className="line-items">
        <div>Base Price: {breakdown.baseClientPrice} PLN</div>
        
        {breakdown.rushPremium?.isRush && (
          <div className="text-orange-600">
            Rush Premium ({breakdown.rushPremium.urgencyLevel}): 
            +{breakdown.rushPremium.clientRushAmount} PLN
          </div>
        )}
        
        <div>PM Overhead: +{breakdown.pmOverhead.amount} PLN</div>
        <div>Total: {breakdown.totals.clientPays} PLN</div>
      </div>
    </div>
  );
}
```

---

## 📊 ANALYTICS & MONITORING

### Query: Rush Orders in Last 30 Days

```sql
SELECT * 
FROM orders_with_rush 
WHERE is_rush = true 
  AND created_at >= NOW() - INTERVAL '30 days'
ORDER BY urgency_level, created_at DESC;
```

### Query: Rush Revenue by Tier

```sql
SELECT 
  urgency_level,
  COUNT(*) as order_count,
  SUM(client_rush_amount) as total_revenue,
  AVG(client_rush_amount) as avg_revenue_per_order
FROM orders_with_rush
WHERE is_rush = true
  AND created_at >= NOW() - INTERVAL '30 days'
GROUP BY urgency_level
ORDER BY total_revenue DESC;
```

### Query: Daily Rush Trends

```sql
SELECT * 
FROM rush_analytics 
WHERE day >= NOW() - INTERVAL '30 days'
ORDER BY day DESC;
```

### Query: Most Flexible Talents

```sql
SELECT * 
FROM talent_rush_preferences 
WHERE rush_minimum_notice_hours IS NULL 
   OR rush_minimum_notice_hours >= 48
ORDER BY expected_hourly_rate ASC;
```

---

## 🧪 TESTING

### Test Scenarios

**Scenario 1: Normal Order (>48h notice)**
```typescript
const deadline = new Date(Date.now() + 72 * 60 * 60 * 1000); // 72h from now
const result = calculateRushPremium(deadline, 24, 1000, 'client');
// Expected: isRush = false, premiumAmount = 0
```

**Scenario 2: Rush Order (24-48h notice)**
```typescript
const deadline = new Date(Date.now() + 36 * 60 * 60 * 1000); // 36h from now
const result = calculateRushPremium(deadline, 24, 1000, 'client');
// Expected: isRush = true, urgencyLevel = 'RUSH', premiumAmount = 250 (25%)
```

**Scenario 3: High Rush (12-24h notice)**
```typescript
const deadline = new Date(Date.now() + 18 * 60 * 60 * 1000); // 18h from now
const result = calculateRushPremium(deadline, 24, 1000, 'client');
// Expected: isRush = true, urgencyLevel = 'HIGH_RUSH', premiumAmount = 400 (40%)
```

**Scenario 4: Ultra Rush (<12h notice)**
```typescript
const deadline = new Date(Date.now() + 8 * 60 * 60 * 1000); // 8h from now
const result = calculateRushPremium(deadline, 24, 1000, 'client');
// Expected: isRush = true, urgencyLevel = 'ULTRA_RUSH', premiumAmount = 600 (60%)
```

**Scenario 5: Talent Accepts Any Notice (null)**
```typescript
const deadline = new Date(Date.now() + 6 * 60 * 60 * 1000); // 6h from now
const result = calculateRushPremium(deadline, null, 1000, 'client');
// Expected: isRush = false, premiumAmount = 0 (talent accepts short notice)
```

### Manual Testing Checklist

- [ ] Create new talent profile with rush preference = 24h
- [ ] Create order with deadline 36h away → should show RUSH badge (+25%)
- [ ] Create order with deadline 18h away → should show HIGH_RUSH badge (+40%)
- [ ] Create order with deadline 72h away → should show no rush
- [ ] Update existing order deadline from 72h to 18h → should recalculate rush
- [ ] Check invoice shows rush premium correctly
- [ ] Check talent dashboard shows rush earnings

---

## 🚨 ROLLBACK PLAN

If something goes wrong:

### Option A: Revert Migration

```sql
-- Remove new columns (data will be lost!)
ALTER TABLE talent_profiles DROP COLUMN IF EXISTS rush_minimum_notice_hours;
ALTER TABLE orders DROP COLUMN IF EXISTS pricing_breakdown;

-- Drop indexes
DROP INDEX IF EXISTS idx_orders_pricing_breakdown_rush;
DROP INDEX IF EXISTS idx_orders_pricing_breakdown_urgency;
DROP INDEX IF EXISTS idx_orders_created_at_rush;
DROP INDEX IF EXISTS idx_talent_profiles_rush_notice;

-- Drop views
DROP VIEW IF EXISTS orders_with_rush;
DROP VIEW IF EXISTS rush_analytics;
DROP VIEW IF EXISTS talent_rush_preferences;

-- Drop function
DROP FUNCTION IF EXISTS calculate_hours_until_deadline;
```

### Option B: Keep Old Fields Temporarily

```sql
-- Don't drop old columns immediately
-- ALTER TABLE talent_profiles DROP COLUMN rush_policy_enabled;
-- ALTER TABLE talent_profiles DROP COLUMN rush_fee_percent;

-- Keep both old and new columns for transition period
-- Frontend can use new logic, but old data is still accessible
```

---

## 📝 POST-DEPLOYMENT

### Week 1: Monitor
- [ ] Check error logs for rush calculation errors
- [ ] Verify rush orders are being created correctly
- [ ] Check that pricing_breakdown is being populated
- [ ] Monitor analytics: `SELECT * FROM rush_analytics WHERE day >= NOW() - INTERVAL '7 days'`

### Week 2: Validate
- [ ] Review rush revenue vs. previous system
- [ ] Check client feedback on rush pricing
- [ ] Verify talent rush earnings are correct
- [ ] Analyze rush tier distribution

### Week 3: Optimize
- [ ] Adjust rush multipliers if needed (edit RUSH_TIERS in `rushPremium.ts`)
- [ ] Add rush pricing to financial reports
- [ ] Create admin dashboard for rush analytics

### Month 1: Clean Up (Optional)
- [ ] Remove old columns if no issues:
  ```sql
  ALTER TABLE talent_profiles DROP COLUMN IF EXISTS rush_policy_enabled;
  ALTER TABLE talent_profiles DROP COLUMN IF EXISTS rush_fee_percent;
  ```

---

## 📞 SUPPORT

If you encounter issues:

1. **Check TypeScript compilation:** `npx tsc --noEmit`
2. **Check database logs:** Supabase Dashboard → Logs
3. **Test rush calculation in console:**
   ```typescript
   import { calculateRushPremium } from './src/utils/rushPremium';
   console.log(calculateRushPremium(new Date('2025-01-26T12:00:00'), 24, 1000, 'client'));
   ```
4. **Review migration status:**
   ```sql
   SELECT * FROM supabase_migrations.schema_migrations 
   WHERE version = '20260125000003';
   ```

---

## ✅ DEPLOYMENT COMPLETE

After successful deployment:

- [x] Migration applied
- [x] Data migrated
- [x] Indexes created
- [x] Views created
- [x] Frontend updated
- [x] Service layer updated
- [ ] Order creation flow integrated
- [ ] UI updated with rush indicators
- [ ] Testing completed
- [ ] Monitoring in place

**Next Steps:**
1. Apply database migration
2. Integrate rush calculation in order creation
3. Add rush UI indicators
4. Monitor analytics for first week
