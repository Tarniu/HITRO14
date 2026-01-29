# 🔍 SURCHARGES & EXPENSES ENGINE - GAP ANALYSIS

## Executive Summary

Analiza systemu HITRO pod kątem kompletnego modułu naliczania dopłat i zwrotów kosztów, zgodnie z polskim prawem pracy i standardami filmowymi B2B.

**Data analizy**: 2025-01-07  
**Status ogólny**: 🟡 **Częściowo zaimplementowane (40%)**

---

## ✅ CO JUŻ MAMY

### 1. **Change Orders System** ✅ (80% Complete)

**Lokalizacja**:
- `/docs/PRICING_SYSTEM.md` - sekcja "Change Orders"
- `/components/billing/ChangeOrderBuilder.tsx`
- `/components/billing/ChangeOrdersList.tsx`
- `/components/payments/ChangeOrderCard.tsx`

**Co działa**:
- ✅ Workflow: Admin creates → Client approves/rejects/modifies
- ✅ Audit trail (kto, kiedy, dlaczego)
- ✅ Integration z OrderFinancials
- ✅ Client notification system
- ✅ 3 opcje: Approve / Reject / Request changes
- ✅ Description + Reason + Amount + Related tasks

**Przykład z dokumentacji**:
```typescript
// Change Order workflow (PRICING_SYSTEM.md:392-404)
1. Admin creates Change Order with:
   - Description (what's being added)
   - Reason (why it's needed)
   - Amount (cost impact)
   - Related tasks (if any)

2. Client sees notification: "New change order requires approval"

3. Client can:
   - Approve (order continues with new cost)
   - Reject (order reverts to original scope)
   - Request changes (negotiate)
```

**Use cases pokryte**:
- ✅ Rush fees (Level 0-3)
- ✅ Scope changes (extra tasks)
- ✅ Overdelivery costs
- ✅ Learning budget exhaustion → Change Order

---

### 2. **Payments & Costs Center** ✅ (90% Complete)

**Lokalizacja**:
- `/components/payments/PaymentsAndCostsTab.tsx` (2,400+ lines)
- `/docs/payments-final-implementation.md`
- 14 subkomponentów (Base Scope, Change Orders, Refunds, etc.)

**Co działa**:
- ✅ 2-column layout (main content + sidebar)
- ✅ Sticky top bar z contextual CTA
- ✅ Payment Status Header (Paid, Pending, Overdue)
- ✅ Base Scope Card (original package price)
- ✅ Change Orders List (z możliwością approve/reject)
- ✅ Refund Summary Card
- ✅ Transaction History
- ✅ Invoice generation
- ✅ Licensing Fees tracking

**Screenshot flow**:
```
Client → Orders → [Order] → Financials Tab
  → Payment Status: Pending
  → Base Scope: 5,000 PLN
  → Change Orders: +2,500 PLN (Rush Level 2)
    [Approve] [Reject] [Modify]
```

---

### 3. **Time Multipliers (Night/Weekend/Holiday)** ✅ (100% Complete)

**Lokalizacja**:
- `/utils/pricingEngine.ts` - `calculateLaborCost()`
- `/docs/PRICING_SYSTEM.md:77-79`

**Implemented rates**:
```typescript
// PRICING_SYSTEM.md Time Multipliers
Night (22:00-06:00):    1.20× (+20%)
Weekend (Sat-Sun):      1.35× (+35%)
Holiday:                1.50× (+50%)
```

**Formula**:
```typescript
Labor = hours × roleRate × levelMultiplier × 
        complexityMultiplier × timeMultiplier × rushMultiplier
```

**Przykład kalkulacji**:
```typescript
// Weekend shoot (PRICING_SYSTEM.md:351)
Shoot: 6h × 180 × 1.25 × 1.00 × 1.35 (weekend) × 1.50 (rush) 
     = 2,734 PLN
```

---

### 4. **Travel Costs (KM + Time + Per Diem)** ✅ (100% Complete)

**Lokalizacja**:
- `/utils/pricingEngine.ts` - `calculateTravelCost()`
- `/docs/PRICING_SYSTEM.md:149-159`

