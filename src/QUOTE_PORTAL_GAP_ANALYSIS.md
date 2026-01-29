# HITRO Quote Portal - Gap Analysis & Implementation Plan
## Audit przeprowadzony: 15.01.2026

---

## 📊 EXECUTIVE SUMMARY

**Cel:** Zastąpić PDF ofertowy linkiem do portalu, gdzie klient wybiera wariant, lokację, dopłaty i finalizuje (accept + payment), a następnie automatycznie tworzy projekt.

**Status obecny:** 
- 40% logiki już istnieje (packages, pricing, surcharges, credits, locations)
- 60% wymaga implementacji (Quote Builder, Client Offer Portal, Variant Comparison, Session Locks, Logistics Engine)

---

## ✅ CO JUŻ MAMY (Existing Components)

### 1. **Package Management** ✅
**Komponenty:**
- `/components/PackageSelectionView.tsx` - wybór pakietu przez klienta
- `/components/PackageManager.tsx` - zarządzanie pakietami
- `/data/packages.ts` - gotowe pakiety (Social, Commercial, Premium)
- `/types/briefing.ts` - typy dla SuggestedPackage

**Status:** READY  
**Gap:** Brak "wariantów" (A/B/C) dla tego samego pakietu - obecnie jeden pakiet = jedna opcja

---

### 2. **Pricing System** ✅
**Komponenty:**
- `/services/pricingEngine.ts` - kalkulacja cen z surcharges
- `/utils/pricingEngine.ts` - logika pricing
- `/components/pricing/QuoteBreakdown.tsx` - breakdown kosztów
- `/components/pricing/PackagePricingCalculator.tsx` - kalkulator

**Status:** READY  
**Gap:** Brak dedykowanej logiki "per person" pricing (np. 3 osoby × wariant)

---

### 3. **Surcharges Engine** ✅
**Komponenty:**
- `/utils/surchargeCalculator.ts` - dopłaty (weekend, holiday, rush, travel)
- `/components/ui/SurchargeTooltip.tsx` - explainer tooltips
- `/components/wizard/RateSurchargePreview.tsx` - preview dopłat

**Status:** READY  
**Gap:** Brak "Logistics Cost Engine" (osobny dzień, studio, inne miejsce) - obecnie mamy travel, ale nie "separate day fee"

---

### 4. **Location Management** ✅
**Komponenty:**
- `/components/LocationManager.tsx` - zarządzanie lokacjami klienta
- `/components/wizard/LocationSelectionV2.tsx` - wybór lokacji w wizardzie
- `/data/mockLocations.ts` - mock data

**Status:** READY  
**Gap:** Brak empty state "Add location to reduce cost" + brak opcji "TBD" w ofercie

---

### 5. **Credits & Perks** ✅
**Komponenty:**
- `/components/consultation/CreditBalanceCard.tsx` - wyświetlanie kredytu
- `/types/userProfile.ts` - ClientProfile.creditBalance

**Status:** READY (tylko dla konsultacji)  
**Gap:** Brak możliwości aplikowania kredytu do projektu/oferty (obecnie tylko consultations)

---

### 6. **Payment Flow** ✅
**Komponenty:**
- `/components/PaymentView.tsx` - ekran płatności
- `/components/wizard/PaymentStep.tsx` - payment w wizardzie
- `/services/paymentService.ts` - logika płatności

**Status:** READY  
**Gap:** Brak "Accept Quote → Pay → Create Project" flow (obecnie OrderWizard tworzy projekt od razu)

---

### 7. **Deliverables Tracking** ⚠️ Partial
**Komponenty:**
- `/components/task-modules/DeliveryExportModule.tsx` - moduł delivery
- `/types/core.ts` - Order.deliverables?

**Status:** PARTIAL  
**Gap:** Brak sekcji "What you get" w ofercie + brak "15-day access policy" + brak delivery status tracking

---

