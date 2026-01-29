# 🎬 TALENT RESPONSIBILITY SYSTEM - System Odpowiedzialności Talentów

## 📋 PRZEGLĄD

System zarządzania odpowiedzialnością talentów za projekty w HITRO. Wprowadza jasne zasady:
- **Akceptacja udziału** w projekcie z pełną świadomością zobowiązania
- **Zobowiązanie do dowiezienia** projektu do końca (łącznie z poprawkami)
- **Priorytet starszych projektów** nad nowymi
- **Wyjątkowe wycofanie** tylko w poważnych sytuacjach (choroba, losowe)

## 🎯 KLUCZOWE ZASADY

### 1. **Akceptacja = Zobowiązanie**
Gdy talent akceptuje projekt:
- Zobowiązuje się dowieźć **wszystkie zadania** w swojej roli
- To obejmuje **poprawki** i **wersje dodatkowe**
- Wycofanie możliwe tylko w **wyjątkowych sytuacjach** za zgodą PM

### 2. **Starsze projekty = Wyższy priorytet**
- Projekty są priorytetyzowane wg daty akceptacji (`priorityIndex`)
- Talent najpierw kończy **starsze zobowiązania**, potem bierze się za nowe
- System automatycznie sortuje zadania (starsze projekty najpierw)

### 3. **Ochrona przed przeciążeniem**
- System monitoruje obciążenie talenta (projekty, zadania, opóźnienia)
- **Auto-assign blokowany** gdy talent ma >3 projekty lub >5 zadań po terminie
- PM dostaje **alert** przy próbie przypisania do przeciążonego talenta

### 4. **Fair, ale twardy**
- Rozumiemy życiowe sytuacje (choroba, wypadek)
- PM może zatwierdzić wycofanie i znaleźć zastępstwo
- Ale talent nie może "odkliknąć się" bez ważnego powodu

---

## 🗂️ STRUKTURA DANYCH

### TalentProjectAssignment
Główny obiekt zarządzający odpowiedzialnością:

```typescript
{
  id: string;
  talentId: string;
  orderId: string;
  role: string; // 'DIRECTOR', 'DOP', 'EDITOR', etc.
  
  // Status workflow
  status: 
    | 'PENDING_TALENT_ACCEPT'   // Czeka na akceptację talenta
    | 'ACCEPTED'                // Talent zaakceptował
    | 'DECLINED'                // Talent odmówił
    | 'WITHDRAW_REQUESTED'      // Prosi o wycofanie
    | 'WITHDRAW_APPROVED'       // PM zatwierdził wycofanie
    | 'WITHDRAW_REJECTED'       // PM odrzucił wycofanie
  
  // Priorytetyzacja
  priorityIndex: number;  // Im niższy, tym wyższy priorytet
  acceptedOrderIndex: number; // Którym z kolei projektem był
  
  // Zakres odpowiedzialności
  assignedTaskIds: string[];
  estimatedStartDate: string;
  estimatedEndDate: string;
  
  // Metryki
  completedTasksCount: number;
  totalTasksCount: number;
  completionPercentage: number;
  hasOverdueTasks: boolean;
  overdueTasksCount: number;
  
  // Wycofanie (jeśli applicable)
  withdrawReason?: TalentWithdrawReason;
  withdrawReasonText?: string;
  withdrawApprovedBy?: string;
  withdrawRejectionReason?: string;
}
```

---

## 🔄 FLOW UŻYTKOWNIKA

### TALENT: Akceptacja projektu

1. **Propozycja pojawia się na dashboardzie**
   ```
   📋 Nowa propozycja udziału w projekcie
   
   Projekt: "Film produktowy XYZ"
   Rola: Editor
   Zakres: 8 zadań
   Czas: 15 sty - 28 lut 2025
   
   [Akceptuję i biorę odpowiedzialność]  [Odrzucam]
   ```

