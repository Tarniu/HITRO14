# 🔍 PM & TALENT COMPENSATION SYSTEM - ANALIZA

## ✅ CO JUŻ MAMY (Fundamenty - 30%)

### 1. ✅ PMCompensation Type (`/types/core.ts`)

```typescript
export type PMCompensation = {
  type: 'FIXED' | 'PERCENTAGE';
  amount?: number;              // kwota stała (PLN)
  percentage?: number;          // % od wartości projektu
  estimatedTotal?: number;      // obliczona wartość
  currency?: string;
  description?: string;         // np. "Komunikacja, harmonogram, koordynacja"
};
```

**Status:** ✅ Istnieje, ale BRAK success fees structure

---

### 2. ✅ Order Integration

```typescript
// W Order type
productionManagerCompensation?: PMCompensation;
```

**Status:** ✅ Pole istnieje, PM compensation jest zapisywane per order

---

### 3. ✅ Simple Calculation Logic (`productionManagerService.ts`)

```typescript
// Current calculation (linia 215)
const compensation: PMCompensation = {
  type: 'PERCENTAGE',
  percentage: 10,
  amount: undefined,
  estimatedTotal: order.totalPrice ? (order.totalPrice * 0.10) : 2000,
  currency: order.currency || 'PLN',
  description: 'Wynagrodzenie za koordynację projektu'
};
```

**Status:** ✅ Działa, ale to tylko **10% flat** lub **2000 PLN fixed**
- ❌ BRAK powiązania z capacity units (1-5)
- ❌ BRAK base fee ranges (1 unit → 600-900, 2 units → 1000-1500, etc.)
- ❌ BRAK success fees

---

### 4. ✅ CompensationCard Display (`PMAcceptanceModal.tsx`)

```typescript
{/* Compensation Card */}
<div className="bg-green-50 border border-green-200 rounded-lg p-4">
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-3">
      <DollarSign className="w-6 h-6 text-green-600" />
      <div>
        <div className="text-sm text-gray-600">
          {language === 'pl' ? 'Wynagrodzenie PM:' : 'PM Compensation:'}
        </div>
        <div className="text-2xl font-bold text-green-600">
          {compensationAmount.toLocaleString()} {compensationCurrency}
        </div>
      </div>
    </div>
  </div>
</div>
```

**Status:** ✅ Wyświetla kwotę, ale:
- ❌ BRAK breakdown (base fee vs success fees)
- ❌ BRAK projected earnings
- ❌ BRAK "potential bonuses"

---

### 5. ✅ Capacity Units System

```typescript
// pmLoadScoreService.ts
calculateLoadScore(order) → { total: 0-100, capacityUnits: 1-5 }

// Mapping:
0-20   → 1 unit
21-40  → 2 units
41-60  → 3 units
61-80  → 4 units
81-100 → 5 units
```

**Status:** ✅ W pełni działający system complexity scoring
- ✅ Gotowy do powiązania z base fee

---

## ❌ CZEGO NIE MAMY (70% do zrobienia)

### 1. ❌ Base Fee Calculator based on Units

**Potrzebujemy:**

```typescript
// Tabela base fee per capacity unit
const BASE_FEE_RANGES = {
  1: { min: 600, max: 900, typical: 750 },      // Small / Package
  2: { min: 1000, max: 1500, typical: 1250 },   // Standard
  3: { min: 1800, max: 2800, typical: 2300 },   // Complex
  4: { min: 3000, max: 4500, typical: 3750 },   // High Complexity
  5: { min: 5000, max: 7500, typical: 6250 }    // Enterprise
};

function calculateBaseFee(capacityUnits: number): number {
  const range = BASE_FEE_RANGES[capacityUnits];
  return range.typical; // lub dynamiczne na podstawie project value
}
```

**UI:**
```
┌────────────────────────────────────┐
│ Wynagrodzenie PM:                  │
│                                    │
│ Base Fee (3 units):    2,300 PLN  │
│ + Potential bonuses:     ~800 PLN  │
│ ────────────────────────────────   │
│ Total potential:       3,100 PLN  │
└────────────────────────────────────┘
```

---

### 2. ❌ Success Fees Structure

**Potrzebujemy:**