### 8. **Change Orders** ✅
**Komponenty:**
- `/components/billing/ChangeOrderBuilder.tsx` - tworzenie change orders
- `/components/billing/ChangeOrdersList.tsx` - lista zmian
- `/components/client/ChangeOrderApprovalCard.tsx` - approval

**Status:** READY  
**Gap:** Brak auto-generacji change order z logistyki (osobny dzień, studio)

---

### 9. **Proposal System** ⚠️ Partial (Video-only)
**Komponenty:**
- `/components/proposals/ProposalCard.tsx` - karty konceptów video
- `/types/video-proposals.ts` - typy dla video concepts

**Status:** PARTIAL (tylko video concepts, nie Quote)  
**Gap:** Brak Quote jako osobnego obiektu z variants + shareable link

---

### 10. **Consultation Booking** ✅
**Komponenty:**
- `/components/brand/ConsultationBookingModal.tsx` - booking modal
- `/services/scheduleCallService.ts` - scheduling logic

**Status:** READY  
**Gap:** Brak "soft hold" (30-60 min) dla slotów w ofercie

---

## ❌ CZEGO BRAKUJE (Missing Components)

### 1. **Quote Object & Data Model** 🔴 CRITICAL
**Co trzeba:**
```typescript
interface Quote {
  id: string;
  clientId: string;
  brandId?: string;
  title: string;
  createdByPMId: string;
  status: 'DRAFT' | 'SENT' | 'VIEWED' | 'ACCEPTED' | 'EXPIRED' | 'DECLINED';
  validUntil: string; // ISO date
  shareableToken: string; // secure token for public access
  
  // Variants (A/B/C)
  variants: QuoteVariant[];
  
  // Participants (per-person pricing)
  participants: QuoteParticipant[];
  
  // Add-ons
  addOns: QuoteAddOn[];
  
  // Logistics
  logistics: QuoteLogistics;
  
  // Credits/Perks
  creditsApplied?: QuoteCredit[];
  
  // Deliverables
  deliverables: QuoteDeliverable[];
  
  // Pricing summary
  pricingSummary: QuotePricingSummary;
  
  // Acceptance
  acceptedAt?: string;
  acceptedByUserId?: string;
  declinedAt?: string;
  declineReason?: string;
  
  // Audit
  viewedAt?: string;
  viewCount: number;
  
  // Project link
  orderId?: string; // Po akceptacji
}
```

**Prioryt:** P0  
**Effort:** 3 days

---

### 2. **Quote Builder (Admin/PM)** 🔴 CRITICAL

**Ekran:** `/admin/sales/quotes/new`

**Komponenty do stworzenia:**
- `QuoteBuilder.tsx` - główny konfigurator
- `QuoteHeader.tsx` - title, client, validity, status
- `ParticipantsTable.tsx` - lista osób + per-person variant selector
- `VariantCatalog.tsx` - karty A/B/C z deliverables + cena
- `AddOnsSection.tsx` - checkboxy pakietów (shorty, editing, etc.)
- `LogisticsRulesSection.tsx` - location, same day vs separate, studio
- `CreditsPerksSection.tsx` - apply free credits
- `PricingSummarySticky.tsx` - total z breakdown
- `ExplainabilityBox.tsx` - concierge mikrocopy dla klienta
- `QuotePreviewModal.tsx` - preview as client
- `SendQuoteLinkButton.tsx` - generate link + send email

**Prioryt:** P0  
**Effort:** 5 days

---

### 3. **Client Offer Portal** 🔴 CRITICAL

**Ekran:** `/offers/:token` (public/shareable)

**Komponenty do stworzenia:**
- `OfferPortal.tsx` - główny container
- `OfferHero.tsx` - title, validity, "2 min to decide"
- `VariantComparison.tsx` - 3 kolumny A/B/C (Apple-style)
- `VariantCard.tsx` - deliverables, price, "Best for...", CTA
- `ParticipantsSelector.tsx` - wybór wariantu per osoba (editable)
- `LocationSelector.tsx` - "Use my location" / "Studio" / "TBD"
- `AddOnsCheckboxes.tsx` - shortsy, editing, extras
- `CostsBreakdown.tsx` - line items z auto-update
- `DeliverablesPolicy.tsx` - "What you get" + 15-day access
- `DecisionFooter.tsx` - sticky CTA: Accept / Ask Question / Decline
- `SessionTimer.tsx` - countdown soft-hold (30-60 min)
- `SlotTakenBanner.tsx` - "Slot no longer available"