2. **Komunikat przy akceptacji:**
   ```
   ⚠️ Co oznacza akceptacja?
   
   ✅ Zobowiązujesz się dowieźć wszystkie zadania do końca (+ poprawki)
   ✅ Starsze projekty mają priorytet nad nowymi
   ✅ Wycofanie możliwe tylko w wyjątkowych sytuacjach
   ✅ Współpraca z PM - harmonogram ustalicie wspólnie
   ```

3. **Po akceptacji:**
   - Status: `ACCEPTED`
   - `priorityIndex` = najniższy dostępny (np. 3 jeśli ma już 2 projekty)
   - Projekt dodany do "Moje zobowiązania"

### TALENT: Zobowiązania i priorytety

Dashboard pokazuje:
```
📊 Moje zobowiązania

Statystyki:
- Aktywne projekty: 3
- Zadania do wykonania: 12 z 20
- Procent wykonania: 60%
- Po terminie: 2 ⚠️

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PRIORYTET 1 – najpierw to dowieź
Film korporacyjny ABC • Editor
Postęp: 75% | 6/8 zadań | Deadline: 5 dni

PRIORYTET 2
Spot reklamowy DEF • Editor
Postęp: 40% | 4/10 zadań | Deadline: 12 dni

PRIORYTET 3
Film produktowy GHI • Editor
Postęp: 20% | 2/8 zadań | Deadline: 18 dni
```

### TALENT: Wycofanie (wyjątkowe)

Tylko dla statusu `ACCEPTED`, gdy talent naprawdę nie może dokończyć:

1. **Przycisk: "Zgłoś, że nie możesz dokończyć projektu"**
   
2. **Modal z ostrzeżeniem:**
   ```
   🚨 Wycofanie z projektu
   
   ⚠️ Używaj TYLKO w wyjątkowych sytuacjach:
   - Nagła choroba / hospitalizacja
   - Poważne zdarzenie losowe
   
   Kierownik produkcji rozpatrzy Twoją prośbę.
   ```

3. **Wymagane pola:**
   - Powód (wybór z listy)
   - Szczegółowy opis (min. 20 znaków)

4. **Po wysłaniu:**
   - Status: `WITHDRAW_REQUESTED`
   - PM dostaje powiadomienie
   - Talent czeka na decyzję

### PM: Rozpatrzenie prośby o wycofanie

1. **Alert na dashboardzie:**
   ```
   🚨 2 prośby o wycofanie z projektu
   
   Jan Kowalski • Editor • Film ABC
   Powód: Choroba/hospitalizacja
   "Muszę przejść operację kolana..."
   Zadań: 8 (3 po terminie)
   
   [Rozpatrz]
   ```

2. **Modal rozpatrywania:**
   ```
   Wybierz decyzję:
   
   [✅ Zatwierdź wycofanie]
   → Zwolnij talenta, przypisz zastępstwo
   
   [❌ Odrzuć prośbę]
   → Talent musi dokończyć (z możliwym wsparciem)
   ```

3. **Jeśli zatwierdza:**
   - Status: `WITHDRAW_APPROVED`
   - Wymagany plan zastępstwa
   - System pomaga znaleźć replacement

4. **Jeśli odrzuca:**
   - Status: `WITHDRAW_REJECTED`
   - Wymagane uzasadnienie (min. 20 znaków)
   - Talent dostaje feedback + propozycję wsparcia

---

## 🔧 KOMPONENTY

### 1. ProjectAcceptanceCard
**Lokalizacja:** `/components/talent/ProjectAcceptanceCard.tsx`

Pokazuje propozycję udziału w projekcie.

**Props:**
```typescript
{
  assignment: TalentProjectAssignment;
  order: Order;
  onAccept: (assignmentId: string) => Promise<void>;
  onDecline: (assignmentId: string, reason, reasonText) => Promise<void>;
}
```

**Użycie:**
```tsx
<ProjectAcceptanceCard
  assignment={pendingAssignment}
  order={order}
  onAccept={async (id) => {
    // Update status to ACCEPTED
    // Calculate priorityIndex
    // Show success toast
  }}
  onDecline={async (id, reason, text) => {
    // Update status to DECLINED
    // Notify PM
    // Trigger auto-assign for replacement
  }}
/>
```