```typescript
export type SuccessFee = {
  type: 'ON_TIME_DELIVERY' | 'SLA_COMMUNICATION' | 'QUALITY_LOW_CHAOS' | 'CLIENT_SATISFACTION';
  basePercentage: number;        // % of base fee (e.g., 10%)
  earnedPercentage?: number;     // actual earned (0-basePercentage)
  amount?: number;               // calculated PLN amount
  status: 'PENDING' | 'EARNED' | 'MISSED';
  reason?: string;               // why earned/missed
  evaluatedAt?: string;          // ISO timestamp
};

export type PMCompensationComplete = {
  // Base fee
  baseFee: {
    amount: number;
    capacityUnits: number;
    currency: string;
    calculation: string;         // "3 units × 750 PLN"
  };
  
  // Success fees
  successFees: SuccessFee[];
  totalSuccessFees: number;
  
  // Total
  totalCompensation: number;
  projectedTotal?: number;       // if not yet paid
  
  // Status
  status: 'PENDING' | 'IN_PROGRESS' | 'EVALUATION' | 'PAID';
  paidAt?: string;
};
```

**Success Fee Types:**

| Type | Base % | Max Bonus | Trigger Condition |
|------|--------|-----------|-------------------|
| **On-Time Delivery** | 10-15% | +375 PLN (na 2500 base) | Final delivery ≤ deadline, no "At Risk" |
| **SLA Communication** | 5-10% | +250 PLN | Avg response time <2h, all Next Actions closed |
| **Quality / Low Chaos** | 5-15% | +375 PLN | Revisions ≤ threshold, no critical process defects |
| **Client Satisfaction** | 0-10% | +250 PLN | NPS ≥8 or CSAT ≥4/5 (optional, bonus only) |

**Example:**
```
Base Fee (3 units):           2,300 PLN
+ On-Time Delivery (15%):      +345 PLN ✅
+ SLA Communication (10%):     +230 PLN ✅
+ Quality Bonus (10%):         +230 PLN ✅
+ Client Satisfaction (8%):    +184 PLN ✅
────────────────────────────────────────
Total Earned:                 3,289 PLN
```

---

### 3. ❌ Performance Tracking dla Success Fees

**Potrzebujemy:**

```typescript
export type PMPerformanceMetrics = {
  // On-Time Delivery
  deliveryStatus: 'ON_TIME' | 'DELAYED' | 'AT_RISK';
  plannedDeadline: string;
  actualDelivery?: string;
  daysDelayed?: number;
  
  // SLA Communication
  avgResponseTimeMinutes: number;
  slaComplianceRate: number;      // 0-100%
  nextActionsCompleted: number;
  nextActionsTotal: number;
  
  // Quality / Low Chaos
  revisionRounds: number;
  revisionThreshold: number;
  criticalDefects: string[];      // ["Missing brand assets", "No consultation link"]
  
  // Client Satisfaction
  npsScore?: number;              // 0-10
  csatScore?: number;             // 1-5
  clientFeedback?: string;
  
  // Calculated at project completion
  evaluatedAt?: string;
};
```

**Gdzie trackować:**
- `avgResponseTimeMinutes` → z PM SLA Monitor (już mamy `usePMSLAMonitor`)
- `revisionRounds` → z Feedback & Approvals system
- `criticalDefects` → z Order missing inputs
- `npsScore/csatScore` → nowy Client Rating po projekcie

---

### 4. ❌ PM Earnings Dashboard

**Potrzebujemy komponentu:**

```typescript
// /components/pm/PMEarningsDashboard.tsx

<PMEarningsDashboard
  pmId={currentUser.id}
  period="THIS_MONTH"
  orders={orders}
/>
```