**Prioryt:** P0  
**Effort:** 6 days

---

### 4. **Logistics Cost Engine** 🟡 HIGH

**Co trzeba:**
Logika auto-dodawania dopłat za:
- Osobny dzień (+500 zł per osoba)
- Inne miejsce niż główna lokacja (+500-1500 zł travel)
- Studio rental (price range based on city)
- Setup fee (jeśli multi-location)

**Komponent:**
```typescript
// /services/logisticsCostEngine.ts
export class LogisticsCostEngine {
  static calculateLogisticsCost(
    participants: QuoteParticipant[],
    sameDay: boolean,
    location: 'CLIENT' | 'STUDIO' | 'TBD',
    clientLocationId?: string
  ): LogisticsCostResult;
}
```

**Prioryt:** P1  
**Effort:** 2 days

---

### 5. **Session Locks / Soft Hold** 🟡 HIGH

**Co trzeba:**
- Soft hold na terminy (30-60 min) po wejściu w portal
- Automatyczne zwalnianie po wygaśnięciu sesji
- UI timer z countdown
- Hard book dopiero po accept+payment
- Conflict detection ("Slot taken by others")

**Komponenty:**
- `SessionLockService.ts` - backend logic (mock API)
- `SessionTimer.tsx` - UI countdown component
- `SlotConflictBanner.tsx` - "This slot is no longer available"

**Prioryt:** P1  
**Effort:** 3 days

---

### 6. **Location in Offer Context** 🟡 HIGH

**Co trzeba:**
- LocationSelector z empty state: "Add company location (cheaper)"
- Option "TBD" → creates risk + NBA for PM
- Auto-calculate travel cost based on location distance
- Integration z existing LocationManager

**Komponenty:**
- `OfferLocationSelector.tsx` - wybór lokacji w ofercie
- `LocationTBDWarning.tsx` - "This creates uncertainty"
- `AddLocationCTA.tsx` - "Add location to reduce cost"

**Prioryt:** P1  
**Effort:** 2 days

---

### 7. **Credits in Quote Context** 🟢 MEDIUM

**Co trzeba:**
- Możliwość aplikowania ClientProfile.creditBalance do oferty
- Line item: "Free session credit applied (-100%)"
- Wybór: use now vs save for later
- Audit trail: who applied, when, why

**Komponenty:**
- `OfferCreditsSection.tsx` - apply credits UI
- Update `CreditBalanceCard.tsx` - add "Apply to quote" CTA
- Service: `applyCreditsToQuote(quoteId, creditAmount)`

**Prioryt:** P2  
**Effort:** 2 days

---

### 8. **Deliverables & Delivery Policy** 🟢 MEDIUM

**Co trzeba:**
Sekcja w ofercie:
- "What you get" checklist (files, project file, instructions)
- Delivery timeline (np. "7 days after shoot")
- Access policy (np. "Download link active 15 days")
- File formats + sizes
- Delivery method (cloud link)

**Komponenty:**
- `DeliverablesChecklist.tsx` - lista deliverables
- `DeliveryPolicy.tsx` - zasady dostępu
- `FileAccessExpiry.tsx` - "15-day countdown" widget
- Update Order types: `Order.deliveryPolicy`

**Prioryt:** P2  
**Effort:** 2 days

---

### 9. **Accept → Pay → Create Project Flow** 🔴 CRITICAL

**Co trzeba:**
Flow po kliknięciu "Accept Offer":
1. Summary modal z wszystkimi kosztami
2. Terms & conditions checkbox
3. Payment (lub "Invoice 14 days")
4. Success → auto-create Order
5. Assign PM (auto lub manual)
6. Redirect to Mission Control