**Implemented rates**:
```typescript
// Travel calculation
KM cost:       distance × 2.50 PLN/km
Time cost:     travelTime × roleRate × levelMultiplier × 0.50
Per diem:      120 PLN (if >80km or overnight)
```

**Przykłady z systemu**:
```typescript
// Example 1: 30km (short trip)
KM: 30 × 2.50 = 75 PLN
Time: 0.67h × 170 × 0.50 = 57 PLN
Per diem: 0 PLN (< 80km)
Total: 132 PLN

// Example 2: 120km (long trip with overnight)
KM: 120 × 2.50 = 300 PLN
Time: 1.5h × 180 × 1.25 × 0.50 = 169 PLN
Per diem: 120 PLN (>80km)
Total: 589 PLN
```

---

### 5. **Rush Multipliers (Urgency)** ✅ (100% Complete)

**Lokalizacja**:
- `/docs/PRICING_SYSTEM.md:81-88`
- `/utils/pricingEngine.ts` - `calculateRushLevel()`

**Rush Levels**:
```typescript
Level 0 (Standard):        1.00× (14+ days)
Level 1 (Short notice):    1.25× (7-13 days)
Level 2 (Rush):            1.50× (3-6 days)
Level 3 (Emergency):       2.00× (0-2 days)
```

**Auto-detection**:
- System kalkuluje różnicę między requiredStartDate a orderCreatedAt
- Automatycznie przypisuje rush level
- Tworzy Change Order jeśli Rush > Level 0

---

### 6. **Talent Onboarding - Premium Work Options** ✅ (NEW - 100% Complete)

**Lokalizacja**:
- `/components/onboarding/steps/AvailabilityStepEnhanced.tsx`

**Co właśnie dodaliśmy**:
```typescript
// Premium Work Checkboxes
✅ Weekends/holidays:   +100% (voluntary opt-in)
✅ Night work (22-06):  +50%
✅ Travel (out of town): +50%

// Summing logic (additive, not replacement)
Total bonus = weekendBonus + nightBonus + travelBonus
Example: Holiday + Night + Travel = +200%
```

**UI Elements**:
- ✅ 3 checkboxes z ikonami (Coins, Moon, Plane)
- ✅ Color-coded badges (+100%, +50%, +50%)
- ✅ Total Bonus Summary (dynamic calculation)
- ✅ Example case: "Dzień zdjęciowy w święto + w nocy + wyjazd = +200%"

---

## ❌ CZEGO BRAKUJE

### 1. **Holiday Calendar Manager (PL)** ❌ (0% Complete)

**Co trzeba zrobić**:
```typescript
// Admin moduł - brak implementacji
/components/admin/HolidayCalendarManager.tsx ❌

Features needed:
- [ ] Lista dni wolnych ustawowych (Polen)
- [ ] Święta ruchome (Wielkanoc, Boże Ciało)
- [ ] UI: kalendarz + tabela (data, nazwa, typ)
- [ ] CRUD operations (Add/Edit/Remove holiday)
- [ ] Update bez deployu (database-driven)
- [ ] Integration z Order Wizard (auto-detect)
- [ ] API: getHolidays(year, country)
```

**Dlaczego to ważne**:
- Obecnie time multipliers są hardcoded
- Brak auto-detection "czy dzień jest świętem"
- Admin nie może dodać nowego święta bez kodu
- System nie zna polskich świąt (1 listopada, 3 maja, etc.)

---

### 2. **Rate Rules Editor (Admin)** ❌ (0% Complete)

**Co trzeba zrobić**:
```typescript
// Admin panel - brak implementacji
/components/admin/RateRulesEditor.tsx ❌

Features needed:
- [ ] Contract type selector (Employment / B2B / Mixed)
- [ ] Surcharge rules editor:
  - Weekend premium (default: 100%)
  - Holiday premium (default: 100%)
  - Night hours config (22:00-06:00)
  - Night premium (default: 50%)
  - Overtime thresholds (daily/weekly)
  - Overtime multipliers
- [ ] Travel rules:
  - Day fee / per diem / accommodation
  - Mileage rate (0.89 / 1.15 PLN/km by engine)
- [ ] Policy templates:
  - "PL Employment baseline" (legal minimums)
  - "PL Film B2B market template" (industry standards)
- [ ] Per-rule notes: "why this rate"
- [ ] Cap settings (max premium per day)
- [ ] Who pays: Client / HITRO / Split
```