**UI:**
```
┌──────────────────────────────────────────────────┐
│ 💰 Twoje Zarobki - Grudzień 2025                 │
├──────────────────────────────────────────────────┤
│                                                  │
│ ┌──────────┬──────────┬──────────┬──────────┐   │
│ │ Base Fee │ Success  │ Bonuses  │ Total    │   │
│ │ 12,500   │ +3,200   │ +800     │ 16,500   │   │
│ │ PLN      │ PLN      │ PLN      │ PLN      │   │
│ └──────────┴──────────┴──────────┴──────────┘   │
│                                                  │
│ ─────────────────────────────────────────────    │
│                                                  │
│ Aktywne projekty (4):                            │
│                                                  │
│ ┌────────────────────────────────────────────┐  │
│ │ HITRO-042 • Commercial 60s                 │  │
│ │ Base: 2,300 PLN | Units: 3                 │  │
│ │ Progress: [████████░░] 80%                 │  │
│ │ Potential bonuses: ~800 PLN                │  │
│ │   ✅ On-time (on track)                    │  │
│ │   ✅ SLA compliance: 95%                   │  │
│ │   ⏳ Quality (pending)                     │  │
│ └────────────────────────────────────────────┘  │
│                                                  │
│ ┌────────────────────────────────────────────┐  │
│ │ HITRO-043 • Product Video                  │  │
│ │ Base: 1,250 PLN | Units: 2                 │  │
│ │ ...                                        │  │
│ └────────────────────────────────────────────┘  │
│                                                  │
│ Ukończone (6):                                   │
│   • Średni success fee rate: 85%                │
│   • Średnie opóźnienie: 0.5 dni                 │
│   • Client satisfaction: 4.7/5                  │
└──────────────────────────────────────────────────┘
```

---

### 5. ❌ Talent Compensation System

**Potrzebujemy:**

```typescript
export type TalentCompensation = {
  // Base pay
  basePay: {
    amount: number;
    rate?: number;               // hourly/daily rate
    hours?: number;              // estimated hours
    currency: string;
    role: string;                // "Operator", "Editor", "Motion Designer"
  };
  
  // Success fees (dla talentów)
  successFees: {
    onTimeBonus?: number;        // +5-15% if delivered on time
    firstPassApprovalBonus?: number; // +5-10% if approved without revisions
    lowReworkBonus?: number;     // +5-10% if minimal rework
    rushMultiplier?: number;     // 1.2x-1.6x if rush project
  };
  
  totalCompensation: number;
  projectedTotal?: number;
  
  status: 'PENDING' | 'IN_PROGRESS' | 'PAID';
  paidAt?: string;
};
```

**Example dla Operatora:**
```
Base Pay:                      3,500 PLN (1 dzień shooting)
+ On-Time Bonus (10%):          +350 PLN ✅ (delivered on schedule)
+ First-Pass Approval (8%):     +280 PLN ✅ (footage approved without reshoots)
+ Rush Multiplier (1.3x):       +455 PLN ✅ (rush project)
────────────────────────────────────────
Total Earned:                  4,585 PLN
```

---

### 6. ❌ Admin Compensation Rules Editor

**Potrzebujemy:**

```typescript
// /components/admin/CompensationRulesEditor.tsx

<CompensationRulesEditor
  onSave={(rules) => updateCompensationRules(rules)}
/>
```

**UI:**
```
┌──────────────────────────────────────────────────┐
│ ⚙️ Compensation Rules - PM Base Fee              │
├──────────────────────────────────────────────────┤
│                                                  │
│ Capacity Unit → Base Fee Range:                  │
│                                                  │
│ 1 unit (Small/Package)                           │
│ Min: [600] PLN  Max: [900] PLN  Typical: [750]  │
│                                                  │
│ 2 units (Standard)                               │
│ Min: [1000] PLN Max: [1500] PLN Typical: [1250] │
│                                                  │
│ 3 units (Complex)                                │
│ Min: [1800] PLN Max: [2800] PLN Typical: [2300] │
│                                                  │
│ 4 units (High Complexity)                        │
│ Min: [3000] PLN Max: [4500] PLN Typical: [3750] │
│                                                  │
│ 5 units (Enterprise)                             │
│ Min: [5000] PLN Max: [7500] PLN Typical: [6250] │
│                                                  │
│ ─────────────────────────────────────────────    │
│                                                  │
│ Success Fee Percentages:                         │
│                                                  │
│ ☑ On-Time Delivery:  [10-15]% of base           │
│ ☑ SLA Communication:  [5-10]% of base            │
│ ☑ Quality/Low Chaos:  [5-15]% of base            │
│ ☑ Client Satisfaction:[0-10]% of base (bonus)   │
│                                                  │
│                         [Save Rules]             │
└──────────────────────────────────────────────────┘
```

