# 🔍 HITRO Client Portal → Calls Tab - Diagnostic & Gap Analysis

**Data:** 2026-01-04  
**Zakres:** Client Portal → CALLS → Scheduled Calls - analiza "dlaczego empty state?"

---

## 🎯 PROBLEM

Użytkownik widzi w zakładce "Calls" **empty state "Brak umówionych rozmów"**, mimo że:
1. **Brand Consultations** istnieją w systemie (np. w `user.profile.myBrands[].consultationStatus`)
2. Są widoczne na głównym dashboardzie (Orders view) jako `ScheduledConsultationCard`
3. System ma dane, ale **NIE POKAZUJE ich w zakładce Calls**

---

## ✅ CO JUŻ MAMY (Implemented)

### 1. **Zakładka "Calls" w UI** ✅
**Lokalizacja:** `/components/ClientDashboard.tsx`

```tsx
currentView === 'calls' ? (
  <div className="space-y-6">
    <div className="bg-white rounded-2xl p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl text-gray-900 mb-2">Scheduled Calls</h2>
          <p className="text-gray-600">Manage your consultation calls with producers</p>
        </div>
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
          <Phone className="w-6 h-6 text-blue-600" />
        </div>
      </div>
      <ScheduledCallsList userId={user.id} />
    </div>
  </div>
)
```

**Stan:** Layout gotowy, czytelny, premium design.

---

### 2. **Komponent `ScheduledCallsList`** ✅
**Lokalizacja:** `/components/dashboard/ScheduledCallsList.tsx`

**Co działa:**
- ✅ Pobieranie danych z `getUserCallRequests(userId)` 
- ✅ Loading skeleton
- ✅ Empty state ("Brak umówionych rozmów")
- ✅ Renderowanie listy kart z:
  - Typ konsultacji (video/phone/in-person)
  - Data i godzina (timeSlot)
  - Status badge (pending/confirmed/completed/cancelled)
  - Topics to discuss
  - Additional notes
  - CTA: Cancel (dla pending)
- ✅ Animacje (framer motion)
- ✅ Dwujęzyczność (PL/EN)

**Stan:** Bardzo dobry UI, ale **źródło danych jest puste**.

---

### 3. **Service `scheduleCallService`** ⚠️ MOCK
**Lokalizacja:** `/services/scheduleCallService.ts`

```typescript
export async function getUserCallRequests(userId: string): Promise<ScheduleCallRequest[]> {
  // Mock implementation
  // In production: fetch from Supabase
  return []; // ❌ ZAWSZE PUSTY ARRAY
}
```

**Problem:**  
Funkcja **zawsze zwraca `[]`**, więc `ScheduledCallsList` zawsze pokazuje empty state.

**Typ danych:** `ScheduleCallRequest`
- `id`, `userId`, `userName`, `userEmail`
- `projectData` (packageId, packageName, estimatedBudget)
- `callPreferences` (preferredDate, preferredTimeSlot, callType, phoneNumber, topics)
- `status: 'pending' | 'confirmed' | 'completed' | 'cancelled'`
- Timestamps: createdAt, confirmedAt, completedAt

---

### 4. **Brand Consultations w systemie** ✅ ALE NIE POŁĄCZONE
**Lokalizacja:** `ClientDashboard.tsx` linie 271-291

```typescript
const getAllBrandConsultations = () => {
  const myBrands = user.profile?.myBrands || [];
  const consultations: Array<ConsultationStatus & { brandId: string; brandName: string }> = [];
  
  for (const brand of myBrands) {
    if (brand.consultationStatus?.isBooked && brand.consultationStatus?.scheduledDate) {
      consultations.push({
        ...brand.consultationStatus,
        brandId: brand.id,
        brandName: brand.name
      });
    }
  }
  
  return consultations;
};

const brandConsultations = getAllBrandConsultations();
```

**Gdzie są wyświetlane:**  
Główny dashboard (Orders view) → `ScheduledConsultationCard`

**Dlaczego NIE w Calls tab:**  
`ScheduledCallsList` używa **innego source** (`getUserCallRequests`) i **innego typu danych** (`ScheduleCallRequest` ≠ `ConsultationStatus`).

---

