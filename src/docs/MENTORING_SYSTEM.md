# MENTORING & SENIOR CONSULTING SYSTEM

**Wsparcie dla talentów, którzy potrzebują pomocy przy taskach**

## 📋 Overview

System Mentoring & Senior Consulting rozwiązuje problem sytuacji, gdy talent nie wie jak zrobić task lub ma niską pewność siebie.

### **Problem:**
- Talent dostaje task poza swoją strefą komfortu
- Brak doświadczenia w konkretnej technice
- Niepewność czy robi to dobrze
- Strach przed przyznaniem się do braku wiedzy
- Ryzyko złej jakości lub opóźnienia projektu

### **Rozwiązanie:**
- **Confidence Slider** - talent ocenia swoją pewność (0-100%)
- **"Request Help"** - prosty przycisk gdy confidence < 50%
- **Automatic Mentor Matching** - system znajduje najlepszego mentora
- **1:1 Mentoring Sessions** - 30/60/120 min sesje wsparcia
- **Financial Flexibility** - HITRO może sponsorować lub obciążyć klienta
- **Impact Tracking** - confidence before/after, risk reduction

---

## Data Model

### **MentorSession**

```typescript
{
  id: string;
  orderId: string;
  taskId: string;
  
  // Participants
  menteeTalentId: string;
  mentorTalentId: string;
  
  // Session Details
  durationMinutes: 30 | 60 | 120;
  topic: string; // np. "CINEMATOGRAPHY", "LIGHTING"
  problemDescription: string;
  
  // Financial
  rateInternal: number; // Stawka wewnętrzna mentora (PLN/h)
  totalInternalCost: number; // Całkowity koszt
  priceToClient?: number; // Jeśli klient płaci (30% markup)
  isClientCharged: boolean;
  isSponsoredByHitro: boolean;
  
  // Status
  status: 'PROPOSED' | 'APPROVED_BY_PM' | 'APPROVED_BY_CLIENT_IF_REQUIRED' | 
          'SCHEDULED' | 'COMPLETED' | 'CANCELED';
  
  // Approvals
  requiresClientApproval: boolean;
  pmApprovedBy?: string;
  clientApprovedBy?: string;
  
  // Scheduling
  scheduledAt?: string; // Data/czas sesji
  meetingLink?: string; // Zoom/Meet link
  
  // Outcome
  mentorNotes?: string; // Notatki po sesji
  mentorRecommendations?: string;
  sessionRating?: number; // 1-5 od mentee
  
  // Impact
  taskConfidenceBeforeSession?: number; // 0-100
  taskConfidenceAfterSession?: number; // 0-100
  taskRiskReduction?: number; // %
}
```

### **Extended Talent (Mentoring Capabilities)**

```typescript
{
  // ...existing fields...
  
  // Mentoring
  availableForMentoring: boolean;
  mentoringRateInternal: number; // PLN/hour
  mentoringTopics: MentorTopic[]; // Obszary wsparcia
  mentoringRating?: number; // 0-5, średnia ocena
  mentoringSessionsCompleted?: number;
}
```

### **Extended Task (Help Request)**

```typescript
{
  // ...existing fields...
  
  // Help Request
  needsHelp: boolean;
  helpRequestedAt?: string;
  uncertaintyReason?: string;
  confidenceScore?: number; // 0-100
  mentorSessionId?: string; // Przypisana sesja
}
```

---

## Flow: Talent Requests Help

### **1. Talent ocenia confidence (Task Detail View)**

```
[Task Confidence Widget]
"Jak bardzo pewny jesteś tego taska?"

Slider: 0% -----[•]------------- 100%
         (currently: 35%)

Label: "Niska pewność - potrzebuję wsparcia ⚠️"

[Button: Poproś o pomoc mentora]
```

### **2. Talent wypełnia formularz pomocy**

```
Obszar wsparcia: [Dropdown]
  - Obraz i kompozycja
  - Oświetlenie
  - Montaż
  - Koloryzacja
  ...

Opisz problem:
[Textarea: "Nie wiem jak ustawić oświetlenie do tego ujęcia..."]

[Button: Poproś o pomoc]
```

### **3. System znajduje mentorów (Auto-matching)**