**Dlaczego to ważne**:
- Obecnie wszystkie stawki hardcoded w `pricingEngine.ts`
- Brak elastyczności dla różnych rynków
- Admin nie może dostosować premii bez developera
- B2B vs Employment - różne reguły, jeden kod

---

### 3. **Order Wizard - Cost Impact Preview** ❌ (20% Complete)

**Częściowo mamy**:
- ✅ Rush Level auto-detection
- ✅ Travel cost calculation

**Czego brakuje**:
```typescript
// Order Wizard enhancements
/components/wizard/DateTimeSelection.tsx 🟡 (needs upgrade)

Missing features:
- [ ] WorkHoursSelector (start/end time picker)
- [ ] Auto-detect "Night shoot" (if end > 22:00 or start < 06:00)
- [ ] Toggle: "Nocne zdjęcia"
- [ ] Toggle: "Wyjazd / poza miastem"
- [ ] Location field (city + address)
- [ ] CostImpactPreview panel:
  - "Szacowane dopłaty: +X PLN"
  - Breakdown chips: Holiday / Night / Travel / Overtime
  - CTA: "Zobacz szczegóły" (drawer)
- [ ] Holiday auto-detection (requires Holiday Calendar)
- [ ] Weekend badge (if Sat/Sun selected)
```

**Przykład UI**:
```
┌─────────────────────────────────┐
│ Data zdjęć: 6 stycznia 2025     │
│ 🔴 Święto: +100%                │
│ 🌙 Nocne zdjęcia (22:00-02:00): │
│    +50%                          │
│ ✈️ Wyjazd (120 km): +50%        │
│                                  │
│ 💰 Szacowane dopłaty: +2,400 PLN│
│ [Zobacz szczegóły]               │
└─────────────────────────────────┘
```

---

### 4. **PM Scheduling - Cost Impact Suggestions** ❌ (0% Complete)

**Co trzeba zrobić**:
```typescript
// PM tools enhancement
/components/pm/PMScheduleSuggestionPanel.tsx ❌

Features needed:
- [ ] PM może zaproponować: "Zdjęcia w sobotę dla szybszego terminu"
- [ ] System pokazuje CostImpactPreview
- [ ] Auto-create draft Change Order
- [ ] PM nie może "przepchnąć" kosztu bez zgody klienta
- [ ] Admin override (logged w audit trail)
- [ ] Alternative suggestions:
  - "Weekday: +0 PLN"
  - "Saturday: +1,200 PLN"
  - "Sunday + night: +2,800 PLN"
```

---

### 5. **Explainable Cost Breakdown** ❌ (30% Complete)

**Częściowo mamy**:
- ✅ Labor cost formula documented
- ✅ Multipliers visible w admin view

**Czego brakuje**:
```typescript
// Cost explanation system
/components/payments/CostExplanationDrawer.tsx ❌

Features needed:
- [ ] "Dlaczego" dla każdego kosztu:
  - "Wybrano termin w dzień ustawowo wolny (6 stycznia)"
  - "Plan przewiduje pracę 22:00–02:00 (noc)"
  - "Wyjazd 120 km + 1 nocleg"
- [ ] Link do reguły (Rate Rules Editor)
- [ ] Breakdown:
  - Base rate: 180 PLN/h
  - Holiday multiplier: ×1.50 (Rule: "PL Employment")
  - Night multiplier: ×1.20 (22:00-06:00)
  - Final rate: 180 × 1.50 × 1.20 = 324 PLN/h
- [ ] Alternative options:
  - "Zmień na piątek: -1,500 PLN"
  - "Zmień na dzień (09:00-17:00): -800 PLN"
```

---

### 6. **Talent Expenses Submission** ❌ (0% Complete)

