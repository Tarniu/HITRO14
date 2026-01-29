# HITRO Commerce Intelligence Layer - Implementation Guide
## Brand Consultation States + Smart Suggestions System

---

## ✅ Ukończone Komponenty

### 1. **ScheduledConsultationCard** (`/components/brand/ScheduledConsultationCard.tsx`)

Kompletny system zarządzania stanami konsultacji brandowej z 5 stanami:

#### Stan 1: SCHEDULED (Zaplanowana)
- **Wyświetla:**
  - Avatar specjalisty + imię + rola
  - Data i godzina spotkania
  - Czas trwania (1:30h lub 9h)
  - "Co będzie omówione" (3 punkty)
  - Preparation checklist (4 punkty)
- **Akcje:**
  - "Zmień termin" → otwiera ConsultationBookingModal (bez ponownej płatności)
  - "Dodaj materiały" → przenosi do Brand Directory
  - "Wyślij pytania" → otwiera message do specjalisty
  - "Anuluj termin" → confirmation modal, przechodzi w stan PAID_UNBOOKED

#### Stan 2: PAID_UNBOOKED (Opłacona, nie umówiona)
- **Wyświetla:**
  - Info że konsultacja jest opłacona
  - Typ i czas trwania
  - Komunikat: "Wybierz termin bez ponownej płatności"
- **Akcje:**
  - "Wybierz nowy termin" → otwiera modal rezerwacji

#### Stan 3: COMPLETED (Odbyła się)
- **Wyświetla:**
  - Data i godzina przeszłego spotkania
  - Podsumowanie (jeśli dostępne)
  - Lista rekomendacji specjalisty
- **Akcje:**
  - "Zobacz rekomendacje" → przenosi do dokumentów
  - (Cross-sell: "Wdrożymy to za Ciebie?")

#### Stan 4: NO_SHOW (Klient nie przyszedł)
- **Wyświetla:**
  - Info o missed meeting
  - Poprzedni termin
  - Komunikat z klasą: "Nie udało się spotkać"
- **Akcje:**
  - "Umów ponownie" → bez oceniania, bez kary

#### Stan 5: NONE
- Nie renderuje się
- Pokazuje się BrandConsultationBanner (belka CTA)

---

### 2. **Smart Suggestions Engine** (`/services/smartSuggestionsEngine.ts`)

Pełny Commerce Intelligence Layer z triggerami i ofertami.

#### Trigger Detection Functions:
- `detectBrandIncomplete()` - brand < 60% complete
- `detectProjectRush()` - isRushProject = true
- `detectHighRevisionCount()` - > 3 revision tasks
- `detectMissingLocation()` - locationId === 'tbd'
- `detectBudgetQualityMismatch()` - wants cinematic but low budget
- `detectPreproductionGaps()` - brief < 70%
- + więcej...

#### Offer Library (20+ ofert):
Każda oferta zawiera:
- `type`: upsell | cross_sell | down_sell
- `title`, `description`, `benefit`
- `reason`: "Dlaczego to teraz widzisz?"
- `price`, `timeline`
- `ctaLabel`, `ctaAction`
- `priority`: high | medium | low

**Przykładowe oferty:**
1. **brand_incomplete** → Rozmowa ze specjalistą (299 PLN)
2. **project_rush** → Priority handling (800 PLN)
3. **missing_location** → Location scouting (500 PLN)
4. **high_revision_count** → Pakiet dodatkowych rund (600 PLN)
5. **budget_quality_mismatch** → Cine Look Add-on (1,200 PLN)
6. **preproduction_gaps** → Brief consultation (Gratis)
7. **client_decision_pending** → Scope Cut "Lean" (-800 PLN, down-sell)
8. **no_materials** → Brand Assets Creation (1,500 PLN)

#### Main Function:
```typescript
getSuggestionsForContext({
  order?: Order;
  brand?: Brand;
  user?: User;
  currentScreen?: string;
  language?: 'pl' | 'en';
}) => SuggestionOffer[]  // MAX 2
```

---

### 3. **SmartSuggestionCard** (`/components/suggestions/SmartSuggestionCard.tsx`)

UI komponent do wyświetlania sugestii.

#### Features:
- **Type-based styling:**
  - Upsell: indigo/purple gradient
  - Cross-sell: green/emerald gradient
  - Down-sell: amber/orange gradient