Algorytm scoringu (0-100):
- **40 points** - Skill level w tym typie taska
- **25 points** - Reliability score
- **15 points** - Mentoring experience (rating + sessions completed)
- **15 points** - Topic overlap (ile z wymaganych obszarów zna)
- **5 points** - Confidence gap bonus (dla bardzo niskiej confidence)

### **4. Mentor Matching Panel (dla talenta)**

```
┌─────────────────────────────────────────┐
│ Dostępni mentorzy                       │
├─────────────────────────────────────────┤
│                                         │
│ [Avatar] Jan Kowalski          96/100  │
│          🏆 Expert w tym typie zadań    │
│          ✅ Niezawodny - 95% reliability│
│          💎 Ocena 4.8/5 (23 sesje)      │
│                                         │
│          Dostępne sloty:                │
│          • Jutro 09:00-11:00            │
│          • Jutro 14:00-17:00            │
│                                         │
│          Koszt wewnętrzny:              │
│          30 min: 250 zł                 │
│          60 min: 500 zł ⭐ Polecane     │
│          120 min: 1000 zł               │
│                                         │
│          [Wybierz tego mentora]         │
│                                         │
├─────────────────────────────────────────┤
│ [Avatar] Anna Nowak             89/100  │
│ ...                                     │
└─────────────────────────────────────────┘
```

### **5. Talent wybiera mentora + slot**

```
Wybrałeś: Jan Kowalski
Długość sesji: [•] 30 min  [ ] 60 min  [ ] 120 min
Preferowany termin: [Dropdown: Jutro 09:00-11:00]

[Button: Zaproponuj sesję]
```

### **6. PM zatwierdza (Order - PM View)**

```
┌─────────────────────────────────────────┐
│ Mentoring & Support Panel              │
├─────────────────────────────────────────┤
│ 🆕 Nowy request od: Paweł Talent        │
│                                         │
│ Task: "Nagranie materiału na lokacji"   │
│ Confidence: 35%                         │
│ Problem: "Nie wiem jak ustawić          │
│           oświetlenie do tego ujęcia"   │
│                                         │
│ Mentor: Jan Kowalski (96/100 match)    │
│ Długość: 60 min                         │
│ Termin: Jutro 09:00                     │
│                                         │
│ Koszt wewnętrzny: 500 zł                │
│ Obciążyć klienta: [x] NIE (HITRO sponsoruje)
│                   [ ] TAK (650 zł dla klienta)
│                                         │
│ Wymaga akceptacji klienta: NIE         │
│ (poniżej progu 2000 zł)                 │
│                                         │
│ [Zatwierdź sesję] [Odrzuć]             │
└─────────────────────────────────────────┘
```

### **7. (Opcjonalnie) Klient zatwierdza**

Jeśli `requiresClientApproval = true`:

```
┌─────────────────────────────────────────┐
│ Dodatkowy koszt: Sesja mentoringowa    │
├─────────────────────────────────────────┤
│ Nasz talent potrzebuje wsparcia         │
│ doświadczonego mentora przy tym tasku.  │
│                                         │
│ Co to oznacza dla Ciebie:               │
│ • Wyższa jakość deliverables            │
│ • Mniejsze ryzyko błędów                │
│ • Profesjonalne podejście               │
│                                         │
│ Koszt: 650 zł (60 min sesji)            │
│                                         │
│ [Zatwierdzam] [Skontaktuj się z PM]    │
└─────────────────────────────────────────┘
```

### **8. Sesja zaplanowana**

```
✅ Sesja mentoringowa zaplanowana!

Mentee: Paweł Talent
Mentor: Jan Kowalski
Data: Jutro, 09:00-10:00
Link: [https://meet.google.com/mentor-abc123]

Przypomnienia:
- Email 24h przed
- SMS 1h przed
- In-app notification
```

### **9. Po sesji: Mentor wypełnia outcome**