### 2. TalentCommitmentsView
**Lokalizacja:** `/components/talent/TalentCommitmentsView.tsx`

Pokazuje wszystkie zobowiązania talenta z priorytetami.

**Props:**
```typescript
{
  assignments: TalentProjectAssignment[];
  orders: Order[];
  onViewProject: (orderId: string) => void;
}
```

**Features:**
- Sortowanie po `priorityIndex` (starsze najpierw)
- Statystyki: projekty, zadania, % wykonania, opóźnienia
- Alert przy przeciążeniu (>3 projekty, >5 zadań po terminie)
- Expandable cards z detalami zadań

### 3. WithdrawFromProjectModal
**Lokalizacja:** `/components/talent/WithdrawFromProjectModal.tsx`

Modal do zgłoszenia prośby o wycofanie.

**Props:**
```typescript
{
  isOpen: boolean;
  assignment: TalentProjectAssignment;
  onClose: () => void;
  onWithdraw: (id, reason, text) => Promise<void>;
}
```

**Validation:**
- Tylko powody "serious": ILLNESS, EMERGENCY, OTHER
- Wymagany szczegółowy opis (min. 20 znaków)
- Pokazuje wpływ na projekt (zadania, % wykonania)

### 4. WithdrawRequestReviewModal
**Lokalizacja:** `/components/pm/WithdrawRequestReviewModal.tsx`

Modal dla PM do rozpatrzenia prośby.

**Props:**
```typescript
{
  isOpen: boolean;
  assignment: TalentProjectAssignment;
  order: Order;
  onClose: () => void;
  onApprove: (id, replacementNotes) => Promise<void>;
  onReject: (id, rejectionReason) => Promise<void>;
}
```

**Features:**
- Pokazuje powód, opis, zadania, deadline'y
- Approve: wymaga planu zastępstwa
- Reject: wymaga uzasadnienia (min. 20 znaków)

### 5. WithdrawRequestsAlert
**Lokalizacja:** `/components/pm/WithdrawRequestsAlert.tsx`

Banner na PM dashboard z pending requests.

**Props:**
```typescript
{
  pendingRequests: TalentProjectAssignment[];
  onReviewRequest: (assignment) => void;
}
```

---

## ⚙️ SERWISY

### talentResponsibilityService
**Lokalizacja:** `/services/talentResponsibilityService.ts`

#### Główne funkcje:

**1. calculatePriorityIndex(existingAssignments)**
```typescript
// Oblicza priorityIndex dla nowego projektu
const newIndex = calculatePriorityIndex(talentAssignments);
// → 1 (pierwszy projekt)
// → 4 (jeśli ma już 3 projekty)
```

**2. analyzeTalentWorkload(assignments, orders)**
```typescript
const analysis = analyzeTalentWorkload(assignments, orders);
/*
{
  status: 'OVERLOADED',
  statusLabel: 'Przeciążony 🔴',
  activeProjects: 4,
  totalTasks: 25,
  overdueTasks: 7,
  warnings: ['Masz 7 zadań po terminie...'],
  canTakeNewProject: false,
  shouldContactPM: true,
}
*/
```

**3. checkProjectAcceptance(talentId, newAssignment, existing, orders)**
```typescript
const check = checkProjectAcceptance(...);
/*
{
  canAccept: false,
  warnings: ['Masz wysokie obciążenie...'],
  blockers: ['Jesteś już przeciążony pracą...'],
  recommendation: 'Odrzuć lub skontaktuj się z PM',
}
*/
```

**4. prioritizeTalentTasks(talentId, assignments, orders)**
```typescript
const prioritized = prioritizeTalentTasks(...);
/*
[
  {
    task: {...},
    order: {...},
    assignment: {...},
    priorityScore: 1015,  // Overdue + old project
    priorityLabel: '🚨 PO TERMINIE',
    reason: 'Zadanie po terminie (5 dni)',
  },
  {
    priorityScore: 520,
    priorityLabel: '🔥 PILNE (dziś/jutro)',
    ...
  },
  ...
]
*/
```

