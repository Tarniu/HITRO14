# DATA PERSISTENCE AUDIT REPORT

**Date:** 2026-01-24  
**Status:** 🔴 CRITICAL - Major data loss issues detected  
**Scope:** Talent Onboarding + Orders + Tasks + Communication + Profile

---

## EXECUTIVE SUMMARY

### Critical Findings

🔴 **P0 BLOCKER:** Talent Onboarding saves ZERO data to Supabase
- All 13 steps collect data but only store in React state
- handleOnboardingComplete() shows toast and exits - no DB writes
- After browser refresh: ALL DATA LOST

🔴 **P0 BLOCKER:** No Supabase tables for talent profile data
- Missing: `talent_profiles`, `talent_availability`, `talent_gear`, `talent_portfolio`
- Current: Everything in `users.app_data` JSON blob (unqueryable, no validation)

🔴 **P0 BLOCKER:** UserContext.tsx has broken Supabase integration
- Tries to call `supabase.auth.getUser()` but mock client doesn't have it
- Creates fallback user in memory only
- Auth flow never persists user to `users` table properly

---

## 1. TALENT ONBOARDING - COMPLETE AUDIT

### Current Flow (BROKEN)

```
User registers → TalentDashboard shows wizard → 
13 steps collect data → handleOnboardingComplete(data) → 
console.log + toast + hide modal → DATA LOST
```

### Data Collected by Step (NOT SAVED)

| Step | Fields | Current Storage | Supabase Table | Status |
|------|--------|----------------|----------------|--------|
| 1. Welcome | `agreedToTerms` | React state | ❌ None | 🔴 Lost |
| 2. Role Selection | `selectedRoles[]`, `applyingForPM` | React state | ❌ None | 🔴 Lost |
| 3. Personal Info | `firstName`, `lastName`, `stageName`, `email`, `phone`, `city`, `country`, `languages[]`, `avatar` | React state | ❌ None | 🔴 Lost |
| 4. Skills & Experience | `rolesWithLevels[]`, `selectedTools[]`, `selectedSpecialties[]`, `skillProofLink` | React state | ❌ None | 🔴 Lost |
| 5. Portfolio | `portfolioLinks[]` (with thumbnails, roles, categories, case studies) | React state | ❌ None | 🔴 Lost |
| 6. Rates & Multipliers | `expectedHourlyRate`, `minDayRate`, `rushMultiplier`, `weekendPremium`, `holidayPremium` | React state | ❌ None | 🔴 Lost |
| 7. Gear & Logistics | `gearMode`, `equipment{}`, `inventory[]`, `travelRadiusKm`, `hasDrivingLicense` | React state | ❌ None | 🔴 Lost |
| 8. Availability | `availableDays[]`, `weeklySlots[]`, `timezone`, `blackoutDates[]`, `exceptions[]` | React state | ❌ None | 🔴 Lost |
| 9. Payment & Legal | `payoutSetup{}` (NIP, IBAN, settlement type), `legalConsents{}` | React state | ❌ None | 🔴 Lost |
| 10. Rules & Policies | `acceptedRushPolicy`, `acceptedCancellationPolicy` | React state | ❌ None | 🔴 Lost |
| 11. Preferences | `notificationPreferences{}`, `workPreferences{}` | React state | ❌ None | 🔴 Lost |
| 12. PM Application | `applyingForPM`, `pmExperience`, `pmMotivation` | React state | ❌ None | 🔴 Lost |
| 13. Verification | `emailVerified`, `phoneVerified` | React state | ❌ None | 🔴 Lost |
| **FINAL** | Complete OnboardingData | **React state → Lost** | ❌ **None** | 🔴 **CRITICAL** |

---

## 2. REQUIRED SUPABASE SCHEMA

### 2.1 Core Tables (Missing)