```
┌─────────────────────────────────────────┐
│ Zakończ sesję mentoringową              │
├─────────────────────────────────────────┤
│ Notatki z sesji:                        │
│ [Textarea: "Omówiliśmy setup            │
│  oświetlenia, pokazałem jak użyć..."]   │
│                                         │
│ Rekomendacje dla talenta:               │
│ [Textarea: "Paweł już wie jak to        │
│  zrobić. Polecam żeby użył..."]         │
│                                         │
│ Confidence talenta po sesji:            │
│ Slider: 0% ----------------[•]--- 100%  │
│         (currently: 85%)                │
│                                         │
│ [Zakończ sesję]                         │
└─────────────────────────────────────────┘
```

### **10. Mentee daje feedback**

```
Jak oceniasz sesję z Jan Kowalski?

⭐⭐⭐⭐⭐ (5/5)

Dodatkowy feedback (opcjonalnie):
[Textarea: "Super sesja! Wszystko jasne..."]

[Wyślij feedback]
```

### **11. System aktualizuje task**

```
Task: "Nagranie materiału na lokacji"

✅ Sesja mentoringowa zakończona
   Confidence: 35% → 85% (+50%)
   Risk reduction: 50%
   
Notatki:
"Paweł już wie jak to zrobić. Polecam żeby użył..."

Task risk status: HIGH → MEDIUM
```

---

## Approval Flow

### **Kiedy wymaga akceptacji PM:**

✅ **ZAWSZE** - każda sesja musi być zatwierdzona przez PM

### **Kiedy wymaga akceptacji klienta:**

1. **Koszt > 2000 zł** (threshold)
2. **>2 sesje w projekcie** (limit)
3. **PM decyduje** obciążyć klienta (checkbox)

### **Kiedy HITRO sponsoruje:**

- Pierwsza sesja w projekcie (default)
- Junior talent (< 1 rok doświadczenia)
- Szkoleniowy charakter (nowa technika/sprzęt)
- PM uznał że to benefit dla talent pool
- Koszt < threshold

### **Kiedy klient płaci:**

- PM zaznaczył checkbox "Obciążyć klienta"
- Przekroczono limit darmowych sesji
- Koszt > threshold
- Projekt jest rush (klient płaci za wszystko extra)

---

## Financial Accounting

### **Dla Admin/PM (widoczne):**

```
Mentoring Session #123

Internal Cost:
  Mentor rate: 500 zł/h
  Duration: 60 min
  Total internal: 500 zł
  
Client Charge:
  Base: 500 zł
  Markup (30%): 150 zł
  Total to client: 650 zł
  
Margin: 150 zł

Status: HITRO sponsoruje (koszt wewnętrzny)
```

### **Dla klienta (widoczne):**

```
Additional Cost: Support / Consulting

Description: Sesja mentoringowa (60 min)
Cost: 650 zł

Status: Pending approval
```

**Klient NIE widzi:**
- ❌ Stawki godzinowe mentora
- ❌ Internal cost
- ❌ Marży (markup)
- ❌ Kto jest mentorem (opcjonalnie - może widzieć tylko imię)

---

## Timeline Integration

### **Mentor Session jako Task:**

Po zatwierdzeniu sesji, system tworzy task w harmonogramie:

```
Task: "Sesja mentoringowa: Oświetlenie"
Type: MENTORING_SESSION
Owner: Mentor (Jan Kowalski)
Duration: 60 min
Scheduled: Jutro 09:00-10:00
Status: SCHEDULED

Dependencies: 
  - Task "Nagranie materiału na lokacji" (blocked until session)

Impact on timeline:
  - 0 dni (sesja nie opóźnia, tylko pomaga)
```

### **Reforecasting po sesji:**

```
Task "Nagranie materiału na lokacji"
  
BEFORE mentoring:
  Confidence: 35%
  Risk: HIGH
  Forecast: P80 = +3 days delay
  
AFTER mentoring:
  Confidence: 85%
  Risk: MEDIUM
  Forecast: P80 = +0 days (on time!) ✅
  
Risk reduction: 50%
Timeline saved: ~3 days
```

---

## Mentor Matching Algorithm

### **Scoring (0-100):**

