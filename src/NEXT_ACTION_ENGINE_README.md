# Next Action Engine - System Ciągłego Domykania Spraw

## 📋 Przegląd

Next Action Engine to system, który **aktywnie pcha wszystko do przodu** w HITRO. Każdy użytkownik (klient, talent, admin/PM) zawsze widzi:
- **CO** ma zrobić dalej
- **DLACZEGO** to jest ważne  
- **JAKI** będzie efekt po wykonaniu

## 🎯 Cele

1. **Zero "umarłych" akcji** - brak akcji musi być widoczny, ale bez karzącego tonu
2. **Pozytywna motywacja** - przyjazne komunikaty i lekka grywalizacja
3. **Przejrzyste priorytety** - zawsze wiadomo co jest najważniejsze
4. **Partnerska komunikacja** - bez infantylizacji, fair monitoring opóźnień

## 🏗 Architektura

### 1. Typy Core (`/types/core.ts`)

**Rozszerzone typy zadań:**
```typescript
TaskPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL'
TaskState = 'PLANNED' | 'READY' | 'IN_PROGRESS' | 'WAITING_ON_CLIENT' | 'WAITING_ON_ADMIN' | 'DONE' | 'BLOCKED' | 'OVERDUE'
```

**Project Blockers:**
```typescript
ProjectBlockerType = 
  | 'MISSING_BRIEF'
  | 'MISSING_PAYMENT'
  | 'MISSING_TALENTS'
  | 'MISSING_LOCATION'
  | 'MISSING_LICENSES'
  | 'IMPOSSIBLE_TIMELINE'
  | 'WAITING_FOR_CLIENT_DECISION'
  | 'WAITING_FOR_ADMIN_DECISION'
  | 'MISSING_PRODUCTION_MANAGER'
  | 'TASKS_OVERDUE'
  | 'NO_TASKS_ASSIGNED'
```

**Next Action Engine Result:**
```typescript
NextActionEngineResult = {
  projectId: string
  primaryAction?: NextAction // Główne działanie
  secondaryActions: NextAction[] // 2-4 dodatkowe
  blockingIssues: ProjectBlocker[] // Co blokuje
  projectHealth: number // 0-100
  projectHealthLabel: string // "Na dobrym kursie 🚀"
  projectProgress: number // % zadań done
  streakDays?: number // Gamification
  onTimePercentage?: number // Gamification
  badges?: UserBadge[]
}
```

### 2. Next Action Engine (`/services/nextActionEngine.ts`)

**Główna funkcja:**
```typescript
generateNextActions(order: Order, userRole: ViewMode, userId?: string): NextActionEngineResult
```

**Co analizuje:**
- Stan projektu (status, stage, tasks)
- Płatności (base + additional fees)
- Brief (completeness)
- Przypisania (PM, talenty)
- Zadania (ready, blocked, overdue)
- Dependencies

**Logika priorytetów:**

**DLA KLIENTA:**
1. CRITICAL: Płatność wymagana
2. HIGH: Pending additional fees
3. HIGH: Brief niepełny (<60%)
4. HIGH: Client approval tasks

**DLA TALENTU:**
1. HIGH/CRITICAL: Ready tasks (gotowe do startu)
2. MEDIUM: In progress tasks
3. LOW: No tasks / all done

**DLA ADMIN/PM:**
1. CRITICAL: Brak PM
2. CRITICAL: Brak zadań (projekt opłacony)
3. HIGH: Unassigned talents
4. CRITICAL: Overdue tasks

### 3. Komponenty UI

#### `NextBestActionCard` - Główna karta akcji
```tsx
<NextBestActionCard
  primaryAction={result.primaryAction}
  secondaryActions={result.secondaryActions}
  onActionClick={(action) => handleClick(action)}
/>
```

Pokazuje:
- Duży, wyraźny przycisk z głównym działaniem
- Ikona priorytetu (⚡ dla CRITICAL/HIGH)
- Opis korzyści ("Co zyskujesz jeśli zrobisz to teraz")
- Lista 2-4 secondary actions poniżej

#### `ProjectHealthBar` - Pasek zdrowia projektu
```tsx
<ProjectHealthBar
  health={85} // 0-100
  healthLabel="Na dobrym kursie 🚀"
  progress={60} // % zadań done
  compact={false} // lub true dla małej wersji
/>
```

**Health calculation:**
- Start: 100%
- Penalty za blockery (CRITICAL -30%, HIGH -15%, MEDIUM -10%, LOW -5%)
- Penalty za słaby brief (<60% → -20%, <80% → -10%)
- Penalty za overdue tasks (5% per task)