**5. checkAutoAssignEligibility(talentId, assignments, orders)**
```typescript
const check = checkAutoAssignEligibility(...);
/*
{
  canAutoAssign: false,
  reason: 'Talent ma 7 zadań po terminie. Wymaga ręcznej decyzji PM.',
  requiresManualReview: true,
  workloadAnalysis: {...},
}
*/
```

---

## 🎮 INTEGRACJA Z ISTNIEJĄCYM KODEM

### 1. W Talent Dashboard

```tsx
import { ProjectAcceptanceCard } from './components/talent/ProjectAcceptanceCard';
import { TalentCommitmentsView } from './components/talent/TalentCommitmentsView';
import { analyzeTalentWorkload } from './services/talentResponsibilityService';

function TalentDashboard({ userId }) {
  // Get assignments for this talent
  const myAssignments = assignments.filter(a => a.talentId === userId);
  
  // Pending acceptances
  const pending = myAssignments.filter(a => a.status === 'PENDING_TALENT_ACCEPT');
  
  // Active commitments
  const active = myAssignments.filter(a => a.status === 'ACCEPTED');
  
  // Workload analysis
  const workload = analyzeTalentWorkload(myAssignments, orders);
  
  return (
    <div>
      {/* Pending acceptances - HIGHEST PRIORITY */}
      {pending.map(assignment => (
        <ProjectAcceptanceCard
          key={assignment.id}
          assignment={assignment}
          order={orders.find(o => o.id === assignment.orderId)}
          onAccept={handleAccept}
          onDecline={handleDecline}
        />
      ))}
      
      {/* Workload warning */}
      {workload.status === 'OVERLOADED' && (
        <Alert variant="warning">
          {workload.statusLabel}: {workload.warnings.join(' ')}
        </Alert>
      )}
      
      {/* Active commitments */}
      <TalentCommitmentsView
        assignments={active}
        orders={orders}
        onViewProject={goToProject}
      />
    </div>
  );
}
```

### 2. W PM Dashboard

```tsx
import { WithdrawRequestsAlert } from './components/pm/WithdrawRequestsAlert';
import { WithdrawRequestReviewModal } from './components/pm/WithdrawRequestReviewModal';

function PMDashboard() {
  const [selectedRequest, setSelectedRequest] = useState(null);
  
  // Get all withdraw requests
  const withdrawRequests = assignments.filter(
    a => a.status === 'WITHDRAW_REQUESTED'
  );
  
  return (
    <div>
      {/* Alert banner */}
      <WithdrawRequestsAlert
        pendingRequests={withdrawRequests}
        onReviewRequest={setSelectedRequest}
      />
      
      {/* Review modal */}
      {selectedRequest && (
        <WithdrawRequestReviewModal
          isOpen={!!selectedRequest}
          assignment={selectedRequest}
          order={orders.find(o => o.id === selectedRequest.orderId)}
          onClose={() => setSelectedRequest(null)}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}
    </div>
  );
}
```

### 3. W Auto-assign logic

```tsx
import { checkAutoAssignEligibility } from './services/talentResponsibilityService';

async function autoAssignTalent(orderId, role) {
  // Find available talents for role
  const candidates = talents.filter(t => t.role === role);
  
  for (const talent of candidates) {
    // Get their assignments
    const assignments = await getAssignments(talent.id);
    
    // Check if can auto-assign
    const check = checkAutoAssignEligibility(
      talent.id,
      assignments,
      orders
    );
    
    if (!check.canAutoAssign) {
      console.log(`Cannot auto-assign ${talent.name}: ${check.reason}`);
      continue; // Skip this talent
    }
    
    if (check.requiresManualReview) {
      // Flag for PM review
      await flagForPMReview(orderId, talent.id, check.reason);
      continue;
    }
    
    // OK to assign - create assignment
    const priorityIndex = calculatePriorityIndex(assignments);
    
    await createAssignment({
      talentId: talent.id,
      orderId,
      role,
      status: 'PENDING_TALENT_ACCEPT',
      priorityIndex,
      // ...
    });
    
    break; // Assigned successfully
  }
}
```

---