### 5. **Typy konsultacji w systemie** ✅

#### A) `ConsultationStatus` (Brand Consultations)
```typescript
type ConsultationStatus = {
  isBooked: boolean;
  type?: 'short' | 'full';
  scheduledDate?: string; // \"poniedziałek, 6 stycznia 2025\"
  scheduledTime?: string; // \"10:00\"
  scheduledDateTime?: string; // ISO datetime
  isPaid?: boolean;
  isCompleted?: boolean;
  wasNoShow?: boolean;
  brandId?: string;
  brandName?: string;
  confirmedByTalent?: boolean;
  talentId?: string;
  talentName?: string;
  meetingLink?: string;
};
```

#### B) `ScheduleCallRequest` (Producer Calls z Order Wizard)
```typescript
type ScheduleCallRequest = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  projectData: {
    packageId: string;
    packageName: string;
    estimatedBudget: string;
  };
  callPreferences: {
    preferredDate: string;
    preferredTimeSlot: 'morning' | 'afternoon' | 'evening';
    callType: 'video' | 'phone' | 'in-person';
    phoneNumber?: string;
    topicsToDiscuss: string[];
    additionalNotes?: string;
  };
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
};
```

**Problem:**  
Dwa osobne typy, dwa osobne źródła danych, **zero integracji**.

---

## ❌ CZEGO BRAKUJE (Missing Implementation)

### 🔴 **CRITICAL: Unified Data Source**

**Problem:**  
`ScheduledCallsList` pokazuje tylko `ScheduleCallRequest[]` (producer calls z Order Wizard), ale **NIE pokazuje** `ConsultationStatus[]` (brand consultations).

**Co trzeba zrobić:**

#### 1. **Zunifikować źródła danych**

Stworzyć funkcję `getAllConsultations(userId)` która zwraca:
- Brand Consultations z `user.profile.myBrands[].consultationStatus`
- Producer Calls z localStorage / Supabase (gdy będzie backend)
- Brief Consultations (jeśli są w systemie)

#### 2. **Zunifikować typ danych**

Stworzyć wspólny typ `UnifiedConsultation`:

```typescript
type UnifiedConsultation = {
  id: string;
  type: 'BRAND_CONSULTATION' | 'PRODUCER_CALL' | 'BRIEF_CONSULTATION';
  
  // Core fields (zawsze obecne)
  scheduledDateTime: string; // ISO datetime
  duration: number; // w minutach
  status: 'AWAITING' | 'CONFIRMED' | 'COMPLETED' | 'NO_SHOW' | 'CANCELLED' | 'RESCHEDULED';
  
  // Context
  relatedTo: {
    type: 'brand' | 'order' | 'project';
    id: string;
    name: string;
  } | null;
  
  // Participant info
  clientName: string;
  specialistName?: string;
  specialistRole?: string; // "Brand Specialist", "Producer", "Creative Director"
  
  // Meeting details
  meetingLink?: string;
  callType?: 'video' | 'phone' | 'in-person';
  phoneNumber?: string;
  location?: string;
  
  // Notes & topics
  topics?: string[];
  notes?: string;
  
  // Metadata
  createdAt: string;
  confirmedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
};
```

#### 3. **Mapper Function**

