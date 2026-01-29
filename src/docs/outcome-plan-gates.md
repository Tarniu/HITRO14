# OUTCOME PLAN - Soft Gates

**Status**: ✅ Production Ready  
**Version**: 1.0.0

---

## Overview

Outcome Plan działa jako **soft gate** dla rozpoczęcia produkcji. System **nie blokuje** startu, ale wymusza świadomą decyzję PM o kontynuacji bez planu.

---

## Gate Logic

### When Gate Triggers

Gate sprawdza się w momencie:
1. PM klika "Start Production"
2. PM zmienia status projektu z "confirmed" → "in_progress"
3. PM przypisuje pierwszy task talentowi (jeśli `currentStage === 'preprod'`)

### Check Function

```typescript
import { checkProductionGate } from '../services/outcomePlanService';

const gateCheck = checkProductionGate(order.outcomePlan, lang);

if (!gateCheck.canStart && gateCheck.requiresOverride) {
  // Show warning dialog
  showOverrideDialog({
    message: gateCheck.warningMessage,
    suggestion: gateCheck.suggestion
  });
}
```

### Gate Results

| Plan Status | `canStart` | `requiresOverride` | Action |
|-------------|------------|-------------------|---------|
| `MISSING` | `false` | `true` | Show warning → require override reason |
| `DRAFT` | `false` | `true` | Show warning → require override reason |
| `PARTIAL` | `false` | `true` | Show warning → require override reason |
| `NEEDS_REVIEW` | `false` | `false` | Just show "Approve first" message |
| `APPROVED` | `true` | `false` | ✅ Allow start |
| `OVERRIDDEN` | `true` | `false` | ✅ Allow start (already overridden) |

---

## Override Dialog

### UI Flow

```
┌─────────────────────────────────────────────┐
│  ⚠️  Start bez Outcome Plan                │
│                                             │
│  Start bez Outcome Plan zwiększa ryzyko    │
│  niezgodności oczekiwań i korekt.          │
│                                             │
│  Sugestia:                                  │
│  Wypełnij Outcome Plan (2 min) lub wybierz │
│  powód override poniżej.                    │
│                                             │
│  Powód override:                            │
│  [ Dropdown ▼                            ]  │
│    - Klient chce tylko assets bez KPI      │
│    - Projekt pilny / rush                  │
│    - Plan zostanie uzupełniony po konsult. │
│    - Na życzenie klienta                   │
│    - Inny powód...                         │
│                                             │
│  [Jeśli "Inny powód":]                     │
│  [ Text field: Opisz powód...           ]  │
│                                             │
│  Notatki (opcjonalnie):                    │
│  [ Text area                             ]  │
│                                             │
│  [Anuluj]              [Wystartuj produkcję]│
└─────────────────────────────────────────────┘
```

### Override Reasons

```typescript
type OutcomePlanOverrideReason = 
  | 'ASSETS_ONLY'              // Klient chce tylko assets bez KPI
  | 'RUSH_PROJECT'             // Projekt pilny/rush
  | 'PLAN_AFTER_CONSULTATION'  // Plan zostanie uzupełniony po konsultacji
  | 'CLIENT_REQUEST'           // Na życzenie klienta
  | 'OTHER';                   // Inny powód (requires custom text)
```

### Save Override

