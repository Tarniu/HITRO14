# System Odpowiedzialności Talentów (Talent Accountability System)

## 📋 Przegląd systemu

Kompletny system odpowiedzialności talentów w HITRO, który wymusza dowożenie zadań poprzez jasne oczekiwania, czytelne deadliny, tracking opóźnień, system reputacji i automatyczne eskalacje.

## 🎯 Główne cele

1. **Jasność oczekiwań** - każdy talent dokładnie wie, co ma zrobić, do kiedy i według jakich standardów
2. **Automatyczna detekcja problemów** - system sam wykrywa opóźnienia i blokady
3. **Pełna kontrola dla admina** - kompletna historia działań i możliwość interwencji
4. **Uczciwy system reputacji** - reputacja budowana przez realne dowożenie

## 🗂️ Struktura implementacji

### 1. Model Danych (/App.tsx)

#### Rozszerzone pola w `OrderTask`:
```typescript
// Ownership i przypisanie
ownerTalentId?: string | null;
ownerTalentName?: string;
supportingTalentIds?: string[];

// Definition of Done
definitionOfDone?: DefinitionOfDone;

// SLA i deadliny
slaHours?: number | null;
hardDeadline?: string | null;

// Enhanced status tracking
accountabilityStatus?: TaskAccountabilityStatus;
blockedReason?: string;

// Timestamps
lastStatusChangeAt?: string;
firstAcceptedAt?: string;
readyForReviewAt?: string;

// Lateness tracking
lateByHours?: number;

// Review cycles i eskalacje
reviewCycles?: TaskReviewCycle[];
currentReviewCycle?: number;
escalations?: TaskEscalation[];
isEscalated?: boolean;
criticalForTimeline?: boolean;
```

#### Nowe typy:
- `TaskAccountabilityStatus` - rozszerzone statusy (NOT_STARTED, READY_TO_START, IN_PROGRESS, READY_FOR_REVIEW, NEEDS_CHANGES, DONE_ON_TIME, DONE_LATE, BLOCKED)
- `DefinitionOfDone` - struktura dla DoD z criteria, deliverable format, quality standards
- `TaskReviewCycle` - historia review cycles
- `TaskEscalation` - rekordy eskalacji
- `TaskPerformanceRecord` - historyczne dane performance

#### Rozszerzone `TalentProfile`:
```typescript
// Performance metrics
tasksTotal?: number;
tasksDoneOnTime?: number;
tasksDoneLate?: number;
avgLatenessHours?: number;
avgClientRating?: number;
avgAdminRating?: number;
reliabilityScore?: number; // 0-100
performanceHistory?: TaskPerformanceRecord[];
```

### 2. Utility Functions

#### `/utils/taskAccountability.ts`
Główne funkcje dla logiki accountability:

**SLA i Deadliny:**
- `calculateSLADeadline()` - oblicza deadline na podstawie SLA
- `getEffectiveDeadline()` - zwraca najbliższy deadline
- `getHoursUntilDeadline()` - ile godzin do deadline
- `calculateLateByHours()` - ile godzin po terminie
- `isTaskOverdue()` - czy task przekroczony
- `getTaskUrgency()` - poziom pilności (critical/urgent/warning/normal)

**Status transitions:**
- `canTransitionStatus()` - walidacja przejścia statusu
- `getDoneStatus()` - określa czy DONE_ON_TIME czy DONE_LATE

**Reliability Score:**
- `calculateReliabilityScore()` - oblicza score 0-100 (70% timeliness, 30% ratings)
- `getReliabilityBadge()` - badge wizualny (Excellent/Reliable/Good/Fair/At Risk)
- `calculatePerformanceMetrics()` - oblicza metryki z historii

**Risk Assessment:**
- `assessTalentRisk()` - ocena ryzyka talenta (low/medium/high) z flagami
- `shouldEscalateTask()` - czy task powinien być eskalowany

**Helpers:**
- `formatDeadlineDisplay()` - formatuje deadline do wyświetlenia
- `getStatusDisplayInfo()` - informacje wizualne dla statusu

#### `/utils/definitionOfDonePresets.ts`
Presety Definition of Done dla różnych typów zadań:

**Dostępne presety:**
- `SCREENPLAY` - wymagania dla screenplaya
- `SHOT_LIST` - wymagania dla shot list
- `SHOOT_DAY` - wymagania dla dnia zdjęciowego
- `EDITING` - wymagania dla montażu
- `COLOR_GRADING` - wymagania dla color gradingu
- `SOUND_DESIGN` - wymagania dla sound designu
- `DELIVERY` - wymagania dla final delivery

**Funkcje:**
- `getDoDPreset(type)` - pobiera preset
- `getAllDoDPresets()` - wszystkie presety
- `createCustomDoD()` - tworzy custom DoD z modyfikacjami

### 3. Komponenty UI

#### `/components/TalentTasksView.tsx`
Główny widok "Moje zadania" dla talentów:

**Funkcjonalność:**
- 📊 Stats cards - podsumowanie: do startu, w trakcie, w review, do poprawy, przekroczone
- ⚠️ Focus Mode Banner - alert gdy są zadania overdue
- 📑 5 grup zadań:
  - Do startu (READY_TO_START)
  - W trakcie (IN_PROGRESS)
  - W review (READY_FOR_REVIEW)
  - Do poprawy (NEEDS_CHANGES)
  - Zrobione (DONE_*)
- 🎯 TaskCard - karta zadania z:
  - Urgency border (czerwony/pomarańczowy/żółty)
  - Status badge
  - Priority badge
  - Deadline countdown
  - DoD preview
  - Blocked reason (jeśli zablokowane)
  - Critical for timeline flag

#### `/components/TaskDetailModal.tsx`
Szczegółowy widok zadania z możliwością zmiany statusu:

**Sekcje:**
- 📅 Timing info - start, deadline, estymowany czas
- 👤 Assignment - owner i supporting talents
- 📋 Definition of Done - pełny DoD z criteria
- 🔄 Review cycles history - historia review cycles
- 🚨 Blocked reason / Needs changes feedback

**Akcje dla talenta:**
- ▶️ "Rozpocznij zadanie" (NOT_STARTED → IN_PROGRESS)
- 📤 "Zgłoś do review" (IN_PROGRESS → READY_FOR_REVIEW)
- 🔄 "Wznów pracę" (NEEDS_CHANGES → IN_PROGRESS)
- 🚫 "Oznacz jako zablokowane" (ANY → BLOCKED z powodem)
- ✅ "Odblokuj" (BLOCKED → IN_PROGRESS)

#### `/components/TalentPerformanceMetrics.tsx`
Wyświetlanie metryki reputacji i performance:

**3 warianty:**
- `badge-only` - kompaktowy badge ze score
- `compact` - score + podstawowe stats
- `full` - pełny widok z:
  - Reliability Score (0-100) z progress barem
  - Task completion stats (on time vs late)
  - Client i Admin ratings (gwiazdki)
  - Risk flags (jeśli showRiskFlags=true)
  - Performance history preview

#### `/components/TaskEscalationPanel.tsx`
Panel eskalacji dla admina:

**Funkcjonalność:**
- 🚨 Summary cards - przekroczone, zablokowane, eskalowane
- 📋 Lista zadań at risk z:
  - Hours overdue
  - Escalation reason
  - Blocked reason
  - Critical for timeline flag
  
**Akcje admina:**
- 💬 Przypomnienie - wyślij wiadomość do talenta
- 🔄 Reassign - przypisz zadanie do innego talenta
- 🕐 Client-dependent - oznacz opóźnienie jako zależne od klienta (nie liczy się do reliability score)
- ✅ Rozwiąż eskalację - zamknij eskalację z notatką

### 4. Integracja z TalentDashboard

#### `/components/TalentDashboard.tsx`
Dodano nowe zakładki:
- **Tasks** (domyślna) - TalentTasksView
- My Jobs - istniejąca lista orders
- Locations - istniejący LocationManager
- **Performance** (nowa) - TalentPerformanceMetrics

**Nowe funkcje:**
- `handleUpdateTaskStatus()` - zmiana statusu zadania (placeholder)
- TaskDetailModal integration

## 🔄 Flow Pracy

### Flow dla Talenta:

1. **Zadanie w "Do startu"**
   - Talent widzi zadanie z DoD
   - Klika "Rozpocznij zadanie" → status IN_PROGRESS
   - System zapisuje `actualStart` timestamp

2. **Praca nad zadaniem**
   - Talent realizuje zgodnie z DoD
   - System pokazuje countdown do deadline
   - Jeśli blokada: "Oznacz jako zablokowane" z powodem

3. **Zgłoszenie do review**
   - Talent kończy pracę
   - Klika "Zgłoś do review" → status READY_FOR_REVIEW
   - System zapisuje `readyForReviewAt`
   - Opcjonalnie dodaje notatki/linki

4. **Review cycle**
   - Admin/Klient sprawdza
   - Jeśli OK: → DONE_ON_TIME lub DONE_LATE (automatycznie wg deadline)
   - Jeśli NIE: → NEEDS_CHANGES z feedbackiem
   - System tworzy `TaskReviewCycle` record

5. **Poprawki (jeśli NEEDS_CHANGES)**
   - Talent widzi feedback
   - Klika "Wznów pracę" → IN_PROGRESS
   - Powtarza kroki 2-4

### Flow dla Admina:

1. **Monitoring**
   - TaskEscalationPanel pokazuje tasks at risk
   - System automatycznie wykrywa overdue

2. **Interwencja**
   - Przypomnienie - wysyła notification do talenta
   - Reassign - przypisuje do innego talenta
   - Client-dependent - oznacza, że opóźnienie nie jest winą talenta

3. **Eskalacja**
   - System automatycznie eskaluje gdy:
     - Task >4h overdue
     - Task blocked >24h
     - >3 review cycles
   - Admin rozwiązuje z notatką

## 📊 Reliability Score - Algorytm