```typescript
function mapConsultationStatusToUnified(
  consultation: ConsultationStatus & { brandId: string; brandName: string }
): UnifiedConsultation {
  return {
    id: `brand-${consultation.brandId}-${consultation.scheduledDateTime}`,
    type: 'BRAND_CONSULTATION',
    scheduledDateTime: consultation.scheduledDateTime || '',
    duration: consultation.type === 'full' ? 540 : 90, // 9h or 1.5h
    status: consultation.isCompleted 
      ? 'COMPLETED' 
      : consultation.wasNoShow 
        ? 'NO_SHOW'
        : consultation.confirmedByTalent
          ? 'CONFIRMED'
          : 'AWAITING',
    relatedTo: {
      type: 'brand',
      id: consultation.brandId,
      name: consultation.brandName || ''
    },
    clientName: '', // Z user.name
    specialistName: consultation.talentName,
    specialistRole: 'Brand Specialist',
    meetingLink: consultation.meetingLink,
    callType: 'video',
    topics: [],
    notes: '',
    createdAt: '', // Brak w obecnym typie
  };
}

function mapScheduleCallToUnified(call: ScheduleCallRequest): UnifiedConsultation {
  return {
    id: call.id,
    type: 'PRODUCER_CALL',
    scheduledDateTime: call.callPreferences.preferredDate,
    duration: 30,
    status: call.status === 'pending' 
      ? 'AWAITING' 
      : call.status === 'confirmed'
        ? 'CONFIRMED'
        : call.status === 'completed'
          ? 'COMPLETED'
          : 'CANCELLED',
    relatedTo: {
      type: 'project',
      id: call.projectData.packageId,
      name: call.projectData.packageName
    },
    clientName: call.userName,
    specialistName: undefined,
    specialistRole: 'Producer',
    meetingLink: undefined,
    callType: call.callPreferences.callType,
    phoneNumber: call.callPreferences.phoneNumber,
    topics: call.callPreferences.topicsToDiscuss,
    notes: call.callPreferences.additionalNotes,
    createdAt: call.createdAt,
    confirmedAt: call.confirmedAt,
    completedAt: call.completedAt,
  };
}
```

---

### 🔴 **CRITICAL: Smart Empty States**

**Obecny empty state:**
```tsx
<div className="text-center py-8">
  <MessageCircle className="w-8 h-8 text-gray-400" />
  <h3>Brak umówionych rozmów</h3>
  <p>Umów rozmowę z producentem podczas tworzenia projektu</p>
</div>
```

**Problem:** Nie wyjaśnia **dlaczego** lista jest pusta.

**Co trzeba dodać:**

#### Komponent `CallsVisibilityExplainer`

```tsx
type EmptyReason = 
  | 'TRUE_EMPTY'              // Faktycznie brak konsultacji
  | 'PAST_ONLY'               // Są, ale wszystkie w przeszłości
  | 'STATUS_MISMATCH'         // Są, ale status "AWAITING" nie liczony
  | 'OWNERSHIP_MISMATCH'      // Są w systemie, ale nie przypięte do userId
  | 'SYNC_ERROR';             // Błąd pobierania danych

function determineEmptyReason(
  consultations: UnifiedConsultation[],
  userId: string
): EmptyReason {
  if (consultations.length === 0) {
    // Check if there are brand consultations that should be shown
    const brandConsultations = getAllBrandConsultations();
    if (brandConsultations.length > 0) {
      return 'OWNERSHIP_MISMATCH'; // They exist but not in unified list
    }
    return 'TRUE_EMPTY';
  }
  
  const now = new Date();
  const upcomingCalls = consultations.filter(c => 
    new Date(c.scheduledDateTime) > now && 
    c.status !== 'CANCELLED'
  );
  
  if (upcomingCalls.length === 0 && consultations.length > 0) {
    return 'PAST_ONLY';
  }
  
  const awaitingCalls = consultations.filter(c => c.status === 'AWAITING');
  if (awaitingCalls.length > 0 && upcomingCalls.length === 0) {
    return 'STATUS_MISMATCH';
  }
  
  return 'TRUE_EMPTY';
}
```

#### Smart Empty Variants:

```tsx
{reason === 'TRUE_EMPTY' && (
  <EmptyStateCard
    icon={<MessageCircle />}
    title="Brak umówionych rozmów"
    description="Umów rozmowę z producentem podczas tworzenia projektu lub z poziomu zamówienia."
    primaryCTA={{ label: "Zacznij nowy projekt", onClick: openWizard }}
    secondaryCTA={{ label: "Umów rozmowę", onClick: openScheduleModal }}
  />
)}

{reason === 'PAST_ONLY' && (
  <EmptyStateCard
    icon={<Calendar />}
    title="Masz konsultacje, ale nie są już 'nadchodzące'"
    description="Widzisz tylko nadchodzące rozmowy. Przełącz na historię, aby zobaczyć poprzednie konsultacje."
    primaryCTA={{ label: "Pokaż historię rozmów", onClick: () => setViewMode('history') }}
    secondaryCTA={{ label: "Umów nowy termin", onClick: openScheduleModal }}
  />
)}

{reason === 'STATUS_MISMATCH' && (
  <EmptyStateCard
    icon={<AlertCircle />}
    title="Konsultacja czeka na potwierdzenie"
    description="Jest umówiona, ale ma status 'Awaiting'. Nadal powinna być widoczna — odświeżamy reguły wyświetlania."
    primaryCTA={{ label: "Odśwież listę", onClick: reloadData }}
    secondaryCTA={{ label: "Skontaktuj się z opiekunem", onClick: openSupport }}
  />
)}

{reason === 'OWNERSHIP_MISMATCH' && (
  <EmptyStateCard
    icon={<AlertCircle />}
    title="Widzimy konsultację w systemie, ale nie jest przypisana do Twojego konta"
    description="To zwykle kwestia powiązania z e-mailem lub firmą. Naprawimy to automatycznie."
    primaryCTA={{ label: "Zgłoś i napraw", onClick: reportIssue }}
    secondaryCTA={{ label: "Zobacz dane konta", onClick: openProfile }}
    debugInfo={`Found ${brandConsultations.length} brand consultations but 0 in unified list`}
  />
)}
```

---

### 🟠 **HIGH: Upcoming / History Toggle**

**Obecnie:** Pokazuje tylko upcoming (ale nie działa, bo puste).

**Powinno być:**

```tsx
const [viewMode, setViewMode] = useState<'upcoming' | 'history'>('upcoming');

<SegmentedControl
  options={[
    { value: 'upcoming', label: 'Nadchodzące', count: upcomingCount },
    { value: 'history', label: 'Historia', count: pastCount }
  ]}
  value={viewMode}
  onChange={setViewMode}
/>
```

**Logika:**
- **Upcoming:** `scheduledDateTime > now && status != CANCELLED`
- **History:** `scheduledDateTime <= now || status IN (COMPLETED, CANCELLED, NO_SHOW)`

**Auto-switch:**
Jeśli `upcomingCount === 0 && pastCount > 0`, automatycznie pokaż komunikat:
> "Masz konsultacje, ale są w historii. [Pokaż historię]"

---

### 🟠 **HIGH: Enhanced ConsultationCard**

**Obecny:** Wyświetla tylko `ScheduleCallRequest` (producer calls).

**Powinien wyświetlać:** `UnifiedConsultation` (wszystkie typy).

**Nowe elementy:**

```tsx
<ConsultationCard consultation={consultation}>
  {/* Type Badge */}
  <Badge variant={getBadgeVariant(consultation.type)}>
    {consultation.type === 'BRAND_CONSULTATION' && '🎨 Brand Consultation'}
    {consultation.type === 'PRODUCER_CALL' && '🎬 Rozmowa z producentem'}
    {consultation.type === 'BRIEF_CONSULTATION' && '📋 Doprecyzowanie briefu'}
  </Badge>
  
  {/* Status Chip */}
  <StatusChip status={consultation.status}>
    {consultation.status === 'AWAITING' && 'Czeka na potwierdzenie'}
    {consultation.status === 'CONFIRMED' && '✅ Potwierdzona'}
    {consultation.status === 'COMPLETED' && 'Zakończona'}
    {consultation.status === 'NO_SHOW' && 'Nie odbyła się'}
    {consultation.status === 'CANCELLED' && 'Anulowana'}
    {consultation.status === 'RESCHEDULED' && 'Przełożona'}
  </StatusChip>
  
  {/* Context Link */}
  {consultation.relatedTo && (
    <Link to={getContextLink(consultation.relatedTo)}>
      {consultation.relatedTo.name}
    </Link>
  )}
  
  {/* Meeting Link (if available) */}
  {consultation.meetingLink && consultation.status === 'CONFIRMED' && (
    <Button href={consultation.meetingLink} target="_blank">
      <Video /> Dołącz / Otwórz
    </Button>
  )}
  
  {/* Request Link (if awaiting and no link) */}
  {consultation.status === 'AWAITING' && !consultation.meetingLink && (
    <Button variant="outline" onClick={requestLink}>
      Poproś o link
    </Button>
  )}
</ConsultationCard>
```

---

### 🟡 **MEDIUM: Dev-Friendly Debug Panel**

