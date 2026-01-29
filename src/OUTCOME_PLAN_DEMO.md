# OUTCOME PLAN - Demo Page

**Status**: ✅ Production Ready  
**Version**: 1.0.0  
**Demo URL**: `/?demo=outcome-plan`

---

## Quick Start

### Dostęp do Demo

```
http://localhost:5173/?demo=outcome-plan
```

lub produkcja:

```
https://hitro.app/?demo=outcome-plan
```

---

## Co to jest Outcome Plan?

**Outcome Plan** to strategiczny kręgosłup każdego projektu w HITRO. Definiuje:

- 🎯 **Business Goal** - co film ma osiągnąć (demo calls, lead gen, sales)
- 📊 **KPIs** - jak mierzymy sukces (CVR, CPL, engagement)
- 📱 **Distribution Channels** - gdzie film będzie publikowany
- 🎬 **Primary CTA** - główne call-to-action
- 📈 **Tracking Setup** - jak śledzimy wyniki (UTM, pixel, events)

### Dlaczego to ważne?

Klienci nie kupują "ładnego filmu" - kupują **wynik**. Outcome Plan transformuje projekt z:

```
"Zrób mi fajne wideo" 
→ "Film ma generować 50 demo calls miesięcznie przy CTR >3%"
```

---

## Demo Features

### 7 Scenariuszy Statusów

Demo pokazuje wszystkie stany systemu:

1. **MISSING** - Brak planu (empty state)
2. **DRAFT** - Szkic w trakcie wypełniania (z AI Draft)
3. **PARTIAL** - Częściowy, brakuje szczegółów
4. **NEEDS_REVIEW** - Gotowy do zatwierdzenia
5. **APPROVED** - Zatwierdzony i locked
6. **OVERRIDDEN** - PM wymusił start bez planu
7. **ARCHIVED** - Stary plan

### 3 Widoki Ról

- 👤 **Client View** - widok klienta (może edytować i podpisywać)
- ⚙️ **Admin View** - widok admina (pełny dostęp)
- 🎬 **PM View** - widok production managera (może approve/override)

### 2 Komponenty

1. **Full Component** - Pełny tab Outcome Plan (używany w ProjectView)
2. **Snapshot Widget** - Kompaktowy widget dla dashboardu

---

## Kluczowe Funkcjonalności

### ✨ AI Draft Generation

System może wygenerować draft planu na podstawie:
- Website URL klienta
- Product URL
- Pricing URL
- LinkedIn/Social Media

AI analizuje i sugeruje:
- Business Goal
- Primary/Secondary KPIs
- Distribution Channels
- Primary CTA
- Tracking Setup

**Zobacz to w akcji**: Wybierz scenariusz "DRAFT" + "Client View"

### 📝 Manual Plan Creation

Wizard z 5 krokami:
1. Business Goal
2. KPIs (primary + secondary)
3. Distribution Channels
4. Primary CTA
5. Tracking Setup

### ✅ Approval Flow

1. Klient wypełnia plan → status NEEDS_REVIEW
2. Klient podpisuje → 1/2 signatures
3. PM review i podpis → status APPROVED
4. Plan locked ✅

### 🚨 Soft Gates

System **zaleca** zatwierdzony plan przed startem produkcji, ale:
- PM może wymusić start bez planu (Override)
- Powody override: RUSH_PROJECT, ASSETS_ONLY, CLIENT_REQUEST
- Override jest tracowany w change log

### 💪 Strength Assessment

System ocenia jakość planu:
- **WEAK** - Brakuje kluczowych elementów
- **GOOD** - Solidny plan, można poprawić
- **STRONG** - Wszystko wypełnione, ready to go

---

## Tech Stack

### Components

```
/components/outcome-plan/
  ├── OutcomePlanTab.tsx         # Main tab component
  ├── OutcomePlanWizard.tsx      # Creation wizard
  ├── AIDraftModal.tsx           # AI Draft generation
  ├── ApprovedPlanView.tsx       # Read-only approved view
  ├── OutcomeSnapshot.tsx        # Compact widget
  ├── OutcomeStrengthMeter.tsx   # Strength indicator
  └── OutcomePlanComponents.tsx  # Atomic components
```

### Services

```
/services/
  ├── outcomePlanService.ts         # CRUD + validation
  ├── outcomePlanAIService.ts       # AI Draft generation
  └── outcomePlanMappingService.ts  # Integration logic
```

### Types

Wszystko w `/types/core.ts`:
- `OutcomePlan`
- `OutcomePlanStatus`
- `BusinessGoalType`
- `KPIType`
- `DistributionChannel`
- `CTAType`
- `TrackingItem`
- `AIDraftOutput`
- `OutcomePlanSignature`