**Labels:**
- 80-100%: "Na dobrym kursie 🚀"
- 60-79%: "Do ogarnięcia – kilka rzeczy przed nami"
- 40-59%: "Uwaga – projekt wymaga Twojej uwagi"
- 0-39%: "Krytyczny – lepiej zająć się tym dziś"

#### `ProjectBlockersCard` - Blokady projektu
```tsx
<ProjectBlockersCard
  blockers={result.blockingIssues}
  viewMode={viewMode}
  onBlockerClick={(blocker) => handleBlocker(blocker)}
/>
```

Pokazuje różne opisy w zależności od roli:
- **Klient:** miękko, bez technicznego żargonu
- **Talent:** informacyjnie ("czekamy na X, nic nie musisz robić")
- **Admin/PM:** technicznie, z pełnymi szczegółami

#### `NextActionDashboard` - Kompletny dashboard
```tsx
<NextActionDashboard
  order={order}
  viewMode="client"
  userId={userId}
  compact={false}
/>
```

All-in-one komponent, który pokazuje:
- Next Best Action Card
- Project Health & Progress
- Project Blockers
- Gamification stats (streaks, badges)

## 🎮 Gamifikacja

### Mikro-komunikaty (`/utils/gamificationToasts.ts`)

**Dla klienta:**
```typescript
showClientPaymentSuccessToast() // "Płatność potwierdzona! 🎉"
showClientBriefCompletedToast(completeness) // "Brief uzupełniony! 🚀"
showClientFastResponseBadge(hours) // "Szybka odpowiedź! ⚡"
```

**Dla talentu:**
```typescript
showTalentTaskCompletedToast(taskName, beforeDeadline) // "Zadanie zakończone przed terminem! 🙌"
showTalentStreakBadge(days) // "7 dni z rzędu aktywności! 🔥"
showTalentOnTimePerformanceBadge(percentage) // "On-time performer! ⚡"
```

**Dla admina/PM:**
```typescript
showAdminPMAssignedToast(pmName, projectNumber)
showAdminScheduleCreatedToast(projectNumber, tasksCount)
showAdminBlockerResolvedToast(blockerType)
showAdminProjectHealthImprovedToast(oldHealth, newHealth)
```

### User Stats & Badges

**Dla talentów:**
- `tasksCompleted`, `tasksOnTime`, `tasksLate`
- `onTimePercentage` (% zadań na czas)
- `currentStreak` (dni z rzędu aktywności)
- Badges: `ON_TIME_PERFORMER`, `TRUSTED_BY_HITRO`, `DEADLINE_KILLER`

**Dla klientów:**
- `averageResponseTimeHours` (średni czas reakcji)
- `fastResponseCount` (ile razy <24h)
- Badge: `FAST_RESPONDER`

**Dla PM/Admin:**
- `projectsManaged`, `projectsOnTime`, `projectsRescued`
- Badge: `SMOOTH_OPERATOR`

## 📦 Użycie

### Przykład 1: W widoku projektu (OrderOverview)

```tsx
import { NextActionDashboard } from './components/dashboard/NextActionDashboard';

function OrderOverview({ order, viewMode }) {
  return (
    <div>
      {/* Header, inne sekcje */}
      
      {/* Next Action Dashboard - compact mode */}
      <NextActionDashboard
        order={order}
        viewMode={viewMode}
        userId={currentUser?.id}
        compact={true}
      />
      
      {/* Reszta contentu */}
    </div>
  );
}
```

### Przykład 2: Główny dashboard użytkownika

```tsx
function ClientDashboard() {
  const { orders } = useOrders();
  const { currentUser } = useUser();
  
  return (
    <div>
      <h1>Twoje projekty</h1>
      
      {orders.map(order => (
        <div key={order.id}>
          <h3>{order.orderNumber}</h3>
          
          {/* Next Action dla każdego projektu */}
          <NextActionDashboard
            order={order}
            viewMode="client"
            userId={currentUser.id}
            compact={true}
          />
        </div>
      ))}
    </div>
  );
}
```

### Przykład 3: Po wykonaniu akcji - mikro-komunikat

```tsx
import { showClientBriefCompletedToast } from './utils/gamificationToasts';

function BriefEditor() {
  const handleSaveBrief = (brief) => {
    // Save brief...
    updateOrder({ ...order, brief });
    
    // Show toast with gamification
    const completeness = calculateBriefCompleteness(brief);
    showClientBriefCompletedToast(completeness);
  };
}
```