**Gdzie:** Stopka empty state lub jako `?debug=1` parameter.

```tsx
{showDebug && (
  <DebugDrawer>
    <h3>Calls Data Inspector</h3>
    
    <Section title="Data Sources">
      <SourceCard
        name="Brand Consultations"
        count={brandConsultations.length}
        source="user.profile.myBrands[].consultationStatus"
      />
      <SourceCard
        name="Producer Calls"
        count={producerCalls.length}
        source="getUserCallRequests(userId)"
      />
      <SourceCard
        name="Brief Consultations"
        count={briefConsultations.length}
        source="orders[].consultations"
      />
    </Section>
    
    <Section title="Filters Applied">
      <FilterRow label="Upcoming threshold" value={`> ${new Date().toISOString()}`} />
      <FilterRow label="Allowed statuses" value="AWAITING, CONFIRMED" />
      <FilterRow label="Exclude cancelled" value="true" />
    </Section>
    
    <Section title="Matching Strategy">
      <StrategyRow method="client_user_id" matched={matchedByUserId} />
      <StrategyRow method="email" matched={matchedByEmail} />
      <StrategyRow method="brand_id" matched={matchedByBrandId} />
    </Section>
    
    <Section title="Detected Issues">
      {issues.map(issue => (
        <IssueBadge type={issue.type} message={issue.message} />
      ))}
    </Section>
    
    <Section title="Last Sync">
      <span>{lastSync?.toISOString() || 'Never'}</span>
      <Button size="sm" onClick={forceSync}>Force Sync</Button>
    </Section>
  </DebugDrawer>
)}
```

**Aktywacja:**
- Mały link w stopce: "Diagnostyka" (visible tylko dla Admin lub w staging)
- Lub przez URL: `/client?view=calls&debug=1`

---

### 🟡 **MEDIUM: Enhanced Status Logic**

**Obecnie:** Status: `pending | confirmed | completed | cancelled`

**Problem:** `AWAITING` powinien być zaliczany jako "scheduled" (jeśli data w przyszłości).

**Fix:**

```typescript
function isUpcoming(consultation: UnifiedConsultation): boolean {
  const now = new Date();
  const scheduledDate = new Date(consultation.scheduledDateTime);
  
  return (
    scheduledDate > now &&
    consultation.status !== 'CANCELLED' &&
    consultation.status !== 'COMPLETED' &&
    consultation.status !== 'NO_SHOW'
  );
}

function isPastButNeedsUpdate(consultation: UnifiedConsultation): boolean {
  const now = new Date();
  const scheduledDate = new Date(consultation.scheduledDateTime);
  
  return (
    scheduledDate < now &&
    consultation.status === 'AWAITING' // Still awaiting but date passed
  );
}
```

**UI dla Past + Awaiting:**
```tsx
{isPastButNeedsUpdate(consultation) && (
  <Badge variant="warning">
    ⚠️ Termin minął — wymaga aktualizacji
  </Badge>
  <Button onClick={reschedule}>Umów ponownie</Button>
)}
```

---

## 📋 PRIORYTETYZACJA IMPLEMENTACJI

### 🔴 **CRITICAL (Zrobić TERAZ)**

1. **Zunifikować źródła danych** (1-2h)
   - Stworzyć `UnifiedConsultation` type
   - Mapper functions
   - Połączyć Brand Consultations + Producer Calls

2. **Fix empty state** (30 min)
   - Dodać smart empty variants
   - `CallsVisibilityExplainer` component

3. **Zaktualizować `ScheduledCallsList`** (1h)
   - Używać zunifikowanych danych
   - Renderować wszystkie typy konsultacji

### 🟠 **HIGH (Następne)**

4. **Upcoming / History toggle** (1h)
5. **Enhanced ConsultationCard** (2h)
6. **Status logic improvements** (1h)

### 🟡 **MEDIUM (Później)**

7. **Debug panel** (2-3h)
8. **Mikrocopy improvements** (30 min)
9. **Loading states** (30 min)

---

## 🎯 SUCCESS CRITERIA

Po implementacji użytkownik powinien:

✅ **Widzieć wszystkie swoje konsultacje** w zakładce Calls:
- Brand Consultations (Short/Full)
- Producer Calls (z Order Wizard)
- Brief Consultations (jeśli są)