```typescript
function handleOverrideAndStart(reason: OutcomePlanOverrideReason, customReason?: string, notes?: string) {
  // Create override object
  const override = {
    reason,
    reasonCustom: reason === 'OTHER' ? customReason : undefined,
    overriddenByUserId: user.id,
    overriddenByName: user.name,
    overriddenAt: new Date().toISOString(),
    notes
  };

  // Create/update Outcome Plan with override
  const newPlan: OutcomePlan = {
    id: order.outcomePlan?.id || `outcome-${order.id}-override`,
    projectId: order.id,
    orderId: order.id,
    status: 'OVERRIDDEN',
    version: order.outcomePlan?.version || 1,
    isLocked: false,
    override,
    // ... minimal fields
    businessGoal: 'OTHER', // placeholder
    primaryKPI: 'CVR', // placeholder
    secondaryKPIs: [],
    channels: [],
    primaryCTA: 'CONTACT', // placeholder
    trackingItems: [],
    signatures: [],
    changeLog: [{
      id: uuid(),
      userId: user.id,
      userName: user.name,
      userRole: 'PM',
      changedAt: new Date().toISOString(),
      field: 'status',
      oldValue: order.outcomePlan?.status || 'MISSING',
      newValue: 'OVERRIDDEN',
      reason: `PM Override: ${reason}`
    }],
    strength: 'WEAK',
    strengthReasons: [],
    missingFields: ['All fields'],
    aiDraftUsed: false,
    createdByUserId: user.id,
    createdByName: user.name,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // Update order
  onUpdateOrder({ 
    outcomePlan: newPlan,
    status: 'in_progress' // Start production
  });

  // Log to Decision Log (future enhancement)
  logDecision({
    type: 'OUTCOME_PLAN_OVERRIDE',
    projectId: order.id,
    userId: user.id,
    reason,
    details: { customReason, notes }
  });
}
```

---

## NextAction Integration

### Client View - Missing Plan

Gdy plan brakuje, Client Mission Control pokazuje:

```typescript
{
  title: 'Zatwierdź Outcome Plan',
  description: 'Określ cel filmu, KPI i dystrybucję (2 min) — wtedy produkcja idzie szybciej.',
  ctaLabel: 'Wypełnij plan',
  priority: 'HIGH',
  benefit: 'Film dostarczy konkretny wynik, nie tylko ładne obrazki.',
  ctaTarget: {
    screen: 'order-details',
    tab: 'outcome-plan'
  }
}
```

### PM View - Overridden Plan

Gdy plan jest OVERRIDDEN, PM widzi w Project Dashboard:

```typescript
{
  title: 'Outcome Plan overridden',
  description: `Start bez planu. Powód: ${override.reason}. Uzupełnij plan żeby uniknąć korekt.`,
  ctaLabel: 'Uzupełnij teraz',
  priority: 'MEDIUM',
  ctaTarget: {
    screen: 'order-details',
    tab: 'outcome-plan'
  }
}
```

---

## Metrics & Reporting

### Track Override Rate

```typescript
// Analytics event
trackEvent('outcome_plan_override', {
  projectId: order.id,
  reason: override.reason,
  pmId: user.id,
  projectStage: order.currentStage,
  packageType: order.packageId
});

// KPI to monitor
const overrideRate = (projectsWithOverride / totalProjects) * 100;

// Target: <10% override rate
```

### Correlation Analysis

Monitor correlation między:
- Override rate vs. Revision requests
- Override rate vs. Client satisfaction
- Override rate vs. Project delays

**Hypothesis**: Projekty bez Outcome Plan mają wyższy revision rate i niższą satysfakcję.

---

## Best Practices

### For PMs

1. **Use override sparingly** - tylko gdy klient naprawdę nie chce/nie może wypełnić
2. **Always document reason** - przyszły PM będzie dzięki
3. **Set reminder** - "Wypełnij Outcome Plan do końca preprod"
4. **Communicate risk** - uprzedź klienta że brak planu = ryzyko korekt

### For System

1. **Don't be annoying** - jeden dialog, nie 5 popupów
2. **Explain WHY** - "zwiększa ryzyko korekt" > "plan jest wymagany"
3. **Make it quick** - "2 min" > "proszę wypełnić formularz"
4. **Offer alternative** - AI Draft jako fast path

---

## Future Enhancements

### v1.1 - Smart Gate

- [ ] Waive gate dla "Assets only" packages (np. "Raw Footage")
- [ ] Waive gate dla repeat clients (>5 projektów, <5% revision rate)
- [ ] Auto-suggest override reason based on project type

### v1.2 - Gate Analytics

- [ ] Dashboard: Override rate per PM
- [ ] Alert: PM with >30% override rate
- [ ] Report: Outcome Plan impact on project success

---

## Related Docs

- [Outcome Plan - Main](./outcome-plan.md)
- [Next Action Engine](./next-action-engine.md)
- [Client Mission Control](../CLIENT_MISSION_CONTROL.md)

---

**Created**: 2025-01-XX  
**Status**: Production Ready ✅