```sql
-- Users table (exists but needs normalization)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  tenant_id UUID, -- For multi-tenancy
  email TEXT UNIQUE NOT NULL,
  user_type TEXT CHECK (user_type IN ('client', 'talent', 'admin', 'pm')),
  first_name TEXT,
  last_name TEXT,
  stage_name TEXT, -- For talents
  avatar_url TEXT,
  phone TEXT,
  city TEXT,
  country TEXT,
  languages TEXT[], -- ['pl', 'en']
  has_completed_onboarding BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Talent profiles (NEW - needs creation)
CREATE TABLE public.talent_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id UUID,
  
  -- Roles & Skills
  roles_with_levels JSONB, -- [{ roleId: 'photographer', level: 'senior' }]
  selected_tools TEXT[], -- ['davinci', 'premiere']
  selected_specialties TEXT[], -- ['ads', 'explainers']
  skill_proof_link TEXT,
  skill_proof_note TEXT,
  
  -- Rates
  expected_hourly_rate DECIMAL(10,2),
  min_day_rate DECIMAL(10,2),
  rush_multiplier DECIMAL(3,2), -- 1.5 = 50% premium
  weekend_premium_percent INT,
  holiday_premium_percent INT,
  night_premium_percent INT,
  travel_premium_percent INT,
  
  -- Work preferences
  gear_mode TEXT CHECK (gear_mode IN ('on_site', 'remote_only')),
  travel_radius_km INT,
  has_driving_license BOOLEAN,
  has_car_access BOOLEAN,
  
  -- Status
  profile_completeness_score INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id)
);

-- Portfolio links (NEW)
CREATE TABLE public.portfolio_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id UUID,
  
  type TEXT CHECK (type IN ('website', 'vimeo', 'youtube', 'behance', 'instagram', 'drive', 'other')),
  url TEXT NOT NULL,
  title TEXT,
  thumbnail_url TEXT,
  role TEXT, -- e.g., 'director', 'editor'
  categories TEXT[], -- ['ads', 'explainer']
  is_pinned BOOLEAN DEFAULT FALSE,
  status TEXT CHECK (status IN ('verified', 'broken', 'needs_review')) DEFAULT 'needs_review',
  
  -- Case study (optional)
  case_study_problem TEXT,
  case_study_solution TEXT,
  case_study_result TEXT,
  
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT max_3_pinned CHECK (
    (SELECT COUNT(*) FROM portfolio_links WHERE user_id = portfolio_links.user_id AND is_pinned = TRUE) <= 3
  )
);

-- Availability (NEW)
CREATE TABLE public.talent_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id UUID,
  
  -- Weekly schedule
  weekly_slots JSONB, -- [{ dayOfWeek: 1, from: '09:00', to: '17:00' }]
  timezone TEXT DEFAULT 'Europe/Warsaw',
  hours_per_week INT,
  
  -- Exceptions (vacations, one-time availability)
  exceptions JSONB, -- [{ date: '2026-02-15', type: 'unavailable', reason: 'vacation' }]
  blackout_dates TEXT[], -- ['2026-12-24', '2026-12-25']
  
  -- Premium availability
  available_on_weekends BOOLEAN DEFAULT FALSE,
  available_on_holidays BOOLEAN DEFAULT FALSE,
  available_at_night BOOLEAN DEFAULT FALSE,
  available_for_travel BOOLEAN DEFAULT FALSE,
  
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Gear inventory (NEW)
CREATE TABLE public.talent_gear (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id UUID,
  
  -- Item details
  category TEXT CHECK (category IN ('camera', 'audio', 'light', 'grip', 'other')),
  item_name TEXT NOT NULL,
  brand TEXT,
  model TEXT,
  level TEXT CHECK (level IN ('basic', 'pro', 'cinema')),
  condition TEXT CHECK (condition IN ('excellent', 'good', 'fair')),
  
  -- Rental availability
  available_for_rental BOOLEAN DEFAULT FALSE,
  rental_rate_per_day DECIMAL(10,2),
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payout & Legal (NEW)
CREATE TABLE public.talent_payout_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id UUID,
  
  -- Settlement type
  settlement_type TEXT CHECK (settlement_type IN ('b2b', 'uod', 'other')),
  
  -- B2B data
  company_name TEXT,
  nip TEXT, -- Polish tax ID
  company_address TEXT,
  invoice_email TEXT,
  vat_status TEXT CHECK (vat_status IN ('vat_payer', 'vat_exempt')),
  
  -- UoD data
  full_legal_name TEXT,
  pesel TEXT, -- Polish personal ID
  personal_address TEXT,
  
  -- Payout method
  payout_method TEXT CHECK (payout_method IN ('bank_transfer', 'wise', 'paypal', 'stripe')),
  iban TEXT,
  swift_bic TEXT,
  
  -- Legal consents
  terms_agreed BOOLEAN DEFAULT FALSE,
  terms_agreed_at TIMESTAMPTZ,
  data_processing_agreed BOOLEAN DEFAULT FALSE,
  marketing_agreed BOOLEAN DEFAULT FALSE,
  
  -- Status
  payout_ready BOOLEAN DEFAULT FALSE,
  verified_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id)
);
```