## 📊 PRZYKŁADOWE SCENARIUSZE

### Scenariusz 1: Talent z 2 projektami dostaje 3. propozycję

```
Sytuacja:
- Talent ma 2 aktywne projekty (priorityIndex: 1, 2)
- Dostaje propozycję 3. projektu

Flow:
1. System tworzy assignment z status=PENDING_TALENT_ACCEPT
2. calculatePriorityIndex() → 3 (najniższy priorytet)
3. Talent widzi ProjectAcceptanceCard z ostrzeżeniem:
   "Masz już 2 aktywne projekty. Ten będzie miał priorytet 3."
4. Talent akceptuje → status=ACCEPTED
5. W TalentCommitmentsView: "Priorytet 3" (na końcu listy)
```

### Scenariusz 2: Talent przeciążony (5 projektów, 8 zadań po terminie)

```
Sytuacja:
- Talent ma 5 aktywnych projektów
- 8 zadań po terminie

Flow:
1. analyzeTalentWorkload() → status=CRITICAL
2. PM próbuje przypisać do nowego projektu
3. checkAutoAssignEligibility() → canAutoAssign=false
4. System blokuje auto-assign:
   "Talent ma 8 zadań po terminie. Wymaga ręcznej decyzji PM."
5. PM dostaje alert: "⚠️ Nie można przypisać - talent przeciążony"
6. PM musi wybrać innego talenta LUB świadomie override
```

### Scenariusz 3: Talent prosi o wycofanie (choroba)

```
Sytuacja:
- Talent "Kowalski" ma rolę Editor w projekcie "Film ABC"
- Status: ACCEPTED
- Ma 6 zadań (3 ukończone, 1 po terminie)
- Musi przejść operację

Flow:
1. Talent klika "Zgłoś, że nie możesz dokończyć"
2. Wybiera powód: ILLNESS_HOSPITALIZATION
3. Opisuje: "Muszę przejść operację kolana. 4 tygodnie rekonwalescencji."
4. System: status=WITHDRAW_REQUESTED
5. PM dostaje alert na dashboardzie
6. PM rozpatruje:
   - Widzi: 6 zadań (3 done, 1 overdue)
   - Decyzja: APPROVE
   - Plan zastępstwa: "Przypisać Nowaka, dostępny od przyszłego tygodnia"
7. System: status=WITHDRAW_APPROVED
8. PM przypisuje Nowaka do tych zadań
9. Kowalski dostaje powiadomienie: "Wycofanie zatwierdzone. Szybkiego powrotu do zdrowia!"
```

### Scenariusz 4: PM odrzuca prośbę o wycofanie

```
Sytuacja:
- Talent "Nowak" ma 2 projekty
- Prosi o wycofanie z projektu B (powód: konflikt terminów)
- Projekt B jest w final cut stage (krytyczny moment)

Flow:
1. Nowak zgłasza WITHDRAW_REQUESTED
2. PM rozpatruje
3. PM widzi:
   - Projekt w final cut (10 dni do delivery)
   - Znalezienie zastępstwa = 2 tygodnie opóźnienia
4. PM: REJECT
5. Uzasadnienie: 
   "Projekt jest w krytycznej fazie final cut (10 dni do delivery).
   Znalezienie zastępstwa spowodowałoby 2-tygodniowe opóźnienie.
   Możemy zorganizować wsparcie dodatkowego montażysty do pomocy?"
6. System: status=WITHDRAW_REJECTED
7. Nowak dostaje feedback + propozycję wsparcia
8. PM przypisuje pomocnika do części zadań
```

---

## ✅ CHECKLIST IMPLEMENTACJI

### Backend / State Management
- [ ] Dodać `TalentProjectAssignment` do state/database
- [ ] Endpoint: `POST /assignments/:id/accept`
- [ ] Endpoint: `POST /assignments/:id/decline`
- [ ] Endpoint: `POST /assignments/:id/request-withdraw`
- [ ] Endpoint: `POST /assignments/:id/approve-withdraw`
- [ ] Endpoint: `POST /assignments/:id/reject-withdraw`
- [ ] Auto-obliczanie `priorityIndex` przy akceptacji
- [ ] Auto-update `completionPercentage` gdy task się zmienia
- [ ] Webhook/notification przy status change