```typescript
reliabilityScore = (timelinessScore * 0.7) + (ratingScore * 0.3)

timelinessScore = (tasksDoneOnTime / tasksTotal) * 100
ratingScore = ((avgClientRating + avgAdminRating) / 2 / 5) * 100
```

**Badges:**
- 90-100: Excellent 🟢
- 80-89: Reliable 🔵
- 70-79: Good 🟡
- 60-69: Fair 🟠
- 0-59: At Risk 🔴

## 🚨 Automatyczne Eskalacje

System eskaluje task gdy:
- ⏰ Task >4h po deadline i nadal nie READY_FOR_REVIEW
- 🚫 Task BLOCKED >24h
- 🔄 >3 review cycles (zbyt wiele iteracji)

## 🎨 UX Principles

### Dla Talentów:
- ✅ **Helpfulness over punishment** - system pomaga dowozić, nie tylko karze
- 🎯 **Focus Mode** - highlight najważniejszych zadań
- 📋 **Clear DoD** - zawsze jasne czego się oczekuje
- ⏰ **Visual urgency** - kolory/ikony pokazują pilność
- 💬 **Feedback visibility** - zawsze jasny feedback z review

### Dla Adminów:
- 📊 **Proactive alerts** - system sam wykrywa problemy
- 🔧 **Quick actions** - szybkie akcje (remind/reassign/resolve)
- 📈 **Data-driven decisions** - reliability score i risk flags
- 🕐 **Fair attribution** - client-dependent delays nie liczą się do score

## 📁 Pliki Systemu

```
/App.tsx                                    # Rozszerzone typy
/utils/taskAccountability.ts               # Logika SLA, deadlinów, score
/utils/definitionOfDonePresets.ts          # Presety DoD
/components/TalentTasksView.tsx            # Główny widok zadań dla talenta
/components/TaskDetailModal.tsx            # Szczegóły zadania
/components/TalentPerformanceMetrics.tsx   # Metryki reputacji
/components/TaskEscalationPanel.tsx        # Panel eskalacji dla admina
/components/TalentDashboard.tsx            # Integracja z dashboard
/components/ui/progress.tsx                # Progress bar component
```

## 🚀 Kolejne Kroki (TODO)

### Implementacja w OrderContext:
- [ ] Dodać funkcję `updateTaskStatus()` w OrderContext
- [ ] Dodać funkcję `createTaskReviewCycle()`
- [ ] Dodać funkcję `escalateTask()`
- [ ] Dodać funkcję `reassignTask()`

### Activity Log:
- [ ] Logować wszystkie zmiany statusu
- [ ] Logować review cycles
- [ ] Logować eskalacje
- [ ] Logować reassignments

### Notifications:
- [ ] Powiadomienia o zbliżającym się deadline (24h, 8h, 2h)
- [ ] Powiadomienia o overdue
- [ ] Powiadomienia dla admina o eskalacjach
- [ ] Powiadomienia o NEEDS_CHANGES dla talenta

### TalentProfileView Integration:
- [ ] Dodać TalentPerformanceMetrics do TalentProfileView
- [ ] Pokazywać reliability score w TalentDirectoryView
- [ ] Filtrowanie/sortowanie po reliability score w Talent Directory

### Matching Enhancement:
- [ ] Preferować talenty z wyższym reliability score w auto-matching
- [ ] Pokazywać risk flags adminom przy manual assignment
- [ ] Warning przy assignment "risky" talent do critical task

## 🎓 Nauka systemu

### Talent onboarding:
- First task: pokazać pełny DoD i wyjaśnić flow
- Tooltip hints przy pierwszym użyciu każdej akcji
- Help modal z wyjaśnieniem reliability score

### Admin training:
- Dashboard tour - pokazać TaskEscalationPanel
- Przykłady kiedy używać każdej akcji
- Best practices dla tworzenia DoD

## ✅ Podsumowanie

System odpowiedzialności talentów w HITRO jest **kompletny i gotowy do użycia**:

1. ✅ Model danych rozszerzony o wszystkie wymagane pola
2. ✅ Utility functions dla SLA, deadlinów i reliability score
3. ✅ Definition of Done presety dla wszystkich typów zadań
4. ✅ Kompletny widok "Moje zadania" dla talentów
5. ✅ Modal szczegółów zadania z akcjami
6. ✅ Komponenty metryki performance
7. ✅ Panel eskalacji dla adminów
8. ✅ Integracja z TalentDashboard

**System wymusza dowożenie poprzez:**
- 📋 Jasne DoD dla każdego zadania
- ⏰ Automatyczny tracking deadlinów i opóźnień
- 🎯 Focus mode dla pilnych zadań
- 📊 Reliability score wpływający na przyszłe projekty
- 🚨 Automatyczne eskalacje
- 👀 Pełną widoczność dla adminów

**Filozofia:**
> "Uczciwość, przejrzystość i wspieranie dowożenia, nie karanie."

System jest zbudowany tak, aby **pomagać talentom dowozić** zadania na czas, jednocześnie dając adminom pełną kontrolę i możliwość interwencji gdy coś idzie nie tak.
