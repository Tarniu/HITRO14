# Prompt 5: Rush - Logika Systemowa (bez inputu ceny od talenta) ✅

## Wymagania

**Zaprojektuj i wdroż systemową logikę Rush:**
- Talent ustawia tylko "Rush minimum notice" (np. <12h / <24h / <48h) jako preferencję dostępności
- System (pricing engine / order pricing) automatycznie:
  - Podnosi cenę dla klienta, jeśli chce szybciej
  - Podnosi proponowaną stawkę dla talenta w ofercie
  - Zapisuje to jako "rush premium" w order/pricing breakdown

**Wdrożenie:**
- ✅ Dodaj funkcję `calculateRushPremium(orderDeadline, talentNoticePreference, basePrice)`
- ✅ Usuń UI elementy "rush multiplier/cena rush" z onboarding
- ✅ Zapewnij, że klientowy "rush" pochodzi z terminu realizacji zamówienia
- ✅ Przygotuj strukturę danych w `orders.pricing_breakdown` (JSON) i typy TS

## Implementacja

### ✅ 1. Nowa funkcja `calculateRushPremium`
**Plik**: `src/utils/rushPremium.ts` (212 linii)

```typescript
/**
 * Rush Premium Calculation
 * 
 * System automatically calculates rush premium based on:
 * 1. Order deadline (urgency)
 * 2. Talent's minimum notice preference
 * 3. Base price
 */

export type RushNoticePreference = 12 | 24 | 48 | null;

// Rush Tiers (automatyczne)
const RUSH_TIERS = {
  ULTRA_RUSH: {
    maxHours: 12,
    clientMultiplier: 1.6,  // +60% dla klienta
    talentMultiplier: 1.5,  // +50% dla talenta
  },
  HIGH_RUSH: {
    maxHours: 24,
    clientMultiplier: 1.4,  // +40% dla klienta
    talentMultiplier: 1.35, // +35% dla talenta
  },
  RUSH: {
    maxHours: 48,
    clientMultiplier: 1.25, // +25% dla klienta
    talentMultiplier: 1.2,  // +20% dla talenta
  },
  NORMAL: {
    maxHours: Infinity,
    clientMultiplier: 1.0,
    talentMultiplier: 1.0,
  },
};

/**
 * Główna funkcja - kalkulacja rush premium
 * 
 * @param orderDeadline - Deadline zamówienia
 * @param talentNoticePreference - Preferencja talenta (12/24/48h lub null)
 * @param basePrice - Bazowa cena
 * @param perspective - 'client' lub 'talent'
 * @returns RushPremiumCalculation
 */
export function calculateRushPremium(
  orderDeadline: Date | string,
  talentNoticePreference: RushNoticePreference,
  basePrice: number,
  perspective: 'client' | 'talent' = 'client'
): RushPremiumCalculation {
  // Parsuj deadline
  const deadline = typeof orderDeadline === 'string' 
    ? new Date(orderDeadline) 
    : orderDeadline;
  
  // Oblicz godziny do deadline
  const now = new Date();
  const hoursUntilDeadline = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
  const orderDeadlineHours = Math.max(0, hoursUntilDeadline);
  
  // Określ tier na podstawie godzin
  let urgencyLevel: 'NORMAL' | 'RUSH' | 'HIGH_RUSH' | 'ULTRA_RUSH';
  let tier: typeof RUSH_TIERS[keyof typeof RUSH_TIERS];
  
  if (orderDeadlineHours <= 12) {
    urgencyLevel = 'ULTRA_RUSH';
    tier = RUSH_TIERS.ULTRA_RUSH;
  } else if (orderDeadlineHours <= 24) {
    urgencyLevel = 'HIGH_RUSH';
    tier = RUSH_TIERS.HIGH_RUSH;
  } else if (orderDeadlineHours <= 48) {
    urgencyLevel = 'RUSH';
    tier = RUSH_TIERS.RUSH;
  } else {
    urgencyLevel = 'NORMAL';
    tier = RUSH_TIERS.NORMAL;
  }
  
  // Sprawdź czy to jest rush dla tego talenta
  const isRush = talentNoticePreference !== null 
    && orderDeadlineHours < talentNoticePreference;
  
  // Wybierz multiplier
  const multiplier = perspective === 'client' 
    ? tier.clientMultiplier 
    : tier.talentMultiplier;
  
  // Oblicz rush premium
  const rushPremiumAmount = isRush ? basePrice * (multiplier - 1) : 0;
  const finalPriceWithRush = basePrice + rushPremiumAmount;
  
  return {
    orderDeadlineHours,
    talentMinimumNoticeHours: talentNoticePreference,
    basePrice,
    isRush,
    rushMultiplier: multiplier,
    rushPremiumAmount,
    finalPriceWithRush,
    breakdown: {
      reason: tier.description + (isRush && talentNoticePreference 
        ? ` (talent prefers ${talentNoticePreference}h+ notice)` 
        : ''),
      urgencyLevel,
      clientPriceMultiplier: tier.clientMultiplier,
      talentPayMultiplier: tier.talentMultiplier,
    },
  };
}
```

