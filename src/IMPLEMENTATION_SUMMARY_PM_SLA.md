# ✅ PM Acceptance Flow - Phase 1 Implementation Summary

## 🎯 Co zostało zaimplementowane (PHASE 1: Core SLA & Decline Flow)

### 1. ✅ Type Extensions (`/types/core.ts`)

**Nowe typy:**
- `PMDeclineReason` - 6 strukturalnych powodów odrzucenia:
  - `UNAVAILABLE` - Brak dostępności czasowej
  - `CONFLICT` - Konflikt z innym projektem
  - `SKILL_MISMATCH` - Brak kompetencji do typu projektu
  - `DEADLINE_TOO_SHORT` - Za krótki deadline / rush
  - `CLIENT_ISSUE` - Problem formalny (brief/assets/legal)
  - `OTHER` - Inne (z opisem)

- `PMAssignmentEvent` - Historia przypisań PM:
  ```typescript
  {
    talentId: string;
    talentName: string;
    offeredAt: string;
    decidedAt?: string;
    decision: 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
    declineReason?: PMDeclineReason;
    declineReasonText?: string;
    declineSuggestion?: string;
    slaDeadline: string;
  }
  ```

- `PMCompensation` - Wynagrodzenie PM:
  ```typescript
  {
    type: 'FIXED' | 'PERCENTAGE';
    amount?: number;
    percentage?: number;
    estimatedTotal?: number;
    currency?: string;
    description?: string;
  }
  ```

**Nowe pola w `Order`:**
- `pmOfferSentAt?: string` - Kiedy wysłano ofertę
- `pmOfferDeadline?: string` - Deadline decyzji (ISO timestamp)
- `pmOfferTimezone?: string` - Timezone PM (np. "Europe/Warsaw")
- `productionManagerCompensation?: PMCompensation` - Wynagrodzenie
- `pmAssignmentHistory?: PMAssignmentEvent[]` - Historia przypisań

---

### 2. ✅ SLA Utils (`/utils/pmSLAUtils.ts`)

**Funkcje:**

```typescript
// Oblicza deadline SLA na podstawie logiki:
// - Daytime (09:00-21:00): +2h
// - Overnight: do 09:00 następnego dnia
calculatePMOfferDeadline(sentAt: string, timezone: string): string

// Zwraca pozostały czas do deadline
getTimeUntilDeadline(deadline: string): {
  hours, minutes, seconds, totalMinutes, isExpired, isUrgent
}

// Formatuje czas dla UI (np. "1h 42m")
formatTimeRemaining(timeRemaining): string

// Tłumaczenie powodów odrzucenia (PL/EN)
getDeclineReasonLabel(reason: PMDeclineReason, language): string

// Tworzy event do historii
createPMAssignmentEvent(...): PMAssignmentEvent

// Sprawdza czy oferta wygasła
isPMOfferExpired(deadline: string): boolean

// Zwraca kolor badge'a SLA
getSLAStatusColor(timeRemaining): string
```

**Logika SLA:**
- **09:00-21:00** (business hours): PM ma **2 godziny** na decyzję
- **21:00-09:00** (overnight): deadline ustawiany na **09:00 rano** następnego dnia
- Timezone-aware (lokalny czas PM)
- States: normal → urgent (<30 min) → expired

---

### 3. ✅ SLA Timer Component (`/components/pm/SLATimer.tsx`)

**Features:**
- Real-time countdown (update co 1s)
- Visual states:
  - ✅ Normal (zielony) - >30 min
  - ⚠️ Urgent (pomarańczowy, pulsujący) - <30 min
  - ❌ Expired (czerwony) - wygasło
- Pokazuje:
  - Pozostały czas (HH:MM:SS)
  - Deadline (formatted w lokalnym czasie PM)
  - Ostrzeżenie przy <30 min
- Auto-wywołuje `onExpire()` callback po wygaśnięciu
- Variants: `compact` | `full`
- Dwujęzyczność (PL/EN)