---

### 7. ❌ Projected Earnings in PMAcceptanceModal

**Rozszerzenie obecnego CompensationCard:**

```typescript
{/* Enhanced Compensation Card */}
<div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-6">
  {/* Base Fee */}
  <div className="mb-4">
    <div className="text-sm text-gray-600 mb-1">Base Fee (3 units):</div>
    <div className="text-3xl font-bold text-green-700">
      2,300 PLN
    </div>
    <div className="text-xs text-gray-500">
      Complex project • Guaranteed compensation
    </div>
  </div>

  {/* Potential Success Fees */}
  <div className="space-y-2 mb-4">
    <div className="text-sm font-medium text-gray-700 mb-2">
      Potential Success Bonuses:
    </div>
    
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-600">✓ On-Time Delivery (15%)</span>
      <span className="font-semibold text-green-600">+345 PLN</span>
    </div>
    
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-600">✓ SLA Communication (10%)</span>
      <span className="font-semibold text-green-600">+230 PLN</span>
    </div>
    
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-600">✓ Quality Bonus (10%)</span>
      <span className="font-semibold text-green-600">+230 PLN</span>
    </div>
    
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-600">✓ Client Satisfaction (up to 10%)</span>
      <span className="font-semibold text-green-600">+230 PLN</span>
    </div>
  </div>

  {/* Total Range */}
  <div className="pt-4 border-t border-green-300">
    <div className="flex items-baseline justify-between">
      <div>
        <div className="text-sm text-gray-600">Total Potential:</div>
        <div className="text-xs text-gray-500">
          (base + all bonuses)
        </div>
      </div>
      <div className="text-2xl font-bold text-emerald-700">
        2,300 - 3,335 PLN
      </div>
    </div>
  </div>

  {/* Info */}
  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800">
    ℹ️ Success fees są premiami za quality delivery - nie karami. 
    Base fee jest gwarantowany niezależnie od bonusów.
  </div>
</div>
```

---

### 8. ❌ Payout Preview/Timeline

**Potrzebujemy:**

```typescript
// /components/pm/PayoutTimeline.tsx

<PayoutTimeline
  orderId={order.id}
  compensation={compensation}
/>
```

**UI:**
```
┌──────────────────────────────────────────────────┐
│ 💸 Payout Timeline - HITRO-042                   │
├──────────────────────────────────────────────────┤
│                                                  │
│ ● Base Fee (2,300 PLN)                          │
│   ├─ 50% advance:    1,150 PLN                  │
│   │   Paid: 2025-12-01 ✅                       │
│   │                                              │
│   └─ 50% on delivery: 1,150 PLN                 │
│       Expected: 2025-12-20 ⏳                    │
│                                                  │
│ ● Success Fees (~800 PLN)                       │
│   └─ Evaluated after project completion          │
│       Expected: 2025-12-22 ⏳                    │
│       Paid: 2025-12-27 (7 days after eval)      │
│                                                  │
│ ─────────────────────────────────────────────    │
│ Total Expected:     3,100 PLN                    │
│ Already Paid:       1,150 PLN                    │
│ Pending:            1,950 PLN                    │
└──────────────────────────────────────────────────┘
```

---

### 9. ❌ Rush Multiplier Logic

**Potrzebujemy:**

```typescript
export function calculateRushMultiplier(
  order: Order,
  loadScore: LoadScoreBreakdown
): number {
  // Jeśli nie ma rush flag, multiplier = 1.0
  if (!order.rushDelivery) {
    return 1.0;
  }

  // Rush multiplier based on deadline urgency
  const daysToDeadline = calculateDaysToDeadline(order.shootDate);
  
  if (daysToDeadline <= 1) {
    return 1.6; // Ultra rush: +60%
  } else if (daysToDeadline <= 3) {
    return 1.4; // High rush: +40%
  } else if (daysToDeadline <= 7) {
    return 1.2; // Rush: +20%
  }
  
  return 1.0; // No multiplier
}

// Apply to both PM and Talent compensation
const baseFee = calculateBaseFee(loadScore.capacityUnits);
const rushMultiplier = calculateRushMultiplier(order, loadScore);
const finalBaseFee = baseFee * rushMultiplier;
```