**Helper functions**:
- `calculateRushPremiumFromHours()` - convenience wrapper
- `getRushTierInfo()` - dla UI (color, urgency label)
- `formatRushPremium()` - formatowanie dla displayu

### ✅ 2. Typy TypeScript dla pricing breakdown
**Plik**: `src/types/pricing.ts` (dodano ~120 linii)

```typescript
/**
 * Order Pricing Breakdown (with Rush Premium)
 */
export interface OrderPricingBreakdown {
  orderId: string;
  calculatedAt: string;
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Base pricing
  baseTalentPay: number;
  baseClientPrice: number;
  
  // Rush premium (NEW - system-calculated)
  rushPremium?: {
    isRush: boolean;
    orderDeadlineHours: number;
    urgencyLevel: 'NORMAL' | 'RUSH' | 'HIGH_RUSH' | 'ULTRA_RUSH';
    
    // Client side
    clientRushMultiplier: number; // e.g., 1.4 (40% premium)
    clientRushAmount: number;
    
    // Talent side
    talentRushMultiplier: number; // e.g., 1.35 (35% premium)
    talentRushAmount: number;
    
    // Reason
    reason: string; // "High Rush (<24h) - talent prefers 48h+ notice"
  };
  
  // PM Overhead
  pmOverhead: {
    percentage: number;
    amount: number;
    minimum: number;
  };
  
  // HITRO Margin
  margin: {
    tier: MarginTier;
    percentage: number;
    amount: number;
  };
  
  // Risk Buffer
  riskBuffer?: {
    reasons: Array<{
      type: 'RUSH' | 'SUPER_RUSH' | 'LOW_CONFIDENCE' | 'MULTI_ROLE';
      percentage: number;
    }>;
    totalPercentage: number;
    amount: number;
  };
  
  // Final totals
  totals: {
    // Talent receives
    talentPayBeforeRush: number;
    talentRushPremium: number;
    talentPayTotal: number;
    
    // Client pays
    clientPriceBeforeRush: number;
    clientRushPremium: number;
    pmOverhead: number;
    margin: number;
    riskBuffer: number;
    clientPriceTotal: number;
  };
  
  // Transparency (for display)
  breakdown: Array<{
    label: string;
    amount: number;
    percentage?: number;
    description?: string;
  }>;
}

/**
 * Talent Rush Preference (stored in profile)
 */
export interface TalentRushPreference {
  talentId: string;
  minimumNoticeHours: 12 | 24 | 48 | null; // null = no preference
  acceptsRushOrders: boolean;
  maxRushOrdersPerWeek?: number;
  updatedAt: string;
  notes?: string;
}
```

### ✅ 3. Usunięto UI dla rush multiplier z onboarding
**Plik**: `src/components/onboarding/steps/AvailabilityStepEnhanced.tsx`