**Co trzeba zrobić**:
```typescript
// Talent expense tracking
/components/talent/ExpensesSubmission.tsx ❌
/components/talent/WorkLog.tsx ❌

Features needed:
- [ ] Mileage tracker:
  - KM input
  - Vehicle type (0.89 / 1.15 PLN/km)
  - Auto-calculate cost
- [ ] Per diem claim:
  - Number of days
  - Auto-rate (120 PLN/day)
- [ ] Accommodation:
  - Amount
  - Receipt upload
- [ ] Parking/tolls
- [ ] Work log (time tracking):
  - Planned hours vs actual
  - System warns: "Te koszty będą Change Order dla klienta"
- [ ] Reconciliation post-shoot:
  - Compare plan vs reality
  - Generate "Post-shoot Change Order"
  - Or "Refund/credit" if less
```

---

### 7. **Client Approval UX (Enhanced)** ❌ (40% Complete)

**Częściowo mamy**:
- ✅ Change Order approval modal
- ✅ 3 opcje: Approve / Reject / Request changes

**Czego brakuje**:
```typescript
// Enhanced client approval flow
/components/payments/ChangeOrderApprovalModal.tsx 🟡 (needs upgrade)

Missing features:
- [ ] "Co się zmieni i dlaczego" (explainer)
- [ ] 3 jasne opcje:
  1. "Akceptuję dopłatę i jedziemy dalej"
  2. "Zmień plan" → prowadzi do alternatyw:
     - Weekday shoot (-1,200 PLN)
     - Bez nocy (-800 PLN)
     - Bliżej (less travel, -500 PLN)
     - Mniejsza ekipa (-2,000 PLN)
  3. "Wstrzymaj produkcję" (Pause button)
- [ ] Impact preview:
  - "Timeline: No change"
  - "Quality: No compromise"
  - "Budget: +2,400 PLN"
- [ ] Pre-authorization cap:
  - "Auto-approve dopłaty do 1,000 PLN"
  - Wszystko powyżej → wymaga kliknięcia
```

---

### 8. **Hard Gates (Production Blocking)** ❌ (0% Complete)

**Co trzeba zrobić**:
```typescript
// Production gates system
/services/productionGatesService.ts ❌

Features needed:
- [ ] Detect critical Change Orders:
  - Shoot dates
  - Night hours
  - Travel (accommodation)
  - Extra day
- [ ] If status = Pending → block related tasks
- [ ] UI: "Blocked by client approval"
- [ ] Notification:
  - PM: "Cannot start prep, waiting for client"
  - Talent: "Task on hold pending approval"
  - Client: "Urgent: Approve to unblock production"
- [ ] Auto-unblock when approved
- [ ] Escalation after 24h
```

---

### 9. **Reconciliation (Post-Shoot)** ❌ (0% Complete)

**Co trzeba zrobić**:
```typescript
// Post-production cost reconciliation
/services/costReconciliationService.ts ❌

Features needed:
- [ ] Compare plan vs actual:
  - Planned: 8h shoot, 120 km, 1 per diem
  - Actual: 10h shoot, 140 km, 1 per diem
- [ ] Calculate delta:
  - Overtime: +2h × 324 PLN = +648 PLN
  - Extra KM: +20 × 2.50 = +50 PLN
  - Total overage: +698 PLN
- [ ] Options:
  - Generate "Post-shoot Change Order"
  - Or use pre-authorized cap (if client enabled)
- [ ] If less than planned:
  - Generate "Refund/credit"
  - Example: Finished 1h early → -162 PLN credit
- [ ] Audit trail: what changed and why
```

---

### 10. **Polish Labor Law Compliance Module** ❌ (0% Complete)