**Display:**
```
Base Fee (3 units):           2,300 PLN
× Rush Multiplier (1.4x):     ×1.4 ⚡
────────────────────────────────────────
Adjusted Base Fee:            3,220 PLN
```

---

## 📊 SUMMARY: Co mamy vs. co trzeba

| Feature | Status | % Complete | Lines to Add |
|---------|--------|------------|--------------|
| **PMCompensation type** | ✅ Partial | 40% | +50 (extend with success fees) |
| **Order integration** | ✅ Done | 100% | 0 |
| **Simple calculation** | ✅ Done | 30% | +200 (base fee per unit) |
| **CompensationCard display** | ✅ Done | 50% | +150 (add breakdown) |
| **Capacity Units system** | ✅ Done | 100% | 0 |
| **Base Fee Calculator** | ❌ Missing | 0% | +200 |
| **Success Fees structure** | ❌ Missing | 0% | +300 |
| **Performance Tracking** | ❌ Missing | 0% | +400 |
| **PM Earnings Dashboard** | ❌ Missing | 0% | +500 |
| **Talent Compensation** | ❌ Missing | 0% | +400 |
| **Admin Rules Editor** | ❌ Missing | 0% | +350 |
| **Projected Earnings in Modal** | ❌ Missing | 0% | +150 |
| **Payout Preview** | ❌ Missing | 0% | +250 |
| **Rush Multiplier** | ❌ Missing | 0% | +100 |

**Current:** ~30% complete (fundamenty)
**To implement:** ~70% (2,550+ lines)

---

## 🚀 Implementation Priority

### PRIORITY 1: Base Fee Calculator (Week 1)
- Extend PMCompensation type
- Create compensationCalculatorService.ts
- Link capacity units → base fee ranges
- Update PMAcceptanceModal with breakdown

### PRIORITY 2: Success Fees Structure (Week 2)
- Define SuccessFee types
- Add PMPerformanceMetrics tracking
- Create evaluation logic
- Update CompensationCard with potential bonuses

### PRIORITY 3: PM Earnings Dashboard (Week 3)
- Create PMEarningsDashboard.tsx
- Show active projects + earnings
- Historical performance
- Projected vs. actual

### PRIORITY 4: Talent Compensation (Week 4)
- Create TalentCompensation type
- Talent earnings dashboard
- Rush multiplier logic
- First-pass approval tracking

### PRIORITY 5: Admin Tools (Week 5)
- CompensationRulesEditor.tsx
- Configure base fee ranges
- Configure success fee %
- Payout timeline view

**Total Estimate:** 5 weeks (2,550+ lines)

---

## 💡 Key Design Principles

### 1. **No Penalties, Only Bonuses**
- Base fee is GUARANTEED (nie można stracić)
- Success fees są dodatkiem, nie karą
- PM/Talent zawsze dostaje minimum base fee

### 2. **Transparent & Explainable**
- PM widzi breakdown (base + potential bonuses)
- Każdy success fee ma jasny trigger condition
- Performance metrics są trackowane real-time

### 3. **Fair & Proportional**
- Base fee rośnie z complexity (units)
- Success fees są % of base (proporcjonalne)
- Rush multiplier płacony z Rush fee klienta

### 4. **Prevents Gaming**
- Capacity limits (Conservative/Balanced/Aggressive)
- Quality metrics (revision count, SLA)
- Admin can override suspicious patterns

---

## ✅ FINAL SUMMARY

**Mamy (30%):**
- ✅ PMCompensation type (basic)
- ✅ Order integration
- ✅ Simple 10% calculation
- ✅ CompensationCard display
- ✅ Capacity units ready

**Potrzebujemy (70%):**
- ❌ Base Fee Calculator (units → fee ranges)
- ❌ Success Fees (4 typy bonusów)
- ❌ Performance Tracking (on-time, SLA, quality, NPS)
- ❌ PM Earnings Dashboard
- ❌ Talent Compensation System
- ❌ Admin Rules Editor
- ❌ Projected Earnings display
- ❌ Payout Timeline
- ❌ Rush Multiplier

**Next Step:** Implementować w 5 fazach (5 tygodni, 2,550+ linii)

Chcesz żebym zaczął implementację od PRIORITY 1 (Base Fee Calculator)?
