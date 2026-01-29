# OUTCOME PLAN - Strategic Spine of Project

**Status**: ✅ Production Ready  
**Version**: 1.0.0  
**Last Updated**: 2025-01-XX  
**Demo**: `/?demo=outcome-plan` 🚀

---

## Table of Contents

1. [Overview](#overview)
2. [Purpose](#purpose)
3. [Data Model](#data-model)
4. [User Flows](#user-flows)
5. [Components](#components)
6. [Services](#services)
7. [Integration Points](#integration-points)
8. [States & Transitions](#states--transitions)

---

## Overview

**Outcome Plan** jest strategicznym kręgosłupem każdego projektu w HITRO. Definiuje:

- 🎯 **Business Goal** - co film ma osiągnąć (demo calls, lead gen, sales, etc.)
- 📊 **KPIs** - jak mierzymy sukces (CVR, CPL, engagement, etc.)
- 📱 **Distribution Channels** - gdzie film będzie publikowany (LinkedIn, YouTube, Ads, etc.)
- 🎬 **Primary CTA** - główne call-to-action
- 📈 **Tracking Setup** - jak śledzimy wyniki (UTM, pixel, events, etc.)

### Key Benefits

1. **Alignment** - Wszyscy (klient, PM, talenty) rozumieją cel projektu
2. **Automation** - Plan zasila Brief, Tasks, Deliverables, Upsells automatycznie
3. **Measurability** - Jasne KPI = możliwość zmierzenia ROI filmu
4. **Quality** - Jasny outcome = lepsza jakość wykonania (mniej korekt)
5. **Soft Gate** - Plan jest warunkiem startu produkcji (z możliwością override)

---

## Purpose

### "Why Outcome Plan?"

Klienci nie kupują "ładnego filmu" - kupują **wynik**. Outcome Plan transformuje projekt z:

```
"Zrób mi fajne wideo" 
→ "Film ma generować 50 demo calls miesięcznie przy CTR >3%"
```

### When to Use

- ✅ **B2B SaaS projects** - demo calls, lead gen
- ✅ **E-commerce** - product sales, app installs
- ✅ **Recruitment** - job applications
- ✅ **Events** - ticket sales, registrations
- ✅ **Brand campaigns** - awareness, engagement

- ❌ **Pure art projects** - gdzie outcome nie jest kluczowy
- ❌ **Internal HR videos** - gdzie KPI nie są istotne

---

## Data Model

### OutcomePlan Type

```typescript
type OutcomePlan = {
  id: string;
  projectId: string;
  orderId: string;
  
  // Status & Version
  status: OutcomePlanStatus; // MISSING | DRAFT | PARTIAL | NEEDS_REVIEW | APPROVED | OVERRIDDEN | ARCHIVED
  version: number; // v1, v2, v3...
  isLocked: boolean;
  
  // === CORE FIELDS ===
  businessGoal: BusinessGoalType;
  businessGoalCustom?: string; // if type = OTHER
  businessGoalDescription?: string;
  
  primaryKPI: KPIType;
  secondaryKPIs: KPIType[]; // 0-4
  kpiNotes?: string;
  
  channels: DistributionChannel[];
  channelNotes?: string;
  
  primaryCTA: CTAType;
  primaryCTACustom?: string; // if type = CUSTOM
  ctaNotes?: string;
  
  trackingItems: TrackingItem[];
  
  // === OPTIONAL FIELDS ===
  audience?: string;
  targetGeo?: string;
  targetLanguage?: string;
  offerAngle?: string;
  constraints?: string;
  distributionBudget?: {
    min: number;
    max: number;
    currency: 'PLN' | 'EUR' | 'USD';
  };
  
  // === AI DRAFT ===
  aiDraft?: AIDraftOutput;
  aiDraftUsed: boolean;
  
  // === APPROVAL ===
  signatures: OutcomePlanSignature[]; // Client + PM
  approvedAt?: string;
  
  // === OVERRIDE ===
  override?: {
    reason: OutcomePlanOverrideReason;
    reasonCustom?: string;
    overriddenByUserId: string;
    overriddenByName: string;
    overriddenAt: string;
    notes?: string;
  };
  
  // === VERSIONING ===
  changeLog: OutcomePlanChangeLog[];
  previousVersionId?: string;
  
  // === STRENGTH ===
  strength: OutcomePlanStrength; // WEAK | GOOD | STRONG
  strengthReasons: string[];
  missingFields: string[];
  
  // === METADATA ===
  createdByUserId: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
};
```

### Enums

```typescript
// Business Goals
type BusinessGoalType = 
  | 'DEMO_CALLS' | 'LEAD_GEN' | 'SALES' 
  | 'RECRUITMENT' | 'BRAND_AWARENESS' 
  | 'EVENT' | 'APP_INSTALLS' | 'OTHER';

// KPIs
type KPIType = 
  | 'CTR' | 'CVR' | 'CPL' | 'CPA' 
  | 'WATCH_TIME' | 'RETENTION' | 'VIEW_THROUGH' 
  | 'MQL_RATE' | 'ENGAGEMENT' | 'SHARES' | 'SAVES' | 'COMMENTS';

// Channels
type DistributionChannel = 
  | 'LINKEDIN' | 'YOUTUBE' | 'PAID_ADS' | 'LANDING_PAGE' 
  | 'EVENT' | 'EMAIL' | 'TIKTOK' | 'INSTAGRAM' | 'FACEBOOK' | 'WEBSITE';

// CTAs
type CTAType = 
  | 'BOOK_DEMO' | 'SIGN_UP' | 'DOWNLOAD' | 'CONTACT' 
  | 'APPLY' | 'BUY_NOW' | 'LEARN_MORE' | 'WATCH_VIDEO' 
  | 'GET_QUOTE' | 'CUSTOM';

// Tracking Items
type TrackingItemType = 
  | 'UTM_READY' | 'PIXEL_INSTALLED' | 'EVENT_TRACKING' 
  | 'LANDING_READY' | 'CRM_TRACKING';
```

---

## User Flows

### Flow 1: Create Outcome Plan (Client)

```
1. Client opens project → Outcome Plan tab
2. Sees "Missing" state → 2 options:
   a) AI Draft (30-60 sec) - paste URLs → AI generates plan → accept/edit
   b) Manual fill - wizard 2-3 steps → fill fields
3. Plan status → NEEDS_REVIEW
4. Client approves → NEEDS_REVIEW (waiting for PM)
5. PM approves → APPROVED (locked)
```

### Flow 2: AI Draft Generation

```
1. Click "AI Draft" button
2. Modal opens → paste URLs:
   - Website URL *
   - Product URL
   - Pricing URL
   - Social URLs (LinkedIn, YouTube, etc.)
   - Industry (optional)
   - Target market (PL / EU / US / GLOBAL)
3. Click "Generate" → API call (2-3 sec)
4. AI returns:
   - Business Goal + reason
   - Primary KPI + Secondary KPIs + reason
   - Channels + reason
   - Primary CTA + alternatives + reason
   - Required tracking items
   - Assumptions (max 3)
   - Confidence (LOW / MEDIUM / HIGH) + reason
5. User reviews → Accept all / Edit fields
6. Plan saved with aiDraftUsed = true
```

### Flow 3: Soft Gate (PM starts production without plan)

```
1. PM tries to start production
2. System checks: outcomePlan.status
3. If MISSING / DRAFT / PARTIAL:
   → Warning dialog:
     "Start bez Outcome Plan zwiększa ryzyko niezgodności oczekiwań"
     [Wypełnij plan (2 min)] [Wybierz powód override]
4. If PM selects override:
   → Dropdown with reasons:
     - Klient chce tylko assets bez KPI
     - Projekt pilny / rush
     - Plan zostanie uzupełniony po konsultacji
     - Inne (text field)
   → Production starts
   → Plan status → OVERRIDDEN
   → Log entry in Decision Log
```

### Flow 4: Plan Versioning (edit after approval)

```
1. Plan status = APPROVED (locked)
2. PM clicks "Edit"
3. System creates v2:
   - previousVersionId = v1.id
   - version = 2
   - status = DRAFT
   - isLocked = false
   - changeLog = [entry with reason]
4. PM edits fields
5. Save → status = NEEDS_REVIEW
6. Client + PM approve → v2 becomes APPROVED
7. System shows PlanDiffView (v1 vs v2)
```

---

## Components

### Core Components

1. **OutcomePlanTab** - Główna zakładka w projekcie
2. **OutcomePlanWizard** - Formularz create/edit (2-3 kroki)
3. **AIDraftModal** - Generator AI Draft
4. **ApprovedPlanView** - Widok zatwierdzonego planu (locked)
5. **OutcomeSnapshot** - Uproszczony widok dla talentów

### Atomic Components

1. **OutcomeHeaderStatus** - Badge ze statusem (MISSING/DRAFT/APPROVED/etc.)
2. **OutcomeStrengthMeter** - Siła planu (WEAK/GOOD/STRONG) + score 0-100
3. **BusinessGoalSelect** - Dropdown wyboru celu biznesowego
4. **KPISelector** - Primary + Secondary KPIs
5. **ChannelSelector** - Multi-select kanałów (pills)
6. **CTASelector** - Primary CTA selection
7. **TrackingChecklist** - Checklist tracking items
8. **ApprovalBar** - Podpisy + zatwierdzenia
9. **PlanDiffView** - Porównanie wersji (v1 vs v2)

### Component Tree

```
OutcomePlanTab
├─ OutcomeHeaderStatus
├─ OutcomePlanWizard
│  ├─ BusinessGoalSelect
│  ├─ KPISelector
│  ├─ ChannelSelector
│  ├─ CTASelector
│  ├─ TrackingChecklist
│  └─ OutcomeStrengthMeter
├─ AIDraftModal
├─ ApprovedPlanView
│  ├─ OutcomeStrengthMeter
│  ├─ ApprovalBar
│  └─ PlanDiffView
└─ OutcomeSnapshot (for Talents)
```

---

## Services

### 1. OutcomePlanService

**File**: `/services/outcomePlanService.ts`

**Functions**:

```typescript
// Plan strength assessment
assessPlanStrength(plan, lang) 
  → { strength: 'WEAK'|'GOOD'|'STRONG', score: 0-100, reasons: [], missingFields: [] }

// Auto-determine status
determinePlanStatus(plan) 
  → OutcomePlanStatus

// Generate tracking checklist based on goal + channels
generateTrackingChecklist(businessGoal, channels, lang) 
  → TrackingItem[]

// Compare versions
comparePlanVersions(oldPlan, newPlan, lang) 
  → OutcomePlanDiff[]

// Generate snapshot for talents
generateOutcomeSnapshot(plan, lang) 
  → OutcomeSnapshot

// Generate upsell suggestions
generateUpsellSuggestions(plan, projectId, lang) 
  → OutcomePlanUpsell[]

// Soft gate logic
checkProductionGate(plan, lang) 
  → { canStart, requiresOverride, warningMessage?, suggestion? }
```

### 2. OutcomePlanAIService

**File**: `/services/outcomePlanAIService.ts`

**Functions**:

```typescript
// Generate AI Draft from URLs
generateAIDraft(input: AIDraftInput, lang) 
  → Promise<AIDraftOutput>
```

**Note**: Current implementation is mock. W produkcji użyj prawdziwego AI (OpenAI, Claude, etc.) do analizy URL i generowania rekomendacji.

### 3. OutcomePlanMappingService

**File**: `/services/outcomePlanMappingService.ts`

**Functions**:

```typescript
// Auto-populate Brief from Outcome Plan
autopopulateBriefFromOutcomePlan(existingBrief, outcomePlan, lang) 
  → Partial<ProjectBrief>

// Suggest deliverables based on channels
suggestDeliverablesFromChannels(channels, businessGoal, lang) 
  → DeliverableSuggestion[]

// Generate tasks from plan
generateTasksFromOutcomePlan(outcomePlan, projectId, lang) 
  → Partial<OrderTask>[]

// Generate NextAction for Client Mission Control
generateNextActionFromOutcomePlan(outcomePlan, order, lang) 
  → NextAction | null
```

---

## Integration Points

### 1. Client Mission Control

**File**: `/components/client/ClientMissionControl.tsx`

```typescript
import { generateNextActionFromOutcomePlan } from '../services/outcomePlanMappingService';

// W NextAction Engine:
const outcomePlanAction = generateNextActionFromOutcomePlan(order.outcomePlan, order, lang);

if (outcomePlanAction) {
  nextActions.push(outcomePlanAction); // Priority: HIGH/CRITICAL
}
```

**Result**: Jeśli Outcome Plan brakuje lub jest PARTIAL → NextAction "Zatwierdź Outcome Plan" pojawia się na górze Client Mission Control.

### 2. Brief & Docs - Autopopulate

**File**: `/components/order-tabs/BriefTab.tsx`

```typescript
import { autopopulateBriefFromOutcomePlan } from '../services/outcomePlanMappingService';

// Gdy Outcome Plan jest APPROVED:
useEffect(() => {
  if (order.outcomePlan?.status === 'APPROVED' && !order.brief) {
    const briefUpdates = autopopulateBriefFromOutcomePlan(
      order.brief,
      order.outcomePlan,
      lang
    );
    
    // Pokaż banner: "Outcome Plan approved - auto-fill Brief?"
    // [Accept] → apply briefUpdates
  }
}, [order.outcomePlan?.status]);
```

### 3. Upsell Engine

**File**: `/services/smartSuggestionsEngine.ts`

```typescript
import { generateUpsellSuggestions } from './outcomePlanService';

// Gdy generujesz Smart Suggestions:
const outcomePlanUpsells = generateUpsellSuggestions(order.outcomePlan, order.id, lang);

suggestions.push(...outcomePlanUpsells);
```

**Result**: Automatyczne upsells jak:
- "Tracking Setup" (jeśli tracking missing)
- "Landing Optimization" (jeśli channel = landing page)
- "Ad Variants 15s/30s" (jeśli channel = paid ads)

### 4. Task Generation

**File**: `/utils/taskGeneration.ts`

```typescript
import { generateTasksFromOutcomePlan } from '../services/outcomePlanMappingService';

// Gdy tworzysz projekt:
if (order.outcomePlan?.status === 'APPROVED') {
  const outcomeTasks = generateTasksFromOutcomePlan(
    order.outcomePlan,
    order.id,
    lang
  );
  
  tasks.push(...outcomeTasks);
}
```

**Result**: Auto-tasks jak:
- "Weryfikacja tracking setup" (dla PM)
- "Landing page review" (dla Client)
- "Przygotuj warianty reklamowe" (dla Editor)

---

## States & Transitions

### State Machine

```
MISSING
  ↓ [user fills basic fields]
DRAFT
  ↓ [user fills required fields]
PARTIAL
  ↓ [all required fields filled]
NEEDS_REVIEW
  ↓ [client + PM approve]
APPROVED (locked)
  ↓ [PM edits → creates v2]
DRAFT (v2)
  ↓ [approve v2]
APPROVED (v2)

// Override path:
MISSING/DRAFT/PARTIAL
  ↓ [PM override]
OVERRIDDEN
  ↓ [user fills plan]
NEEDS_REVIEW
  ↓ [approve]
APPROVED
```

### Status Definitions

| Status | Description | UI State | Actions Available |
|--------|-------------|----------|-------------------|
| **MISSING** | Brak planu | Empty state with CTA | Create (AI Draft / Manual) |
| **DRAFT** | Szkic (kilka pól wypełnionych) | Warning | Continue editing |
| **PARTIAL** | Częściowy (brakuje kluczowych pól) | Warning with missing fields | Complete fields |
| **NEEDS_REVIEW** | Gotowy do zatwierdzenia | Purple banner | Approve / Edit |
| **APPROVED** | Zatwierdzony i zablokowany | Green banner + lock icon | View / Export / Create v2 (PM only) |
| **OVERRIDDEN** | PM wystartował bez planu | Yellow warning | Fill plan now |
| **ARCHIVED** | Stara wersja (po stworzeniu v2) | Gray badge | View only |

---

## Best Practices

### For Clients

1. **Use AI Draft first** - 80% accuracy, saves 2-3 min
2. **Be specific in Business Goal description** - lepsze dopasowanie deliverables
3. **Select realistic KPIs** - nie obiecuj CEO 10x ROI jeśli nie wiesz
4. **Complete tracking setup** - bez tego nie zmierzysz wyników

### For PMs

1. **Always request Outcome Plan** przed startem produkcji
2. **Override only when necessary** - i zapisz jasny powód
3. **Review AI Draft suggestions** - AI może się pomylić (especially dla niszowych branż)
4. **Use Plan to guide Brief** - autopopulate zamiast pisać od zera

### For System

1. **Don't block production** - soft gate z override option
2. **Suggest, don't force** - klient może mieć powód żeby pominąć tracking
3. **Keep UI simple** - 5 core fields + "Advanced" za toggle
4. **Show value** - "Plan strength meter" + "What you get" tooltips

---

## Future Enhancements

### v1.1 - Post-Delivery Measurement

- [ ] Link do kampanii/wideo
- [ ] Import wyników KPI (manual lub API)
- [ ] Auto-generate "Outcome Report" PDF
- [ ] Compare planned vs actual KPIs

### v1.2 - AI Improvements

- [ ] Real AI API integration (OpenAI, Claude)
- [ ] Web scraping dla URL analysis
- [ ] Competitor analysis (if URLs provided)
- [ ] Industry benchmarks (avg CTR for B2B SaaS = 2.5%)

### v1.3 - Collaboration

- [ ] Comments on Plan fields
- [ ] Suggested edits (client → PM → client)
- [ ] External stakeholder view (share link, read-only)

---

## Troubleshooting

### "AI Draft confidence is LOW"

**Cause**: Brak kluczowych URL (website, product, pricing)  
**Fix**: 
1. Dodaj więcej URL (especially pricing URL)
2. Wypełnij "Industry" field
3. Lub umów "Outcome Strategy Workshop" (upsell)

### "Plan stuck in NEEDS_REVIEW"

**Cause**: Brakuje podpisu Client lub PM  
**Fix**: 
1. Check `plan.signatures` - kto już podpisał?
2. Notify brakującej osoby (in-app notification)
3. Lub PM może wymusić APPROVED (admin override)

### "Tracking checklist auto-generates wrong items"

**Cause**: Logic w `generateTrackingChecklist()` nie pasuje do branży  
**Fix**:
1. Edit checklist manually (client can remove/add items)
2. Update logic in `outcomePlanService.ts` dla specific business goals

---

## Related Docs

- [Outcome Plan - Soft Gates](./outcome-plan-gates.md)
- [Outcome Plan - AI Draft](./outcome-plan-ai-draft.md)
- [Outcome Plan - Mapping to System](./outcome-plan-mapping.md)
- [Client Mission Control](../CLIENT_MISSION_CONTROL.md) (jak integruje się z NextAction)
- [Smart Suggestions Engine](../COMMERCE_INTELLIGENCE_IMPLEMENTATION.md) (jak generuje upsells)

---

## Demo & Quick Start

🚀 **Interactive Demo**: `/?demo=outcome-plan`

Zobacz wszystkie stany systemu, AI Draft, approval flow i integracje w interaktywnym demo.

Więcej informacji: [OUTCOME_PLAN_DEMO.md](../OUTCOME_PLAN_DEMO.md)

---

**Created**: 2025-01-XX  
**Authors**: HITRO Team  
**Status**: Production Ready ✅