**Co trzeba zrobić**:
```typescript
// Legal compliance checker
/services/laborLawComplianceService.ts ❌

Features needed:
- [ ] Employment contract detection
- [ ] Legal minimum rates:
  - Night: co najmniej 20% minimalnego
  - Overtime: 50%/100% (circumstances)
  - Holidays: 100% (double pay)
- [ ] Compliance warnings:
  - "Stawka poniżej minimum dla pracy nocnej"
  - "Przekroczenie 8h/dzień wymaga dodatku"
- [ ] Delegacje (per diem):
  - Stawki z rozporządzenia (Dz.U.)
- [ ] Kilometrówka:
  - 0.89 PLN (<900cc)
  - 1.15 PLN (>900cc)
- [ ] Days off calendar (święta ustawowe)
- [ ] Documentation:
  - Link do Dz.U.
  - "Podstawa prawna: Art. X Kodeksu pracy"
```

---

## 📊 SUMMARY TABLE

| Module | Status | Completion | Priority | Effort |
|--------|--------|-----------|----------|--------|
| Change Orders | ✅ Done | 80% | - | - |
| Payments & Costs Center | ✅ Done | 90% | - | - |
| Time Multipliers | ✅ Done | 100% | - | - |
| Travel Costs | ✅ Done | 100% | - | - |
| Rush Multipliers | ✅ Done | 100% | - | - |
| Premium Work Options | ✅ Done | 100% | - | - |
| Holiday Calendar Manager | ❌ Todo | 0% | 🔴 High | 3d |
| Rate Rules Editor | ❌ Todo | 0% | 🔴 High | 5d |
| Cost Impact Preview | 🟡 Partial | 20% | 🔴 High | 3d |
| PM Cost Suggestions | ❌ Todo | 0% | 🟠 Medium | 2d |
| Explainable Breakdown | 🟡 Partial | 30% | 🟠 Medium | 2d |
| Talent Expenses | ❌ Todo | 0% | 🟠 Medium | 4d |
| Enhanced Client Approval | 🟡 Partial | 40% | 🔴 High | 2d |
| Hard Gates | ❌ Todo | 0% | 🟠 Medium | 3d |
| Reconciliation | ❌ Todo | 0% | 🟡 Low | 3d |
| Labor Law Compliance | ❌ Todo | 0% | 🔴 High | 5d |

**Total Completion**: **~40%**  
**Estimated remaining effort**: **~32 developer-days**

---

## 🎯 RECOMMENDED IMPLEMENTATION PHASES

### **Phase 1: Foundation (Week 1-2)** 🔴 Critical
1. **Holiday Calendar Manager** (3d)
   - Database schema + CRUD API
   - Admin UI (kalendarz + tabela)
   - Polish holidays preset (2025-2027)
   - Integration z Order Wizard

2. **Rate Rules Editor** (5d)
   - Admin UI (policy templates)
   - Database schema (rules engine)
   - Employment vs B2B presets
   - API endpoints

3. **Enhanced Client Approval** (2d)
   - "Co się zmieni" explainer
   - Alternative options
   - Pre-authorization cap

**Deliverable**: Admin może konfigurować stawki, klient widzi jasne opcje

---

### **Phase 2: Detection & Preview (Week 3-4)** 🔴 Critical
1. **Cost Impact Preview** (3d)
   - Order Wizard integration
   - Holiday/weekend/night auto-detection
   - Breakdown chips
   - CostImpactDrawer

2. **Explainable Breakdown** (2d)
   - "Dlaczego" dla każdego kosztu
   - Link do reguł
   - Alternative suggestions

3. **Labor Law Compliance** (5d)
   - Legal minimums checker
   - Compliance warnings
   - Documentation links

**Deliverable**: System auto-wykrywa dopłaty i wyjaśnia klientowi co i dlaczego

---

### **Phase 3: Execution & Tracking (Week 5-6)** 🟠 Medium
1. **Talent Expenses** (4d)
   - Mileage tracker
   - Per diem claims
   - Receipt uploads
   - Work log

2. **Hard Gates** (3d)
   - Production blocking
   - Task gating logic
   - Escalation system

3. **PM Cost Suggestions** (2d)
   - Schedule alternatives
   - Cost comparison
   - Draft Change Orders

**Deliverable**: Talent może zgłaszać koszty, PM widzi cost impact sugestii

---

### **Phase 4: Reconciliation (Week 7)** 🟡 Low
1. **Post-Shoot Reconciliation** (3d)
   - Plan vs actual comparison
   - Delta calculation
   - Post-shoot Change Orders
   - Refund generation

