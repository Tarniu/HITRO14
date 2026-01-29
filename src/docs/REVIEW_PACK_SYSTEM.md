# REVIEW PACK & APPROVAL SLA SYSTEM

**Profesjonalny system Review/Approval z SLA i eskalacjami**

## 📋 Spis treści

1. [Overview](#overview)
2. [Model danych](#model-danych)
3. [Główne funkcjonalności](#główne-funkcjonalności)
4. [SLA i eskalacje](#sla-i-eskalacje)
5. [Client workflow](#client-workflow)
6. [PM workflow](#pm-workflow)
7. [Audit trail](#audit-trail)
8. [Integracja z systemem](#integracja-z-systemem)

---

## Overview

Review Pack System rozwiązuje kluczowy problem opóźnień w HITRO - feedback klienta.

### **Problem:**
- Klient często musi zebrać feedback od osób trzecich (np. klienci występujący w filmie)
- Brak jasnego właściciela decyzji
- Przekroczone deadliny bez transparentności
- PM nie wie czy czekać, czy iść dalej

### **Rozwiązanie:**
- **Approval Owner** - jedna osoba odpowiedzialna za finałową decyzję
- **SLA z automatycznymi przypomnieniami** - 24h przed, w terminie, 24h po
- **Extension requests** - "Potrzebuję więcej czasu" z propozycją nowego terminu
- **PM Continue Without Full Feedback** - 3 opcje decyzji dla PM
- **Pełny audit trail** - każda decyzja zapisana

---

## Model danych

### **ReviewPack**

```typescript
type ReviewPack = {
  id: string;
  orderId: string;
  taskId: string; // Task który czeka na review
  versionId?: string; // np. "v1", "v2", "final"
  
  // Content
  title: string;
  description?: string;
  fileUrl?: string; // Link do pliku/video
  fileType?: 'VIDEO' | 'IMAGE' | 'PDF' | 'LINK' | 'OTHER';
  thumbnailUrl?: string;
  
  // Creator
  createdBy: string;
  createdByName: string;
  createdByRole: 'PM' | 'TALENT' | 'ADMIN';
  createdAt: string;
  
  // Status
  status: ReviewPackStatus;
  
  // SLA
  slaHours: number; // np. 48h
  dueAt: string; // Deadline dla review
  sentAt?: string;
  completedAt?: string;
  
  // Approval Owner (główna osoba decyzyjna)
  approvalOwnerId: string;
  approvalOwnerName: string;
  approvalOwnerRole: ReviewerRole;
  
  // Additional Reviewers (opcjonalni, feedback only)
  reviewers: Reviewer[];
  
  // Questions & Comments
  questions: ReviewQuestion[];
  comments: ReviewComment[];
  
  // Decision History (audit trail)
  decisionHistory: ReviewDecision[];
  
  // Grace Policy
  gracePolicy: 'AUTO_ESCALATE' | 'AUTO_APPROVE' | 'MANUAL';
  escalatedAt?: string;
  escalatedTo?: string;
  
  // Extension request
  extensionRequested?: boolean;
  extensionRequestedAt?: string;
  extensionReason?: string;
  extensionProposedDueAt?: string;
  extensionStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  
  updatedAt: string;
};
```

### **ReviewPackStatus**

- `DRAFT` - Szkic, nie wysłany
- `SENT` - Wysłany do reviewerów
- `IN_REVIEW` - W trakcie review
- `APPROVED` - Zatwierdzony
- `CHANGES_REQUESTED` - Wymagane zmiany
- `EXPIRED` - Wygasły (przekroczono SLA)

### **ReviewDecision** (audit trail)

```typescript
type ReviewDecision = {
  id: string;
  decidedBy: string;
  decidedByName: string;
  decision: 'APPROVED' | 'CHANGES_REQUESTED' | 'CONTINUE_WITHOUT_FULL_FEEDBACK' | 'EXTEND_DEADLINE';
  notes?: string;
  timestamp: string;
  
  // For "Continue Without Full Feedback"
  continueMode?: 'WITH_CURRENT_FEEDBACK' | 'WITH_ASSUMPTIONS';
  assumptions?: string; // PM-written assumptions
  newETA?: string; // If extending deadline
};
```

---

## Główne funkcjonalności

### 1. **Tworzenie Review Pack**

PM/Talent tworzy review pack dla konkretnego materiału:

```typescript
const reviewPack = createReviewPack(
  orderId,
  taskId,
  creatorUser,
  approvalOwnerId, // Client user ID
  approvalOwnerName,
  {
    title: 'Review wideo promocyjnego - wersja 1',
    description: 'Pierwsza wersja do feedbacku',
    fileUrl: 'https://vimeo.com/...',
    fileType: 'VIDEO',
    slaHours: 48, // 2 dni
    additionalReviewers: [
      { userId: 'stakeholder_1', userName: 'Piotr Marketing' }
    ]
  }
);
```

### 2. **Wysyłanie do reviewerów**

```typescript
const updatedPack = sendReviewPack(reviewPack);
// Backend wysyła email/notification do approval owner
// Backend wysyła notification do additional reviewers
```

### 3. **Sprawdzanie SLA**

```typescript
const sla = checkReviewPackSLA(reviewPack);
// Returns:
// {
//   status: 'ON_TIME' | 'DUE_SOON' | 'OVERDUE' | 'EXPIRED',
//   hoursRemaining: number,
//   percentage: number // 0-100
// }
```

---

## SLA i eskalacje

### **Automatyczne przypomnienia**

System wysyła automatyczne przypomnienia:

1. **24h przed deadline** - "⏰ Review kończy się za 24h"
2. **W dniu deadline** - "🚨 Review kończy się dziś! Ostatnie 4h"
3. **Po przekroczeniu** - "❌ Review przekroczył deadline - projekt opóźniony"

### **Eskalacja po przekroczeniu**

Po przekroczeniu SLA:
- Review Pack status → `EXPIRED`
- Task status → `BLOCKED` (Awaiting Client)
- Order forecast → rekalkulacja z opóźnieniem
- Eskalacja do PM/Admin

```typescript
const escalatedPack = escalateReviewPack(reviewPack, pmUserId);
// Backend notification do PM: "Client nie odpowiedział, potrzebna decyzja"
```

---

## Client workflow

### **Scenariusz 1: Client zatwierdza**

```typescript
const approved = approveReviewPack(
  reviewPack,
  clientUserId,
  clientUserName,
  'Wszystko wygląda świetnie!'
);
// → Task status: COMPLETED
// → Order timeline: Next task can start
```

### **Scenariusz 2: Client prosi o zmiany**

```typescript
const changesRequested = requestChanges(
  reviewPack,
  clientUserId,
  clientUserName,
  'Proszę o: 1) Zmianę kolorystyki, 2) Dodanie logo'
);
// → Task status: IN_PROGRESS
// → PM i talent dostają notification
// → Timeline: Potential delay calculated
```

### **Scenariusz 3: Client potrzebuje więcej czasu**

```typescript
const extension = requestReviewExtension(
  reviewPack,
  'Muszę zebrać feedback od klientów występujących w filmie',
  '2025-12-20T12:00:00Z' // Proposed new deadline
);
// → Extension status: PENDING
// → PM dostaje notification z 3 opcjami:
//   A) Zaakceptuj nowy termin (pokazuje nową ETA projektu)
//   B) Traktuj jako rush change (dodatkowy koszt)
//   C) Continue Without Full Feedback
```

---

## PM workflow

### **PM Continue Without Full Feedback**

Gdy client nie odpowiada w terminie, PM ma 3 opcje:

#### **Opcja A: Czekamy**

```typescript
// PM daje klientowi więcej czasu
// Pokazuje nową ETA projektu
// Opcjonalnie: Dodatkowy koszt jeśli znaczące opóźnienie
```

#### **Opcja B: Idziemy z obecnymi uwagami**

```typescript
const continued = continueWithoutFullFeedback(
  reviewPack,
  pmUserId,
  pmUserName,
  'WITH_CURRENT_FEEDBACK'
);
// → Review Pack: APPROVED
// → Task: Następny krok
// → Audit trail: "PM decided to continue with current feedback"
// → Późniejsze uwagi klienta = scope change (dodatkowy koszt)
```

#### **Opcja C: Idziemy z założeniami PM**

```typescript
const continued = continueWithoutFullFeedback(
  reviewPack,
  pmUserId,
  pmUserName,
  'WITH_ASSUMPTIONS',
  `Założenia PM:
- Ton wideo: profesjonalny, ale z lekkim humorem
- Kolorystyka: zgodna z brand guideline klienta
- Długość: 90 sekund
- Call to action: używamy propozycji z briefu`
);
// → Review Pack: APPROVED
// → Task: Następny krok
// → Audit trail: Zapisane założenia PM
// → Client dostaje powiadomienie o decyzji
// → Późniejsze zmiany = scope change (dodatkowy koszt)
```

---

## Audit trail

**Każda decyzja jest zapisywana w `decisionHistory`:**

```typescript
{
  id: 'dec_001',
  decidedBy: 'pm_123',
  decidedByName: 'Anna Kowalska',
  decision: 'CONTINUE_WITHOUT_FULL_FEEDBACK',
  notes: 'Client nie odpowiedział w 48h, kontynuujemy z założeniami',
  timestamp: '2025-12-18T14:30:00Z',
  continueMode: 'WITH_ASSUMPTIONS',
  assumptions: 'Ton: profesjonalny, Kolorystyka: brand, Długość: 90s...'
}
```

**Audit trail zapewnia:**
- Transparentność dla wszystkich ról
- Ochronę prawną (kto, kiedy, dlaczego podjął decyzję)
- Możliwość rozliczeń w przypadku późniejszych zmian

---

## Integracja z systemem

### **1. Context Provider**

```typescript
import { ReviewPackProvider, useReviewPack } from './contexts/ReviewPackContext';

// W App.tsx:
<ReviewPackProvider>
  <YourApp />
</ReviewPackProvider>

// W komponentach:
const { reviewPacks, updateReviewPack } = useReviewPack();
```

### **2. Client Dashboard Widget**

```typescript
import { ClientReviewPacksWidget } from './components/client/ClientReviewPacksWidget';

<ClientReviewPacksWidget
  currentUser={user}
  reviewPacks={reviewPacks}
  onUpdate={(updated) => updateReviewPack(updated.id, updated)}
/>
```

### **3. Task Integration**

```typescript
// Gdy Review Pack zmienia status, aktualizuj task:
const updatedTask = updateTaskFromReviewPack(task, reviewPack);

switch (reviewPack.status) {
  case 'APPROVED':
    task.status = 'completed';
    break;
  case 'CHANGES_REQUESTED':
    task.status = 'in_progress';
    break;
  case 'EXPIRED':
    task.status = 'blocked';
    break;
}
```

### **4. Order Forecast Integration**

Gdy Review Pack przekroczy deadline:
- Rekalkulacja order forecast
- P80 delivery date przesuwa się
- Risk drivers aktualizowane

---

## Przykładowe scenariusze

### **Scenariusz 1: Happy path**

1. PM wysyła review pack (48h SLA)
2. Client dostaje notification
3. Po 12h client zatwierdza
4. Task → COMPLETED
5. Następny task może się rozpocząć

### **Scenariusz 2: Extension request**

1. PM wysyła review pack (48h SLA)
2. Po 36h client klika "Potrzebuję więcej czasu"
3. PM dostaje notification z nowym terminem
4. PM akceptuje extension
5. Deadline przesuwa się, forecast updated
6. Client zatwierdza w nowym terminie

### **Scenariusz 3: PM Continue Without Feedback**

1. PM wysyła review pack (48h SLA)
2. Client nie odpowiada
3. Po 48h → status EXPIRED
4. PM otwiera "Continue Without Feedback" modal
5. PM wybiera Opcję C (z założeniami)
6. Wpisuje założenia dla projektu
7. Audit trail zapisany
8. Client dostaje powiadomienie o decyzji
9. Projekt kontynuowany

### **Scenariusz 4: Późniejsze zmiany = scope change**

1. PM continued without full feedback
2. Projekt ukończony
3. Client po tygodniu: "Chcę zmienić kolorystykę"
4. PM pokazuje audit trail: "Decyzja została podjęta XXX z założeniami YYY"
5. Zmiana traktowana jako scope change
6. Additional fee proposed

---

## Konfiguracja

### **Domyślne SLA**

- **Draft/Concept**: 72h
- **Version review**: 48h
- **Final review**: 24h

### **Grace Policy**

- `AUTO_ESCALATE` - Domyślne, eskalacja do PM po przekroczeniu
- `AUTO_APPROVE` - Auto-approve po przekroczeniu (tylko dla non-critical)
- `MANUAL` - Wymaga ręcznej decyzji admina

---

## Backend TODO

1. Email notifications dla approval owner
2. Email notifications dla reviewers
3. Auto-reminders (24h przed, w terminie, po)
4. Cron job dla eskalacji
5. Webhook do external calendar (Google/Outlook)
6. Integration z Frame.io / Vimeo Review

---

## Przyszłe rozszerzenia

1. **Video annotations** - Komentarze z timecode bezpośrednio na video
2. **Multi-language support** - Review w różnych językach
3. **Mobile app** - Approve/reject z telefonu
4. **Slack integration** - Notifications w Slack
5. **AI summary** - AI podsumowanie wszystkich komentarzy
6. **Comparison view** - Porównanie wersji side-by-side

---

## Metryki do trackowania

- Average approval time per client
- Approval rate before deadline
- Extension request rate
- PM "Continue Without Feedback" rate
- Impact on project timeline
- Client satisfaction after decision

---

**System zapewnia:**
✅ Jasną odpowiedzialność  
✅ Transparentność decyzji  
✅ Automatyzację przypomnień  
✅ Możliwość kontynuacji mimo braków  
✅ Pełny audit trail  
✅ Ochronę PM i klienta