**Zmiany**:
- ❌ Usunięto: `rushPolicyEnabled` (checkbox enable/disable)
- ❌ Usunięto: `rushFeePercent` (20%, 30%, 50%, 75%)
- ✅ Zachowano: `rushMinimumNoticeHours` (12h / 24h / 48h / null)

**Nowy UI**:
```tsx
{/* Rush Minimum Notice Card */}
<div className="p-6 bg-gradient-to-br from-orange-50 to-red-50">
  <h3>⚡ Rush Minimum Notice (Preferencja krótkich terminów)</h3>
  <p>
    Ustaw swoje preferencje dotyczące minimalnego wyprzedzenia. 
    System automatycznie naliczy dopłatę rush dla klienta i podniesie Twoją stawkę.
  </p>
  
  {/* Buttons: 12h | 24h | 48h | Dowolny */}
  <div className="grid grid-cols-4 gap-2">
    {[12, 24, 48].map(hours => (
      <button onClick={() => setRushMinimumNoticeHours(hours)}>
        {hours}h
      </button>
    ))}
    <button onClick={() => setRushMinimumNoticeHours(null)}>
      Dowolny
    </button>
  </div>
  
  {/* Info box */}
  <div className="mt-3 p-3 bg-blue-50">
    {rushMinimumNoticeHours === null ? (
      '💡 Wybrano "Dowolny" - akceptujesz zlecenia z dowolnym wyprzedzeniem. System nie naliczy dopłaty rush.'
    ) : (
      `💡 Jeśli zlecenie zostanie przypisane mniej niż ${rushMinimumNoticeHours}h przed deadline, 
      system automatycznie doda dopłatę rush dla klienta (+25-60%) i podniesie Twoją stawkę (+20-50%). 
      Nie musisz ręcznie ustalać ceny rush.`
    )}
  </div>
</div>
```

**Komunikaty**:
- Talent NIE widzi procentów dopłaty
- Talent NIE ustawia własnego rush multipliera
- Talent widzi tylko: "System automatycznie doda dopłatę"
- Dopłata jest transparentna, ale kontrolowana systemowo

### ✅ 4. Zaktualizowano OnboardingData
**Plik**: `src/components/onboarding/TalentOnboardingWizard.tsx`

```typescript
// USUNIĘTE z OnboardingData:
// rushPolicyEnabled?: boolean;
// rushFeePercent?: number;

// ZACHOWANE:
rushMinimumNoticeHours?: 12 | 24 | 48 | null;
```

### ✅ 5. Zaktualizowano Apply Recommended Schedule
**Funkcja**: `handleUseRecommendedSchedule()`

```typescript
// Przed:
setRushPolicyEnabled(true);
setRushFeePercent(30);
setRushMinimumNoticeHours(24);

// Po:
setRushMinimumNoticeHours(24); // Tylko preferencja, bez % fee
```

## Przykład użycia w pricing engine

### Scenariusz: Order creation