**Komponenty:**
- `AcceptQuoteModal.tsx` - confirmation modal
- `QuotePaymentStep.tsx` - payment (reuse PaymentView)
- `QuoteToOrderConverter.ts` - service: createOrderFromQuote()
- `QuoteSuccessScreen.tsx` - "Project created! →"

**Prioryt:** P0  
**Effort:** 3 days

---

### 10. **Offer FAQ Drawer** 🟢 MEDIUM

**Co trzeba:**
Contextual FAQ w portalu oferty (nie ogólny Help Center):
- "Czym się różni wariant A/B/C?"
- "Czy mogę zmienić termin po akceptacji?"
- "Co jeśli nie mam lokacji?"
- "Jak działa kredyt?"
- "Ile mam czasu na decyzję?"

**Komponenty:**
- `OfferFAQDrawer.tsx` - slide-out panel
- `OfferFAQItem.tsx` - pytanie + odpowiedź
- Data: `/data/offerFAQ.ts`

**Prioryt:** P3  
**Effort:** 1 day

---

## 📈 PRIORITY MATRIX

### P0 - CRITICAL (Must Have - Week 1-2)
1. ✅ Quote Object & Data Model (3d)
2. ✅ Quote Builder (Admin/PM) (5d)
3. ✅ Client Offer Portal (6d)
4. ✅ Accept → Pay → Create Project Flow (3d)

**Total:** 17 days → 2 tygodnie pracy (przy pełnym czasie)

### P1 - HIGH (Should Have - Week 3)
5. ✅ Logistics Cost Engine (2d)
6. ✅ Session Locks / Soft Hold (3d)
7. ✅ Location in Offer Context (2d)

**Total:** 7 days → 1 tydzień

### P2 - MEDIUM (Nice to Have - Week 4)
8. ✅ Credits in Quote Context (2d)
9. ✅ Deliverables & Delivery Policy (2d)

**Total:** 4 days

### P3 - LOW (Can Wait)
10. ✅ Offer FAQ Drawer (1d)

---

## 🎯 RECOMMENDED IMPLEMENTATION PLAN

### Phase 1: Foundation (Week 1-2) - P0
**Goal:** MVP Quote Portal - PM może stworzyć ofertę, wysłać link, klient wybiera wariant i płaci

**Tasks:**
1. Create Quote data model + types
2. Build Quote Builder UI (Admin/PM)
3. Build Client Offer Portal UI
4. Implement Accept → Payment → Order flow
5. Add shareable link generation + token auth

**Outcome:** Pierwszy klient może otrzymać link do oferty, wybrać wariant i zapłacić

---

### Phase 2: Enhancement (Week 3) - P1
**Goal:** Dodać logistics, session locks, location selector

**Tasks:**
1. Build Logistics Cost Engine
2. Implement Session Locks with timer
3. Add Location selector with empty states
4. Add conflict detection

**Outcome:** Oferta jest inteligentna - liczy koszty logistyki, blokuje sloty, sugeruje lokację

---

### Phase 3: Polish (Week 4) - P2
**Goal:** Credits, deliverables policy, FAQ

**Tasks:**
1. Credits application to quotes
2. Deliverables & Delivery Policy section
3. Offer FAQ Drawer

**Outcome:** Pełna funkcjonalność, concierge experience

---

## 💡 REUSABLE COMPONENTS (Co możemy wykorzystać bez zmian)

### Już gotowe, zero zmian:
1. ✅ `LocationManager.tsx` - zarządzanie lokacjami
2. ✅ `CreditBalanceCard.tsx` - wyświetlanie kredytu
3. ✅ `PaymentView.tsx` - płatność
4. ✅ `SurchargeTooltip.tsx` - explainer tooltips
5. ✅ `QuoteBreakdown.tsx` - breakdown kosztów
6. ✅ `ChangeOrderBuilder.tsx` - change orders