- **Always shows:**
  - Reason: "Dlaczego to teraz widzisz?"
  - Benefit with checkmark
  - Price & Timeline
- **Dismiss options dropdown:**
  - "Nie interesuje mnie"
  - "Przypomnij jutro" (snooze)
  - "Już mam / robię"
  - "Nie pokazuj ponownie" (hide forever)
- **Actions:**
  - Primary CTA (gradient button)
  - "Nie teraz" (dismiss)

#### SmartSuggestionsList:
- Ensures MAX 2 suggestions
- Elegant header: "Rekomendacje dla Ciebie"
- Footer info: "Pokazujemy tylko propozycje, które realnie pomogą"

---

## 🔄 Integration Points

### A) BrandDetailsModal - Overview Tab

**BEFORE (STATE 1: BRAK KONSULTACJI):**
```tsx
<BrandConsultationBanner
  brandId={brand.id}
  brandName={brand.name}
  language={language}
  onBookingComplete={(booking) => {
    // Save booking status to brand
  }}
/>
```

**AFTER (STATE 2-5: KONSULTACJA ZAPLANOWANA/OPŁACONA/ETC):**
```tsx
<ScheduledConsultationCard
  brandId={brand.id}
  brandName={brand.name}
  consultationStatus={{
    isBooked: true,
    type: 'short',
    scheduledDate: 'poniedziałek, 6 stycznia 2025',
    scheduledTime: '10:00',
    isPaid: true,
    specialistName: 'Kamil Kowalski',
    specialistRole: 'Brand Specialist',
    specialistAvatar: '...'
  }}
  language={language}
  onReschedule={() => {/* open modal */}}
  onCancel={() => {/* confirmation + update status */}}
  onAddMaterials={() => {/* navigate to directory tab */}}
  onSendQuestions={() => {/* open message */}}
  onUpdateStatus={(newStatus) => {
    // Update brand.consultationStatus
  }}
/>
```

**Logic to determine which to show:**
```typescript
const consultationState = getConsultationState(brand.consultationStatus);

{consultationState === 'none' ? (
  <BrandConsultationBanner {...} />
) : (
  <ScheduledConsultationCard {...} />
)}
```

---

### B) Client Dashboard - Smart Suggestions

**Where:** Top of dashboard, after Next Best Action card

```tsx
import { getSuggestionsForContext } from '../services/smartSuggestionsEngine';
import { SmartSuggestionsList } from '../components/suggestions/SmartSuggestionCard';

function ClientDashboard() {
  const { orders, currentUser } = useContext(...);
  const activeOrders = orders.filter(o => o.status !== 'completed');
  
  // Get suggestions
  const suggestions = getSuggestionsForContext({
    order: activeOrders[0], // Current project
    brand: currentUser?.profile?.myBrands?.[0],
    user: currentUser,
    currentScreen: 'dashboard',
    language: language
  });

  return (
    <div>
      {/* Next Best Action Card */}
      <NextBestActionCard {...} />
      
      {/* Smart Suggestions */}
      {suggestions.length > 0 && (
        <div className="mt-6">
          <SmartSuggestionsList
            suggestions={suggestions}
            onAccept={(suggestionId) => {
              // Handle acceptance based on ctaAction
              const suggestion = suggestions.find(s => s.id === suggestionId);
              if (suggestion?.ctaAction === 'book_consultation') {
                // Open consultation booking modal
              } else if (suggestion?.ctaAction === 'add_service') {
                // Add service to project
              } // etc...
            }}
            onDismiss={(suggestionId, reason) => {
              // Track dismissal
              trackSuggestion({
                suggestionId,
                userId: currentUser.id,
                status: 'dismissed',
                dismissReason: reason
              });
            }}
            onSnooze={(suggestionId, until) => {
              // Track snooze
              trackSuggestion({
                suggestionId,
                userId: currentUser.id,
                status: 'snoozed',
                snoozedUntil: until
              });
            }}
            language={language}
          />
        </div>
      )}
      
      {/* Rest of dashboard */}
    </div>
  );
}
```

---

### C) Order Detail View - Contextual Suggestions

**Where:** Below project overview, above tasks