```typescript
function calculateMentorMatchScore(
  mentor: Talent,
  task: Task,
  requiredTopics: MentorTopic[],
  menteeConfidence: number
): number {
  let score = 0;
  
  // 1. Skill level in task type (40 points)
  score += (mentor.skillLevel[task.type] / 100) * 40;
  
  // 2. Reliability (25 points)
  score += (mentor.reliabilityScore / 100) * 25;
  
  // 3. Mentoring experience (15 points)
  score += (mentor.mentoringRating / 5) * 10;
  score += Math.min(mentor.sessionsCompleted / 10, 1) * 5;
  
  // 4. Topic overlap (15 points)
  const overlap = requiredTopics.filter(t => 
    mentor.mentoringTopics.includes(t)
  ).length;
  score += (overlap / requiredTopics.length) * 15;
  
  // 5. Confidence gap bonus (5 points)
  if (menteeConfidence < 30) {
    score += (mentor.skillLevel[task.type] / 100) * 5;
  }
  
  return Math.round(score);
}
```

### **Match Reasons (Human-Readable):**

```
🏆 Expert w tym typie zadań (skill 95%)
✅ Niezawodny - 93% reliability
💎 Doskonała ocena mentoringu (4.8/5)
🎓 Doświadczony mentor (23 sesje)
🎯 Specjalizuje się we wszystkich potrzebnych obszarach
```

### **Sorting:**

1. Match score (highest first)
2. Availability (soonest first)
3. Mentoring rating (highest first)

---

## No Mentors Available

Jeśli system nie znajdzie mentorów:

```
┌─────────────────────────────────────────┐
│ Brak dostępnych mentorów               │
├─────────────────────────────────────────┤
│ Niestety nie znaleźliśmy mentora        │
│ dostępnego w tym obszarze.              │
│                                         │
│ Co możesz zrobić:                       │
│                                         │
│ 1. [Eskaluj do PM]                     │
│    PM znajdzie rozwiązanie ręcznie      │
│                                         │
│ 2. [Poproś kolegę z zespołu]           │
│    Może ktoś z projektu pomoże          │
│                                         │
│ 3. [Samodzielnie (YouTube/Docs)]       │
│    Spróbuj sam, aktualizuj confidence   │
└─────────────────────────────────────────┘
```

---

## Analytics & Metrics

### **For Mentors:**

```
Mentor Analytics: Jan Kowalski

Total sessions: 23
Total hours: 34.5h
Average rating: 4.8/5
Total earnings: 17,250 zł

Top topics:
  1. Cinematography (8 sessions)
  2. Lighting (7 sessions)
  3. Technical Setup (5 sessions)

Success rate:
  - Avg confidence increase: +47%
  - Avg risk reduction: 38%
  - Tasks completed after: 21/23 (91%)
```

### **For Mentees:**

```
Mentee Analytics: Paweł Talent

Sessions received: 3
Hours: 4.5h
Avg confidence increase: +52%

Topics:
  1. Lighting (2 sessions)
  2. Editing (1 session)

Impact:
  - Tasks completed: 3/3 (100%)
  - Avg risk reduction: 42%
  - On-time delivery: 100%
```

### **For Projects:**

```
Project Mentoring Summary

Total sessions: 2
Total cost (internal): 1,500 zł
Client charged: 0 zł (HITRO sponsored)

Impact:
  - Risk reduction: 45%
  - Timeline saved: ~5 days
  - Tasks rescued: 2

ROI: Excellent ✅
(saved delay >> internal cost)
```

---

## Test Cases

### **Test 1: Low Confidence Triggers Help**

```
Given: Talent sets confidence to 35%
When: TaskConfidenceWidget renders
Then: 
  - Shows "Niska pewność - potrzebuję wsparcia ⚠️"
  - Shows "Poproś o pomoc mentora" button
  - Orange alert box visible
```

### **Test 2: Mentor Matching**

```
Given: 
  - Task type: "shooting"
  - Mentee confidence: 30%
  - 3 mentors available:
    * Jan (skill 95%, reliability 93%, mentoring 4.8/5, 23 sessions)
    * Anna (skill 85%, reliability 88%, mentoring 4.2/5, 10 sessions)
    * Piotr (skill 75%, reliability 90%, no mentoring experience)
    
When: findMentorsForTask() called
Then:
  - Returns 3 mentors sorted by match score:
    1. Jan (score: 96)
    2. Anna (score: 82)
    3. Piotr (score: 68)
```