---

### 4. ✅ Compensation Card Component (`/components/pm/CompensationCard.tsx`)

**Features:**
- Wyświetla wynagrodzenie PM:
  - Typ: FIXED (kwota stała) lub PERCENTAGE (% od wartości projektu)
  - Obliczona kwota
  - Opis co obejmuje
- Premium design (gradient emerald/teal)
- Lista "Co obejmuje":
  - Koordynacja zespołu
  - Komunikacja z klientem (SLA 24h)
  - Zarządzanie harmonogramem i budżetem
  - Weryfikacja briefu i zarządzanie ryzykiem
  - Quality control i odbiór materiałów
- Formatowanie kwot z Intl.NumberFormat
- Dwujęzyczność (PL/EN)

---

### 5. ✅ Enhanced ProductionManagerAcceptanceModal (`/components/talent/ProductionManagerAcceptanceModal.tsx`)

**Całkowicie przepisany modal z nowymi features:**

#### A) SLA Timer
- Pokazuje deadline i countdown
- Auto-zamyka modal po wygaśnięciu
- Visual urgency states

#### B) Compensation Card
- Wyświetla wynagrodzenie za prowadzenie projektu
- Kalkuluje 10% wartości projektu lub fixed amount

#### C) Workload Estimate
- Algorytm obliczający obciążenie (LOW/MEDIUM/HIGH):
  - Rush project +2
  - Team size (>5: +2, >2: +1)
  - Project value (>50k: +2, >20k: +1)
  - Brief complexity (keyMessages >5: +1)
- Badge z kolorem:
  - LOW: zielony
  - MEDIUM: żółty
  - HIGH: czerwony

#### D) QuickChecklist "What you'll do"
- Lista zadań PM:
  - First contact z klientem (do 24h)
  - Weryfikacja briefu i wymagań
  - Dobór i koordynacja zespołu
  - Zarządzanie harmonogramem i budżetem
  - Quality control i odbiór materiałów

#### E) Structured Decline Reasons
- Radio list z 6 opcjami (structured)
- Wymagane pole dla `OTHER`
- Dodatkowe pola:
  - `declineReasonText` - szczegóły (required for OTHER)
  - `declineSuggestion` - "Co zrobić dalej" (optional)
- Validacja: nie można submit bez wyboru powodu

#### F) Improved UI
- Większy modal (max-w-3xl)
- Project header z workload badge
- Rush warning (prominent)
- Key details grid (4 columns)
- Brief section z formatowaniem
- Akcje: duże buttony (h-12), wyraźne CTA

#### G) Signature Update
```typescript
onReject: (
  orderId: string, 
  reason: PMDeclineReason,
  reasonText?: string, 
  suggestion?: string
) => void
```

---

### 6. ✅ Updated TalentDashboard Handlers

**`handleRejectPMProject` - nowa sygnatura:**
```typescript
const handleRejectPMProject = (
  orderId: string, 
  reason: PMDeclineReason,
  reasonText?: string, 
  suggestion?: string
) => {
  // Loguje structured data
  console.log('❌ Rejecting PM role:', { 
    orderId, 
    reason, 
    reasonText, 
    suggestion 
  });
  
  // TODO Backend:
  // 1. Create PMAssignmentEvent
  // 2. Update order.productionManagerAssignmentStatus = 'REJECTED'
  // 3. Add event to order.pmAssignmentHistory
  // 4. Clear PM fields
  // 5. Auto-assign next candidate (excludePMIds)
  // 6. Notify admin if 3x reject
}
```

---

### 7. ✅ Enhanced productionManagerService.ts

**Updated return type:**
```typescript
{
  // ... existing fields ...
  pmOfferSentAt?: string;
  pmOfferDeadline?: string;
  pmOfferTimezone?: string;
  productionManagerCompensation?: PMCompensation;
  pmAssignmentHistory?: PMAssignmentEvent[];
}
```