### Frontend - Talent View
- [ ] Zintegrować `ProjectAcceptanceCard` w TalentDashboard
- [ ] Zintegrować `TalentCommitmentsView`
- [ ] Dodać przycisk "Wycofaj się" w widoku projektu
- [ ] Zintegrować `WithdrawFromProjectModal`
- [ ] Pokazywać priorytety w task list
- [ ] Badge "Priorytet 1" na najważniejszym projekcie

### Frontend - PM View
- [ ] Zintegrować `WithdrawRequestsAlert` w PMDashboard
- [ ] Zintegrować `WithdrawRequestReviewModal`
- [ ] Alert przy próbie auto-assign do przeciążonego talenta
- [ ] Pokazywać workload analysis przy manual assign
- [ ] Flagować talentów z `requiresManualReview`

### Auto-assign Logic
- [ ] Użyć `checkAutoAssignEligibility` przed auto-assign
- [ ] Blokować auto-assign gdy `canAutoAssign=false`
- [ ] Flagować do PM review gdy `requiresManualReview=true`
- [ ] Logować blocked assigns dla analytics

### Testing
- [ ] Test: Akceptacja pierwszego projektu → priorityIndex=1
- [ ] Test: Akceptacja 3. projektu → priorityIndex=3
- [ ] Test: Talent z 4 projektami → auto-assign blocked
- [ ] Test: Talent z 6 zadaniami po terminie → auto-assign blocked
- [ ] Test: Withdraw approved → status update + replacement trigger
- [ ] Test: Withdraw rejected → status update + notification

---

## 🎨 TON I KOMUNIKATY

### ✅ DOBRE przykłady (fair, konkretne, wspierające):

```
"Akceptując, zobowiązujesz się dowieźć wszystkie przypisane zadania
i poprawki w tym projekcie. Starsze projekty mają priorytet nad nowymi."

"Masz już 2 aktywne projekty. Ten będzie miał Priorytet 3 
(najpierw dokończ starsze zobowiązania)."

"Wycofanie z projektu oznacza przekazanie odpowiedzialności innemu talentowi.
Używaj tej opcji TYLKO w wyjątkowych sytuacjach."

"Projekt jest w krytycznej fazie. Czy możemy zorganizować wsparcie
zamiast wycofania?"
```

### ❌ ZŁE przykłady (straszące, niejasne, oskarżające):

```
"Jeśli się wycofasz, będziesz miał konsekwencje!"
→ Too harsh, brak konkretów

"Nie możesz się wycofać."
→ Too absolute, nie fair

"Masz za dużo projektów, nie powinieneś więcej brać."
→ Oskarżające zamiast pomocnego

"Zadanie opóźnione."
→ Brak kontekstu: o ile? co zrobić?
```

---

## 🚀 BENEFITS

### Dla Talentów:
- ✅ Jasne zasady odpowiedzialności (wiem czego się spodziewać)
- ✅ Ochrona przed przeciążeniem (system ostrzega)
- ✅ Priorytetyzacja (wiem co robić najpierw)
- ✅ Fair wycofanie w życiowych sytuacjach

### Dla PM:
- ✅ Mniej "talent się odklika" w środku projektu
- ✅ Jasne zasady przy wycofaniu (decision framework)
- ✅ Auto-blokada przeciążonych talentów
- ✅ Visibility na obciążenie zespołu

### Dla Klientów:
- ✅ Mniej opóźnień z powodu chaotycznych zmian w zespole
- ✅ Starsze projekty dowożone najpierw (fair kolejka)
- ✅ Profesjonalizm i przewidywalność

---

## 📞 SUPPORT & QUESTIONS

Pytania? Zobacz:
- `types/core.ts` - definicje typów
- `services/talentResponsibilityService.ts` - logika biznesowa
- Komponenty w `/components/talent/` i `/components/pm/`

Happy shipping! 🎬🚀