### Przykład 4: Użycie samego engine (bez UI)

```tsx
import { generateNextActions } from './services/nextActionEngine';

function MyCustomComponent({ order }) {
  const result = generateNextActions(order, 'client', userId);
  
  console.log('Primary action:', result.primaryAction);
  console.log('Project health:', result.projectHealth);
  console.log('Blockers:', result.blockingIssues);
  
  // Custom UI based on result
  return (
    <div>
      {result.primaryAction && (
        <button onClick={() => handleAction(result.primaryAction)}>
          {result.primaryAction.title}
        </button>
      )}
    </div>
  );
}
```

## 🎨 Design Principles

### 1. **Pozytywne wzmocnienia**
✅ "Zadanie zakończone przed terminem! 🙌 Świetna robota – to pcha projekt do przodu."
❌ "Zadanie zakończone."

### 2. **Partnerski ton**
✅ "Twoja decyzja jest potrzebna, żeby ruszyć dalej 👇"
❌ "MUSISZ zatwierdzić to teraz!"

### 3. **Jasne korzyści**
✅ "Jeśli zrobisz to teraz, zespół będzie mógł kontynuować pracę bez opóźnień."
❌ "Zatwierdź dodatkowe koszty."

### 4. **Bez infantylizacji**
✅ Eleganckie odznaki, małe ikony, proste statystyki
❌ Rankingi, punkty XP, "levele"

### 5. **Ukryj szum**
- **Klient** widzi tylko: status, swoje "piłeczki", health bar, ważne komunikaty
- **Talent** widzi: najbliższe zadania, sukcesy (on-time, zaufanie)
- **Admin/PM** widzi: wszystko (pełne statystyki, health, blockery)

## 🔄 Workflow

1. **User otwiera projekt** → Next Action Engine analizuje stan
2. **Engine zwraca result** → primaryAction, secondaryActions, blockers, health
3. **UI pokazuje** → NextBestActionCard (duży przycisk) + health bar + blockers
4. **User klika CTA** → wykonuje akcję
5. **System aktualizuje** → pokazuje mikro-komunikat (toast) z gratulacjami
6. **Engine przelicza** → nowy stan, nowe akcje, zaktualizowany health

## 🚀 Next Steps / TODO

1. **Integracja z istniejącymi dashboardami:**
   - Dodać `<NextActionDashboard compact={true} />` do OrderOverviewTab
   - Dodać do ClientDashboard
   - Dodać do TalentDashboard
   - Dodać do AdminDashboard

2. **Mikro-komunikaty po akcjach:**
   - Hook do OrderContext: po `updateOrder()` → sprawdź czy health wzrosło → toast
   - Hook do TaskContext: po `completeTask()` → toast z gratulacjami
   - Hook do PaymentContext: po `processPayment()` → toast sukcesu

3. **User Stats tracking:**
   - Zapisywanie statystyk (streaks, on-time %) w UserContext lub backend
   - Odznaki przyznawane automatycznie po osiągnięciu milestones

4. **Przypomnienia:**
   - System delikatnych przypomnień (po X dniach bez akcji)
   - Email/push notifications z Next Best Action

5. **A/B testing:**
   - Różne wersje copy dla komunikatów
   - Pomiar conversion rate (ile % userów wykonuje primaryAction)

## 📝 Copy Guidelines

**Dla klienta:**
- Spokojne, partnerskie
- "Twoja decyzja jest potrzebna"
- "Jeden klik i wracamy do pracy"

**Dla talentu:**
- Wsparcie, nie presja
- "To zadanie jest gotowe do rozpoczęcia"
- "Dzięki, to pcha projekt do przodu 🙌"

**Dla admina/PM:**
- Funkcjonalne, techniczne
- "Projekt bez zadań. Wygeneruj harmonogram."
- "ALARM: 3 zadania po terminie"

## 🎯 Metryki sukcesu

1. **Czas reakcji** - średni czas między pokazaniem primaryAction a wykonaniem akcji
2. **Completion rate** - % userów którzy wykonują primaryAction w ciągu 24h
3. **Project health** - średnie health wszystkich projektów (target: >70%)
4. **User engagement** - % userów aktywnych >5 dni z rzędu (streaks)
5. **On-time delivery** - % zadań zakończonych przed/na terminie (target: >85%)

---

**Stworzone przez:** Figma AI  
**Data:** Grudzień 2024  
**Status:** ✅ Gotowe do integracji