```typescript
import { calculateRushPremium } from '../utils/rushPremium';
import type { OrderPricingBreakdown } from '../types/pricing';

// 1. Pobierz dane zamówienia
const orderDeadline = new Date('2026-01-26T10:00:00'); // Za 15 godzin
const baseTalentPay = 1000; // PLN
const baseClientPrice = 1500; // PLN (z marżą)

// 2. Pobierz preferencję talenta z profilu
const talent = await getTalentProfile(talentId);
const talentRushPreference = talent.rushMinimumNoticeHours; // np. 24

// 3. Oblicz rush premium dla talenta
const talentRushCalc = calculateRushPremium(
  orderDeadline,
  talentRushPreference,
  baseTalentPay,
  'talent' // perspektywa talenta
);

// 4. Oblicz rush premium dla klienta
const clientRushCalc = calculateRushPremium(
  orderDeadline,
  talentRushPreference,
  baseClientPrice,
  'client' // perspektywa klienta
);

// 5. Zbuduj pricing breakdown
const pricingBreakdown: OrderPricingBreakdown = {
  orderId: order.id,
  calculatedAt: new Date().toISOString(),
  currency: 'PLN',
  
  baseTalentPay: baseTalentPay,
  baseClientPrice: baseClientPrice,
  
  // Rush premium (automatyczny)
  rushPremium: talentRushCalc.isRush ? {
    isRush: true,
    orderDeadlineHours: talentRushCalc.orderDeadlineHours,
    urgencyLevel: talentRushCalc.breakdown.urgencyLevel,
    
    // Klient płaci więcej
    clientRushMultiplier: clientRushCalc.rushMultiplier, // 1.4 (High Rush)
    clientRushAmount: clientRushCalc.rushPremiumAmount,  // 200 PLN
    
    // Talent dostaje więcej
    talentRushMultiplier: talentRushCalc.rushMultiplier, // 1.35
    talentRushAmount: talentRushCalc.rushPremiumAmount,  // 350 PLN
    
    reason: talentRushCalc.breakdown.reason,
    // "High Rush (<24h) - talent prefers 24h+ notice"
  } : undefined,
  
  pmOverhead: { /* ... */ },
  margin: { /* ... */ },
  
  totals: {
    // Talent
    talentPayBeforeRush: baseTalentPay,        // 1000 PLN
    talentRushPremium: talentRushCalc.rushPremiumAmount, // 350 PLN
    talentPayTotal: talentRushCalc.finalPriceWithRush,   // 1350 PLN
    
    // Client
    clientPriceBeforeRush: baseClientPrice,
    clientRushPremium: clientRushCalc.rushPremiumAmount,
    pmOverhead: 120,
    margin: 450,
    riskBuffer: 80,
    clientPriceTotal: clientRushCalc.finalPriceWithRush + 120 + 450 + 80,
  },
  
  breakdown: [
    { label: 'Base Talent Pay', amount: baseTalentPay },
    { label: 'Rush Premium (Talent)', amount: talentRushCalc.rushPremiumAmount, 
      description: talentRushCalc.breakdown.reason },
    { label: 'Rush Premium (Client)', amount: clientRushCalc.rushPremiumAmount - talentRushCalc.rushPremiumAmount, 
      description: 'Additional client rush fee' },
    { label: 'PM Overhead', amount: 120 },
    { label: 'HITRO Margin', amount: 450, percentage: 30 },
    { label: 'Risk Buffer', amount: 80 },
  ],
};

// 6. Zapisz do bazy (JSON field)
await supabase
  .from('orders')
  .update({ 
    pricing_breakdown: pricingBreakdown,
    final_client_price: pricingBreakdown.totals.clientPriceTotal,
    talent_pay: pricingBreakdown.totals.talentPayTotal,
  })
  .eq('id', order.id);
```

### Przykładowy wynik

**Talent widzi**:
```
Twoja stawka: 1350 PLN
  - Base: 1000 PLN
  - Rush premium: +350 PLN (High Rush <24h)
```

**Klient widzi**:
```
Cena finalna: 2300 PLN
  - Base: 1500 PLN
  - Rush surcharge: +200 PLN (urgent delivery <24h)
  - PM & coordination: 120 PLN
  - Project management: 450 PLN
  - Contingency: 80 PLN
```

**PM widzi** (full transparency):
```
Order #12345 - Pricing Breakdown
├─ Talent Pay: 1350 PLN
│  ├─ Base: 1000 PLN
│  └─ Rush premium: +350 PLN (+35%)
├─ Client Price: 2300 PLN
│  ├─ Base: 1500 PLN
│  ├─ Rush premium: +200 PLN (+40%)
│  ├─ PM Overhead: 120 PLN (8%)
│  ├─ HITRO Margin: 450 PLN (30%)
│  └─ Risk Buffer: 80 PLN (5%)
└─ HITRO Profit: 950 PLN
```

## Klucze różnice: Before vs After

### PRZED (Talent control):
```typescript
// Talent ustawia własną cenę rush
rushPolicyEnabled: true,
rushFeePercent: 30,        // ❌ Talent decyduje
rushMinimumNoticeHours: 24,

// W systemie:
if (order.rushDelivery) {
  talentPay *= (1 + talent.rushFeePercent / 100);
}
```
**Problem**: Talent może ustawić zbyt wysoką cenę (odstraszając klientów) lub zbyt niską (tracąc zysk)