✅ **Rozumieć status każdej konsultacji:**
- Awaiting / Confirmed / Completed / No-show / Cancelled

✅ **Mieć możliwość przełączania Upcoming / History**

✅ **Widzieć smart empty state** jeśli lista pusta:
- Z konkretnym wyjaśnieniem dlaczego
- Z CTA co zrobić dalej

✅ **Dev ma narzędzia debug** do zdiagnozowania problemów

---

## 🛠️ PRZYKŁADOWY KOD IMPLEMENTACJI

### 1. Unified Data Hook

**Plik:** `/hooks/useUnifiedConsultations.ts`

```typescript
import { useState, useEffect } from 'react';
import { User } from '../types/core';
import { getUserCallRequests, ScheduleCallRequest } from '../services/scheduleCallService';
import { ConsultationStatus } from '../types/userProfile';

export type UnifiedConsultation = {
  id: string;
  type: 'BRAND_CONSULTATION' | 'PRODUCER_CALL' | 'BRIEF_CONSULTATION';
  scheduledDateTime: string;
  duration: number;
  status: 'AWAITING' | 'CONFIRMED' | 'COMPLETED' | 'NO_SHOW' | 'CANCELLED' | 'RESCHEDULED';
  relatedTo: {
    type: 'brand' | 'order' | 'project';
    id: string;
    name: string;
  } | null;
  clientName: string;
  specialistName?: string;
  specialistRole?: string;
  meetingLink?: string;
  callType?: 'video' | 'phone' | 'in-person';
  phoneNumber?: string;
  topics?: string[];
  notes?: string;
  createdAt: string;
};

export function useUnifiedConsultations(user: User) {
  const [consultations, setConsultations] = useState<UnifiedConsultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    loadAllConsultations();
  }, [user.id]);
  
  const loadAllConsultations = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const unified: UnifiedConsultation[] = [];
      
      // 1. Brand Consultations
      const myBrands = user.profile?.myBrands || [];
      for (const brand of myBrands) {
        if (brand.consultationStatus?.isBooked && brand.consultationStatus?.scheduledDateTime) {
          unified.push(mapBrandConsultation(brand.consultationStatus, brand.id, brand.name, user.name));
        }
      }
      
      // 2. Producer Calls
      const producerCalls = await getUserCallRequests(user.id);
      for (const call of producerCalls) {
        unified.push(mapProducerCall(call));
      }
      
      // 3. Brief Consultations (future - from orders)
      // TODO: Add when implemented
      
      // Sort by date (newest first for history, soonest first for upcoming)
      unified.sort((a, b) => 
        new Date(a.scheduledDateTime).getTime() - new Date(b.scheduledDateTime).getTime()
      );
      
      setConsultations(unified);
    } catch (err) {
      console.error('Error loading consultations:', err);
      setError('Failed to load consultations');
    } finally {
      setLoading(false);
    }
  };
  
  const upcoming = consultations.filter(c => isUpcoming(c));
  const past = consultations.filter(c => !isUpcoming(c));
  
  return {
    consultations,
    upcoming,
    past,
    loading,
    error,
    reload: loadAllConsultations
  };
}

function mapBrandConsultation(
  consultation: ConsultationStatus,
  brandId: string,
  brandName: string,
  clientName: string
): UnifiedConsultation {
  return {
    id: `brand-${brandId}-${consultation.scheduledDateTime}`,
    type: 'BRAND_CONSULTATION',
    scheduledDateTime: consultation.scheduledDateTime || '',
    duration: consultation.type === 'full' ? 540 : 90,
    status: consultation.isCompleted 
      ? 'COMPLETED' 
      : consultation.wasNoShow 
        ? 'NO_SHOW'
        : consultation.confirmedByTalent
          ? 'CONFIRMED'
          : 'AWAITING',
    relatedTo: {
      type: 'brand',
      id: brandId,
      name: brandName
    },
    clientName,
    specialistName: consultation.talentName,
    specialistRole: 'Brand Specialist',
    meetingLink: consultation.meetingLink,
    callType: 'video',
    topics: [],
    notes: '',
    createdAt: consultation.scheduledDateTime || '',
  };
}

function mapProducerCall(call: ScheduleCallRequest): UnifiedConsultation {
  return {
    id: call.id,
    type: 'PRODUCER_CALL',
    scheduledDateTime: call.callPreferences.preferredDate,
    duration: 30,
    status: call.status === 'pending' 
      ? 'AWAITING' 
      : call.status === 'confirmed'
        ? 'CONFIRMED'
        : call.status === 'completed'
          ? 'COMPLETED'
          : 'CANCELLED',
    relatedTo: {
      type: 'project',
      id: call.projectData.packageId,
      name: call.projectData.packageName
    },
    clientName: call.userName,
    specialistRole: 'Producer',
    meetingLink: undefined,
    callType: call.callPreferences.callType,
    phoneNumber: call.callPreferences.phoneNumber,
    topics: call.callPreferences.topicsToDiscuss,
    notes: call.callPreferences.additionalNotes,
    createdAt: call.createdAt,
  };
}

function isUpcoming(consultation: UnifiedConsultation): boolean {
  const now = new Date();
  const scheduledDate = new Date(consultation.scheduledDateTime);
  
  return (
    scheduledDate > now &&
    consultation.status !== 'CANCELLED' &&
    consultation.status !== 'COMPLETED' &&
    consultation.status !== 'NO_SHOW'
  );
}
```