---

## Integration Points

Outcome Plan zasiluje cały system:

### 1. Brief Autopopulate

Plan → Brief fields:
- Business goal → Brief objective
- KPIs → Success criteria
- Channels → Distribution strategy
- CTA → Call to action

### 2. Task Generation

Plan → Smart task suggestions:
- "Landing page ready" jeśli channel = LANDING_PAGE
- "UTM setup" jeśli tracking = UTM_READY
- "Pixel installation" jeśli tracking = PIXEL_INSTALLED

### 3. Deliverables

Plan → Deliverable formats:
- LinkedIn Ads → 9:16 + 1:1 formats
- YouTube → 16:9, 4K exports
- Instagram → 9:16 + 1:1 + 4:5 formats

### 4. Upsell Suggestions

Plan → Smart upsells:
- Goal = DEMO_CALLS → "Lead magnet video series"
- Goal = PRODUCT_SALES → "Product demo animations"
- Channels include LINKEDIN → "LinkedIn Ads creative pack"

### 5. Client Mission Control

- ✅ Outcome Plan status widget
- ✅ Next Action: "Complete Outcome Plan" (jeśli MISSING/DRAFT)
- ✅ Project Health: Plan strength affects health score

---

## Demo Highlights

### Interactive Features

W demo możesz:

1. **Przełączać scenariusze** - Zobacz każdy status planu
2. **Zmieniać role** - Client, Admin, PM view
3. **Testować komponenty** - Full tab vs Snapshot widget
4. **Sprawdzać technical details** - Status, strength, signatures

### Best Demo Flow

**Ścieżka "Client Journey":**

1. Start: MISSING → Zobacz empty state + CTA "Create Plan"
2. DRAFT (Client + AI) → Zobacz AI Draft w akcji
3. PARTIAL → Plan w trakcie wypełniania
4. NEEDS_REVIEW → Plan gotowy, czeka na PM
5. APPROVED → Locked, ready to go ✅

**Ścieżka "PM Override":**

1. OVERRIDDEN → Zobacz jak PM może wymusić start bez planu
2. Powód: RUSH_PROJECT
3. Notes: "Plan zostanie uzupełniony po konsultacji"

---

## Documentation

- **Main Docs:** `/docs/outcome-plan.md`
- **Gates Logic:** `/docs/outcome-plan-gates.md`
- **Demo Page:** `/?demo=outcome-plan`
- **Implementation:** Ta strona

---

## Next Steps

### A. Integration (Priority)

1. ✅ Client Mission Control - widget + next action
2. ✅ ProjectView - Outcome Plan tab
3. ✅ Brief autopopulate z Outcome Plan
4. ⬜ Task generation based on plan
5. ⬜ Deliverables format suggestions
6. ⬜ Upsell engine integration

### B. Enhancements (Nice to have)

1. ⬜ Post-delivery measurement tracking
2. ⬜ ROI reporting (actual KPIs vs targets)
3. ⬜ Multi-language plan support (EN/PL)
4. ⬜ Export plan to PDF
5. ⬜ Template library (common use cases)

---

## FAQ

### Q: Czy każdy projekt musi mieć Outcome Plan?

**A:** Nie - to "soft gate". System **zaleca** plan, ale PM może wymusić start bez niego (Override). Dobre dla:
- B2B SaaS projects
- E-commerce
- Recruitment
- Events

Nie krytyczne dla:
- Pure art projects
- Internal HR videos

### Q: Co się stanie jeśli klient nie wypełni planu?

**A:** System pokazuje Next Action: "Complete Outcome Plan". PM może:
1. Zaczekać na plan
2. Pomóc klientowi (AI Draft)
3. Override i wystartować bez planu

### Q: Czy można edytować zatwierdzony plan?

**A:** Nie - plan APPROVED jest locked. Ale można:
1. Stworzyć nową wersję (v2, v3...)
2. Poprzednia wersja → ARCHIVED
3. Change log trackuje wszystkie zmiany

### Q: Jak działa AI Draft?

**A:** AI analizuje:
- Website klienta
- Product/Pricing pages
- Social media presence
- Konkurencja (opcjonalnie)

I sugeruje plan z confidence level (LOW/MEDIUM/HIGH).

---

## Support

- **Docs:** `/docs/outcome-plan.md`
- **Demo:** `/?demo=outcome-plan`
- **Issues:** GitHub Issues
- **Questions:** Slack #hitro-dev

---

**Ready to see it in action?** → `/?demo=outcome-plan` 🚀