**Auto-calculation when assigning PM:**
1. SLA deadline (calculatePMOfferDeadline)
2. Compensation (10% project value or 2000 PLN fixed)
3. Assignment history event
4. Status: `PENDING_ACCEPTANCE` (not `ASSIGNED`!)

**Example output:**
```typescript
{
  success: true,
  productionManagerId: selected.userId,
  productionManagerType: 'TALENT',
  productionManagerName: selected.name,
  status: 'PENDING_ACCEPTANCE',
  pmOfferSentAt: '2026-01-06T14:30:00Z',
  pmOfferDeadline: '2026-01-06T16:30:00Z', // +2h daytime
  pmOfferTimezone: 'Europe/Warsaw',
  productionManagerCompensation: {
    type: 'PERCENTAGE',
    percentage: 10,
    estimatedTotal: 5000,
    currency: 'PLN',
    description: 'Koordynacja zespołu, komunikacja...'
  },
  pmAssignmentHistory: [{
    talentId: 'talent-123',
    talentName: 'Jan Kowalski',
    offeredAt: '2026-01-06T14:30:00Z',
    slaDeadline: '2026-01-06T16:30:00Z',
    decision: 'ACCEPTED' // placeholder, will be updated
  }]
}
```

---

### 8. ✅ Updated unifiedProjectService.ts

**Changes in `assignProductionManager()`:**
- Status zmieniony z `ASSIGNED` → `PENDING_ACCEPTANCE`
- Dodano obliczanie SLA deadline
- Dodano PMCompensation (10% wartości projektu)
- Dodano pmAssignmentHistory
- Zaktualizowano logi: "offered" zamiast "assigned"
- Chat message zakomentowany (wyświetli się dopiero po akceptacji)

**Przykład dla daytime offer (14:30):**
- Sent at: 14:30
- Deadline: 16:30 (same day)
- If deadline > 21:00 → move to next day 09:00

**Przykład dla overnight offer (22:00):**
- Sent at: 22:00
- Deadline: 09:00 next day

---

## 📋 Testing Checklist

### Jak przetestować:

1. **Utwórz nowy projekt jako klient**
   - System automatycznie przypisze PM z statusem `PENDING_ACCEPTANCE`
   - Sprawdź czy order ma ustawione:
     - `pmOfferSentAt`
     - `pmOfferDeadline`
     - `pmOfferTimezone`
     - `productionManagerCompensation`
     - `pmAssignmentHistory`

2. **Zaloguj się jako PM (talent)**
   - Powinien zobaczyć żółty alert "Wymagana akcja: Nowe projekty do zaakceptowania"
   - Kliknij "Przejrzyj i zdecyduj"

3. **W modalu sprawdź:**
   - ✅ SLA Timer pokazuje countdown
   - ✅ Compensation Card wyświetla 10% wartości projektu
   - ✅ Workload badge (LOW/MEDIUM/HIGH)
   - ✅ "What you'll do" checklist
   - ✅ Rush warning (jeśli rush project)

4. **Test Accept:**
   - Kliknij "Akceptuję projekt"
   - Toast success
   - Modal się zamyka
   - TODO: projekt powinien pojawić się w "Projekty którymi zarządzasz"

5. **Test Decline:**
   - Kliknij "Odrzuć projekt"
   - Wybierz powód z radio list
   - Jeśli "Inne" → textarea required
   - Opcjonalnie dodaj sugestię
   - Kliknij "Potwierdź odrzucenie"
   - Toast success
   - Modal się zamyka
   - TODO: projekt powinien zostać przypisany innemu PM

6. **Test SLA Urgency:**
   - Ustaw `pmOfferDeadline` na za 20 minut
   - SLA Timer powinien pokazać orange badge + pulse + warning

7. **Test SLA Expiry:**
   - Ustaw `pmOfferDeadline` na przeszłość
   - SLA Timer pokazuje "Wygasło"
   - Auto-zamyka modal z toast info