### Do modyfikacji (minor changes):
7. ⚙️ `PackageSelectionView.tsx` → `VariantComparison.tsx` (add per-person)
8. ⚙️ `LocationSelectionV2.tsx` → `OfferLocationSelector.tsx` (add TBD + empty state)
9. ⚙️ `CreditBalanceCard.tsx` → add "Apply to quote" CTA

---

## 📊 EFFORT ESTIMATION

| Phase | Components | Days | FTE | Calendar |
|-------|-----------|------|-----|----------|
| P0 Foundation | 4 major | 17 | 1 dev | 2 weeks |
| P1 Enhancement | 3 major | 7 | 1 dev | 1 week |
| P2 Polish | 2 major | 4 | 1 dev | 3 days |
| P3 Nice-to-have | 1 minor | 1 | 1 dev | 1 day |
| **TOTAL** | **10 new** | **29** | **1 dev** | **~1 month** |

---

## 🚀 QUICK WINS (Co można zrobić DZIŚ w 1-2h)

### Quick Win #1: Mock Quote Data
Stwórz `/data/mockQuotes.ts` z przykładowymi ofertami:
- Quote dla Q&A 4K (3 osoby, warianty A/B/C)
- Quote dla podcast session (2 osoby, add-ons)

**Effort:** 1h  
**Value:** Możliwość testowania UI bez backend

---

### Quick Win #2: Quote Types
Dodaj typy Quote do `/types/quote.ts`:
```typescript
export interface Quote { ... }
export interface QuoteVariant { ... }
export interface QuoteParticipant { ... }
```

**Effort:** 1h  
**Value:** Type safety dla całego systemu

---

### Quick Win #3: Simple Quote Preview
Stwórz prosty komponent `QuotePreview.tsx` (read-only):
- Wyświetla warianty
- Pokazuje ceny
- Deliverables checklist

**Effort:** 2h  
**Value:** Możliwość pokazania MVP stakeholderom

---

## 📝 MICROCOPY EXAMPLES (Concierge Tone)

### Offer Portal Hero:
**PL:** "Wybierz wariant — resztę dopniemy za Ciebie."  
**EN:** "Choose your variant — we'll handle the rest."

### Location Selector:
**PL:** "Niższy koszt, jeśli nagranie w Twojej lokacji."  
**EN:** "Lower cost if we shoot at your location."

### Empty Location State:
**PL:** "Nie masz dodanej lokacji? Dodaj teraz i obniż koszt o ~500 zł."  
**EN:** "No location saved? Add one now and save ~500 PLN."

### Session Timer:
**PL:** "Twój slot wygasa za 28 minut. Zdecyduj teraz, aby go zachować."  
**EN:** "Your slot expires in 28 minutes. Decide now to keep it."

### TBD Location Warning:
**PL:** "⚠️ Lokacja TBD — PM skontaktuje się w ciągu 24h, aby ustalić szczegóły."  
**EN:** "⚠️ Location TBD — PM will contact you within 24h to finalize."

### Add-ons Section:
**PL:** "Każda dopłata wymaga Twojej akceptacji."  
**EN:** "Every add-on requires your approval."

### Accept Footer:
**PL:** "Po akceptacji automatycznie utworzymy projekt i przypniemy Twojego PM."  
**EN:** "After acceptance, we'll auto-create your project and assign your PM."

---

## ✅ NEXT STEPS

1. **Review tego dokumentu** z team (PM, Design, Dev)
2. **Priorytet**: P0 Foundation (Quote Builder + Offer Portal)
3. **Start**: Stworzenie Quote data model + types
4. **Mock data**: Przykładowe quotes dla testów
5. **UI prototyping**: Figma mockupy dla Quote Builder + Offer Portal
6. **Implementation**: Phase 1 (Week 1-2)

---

**Dokument stworzony:** 15.01.2026  
**Autor:** Figma AI Assistant  
**Status:** Draft v1.0 - Ready for Review  
**Next Review:** Po akceptacji priorytetów przez team
