# 🎬 PM Acceptance Flow - Analiza: Co mamy vs Co brakuje

## ✅ CO JUŻ MAMY ZAIMPLEMENTOWANE

### 1. Podstawowa struktura statusów ✅
- `ProductionManagerAssignmentStatus`: PENDING, PENDING_ACCEPTANCE, ACCEPTED, REJECTED, ASSIGNED
- Pola w Order: `productionManagerId`, `productionManagerType`, `productionManagerAssignmentStatus`
- Śledzenie w `/types/core.ts`

### 2. ProductionManagerAcceptanceModal ✅
- Podstawowy modal z informacjami o projekcie
- Accept/Reject buttons
- Pole textarea dla powodu odrzucenia
- Wyświetlanie: client, date, location, value, brief, rush warning

### 3. TalentDashboard filtering ✅
- `pendingPMProjects` - projekty oczekujące na akceptację
- `managedProjects` - zaakceptowane projekty (gdzie PM = userId)
- Żółty alert "Wymagana akcja: Nowe projekty do zaakceptowania"
- Sekcja "Projekty którymi zarządzasz" (tylko ACCEPTED/ASSIGNED)

### 4. Auto-assignment logic ✅
- `productionManagerService.ts` - algorytm doboru PM na podstawie:
  - Client-facing capability
  - Availability (conflicting projects)
  - Location proximity
  - Skill match
  - Workload balance
  - Performance score

### 5. Client-facing messaging basics ✅
- W ClientDashboard statusy są zmapowane na user-friendly labels
- Ukrywanie technicznych statusów (AUTO_MATCHING, PENDING_ACCEPTANCE)

---

## ❌ CZEGO BRAKUJE (do wdrożenia)

### 1. SLA Timer System ❌ **PRIORITY HIGH**

**Brakuje:**
- Logika SLA: 2h daytime (09:00-21:00) vs overnight (do 09:00 rano)
- Pola w Order:
  ```typescript
  pmOfferSentAt?: string; // ISO timestamp
  pmOfferDeadline?: string; // ISO timestamp
  pmOfferTimezone?: string; // PM's timezone (e.g., "Europe/Warsaw")
  ```
- SLA countdown w UI (ProductionManagerAcceptanceModal)
- Visual urgency states: normal → warning (<30 min) → expired
- Auto-reassign przy timeout

**Implementacja potrzebna:**
- Funkcja `calculatePMOfferDeadline(sentAt: Date, timezone: string)` w productionManagerService
- Timer component w modalu
- Background job sprawdzający expiry (może być useEffect w OrderContext)

---

### 2. Compensation Card ❌ **PRIORITY HIGH**

**Brakuje:**
- Wyświetlanie wynagrodzenia PM w modalu
- Pola w Order:
  ```typescript
  productionManagerCompensation?: {
    type: 'FIXED' | 'PERCENTAGE';
    amount?: number; // kwota stała
    percentage?: number; // % od wartości projektu
    estimatedTotal?: number; // obliczona wartość
    currency?: string;
    description?: string; // "Komunikacja, harmonogram, koordynacja"
  };
  ```
- Komponent `<CompensationCard />` w modalu

---

### 3. Workload Estimate ❌ **PRIORITY MEDIUM**

**Brakuje:**
- Szacowany workload (LOW/MEDIUM/HIGH)
- Logika obliczania na podstawie:
  - Liczba dni produkcji
  - Liczba lokalizacji
  - Liczba talentów w zespole
  - Rush project flag
  - Complexity briefu
- UI badge w modalu

---

### 4. QuickChecklist "What you need to do" ❌ **PRIORITY MEDIUM**

**Brakuje:**
- Komponent pokazujący PM co będzie musiał zrobić:
  - ✓ Zweryfikuj brief
  - ✓ Potwierdź timeline
  - ✓ Dobierz talenty
  - ✓ Przygotuj harmonogram
  - ✓ First contact z klientem (do 24h)

---

### 5. Structured Decline Reasons ❌ **PRIORITY HIGH**

**Obecnie:** tylko textarea

**Potrzebne:**
- Radio list z 6 opcjami:
  1. Brak dostępności czasowej
  2. Konflikt z innym projektem
  3. Brak kompetencji do typu projektu
  4. Za krótki deadline / rush
  5. Klient/problem formalny (brief/asset/legal)
  6. Inne (textarea required)
- Opcjonalne pole: "Sugestia co zrobić"
- Zapisywanie `declineReason` strukturalnie w Order

---

### 6. Accept Confirmation Modal ❌ **PRIORITY LOW**

**Brakuje:**
- Drugi krok po kliknięciu "Accept":
  - Modal z tekstem: "Akceptujesz prowadzenie projektu..."
  - Checkbox: "Rozumiem i akceptuję zobowiązanie"
  - CTA: "Potwierdzam akceptację"

---

### 7. Powiadomienia (Email + In-app + Escalation) ❌ **PRIORITY HIGH**

**Brakuje:**
- Email do PM po przypisaniu oferty:
  - Subject: "Nowy projekt do objęcia — decyzja do {deadline}"
  - CTA: deep link do oferty