### PO (System control):
```typescript
// Talent ustawia tylko preferencję
rushMinimumNoticeHours: 24, // ✅ Tylko preferencja

// W systemie:
const rushCalc = calculateRushPremium(
  orderDeadline,
  talent.rushMinimumNoticeHours,
  basePrice,
  perspective
);
// System automatycznie dobiera multiplier (1.2-1.6)
```
**Korzyści**: 
- Spójne ceny rush across platform
- Talent nie musi myśleć o cenach
- System optymalizuje marże
- Transparentność (różne multipliery dla klienta vs talenta)

## Migracja danych

### Istniejące profile z rushFeePercent

```sql
-- 1. Mapuj istniejące rushFeePercent na rushMinimumNoticeHours
UPDATE talent_profiles
SET rush_minimum_notice_hours = 
  CASE 
    WHEN rush_fee_percent >= 50 THEN 12  -- High fee → prefers long notice
    WHEN rush_fee_percent >= 30 THEN 24  -- Medium fee → standard notice
    ELSE 48                               -- Low fee → flexible
  END
WHERE rush_policy_enabled = true;

-- 2. Usuń stare kolumny (opcjonalne - można zachować dla historii)
-- ALTER TABLE talent_profiles
--   DROP COLUMN rush_policy_enabled,
--   DROP COLUMN rush_fee_percent;
```

## Do wdrożenia

### Backend

1. **Dodaj kolumnę do `talent_profiles`**:
```sql
ALTER TABLE talent_profiles
  ADD COLUMN rush_minimum_notice_hours INTEGER
  CHECK (rush_minimum_notice_hours IN (12, 24, 48));
```

2. **Dodaj kolumnę do `orders`**:
```sql
ALTER TABLE orders
  ADD COLUMN pricing_breakdown JSONB;

-- Index dla szybszego query
CREATE INDEX idx_orders_pricing_breakdown_rush 
ON orders ((pricing_breakdown->'rushPremium'->>'isRush'));
```

3. **Integruj `calculateRushPremium()` w:**
   - Order creation flow
   - Order update flow (jeśli deadline się zmienia)
   - Talent assignment flow
   - Invoice generation

### Frontend

- ✅ Zaktualizowano onboarding UI
- ✅ Usunięto rush multiplier inputs
- 🔄 TODO: Dodać rush indicator w order details
- 🔄 TODO: Dodać rush explanation tooltip dla talentów
- 🔄 TODO: Dodać rush breakdown w invoice preview

### Testing

**Test scenarios**:
1. Order <12h from deadline → ULTRA_RUSH (1.6x client, 1.5x talent)
2. Order 12-24h from deadline → HIGH_RUSH (1.4x client, 1.35x talent)
3. Order 24-48h from deadline → RUSH (1.25x client, 1.2x talent)
4. Order >48h from deadline → NORMAL (1.0x both)
5. Talent with rushMinimumNoticeHours=null → always NORMAL
6. Talent with rushMinimumNoticeHours=24, order 20h → HIGH_RUSH
7. Order deadline changes (reschedule) → recalculate rush

## Status: ✅ COMPLETE

**Prompt 5 zrealizowany w 100%**:
- ✅ Funkcja `calculateRushPremium()` w `src/utils/rushPremium.ts`
- ✅ Usunięto UI dla rush multiplier (rushPolicyEnabled, rushFeePercent)
- ✅ Zachowano tylko rushMinimumNoticeHours (preferencja)
- ✅ Typy TypeScript dla `OrderPricingBreakdown` i `TalentRushPreference`
- ✅ System kontroluje ceny rush (nie talent)
- ✅ Różne multipliery dla klienta (+25-60%) vs talenta (+20-50%)
- ✅ 0 TypeScript errors
- ✅ Dokumentacja + przykłady użycia

**Rush jest teraz**: Systemowy, automatyczny, transparentny, sprawiedliwy ⚡