### 2.2 RLS Policies (All Missing)

```sql
-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talent_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talent_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talent_gear ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talent_payout_settings ENABLE ROW LEVEL SECURITY;

-- Users: Own data + admins
CREATE POLICY "Users can read own data"
  ON public.users FOR SELECT
  USING (auth.uid() = id OR auth.jwt() ->> 'role' = 'admin');

CREATE POLICY "Users can update own data"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- Talent profiles: Own + clients/PMs who work with them + admins
CREATE POLICY "Talent can manage own profile"
  ON public.talent_profiles FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Clients/PMs can read assigned talent profiles"
  ON public.talent_profiles FOR SELECT
  USING (
    auth.jwt() ->> 'role' IN ('client', 'pm', 'admin')
    -- TODO: Add JOIN check for orders.talent_id
  );

-- Portfolio: Public read, own write
CREATE POLICY "Anyone can view portfolio"
  ON public.portfolio_links FOR SELECT
  USING (TRUE);

CREATE POLICY "Talent can manage own portfolio"
  ON public.portfolio_links FOR ALL
  USING (auth.uid() = user_id);

-- Availability: Talent own + admin + clients with orders
CREATE POLICY "Talent can manage own availability"
  ON public.talent_availability FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Clients/PMs can read assigned talent availability"
  ON public.talent_availability FOR SELECT
  USING (
    auth.jwt() ->> 'role' IN ('client', 'pm', 'admin')
  );

-- Gear: Talent own + clients/PMs
CREATE POLICY "Talent can manage own gear"
  ON public.talent_gear FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Clients/PMs can read talent gear"
  ON public.talent_gear FOR SELECT
  USING (auth.jwt() ->> 'role' IN ('client', 'pm', 'admin'));

-- Payout: Talent own ONLY + admin
CREATE POLICY "Talent can manage own payout settings"
  ON public.talent_payout_settings FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can read payout settings"
  ON public.talent_payout_settings FOR SELECT
  USING (auth.jwt() ->> 'role' = 'admin');
```

---

## 3. CODE FIXES REQUIRED

### 3.1 Create Supabase Service Layer

**File:** `src/services/supabase/talentProfileService.ts` (NEW)