---

## 🚀 Co dalej (PHASE 2+)

### PHASE 2: Notifications & Escalation
- [ ] Email notification do PM (offer sent)
- [ ] Reminder email (30 min before deadline)
- [ ] Auto-reassign po SLA timeout
- [ ] Admin notification przy 3x reject
- [ ] In-app notifications

### PHASE 3: Analytics & Admin Panel
- [ ] Admin PM Declines Analytics dashboard
- [ ] KPI tiles: decline rate, avg response time, expired offers
- [ ] PM Profile Panel z decline stats
- [ ] Filtry: okres, PM, typ projektu, rush

### PHASE 4: Edge Cases
- [ ] Unassign request (PM wants to withdraw after acceptance)
- [ ] 3x reject → admin triage queue
- [ ] Rush project shorter SLA (60 min?)
- [ ] Timezone-aware SLA (różne timezone PM vs klient)

---

## 📝 Backend Endpoints Required

```typescript
// Accept PM offer
POST /api/orders/:id/accept-pm
Body: { pmId: string }
Response: { 
  success: true, 
  order: Order // with status='ACCEPTED'
}

// Decline PM offer
POST /api/orders/:id/decline-pm
Body: { 
  pmId: string,
  reason: PMDeclineReason,
  reasonText?: string,
  suggestion?: string
}
Response: { 
  success: true, 
  nextPM?: { id, name }, // jeśli auto-reassign sukces
  requiresAdminIntervention?: boolean // jeśli 3x reject
}

// Check SLA expiry (background job)
GET /api/pm-offers/expired
Response: { expiredOffers: Order[] }
// Wywołaj auto-reassign dla każdego
```

---

## 🎨 UI/UX Highlights

✅ **Premium concierge feel:**
- Gradient cards (emerald for compensation, yellow for SLA urgency)
- Smooth animations (pulse on urgent)
- Clear visual hierarchy
- Large, confident CTAs
- No clutter - tylko najważniejsze info

✅ **Zero-stress decision making:**
- Wszystkie dane na jednym ekranie
- Jasne SLA deadline
- Wyraźne wynagrodzenie
- Prostota odrzucenia (6 opcji, nie textarea only)

✅ **Trust & transparency:**
- Pokazujemy co PM będzie robić
- Jasno mówimy ile zarobi
- Timeout jest komunikowany z wyprzedzeniem

---

## 💡 Design Decisions

1. **10% compensation as default**
   - Benchmark dla produkcji filmowej: 8-12%
   - Pokrywa czas koordynacji, komunikacji, QC
   - Scalable z wartością projektu

2. **2h daytime SLA**
   - Wystarczająco długo żeby PM mógł sprawdzić kalendarz
   - Wystarczająco krótko żeby klient nie czekał

3. **Overnight → 09:00**
   - Szanuje work-life balance PM
   - Ale zapewnia szybką odpowiedź rano

4. **6 structured decline reasons**
   - Dają wgląd w problemy (analytics!)
   - Łatwiejsze niż pisanie od zera
   - "OTHER" jako escape hatch

5. **Workload estimate**
   - Pomaga PM szybko ocenić czy ma capacity
   - Transparentność (nie ukrywamy że jest HIGH)

---

## ✨ Summary

**Phase 1 COMPLETE!** 🎉

Zaimplementowano:
- ✅ SLA Timer (2h daytime / overnight 09:00)
- ✅ Compensation Card (10% project value)
- ✅ Structured decline reasons (6 opcji)
- ✅ Workload estimate (LOW/MED/HIGH)
- ✅ PM Assignment history tracking
- ✅ Enhanced modal UI/UX
- ✅ Type extensions w core.ts
- ✅ Utils dla SLA calculations
- ✅ Service updates (productionManagerService + unifiedProjectService)

**Gotowe do testowania!**

**Next:** Backend endpoints + PHASE 2 (Notifications & Auto-reassign)