### 2. Updated ScheduledCallsList

**Plik:** `/components/dashboard/ScheduledCallsList.tsx` (update)

```tsx
import { useUnifiedConsultations, UnifiedConsultation } from '../../hooks/useUnifiedConsultations';
import { CallsVisibilityExplainer } from './CallsVisibilityExplainer';
import { User } from '../../types/core';

type ScheduledCallsListProps = {
  user: User; // Changed from just userId
};

export function ScheduledCallsList({ user }: ScheduledCallsListProps) {
  const { consultations, upcoming, past, loading, error, reload } = useUnifiedConsultations(user);
  const [viewMode, setViewMode] = useState<'upcoming' | 'history'>('upcoming');
  
  const displayConsultations = viewMode === 'upcoming' ? upcoming : past;
  
  if (loading) {
    return <LoadingSkeleton />;
  }
  
  if (error) {
    return <ErrorState message={error} onRetry={reload} />;
  }
  
  if (displayConsultations.length === 0) {
    return (
      <CallsVisibilityExplainer
        viewMode={viewMode}
        upcomingCount={upcoming.length}
        pastCount={past.length}
        onSwitchView={setViewMode}
        onReload={reload}
      />
    );
  }
  
  return (
    <div className="space-y-4">
      {/* View Toggle */}
      <SegmentedControl
        options={[
          { value: 'upcoming', label: 'Nadchodzące', count: upcoming.length },
          { value: 'history', label: 'Historia', count: past.length }
        ]}
        value={viewMode}
        onChange={setViewMode}
      />
      
      {/* Consultations List */}
      {displayConsultations.map(consultation => (
        <UnifiedConsultationCard
          key={consultation.id}
          consultation={consultation}
        />
      ))}
    </div>
  );
}
```

---

## 📊 SUMMARY

### Problem
Zakładka "Calls" pokazuje empty state, mimo że konsultacje istnieją w systemie (Brand Consultations).

### Root Cause
1. `ScheduledCallsList` używa tylko `getUserCallRequests()` → zawsze `[]`
2. Brand Consultations (`ConsultationStatus`) są osobnym systemem
3. Brak integracji między źródłami danych
4. Empty state nie wyjaśnia dlaczego lista pusta

### Solution
1. ✅ Zunifikować typy: `UnifiedConsultation`
2. ✅ Zunifikować źródła: Hook `useUnifiedConsultations`
3. ✅ Smart empty states: `CallsVisibilityExplainer`
4. ✅ Upcoming / History toggle
5. ✅ Enhanced card component
6. ✅ Debug panel (optional)

### Effort
- **Critical fixes:** 3-4h
- **High priority:** 3-4h
- **Medium priority:** 3-4h
- **Total:** ~10-12h

---

**Status:** Draft - gotowy do implementacji  
**Next Step:** Zacząć od Critical #1 (Unified Data Hook)