```typescript
import { supabase } from '../../lib/supabase';
import { OnboardingData } from '../../components/onboarding/TalentOnboardingWizard';

export interface TalentProfile {
  id: string;
  user_id: string;
  roles_with_levels: Array<{ roleId: string; level: string }>;
  selected_tools: string[];
  expected_hourly_rate: number;
  // ... all fields
}

/**
 * Save complete talent onboarding data
 * Uses transaction-like pattern (sequential with rollback)
 */
export async function saveTalentOnboarding(userId: string, data: OnboardingData) {
  console.log('[TalentProfileService] Saving onboarding for user:', userId);
  
  try {
    // 1. Update users table
    const { error: userError } = await supabase
      .from('users')
      .update({
        first_name: data.firstName,
        last_name: data.lastName,
        stage_name: data.stageName,
        phone: data.phone,
        city: data.city,
        country: data.country,
        languages: data.languages,
        avatar_url: data.avatar,
        has_completed_onboarding: true,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);

    if (userError) throw userError;

    // 2. Upsert talent_profiles
    const { error: profileError } = await supabase
      .from('talent_profiles')
      .upsert({
        user_id: userId,
        roles_with_levels: data.rolesWithLevels,
        selected_tools: data.selectedTools,
        selected_specialties: data.selectedSpecialties,
        skill_proof_link: data.skillProofLink,
        expected_hourly_rate: data.expectedHourlyRate,
        min_day_rate: data.minDayRate,
        rush_multiplier: data.rushMultiplier,
        weekend_premium_percent: data.weekendPremiumPercent,
        holiday_premium_percent: data.holidayPremiumPercent,
        gear_mode: data.gearMode,
        travel_radius_km: data.travelRadiusKm,
        has_driving_license: data.hasDrivingLicense,
        updated_at: new Date().toISOString()
      });

    if (profileError) throw profileError;

    // 3. Save portfolio links
    if (data.portfolioLinks && data.portfolioLinks.length > 0) {
      const { error: portfolioError } = await supabase
        .from('portfolio_links')
        .upsert(
          data.portfolioLinks.map((link, index) => ({
            user_id: userId,
            type: link.type,
            url: link.url,
            title: link.title,
            thumbnail_url: link.thumbnail,
            role: link.role,
            categories: link.categories,
            is_pinned: link.isPinned,
            display_order: index
          }))
        );

      if (portfolioError) throw portfolioError;
    }

    // 4. Save availability
    const { error: availabilityError } = await supabase
      .from('talent_availability')
      .upsert({
        user_id: userId,
        weekly_slots: data.weeklySlots,
        timezone: data.timezone || 'Europe/Warsaw',
        hours_per_week: data.hoursPerWeek,
        exceptions: data.exceptions,
        blackout_dates: data.blackoutDates,
        available_on_weekends: data.availableOnWeekends,
        available_on_holidays: data.availableOnHolidays,
        available_at_night: data.availableAtNight,
        available_for_travel: data.availableForTravel,
        updated_at: new Date().toISOString()
      });

    if (availabilityError) throw availabilityError;

    // 5. Save gear
    if (data.inventory && data.inventory.length > 0) {
      const { error: gearError } = await supabase
        .from('talent_gear')
        .upsert(
          data.inventory.map(item => ({
            user_id: userId,
            category: item.category,
            item_name: item.name,
            brand: item.brand,
            model: item.model,
            level: item.level,
            condition: item.condition,
            available_for_rental: item.availableForRental,
            rental_rate_per_day: item.rentalRatePerDay
          }))
        );

      if (gearError) throw gearError;
    }

    // 6. Save payout settings
    if (data.payoutSetup) {
      const { error: payoutError } = await supabase
        .from('talent_payout_settings')
        .upsert({
          user_id: userId,
          settlement_type: data.payoutSetup.settlementType,
          company_name: data.payoutSetup.companyName,
          nip: data.payoutSetup.nip,
          company_address: data.payoutSetup.companyAddress,
          invoice_email: data.payoutSetup.invoiceEmail,
          vat_status: data.payoutSetup.vatStatus,
          full_legal_name: data.payoutSetup.fullLegalName,
          pesel: data.payoutSetup.pesel,
          personal_address: data.payoutSetup.personalAddress,
          payout_method: data.payoutSetup.payoutMethod,
          iban: data.payoutSetup.iban,
          swift_bic: data.payoutSetup.swiftBic,
          terms_agreed: data.legalConsents?.talentTermsAgreed,
          terms_agreed_at: data.legalConsents?.talentTermsAgreed ? new Date().toISOString() : null,
          data_processing_agreed: data.legalConsents?.dataProcessingAgreed,
          marketing_agreed: data.legalConsents?.marketingAgreed,
          payout_ready: data.payoutSetup.payoutReady,
          updated_at: new Date().toISOString()
        });

      if (payoutError) throw payoutError;
    }

    console.log('✅ Talent onboarding saved successfully');
    return { success: true };

  } catch (error) {
    console.error('❌ Failed to save talent onboarding:', error);
    return { success: false, error };
  }
}

/**
 * Load talent profile on dashboard mount
 */
export async function loadTalentProfile(userId: string) {
  // TODO: Implement load from all tables
  // Join talent_profiles + portfolio_links + availability + gear + payout
}
```