```tsx
function OrderDetailView({ order }) {
  const suggestions = getSuggestionsForContext({
    order: order,
    currentScreen: 'order_detail',
    language: language
  });

  return (
    <div>
      {/* Order header */}
      
      {/* Suggestions */}
      {suggestions.length > 0 && (
        <SmartSuggestionsList
          suggestions={suggestions}
          onAccept={handleAcceptSuggestion}
          onDismiss={handleDismissSuggestion}
          onSnooze={handleSnoozeSuggestion}
          language={language}
        />
      )}
      
      {/* Order timeline, tasks, etc */}
    </div>
  );
}
```

---

### D) Brief & Docs Tab - Preproduction Suggestions

```tsx
function BriefTab({ order }) {
  // Detect preproduction gaps
  const suggestions = getSuggestionsForContext({
    order: order,
    currentScreen: 'brief',
    language: language
  });

  // Will suggest "Brief consultation" if brief < 70%

  return (
    <div>
      {/* Brief editor */}
      
      {/* Contextual suggestions */}
      {suggestions.length > 0 && (
        <div className="mt-6">
          <SmartSuggestionsList {...} />
        </div>
      )}
    </div>
  );
}
```

---

## 📊 Tracking System

### Suggestion Tracking Schema:
```typescript
type UserSuggestionTracking = {
  suggestionId: string;
  userId: string;
  projectId?: string;
  brandId?: string;
  status: 'pending' | 'accepted' | 'dismissed' | 'snoozed' | 'hidden';
  shownAt: string;
  respondedAt?: string;
  snoozedUntil?: string;
  dismissReason?: string;
};
```

### Example Tracking Functions:
```typescript
// Track when suggestion is shown
function trackSuggestionShown(suggestionId: string, userId: string, context: any) {
  // Save to DB / localStorage
}

// Track user response
function trackSuggestionResponse(
  suggestionId: string, 
  userId: string, 
  status: SuggestionStatus,
  reason?: string
) {
  // Update DB / localStorage
}

// Check if suggestion should be shown
function shouldShowSuggestion(suggestionId: string, userId: string): boolean {
  const tracking = getSuggestionTracking(suggestionId, userId);
  
  // Don't show if hidden forever
  if (tracking?.status === 'hidden') return false;
  
  // Don't show if snoozed and not expired
  if (tracking?.status === 'snoozed' && tracking.snoozedUntil) {
    if (new Date(tracking.snoozedUntil) > new Date()) return false;
  }
  
  // Don't show if accepted (already purchased)
  if (tracking?.status === 'accepted') return false;
  
  return true;
}
```

---

## 🎯 Zasady Implementacji

### 1. MAX 2 SUGGESTIONS PER SCREEN
```typescript
// Always enforce in engine
return offers
  .sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority])
  .slice(0, 2); // MAX 2
```

### 2. KONTEKSTOWOŚĆ - tylko gdzie ma sens
```typescript
// DON'T show suggestions on:
- Completed projects
- Cancelled orders
- Screens where user is focused on specific task

// DO show suggestions on:
- Dashboard (overview)
- Project overview
- Brief tab (if incomplete)
- Scheduling screen (if rush)
- Payment tab (if issues)
```

### 3. ZERO SPAMU
```typescript
// Filter out dismissed/hidden
const visibleSuggestions = suggestions.filter(s => 
  shouldShowSuggestion(s.id, userId)
);

// Respect snooze period
// Don't show same suggestion twice in 24h
```

### 4. JASNY POWÓD (reason)
```typescript
// Every offer must have clear reason:
reason: 'Twój brand ma mało danych — to spowalnia matching ekipy i zwiększa ryzyko poprawek.'

// Never vague like "You might like this"
```

---

## 🔧 Dodatkowe Funkcje Do Wdrożenia

### 1. Consultation Status in Brand Type
```typescript
// Add to Brand type (types/userProfile.ts)
type Brand = {
  // ... existing fields
  consultationStatus?: {
    isBooked: boolean;
    type?: 'short' | 'full';
    scheduledDate?: string;
    scheduledTime?: string;
    isPaid?: boolean;
    isCompleted?: boolean;
    wasNoShow?: boolean;
    specialistName?: string;
    specialistAvatar?: string;
    specialistRole?: string;
    summary?: string;
    recommendations?: string[];
  };
};
```