**Deliverable**: System rozlicza rzeczywiste koszty vs plan

---

## 🔥 QUICK WINS (Can implement this week)

1. **Weekend/Holiday Badges w Order Wizard** (2h)
   - Add date detection
   - Show badges: "🔴 Święto" / "📅 Weekend"
   - Link to premium explanation

2. **Cost Summary w Mission Control** (3h)
   - Show total surcharges
   - Breakdown by type
   - Link to Payments tab

3. **Explainer Tooltips** (2h)
   - Add "?" icons obok każdej dopłaty
   - Tooltip: "Dlaczego +100%?"
   - Link to documentation

**Total effort**: 7h (1 dzień pracy)

---

## 💡 STRATEGIC RECOMMENDATIONS

### **1. Separate Employment vs B2B**
```typescript
// Current: Wszystko jako mnożniki
timeMultiplier = 1.35 // Weekend

// Better: Contract-aware
if (contractType === 'EMPLOYMENT') {
  // Legal minimums (Kodeks pracy)
  weekendRate = baseRate * 2.0; // 100% dodatek
} else {
  // B2B market rates (negotiable)
  weekendRate = baseRate * 1.35; // 35% market premium
}
```

### **2. Transparent "Why"**
Każdy koszt powinien mieć:
- **Source**: "Polish Labor Code Art. 151(1)"
- **Reason**: "Work on statutory holiday"
- **Calculation**: "180 PLN/h × 2.0 = 360 PLN/h"
- **Alternative**: "Zmień na piątek: 180 PLN/h (save 180 PLN)"

### **3. Gamification**
```typescript
// Client reward for flexibility
if (client.acceptsWeekday && avoidsSurcharges) {
  show: "🎉 Saved 1,200 PLN by choosing weekday!"
  award: 120 loyalty points
}

// Talent reward for premium work
if (talent.worksOnHoliday) {
  show: "💪 Premium mission completed! +100% bonus"
  badge: "Holiday Hero"
}
```

---

## 📋 NEXT STEPS

### **Immediate (This week)**
1. ✅ Review this gap analysis
2. [ ] Prioritize Phase 1 modules
3. [ ] Create Holiday Calendar schema
4. [ ] Design Rate Rules Editor UI
5. [ ] Implement quick wins (badges, tooltips)

### **Short-term (Next 2 weeks)**
1. [ ] Complete Phase 1 (Foundation)
2. [ ] Polish holidays database (2025-2027)
3. [ ] Test with real Order Wizard flow
4. [ ] Client approval UX mockups

### **Medium-term (Next month)**
1. [ ] Complete Phase 2 (Detection)
2. [ ] Complete Phase 3 (Execution)
3. [ ] Beta test z 5 talentami
4. [ ] Legal review (compliance)

---

## 🎓 KNOWLEDGE GAPS TO FILL

1. **Dokładne stawki filmowe B2B**
   - Zapytać 10 freelancerów: "Ile dostajesz extra za weekend/noc?"
   - Benchmark: Filmteractive, Papaya, Platige Image

2. **Rozporządzenia aktualne**
   - Kilometrówka 2025 (czy 0.89/1.15 PLN aktualne?)
   - Diety 2025 (czy 120 PLN aktualne?)

3. **Polish holidays 2025-2027**
   - Lista ustawowych dni wolnych
   - Święta ruchome (algorytm Wielkanocy)

4. **Film industry practices**
   - Czy wyjazd zawsze = nocleg?
   - Próg: od ilu km to "wyjazd"? (aktualnie 80 km)
   - Czy per diem = 1 dzień czy proporc

jonalnie?

---

## 📞 FEEDBACK WELCOME

Pytania / uwagi / sugestie:
- Czy Priority jest OK?
- Czy effort estimates realistyczne?
- Czy brakuje jakiegoś modułu?
- Czy approach (Employment vs B2B) ma sens?

---

**Prepared by**: AI Assistant  
**Date**: 2025-01-07  
**Version**: 1.0  
**Status**: Draft for review