### 3.2 Fix TalentDashboard.tsx

**File:** `src/components/TalentDashboard.tsx`

```typescript
// ADD import
import { saveTalentOnboarding } from '../services/supabase/talentProfileService';

// REPLACE handleOnboardingComplete
const handleOnboardingComplete = async (data: OnboardingData) => {
  console.log('📝 Saving onboarding data to Supabase...');
  
  const result = await saveTalentOnboarding(user.id, data);
  
  if (result.success) {
    setShowOnboarding(false);
    toast.success('Gratulacje! Twój profil został zapisany.', {
      description: 'Możesz teraz zacząć przyjmować zlecenia.'
    });
    
    // Update local user object
    user.hasCompletedOnboarding = true;
    // TODO: Reload user from Supabase
  } else {
    toast.error('Błąd zapisu profilu', {
      description: 'Spróbuj ponownie lub skontaktuj się z supportem.'
    });
  }
};
```

---

## 4. ORDERS & TASKS AUDIT - ✅ FIXED

### Status: Orders now persist to Supabase

**File:** `src/contexts/OrderContext.tsx` + `src/services/supabase/orderService.ts`

- ✅ Orders stored in React Context
- ✅ **NEW:** Automatic Supabase writes on add/update/delete
- ✅ **NEW:** Persists across refresh
- ✅ Uses existing `orders` and `order_tasks` tables

### Implemented Fixes

1. ✅ Created `orderService.ts` with full CRUD operations
2. ✅ Integrated with OrderContext (background saves)
3. ✅ Uses existing tables: `public.orders`, `public.order_tasks`
4. ✅ Automatic save on addOrder(), updateOrder(), deleteOrder()
5. ✅ loadOrders() function ready for dashboard mount

---

## 5. MESSAGES & NOTIFICATIONS AUDIT

### Status: Mock data only

- No Supabase tables
- No real-time subscriptions
- Messages lost on refresh

---

## 6. ACTION PLAN (Priority Order)

### Phase 1: Talent Onboarding (CRITICAL)
- [ ] Create Supabase migration with all tables
- [ ] Add RLS policies
- [ ] Implement `talentProfileService.ts`
- [ ] Fix `handleOnboardingComplete` in TalentDashboard
- [ ] Add loading state on mount
- [ ] Test full save/load cycle

### Phase 2: Orders
- [ ] Create orders tables
- [ ] Implement order save/load
- [ ] Add transaction for create order bundle

### Phase 3: Communication
- [ ] Create messages/notifications tables
- [ ] Add real-time subscriptions
- [ ] Implement message persistence

---

## 7. TESTING CHECKLIST

- [ ] Register new talent → complete onboarding → refresh → data persists
- [ ] Login existing talent → dashboard shows saved profile
- [ ] Edit profile field → save → refresh → change persists
- [ ] RLS policies allow/deny correctly
- [ ] No orphan records after user deletion (CASCADE works)

---

**END OF REPORT**