### 2. Suggestion Acceptance Handlers
```typescript
function handleAcceptSuggestion(suggestionId: string, suggestion: SuggestionOffer) {
  switch(suggestion.ctaAction) {
    case 'book_consultation':
      // Open ConsultationBookingModal
      setShowBookingModal(true);
      break;
      
    case 'add_service':
      // Add service to project
      addServiceToProject(suggestion.id, order.id);
      break;
      
    case 'reschedule':
      // Open reschedule flow
      setShowRescheduleModal(true);
      break;
      
    case 'scope_cut':
      // Show scope reduction options
      setShowScopeCutModal(true);
      break;
  }
  
  // Track acceptance
  trackSuggestionResponse(suggestionId, currentUser.id, 'accepted');
}
```

### 3. Cross-sell After Completed Consultation
```typescript
// In ScheduledConsultationCard - STATE 4 (COMPLETED)
// Add cross-sell suggestion:
{consultationStatus.isCompleted && (
  <div className="mt-4">
    <SmartSuggestionCard
      suggestion={{
        id: 'post-consult-implementation',
        type: 'cross_sell',
        title: 'Wdrożymy rekomendacje za Ciebie',
        description: 'Brand Cleanup Pack: uporządkujemy wszystkie assety według rekomendacji.',
        benefit: 'Gotowy brand kit w 5 dni',
        reason: 'Masz rekomendacje - możemy je wdrożyć zamiast Ciebie.',
        price: 1500,
        priceLabel: '1,500 PLN',
        timeline: '5 dni',
        ctaLabel: 'Zamów wdrożenie',
        ctaAction: 'add_service',
        priority: 'medium'
      }}
      onAccept={handleAccept}
      onDismiss={handleDismiss}
      onSnooze={handleSnooze}
      language={language}
    />
  </div>
)}
```

---

## ✅ Checklist Wdrożenia

### Phase 1: Brand Consultation States
- [x] ScheduledConsultationCard component
- [ ] Add consultationStatus to Brand type
- [ ] Update BrandDetailsModal to show card instead of banner
- [ ] Test all 5 states (Scheduled, Paid Unbooked, Completed, No-show, None)
- [ ] Reschedule flow (no re-payment)
- [ ] Cancel flow (confirmation + state change)

### Phase 2: Smart Suggestions Engine
- [x] Trigger detection functions
- [x] Offer library (20+ offers)
- [x] getSuggestionsForContext() main function
- [ ] Tracking system (DB schema or localStorage)
- [ ] shouldShowSuggestion() filter logic
- [ ] Acceptance handlers per ctaAction

### Phase 3: UI Integration
- [x] SmartSuggestionCard component
- [x] SmartSuggestionsList component
- [ ] Integrate in ClientDashboard
- [ ] Integrate in OrderDetailView
- [ ] Integrate in Brief tab
- [ ] Integrate in Payments tab
- [ ] Integrate in Scheduling screen

### Phase 4: Testing & Refinement
- [ ] Test trigger detection accuracy
- [ ] Test MAX 2 suggestions enforcement
- [ ] Test dismiss/snooze/hide functionality
- [ ] A/B test suggestion copy
- [ ] Monitor acceptance rates
- [ ] Refine offer library based on data

---

## 📚 Dokumentacja Triggerów

### Pełna lista triggerów i powiązanych ofert:

| Trigger | Condition | Offers | Type | Priority |
|---------|-----------|--------|------|----------|
| `brand_incomplete` | Brand < 60% complete | Konsultacja 1:30h | Upsell | High |
| `no_brandbook` | !brand.brandbook | Warsztat 9h | Cross-sell | Medium |
| `project_rush` | order.isRushProject | Priority handling | Upsell | High |
| `missing_location` | !order.locationId | Location scouting | Cross-sell | Medium |
| `high_revision_count` | revisionTasks > 3 | Pakiet rund zmian | Upsell | Medium |
| `budget_quality_mismatch` | cinematic + low $ | Cine Look Add-on | Upsell | Medium |
| `preproduction_gaps` | brief < 70% | Brief consultation | Cross-sell | High |
| `client_decision_pending` | status = needs_review | Scope Cut Lean | Down-sell | Medium |
| `license_complexity` | licensing pending | License management | Cross-sell | Low |
| `scope_creep` | tasks growing | Scope freeze | Down-sell | Medium |
| `tight_deadline` | deadline < 7 days | Rush mode | Upsell | High |
| `no_materials` | !brand.directory | Assets Creation | Cross-sell | Medium |

---

**Ready to implement! Start with Phase 1, test thoroughly, then move to Phases 2-4.** 🚀