- Reminder 30 min przed deadline
- Auto-reassign po timeout
- Notyfikacja admina przy 3x reject

**Wymaga:**
- Email templates
- Notification queue system
- Background job scheduler

---

### 8. Auto-reassign Logic ❌ **PRIORITY HIGH**

**Brakuje:**
- Funkcja `reassignProductionManager(order, excludePMIds)`:
  - Pobierz kolejnego najlepszego kandydata
  - Exclude poprzednich PM którzy odrzucili
  - Jeśli 3x reject → escalate to admin
- Zapisywanie historii odrzuceń:
  ```typescript
  pmAssignmentHistory?: Array<{
    talentId: string;
    talentName: string;
    offeredAt: string;
    decidedAt?: string;
    decision: 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
    reason?: string;
  }>;
  ```

---

### 9. Admin Analytics: PM Declines ❌ **PRIORITY MEDIUM**

**Brakuje całkowicie:**
- Ekran: `/admin/analytics/pm-performance/declines`
- Komponenty:
  - `<PMDeclinesAnalytics />` - główny panel
  - KPI tiles: decline rate, avg response time, auto-expired offers
  - Table z eventami: PM, projekt, powód, czas reakcji
  - PM Profile Panel: liczba odrzuceń, top powód, trend
- Filtry: okres, PM, typ projektu, rush/non-rush

---

### 10. PM Next Best Action (post-acceptance) ❌ **PRIORITY MEDIUM**

**Brakuje:**
- Po akceptacji PM widzi checklist w OrderDetailView:
  - [ ] First contact z klientem (SLA: 24h)
  - [ ] Weryfikacja briefu (mark as complete)
  - [ ] Przygotowanie harmonogramu
  - [ ] Dobór talentów
  - [ ] Confirm locations

---

### 11. Edge Cases Handling ❌ **PRIORITY MEDIUM**

**Brakuje:**
- PM wants to unassign after acceptance:
  - Modal: "Request Unassign" z powodem
  - Admin approval required
  - Penalty score?
- 3x reject → admin triage queue
- Timezone-aware SLA (PM w innej strefie niż klient)
- Rush project → shorter SLA (60 min?)

---

### 12. Client-Facing Messaging v2 ❌ **PRIORITY LOW**

**Obecnie:** podstawowe statusy

**Potrzebne:**
- Komunikaty w ClientDashboard:
  - Status: "Przydzielamy opiekuna produkcji"
  - SLA copy: "Odezwie się do Ciebie do {time}"
  - Jeśli reassign: "Dobieramy najlepiej dopasowanego opiekuna — to zwykle zajmuje chwilę."
- Brak informacji o odrzuceniach PM

---

## 🎯 PRIORYTET IMPLEMENTACJI

### PHASE 1: Core SLA & Decline Flow (Must-Have)
1. **SLA Timer System** + deadline calculation
2. **Structured Decline Reasons** (6 opcji + reason tracking)
3. **Auto-reassign Logic** (after reject/timeout)
4. **Compensation Card** (show PM compensation)

### PHASE 2: Notifications & Escalation
5. **Email + In-app notifications** (offer sent, reminder, expired)
6. **Admin escalation** (3x reject)
7. **PM Assignment History** tracking

### PHASE 3: Analytics & Optimization
8. **Admin PM Declines Analytics** dashboard
9. **Workload Estimate** display
10. **PM Next Best Action** checklist

### PHASE 4: Edge Cases & Polish
11. **Unassign Request** flow
12. **Timezone-aware SLA**
13. **Rush project shorter SLA**
14. **QuickChecklist** component
15. **Accept Confirmation Modal** (checkbox)

---

## 📋 QUICK SUMMARY

| Feature | Status | Priority |
|---------|--------|----------|
| Basic PM Assignment Statuses | ✅ Done | - |
| PM Acceptance Modal | ✅ Done | - |
| TalentDashboard Filtering | ✅ Done | - |
| Auto-assignment Algorithm | ✅ Done | - |
| **SLA Timer (2h/overnight)** | ❌ Missing | **HIGH** |
| **Compensation Card** | ❌ Missing | **HIGH** |
| **Structured Decline Reasons** | ❌ Missing | **HIGH** |
| **Auto-reassign Logic** | ❌ Missing | **HIGH** |
| **Email Notifications** | ❌ Missing | **HIGH** |
| Workload Estimate | ❌ Missing | MEDIUM |
| QuickChecklist | ❌ Missing | MEDIUM |
| Admin PM Analytics | ❌ Missing | MEDIUM |
| PM Next Best Action | ❌ Missing | MEDIUM |
| Edge Cases (unassign, 3x reject) | ❌ Missing | MEDIUM |
| Accept Confirmation Modal | ❌ Missing | LOW |
| Client-Facing Messaging v2 | ⚠️ Partial | LOW |

---

## 🚀 RECOMMENDED NEXT STEPS

1. **Start with Phase 1** - Core SLA & Decline Flow
2. Implement SLA tracking + timer component
3. Add structured decline reasons (radio list)
4. Build auto-reassign logic with history tracking
5. Create compensation card component
6. Then move to Phase 2 (notifications)

**Estimated effort:** Phase 1 = ~4-6 hours implementation