### **Test 3: Client Approval Required**

```
Given:
  - Session cost: 2,500 zł
  - Threshold: 2,000 zł
  
When: requiresClientApproval() called
Then:
  - Returns { required: true, reason: "Koszt przekracza próg..." }
```

### **Test 4: Client Approval NOT Required**

```
Given:
  - Session cost: 1,000 zł
  - Existing sessions: 1
  - PM unchecked "Obciążyć klienta"
  
When: requiresClientApproval() called
Then:
  - Returns { required: false }
  - Session status after PM approval: 'SCHEDULED' (skip client)
```

### **Test 5: Session Completion Updates Task**

```
Given:
  - Task confidence before: 35%
  - Session completed with confidence after: 85%
  
When: completeMentorSession() and updateTaskAfterMentoring() called
Then:
  - Task risk reduced by 50%
  - Task notes updated with mentor recommendations
  - Task needsHelp = false (if confidence >= 70)
```

### **Test 6: No Mentors Available**

```
Given: No mentors with availableForMentoring = true
When: findMentorsForTask() called
Then:
  - Returns empty array []
  - UI shows "Brak dostępnych mentorów" message
  - Shows "Eskaluj do PM" button
```

---

## Integration Points

### **1. Task Detail View (Talent)**

```tsx
import { TaskConfidenceWidget } from './components/talent/TaskConfidenceWidget';

<TaskConfidenceWidget
  task={task}
  currentConfidence={task.confidenceScore || 50}
  onConfidenceChange={(confidence) => {
    // Update task.confidenceScore
  }}
  onRequestHelp={(params) => {
    // Create mentoring request
    // Open mentor matching panel
  }}
/>
```

### **2. Order Detail View (PM/Admin)**

```tsx
import { MentoringCostPanel } from './components/admin/MentoringCostPanel';

<MentoringCostPanel
  order={order}
  mentoringSessions={order.mentoringSessions}
  onApproveSession={(session) => {
    // PM approves
  }}
  onRejectSession={(session, reason) => {
    // PM rejects
  }}
/>
```

### **3. Order Financials (Admin)**

```tsx
// Mentoring sessions jako pozycja kosztowa

Additional Costs:
  ...
  - Mentoring Session #123: 500 zł (internal)
    └─ Client charged: 0 zł (HITRO sponsored)
  - Mentoring Session #124: 750 zł (internal)
    └─ Client charged: 975 zł (approved by client)
```

---

## Backend TODO

1. **API endpoints:**
   - `POST /api/mentoring/request` - Create help request
   - `GET /api/mentoring/find-mentors` - Get matched mentors
   - `POST /api/mentoring/sessions` - Create session
   - `PUT /api/mentoring/sessions/:id/approve-pm` - PM approval
   - `PUT /api/mentoring/sessions/:id/approve-client` - Client approval
   - `PUT /api/mentoring/sessions/:id/complete` - Complete session
   - `POST /api/mentoring/sessions/:id/feedback` - Mentee feedback

2. **Notifications:**
   - Mentee → PM: "Help requested"
   - PM → Mentor: "You've been selected as mentor"
   - PM → Client: "Approval needed" (if required)
   - System → Both: "Session starting in 1h" (reminder)
   - Mentor → Mentee: "Session completed, check notes"

3. **Calendar integration:**
   - Google Calendar / Outlook sync
   - Automatic meeting link generation (Zoom/Meet)
   - Reminders 24h and 1h before session

4. **Payments:**
   - Track internal mentor payouts
   - Client charges (if applicable)
   - Invoice generation

---

## Success Metrics

- **Mentoring Request Rate** - % talentów proszących o pomoc
- **Avg Confidence Increase** - średni wzrost confidence po sesji
- **Avg Risk Reduction** - średnia redukcja ryzyka taska
- **Session Rating** - średnia ocena sesji (0-5)
- **Tasks Completed After Mentoring** - % tasków ukończonych po sesji
- **Timeline Saved** - ile dni zaoszczędzono dzięki mentoringowi
- **ROI** - (timeline saved value) / (mentoring cost)
- **Mentor Utilization** - % dostępnych mentorów aktywnie używanych

---

**System gotowy do użycia!** 🎓
