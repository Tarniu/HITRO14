# 📊 System Project Events - Kompletna Dokumentacja

## Overview

Zaawansowany system logowania ważnych zdarzeń w projektach HITRO:
- **19 typów eventów** (opóźnienia, zmiany, problemy, siła wyższa)
- **Przypisanie odpowiedzialności** (CLIENT/TALENT/ADMIN/THIRD_PARTY/FORCE_MAJEURE)
- **Wpływ na timeline** (+/- dni)
- **Integracja z finansami** (generowanie additional fees)
- **Role-based visibility** (każda rola widzi swoje eventy)
- **Timeline markers** (wizualne oznaczenia na timeline)

---

## 📁 Nowe Pliki

```
/types/
  └── projectEvents.ts                 # Model, typy, konfiguracja (19 typów)

/services/
  └── projectEventService.ts           # Zarządzanie eventami (CRUD + analytics)

/components/
  ├── ProjectEventsTab.tsx             # Główna zakładka z listą eventów
  ├── ProjectEventCard.tsx             # Karta pojedynczego eventu
  ├── CreateProjectEventModal.tsx      # Modal do tworzenia eventu
  └── TimelineEventMarkers.tsx         # Markery na timeline
```

---

## 🎯 Model ProjectEvent

### Struktura

```typescript
type ProjectEvent = {
  id: string;
  projectId: string;
  type: ProjectEventType;                    // 19 typów
  responsibility: ProjectEventResponsibility; // 6 opcji
  title: string;
  description: string;
  createdByUserId: string;
  createdAt: string;

  // Impact on project
  impactOnTimelineDays: number;              // +/- dni (0 = brak wpływu)
  relatedTaskIds?: string[];                 // Powiązane taski
  relatedAdditionalFeeId?: string;           // Powiązany koszt dodatkowy

  // Metadata
  metadata?: {
    previousDate?: string;
    newDate?: string;
    affectedMilestones?: string[];
    estimatedCost?: number;
    currency?: string;
    severity?: 'low' | 'medium' | 'high' | 'critical';
    [key: string]: any;
  };

  // Resolution
  resolved?: boolean;
  resolvedAt?: string;
  resolvedByUserId?: string;
  resolutionNotes?: string;
};
```

---

## 📋 Typy Eventów (19)

| Type | Icon | Default Responsibility | Can Generate Fee | Severity |
|------|------|------------------------|------------------|----------|
| `UNFORESEEN` | ⚠️ | FORCE_MAJEURE | ✅ | High |
| `CLIENT_DECISION_CHANGE` | 🔄 | CLIENT | ✅ | Medium |
| `CLIENT_DELAY` | ⏱️ | CLIENT | ✅ | Medium |
| `TALENT_ISSUE` | 👤 | TALENT | ❌ | High |
| `SCOPE_CHANGE` | 📝 | CLIENT | ✅ | High |
| `THIRD_PARTY_COST_INCREASE` | 💰 | THIRD_PARTY | ✅ | Medium |
| `FORCE_MAJEURE` | 🌩️ | FORCE_MAJEURE | ✅ | **Critical** |
| `SCHEDULE_CHANGE` | 📅 | SHARED | ❌ | Medium |
| `LOCATION_ISSUE` | 📍 | CLIENT | ✅ | High |
| `EQUIPMENT_FAILURE` | 🔧 | ADMIN | ❌ | High |
| `WEATHER_ISSUE` | 🌦️ | FORCE_MAJEURE | ✅ | High |
| `APPROVAL_DELAY` | ✋ | CLIENT | ✅ | Medium |
| `RESOURCE_UNAVAILABLE` | 🚫 | THIRD_PARTY | ✅ | High |
| `TECHNICAL_ISSUE` | 💻 | ADMIN | ❌ | Medium |
| `BUDGET_ADJUSTMENT` | 💵 | SHARED | ❌ | Low |
| `MILESTONE_REACHED` | 🎉 | ADMIN | ❌ | Low |
| `PROJECT_RESUMED` | ▶️ | ADMIN | ❌ | Low |
| `PROJECT_PAUSED` | ⏸️ | SHARED | ❌ | Medium |
| `OTHER` | 📌 | SHARED | ❌ | Low |

### Can Generate Additional Fee

**Typy które mogą generować koszty dodatkowe:**
- `UNFORESEEN`
- `CLIENT_DECISION_CHANGE`
- `CLIENT_DELAY`
- `SCOPE_CHANGE`
- `THIRD_PARTY_COST_INCREASE`
- `FORCE_MAJEURE`
- `LOCATION_ISSUE`
- `WEATHER_ISSUE`
- `APPROVAL_DELAY`
- `RESOURCE_UNAVAILABLE`

---

## 👥 Odpowiedzialność (Responsibility)

| Responsibility | Label PL | Label EN | Color | Use Case |
|----------------|----------|----------|-------|----------|
| `CLIENT` | Klient | Client | Blue | Decyzje/opóźnienia klienta |
| `TALENT` | Talent | Talent | Purple | Problemy z wykonawcą |
| `ADMIN` | HITRO | HITRO | Indigo | Odpowiedzialność HITRO |
| `THIRD_PARTY` | Strona trzecia | Third Party | Amber | Dostawcy, lokacje, etc. |
| `FORCE_MAJEURE` | Siła wyższa | Force Majeure | Red | Pogoda, pandemia, etc. |
| `SHARED` | Wspólna | Shared | Gray | Wspólna decyzja |

---

## 🔧 Service API

### Creating Events

```typescript
import { createProjectEvent } from './services/projectEventService';

const event = createProjectEvent({
  projectId: order.id,
  type: 'CLIENT_DELAY',
  responsibility: 'CLIENT',
  title: 'Klient nie dostarczył scenariusza',
  description: 'Klient opóźnił dostarczenie scenariusza o 5 dni, co wpływa na cały harmonogram.',
  createdByUserId: currentUser.id,
  impactOnTimelineDays: 5, // +5 dni opóźnienia
  relatedTaskIds: ['task_script_approval'],
  metadata: {
    severity: 'high',
    previousDate: '2025-01-15',
    newDate: '2025-01-20',
  },
});
```

### Reading Events

```typescript
import {
  getProjectEvents,
  getEventsByType,
  getEventsByResponsibility,
  getUnresolvedEvents,
  getEventsWithTimelineImpact,
  calculateTotalTimelineImpact,
  getEventsAffectingTask,
} from './services/projectEventService';

// All events for project
const events = getProjectEvents(orderId);

// By type
const clientDelays = getEventsByType(orderId, 'CLIENT_DELAY');

// By responsibility
const clientEvents = getEventsByResponsibility(orderId, 'CLIENT');

// Unresolved only
const unresolved = getUnresolvedEvents(orderId);

// With timeline impact
const impactEvents = getEventsWithTimelineImpact(orderId);

// Total timeline impact (sum of all events)
const totalDays = calculateTotalTimelineImpact(orderId); // e.g. +12 days

// Events affecting specific task
const taskEvents = getEventsAffectingTask(orderId, taskId);
```

### Updating Events

```typescript
import { updateProjectEvent, resolveProjectEvent, deleteProjectEvent } from './services/projectEventService';

// Update event
updateProjectEvent(eventId, {
  title: 'Updated title',
  impactOnTimelineDays: 7,
});

// Resolve event
resolveProjectEvent(eventId, currentUser.id, 'Problem solved by changing location');

// Delete event
deleteProjectEvent(eventId);
```

### Linking to Additional Fees

```typescript
import { linkEventToAdditionalFee } from './services/projectEventService';

// After creating additional fee from event
linkEventToAdditionalFee(eventId, additionalFeeId);
```

---

## 🎨 Components

### 1. ProjectEventsTab (Main View)

Główna zakładka w projekcie z pełną listą eventów.

```typescript
import { ProjectEventsTab } from './components/ProjectEventsTab';

<ProjectEventsTab
  order={currentOrder}
  currentUser={currentUser}
  language="pl"
  onGenerateFee={(eventId) => {
    // Create additional fee from event
    console.log('Generate fee from event:', eventId);
  }}
  onViewTask={(taskId) => {
    // Navigate to task
    window.location.href = `/orders/${order.id}?task=${taskId}`;
  }}
  onViewFee={(feeId) => {
    // Navigate to fee
    window.location.href = `/orders/${order.id}?tab=finances&fee=${feeId}`;
  }}
/>
```

**Features:**
- ✅ Stats cards (total, unresolved, timeline impact, events with impact)
- ✅ Filters (type, responsibility, resolved/unresolved)
- ✅ Create new event (admin only)
- ✅ Event cards with all details
- ✅ Resolve/delete events (admin only)
- ✅ Generate additional fee from event
- ✅ Role-based visibility

---

### 2. ProjectEventCard (Single Event)

Karta pojedynczego eventu.

```typescript
import { ProjectEventCard } from './components/ProjectEventCard';

<ProjectEventCard
  event={event}
  order={order}
  currentUser={currentUser}
  language="pl"
  compact={false} // Set true for compact view
  onDelete={(eventId) => {
    // Admin only
    deleteProjectEvent(eventId);
  }}
  onResolve={(eventId) => {
    // Admin only
    resolveProjectEvent(eventId, currentUser.id);
  }}
  onGenerateFee={(eventId) => {
    // Create additional fee
  }}
  onViewTask={(taskId) => {
    // View task
  }}
  onViewFee={(feeId) => {
    // View fee
  }}
/>
```

**Features:**
- ✅ Event icon, title, type badge
- ✅ Responsibility badge (color-coded)
- ✅ Severity badge (critical/high/medium/low)
- ✅ Timeline impact (red for delay, green for acceleration)
- ✅ Related tasks (clickable)
- ✅ Related fee (clickable)
- ✅ Client note (when responsibility = CLIENT)
- ✅ Resolution info (if resolved)
- ✅ Actions menu (admin only): Resolve, Generate Fee, Delete

**Compact Mode:**
- Simplified view for dashboards/summaries
- Shows: icon, title, timeline impact, date

---

### 3. CreateProjectEventModal

Modal do tworzenia nowego eventu.

```typescript
import { CreateProjectEventModal } from './components/CreateProjectEventModal';

const [isOpen, setIsOpen] = useState(false);

<CreateProjectEventModal
  isOpen={isOpen}
  order={order}
  currentUser={currentUser}
  language="pl"
  onClose={() => setIsOpen(false)}
  onCreated={(event) => {
    console.log('Event created:', event);
    // Refresh events list
  }}
/>
```

**Features:**
- ✅ 19 types to choose from (grid layout)
- ✅ Title & description (textarea)
- ✅ Responsibility selector (6 options)
- ✅ Timeline impact (number input, +/- days)
- ✅ Severity selector (4 levels)
- ✅ Related tasks (multi-select checkboxes)
- ✅ Auto-set responsibility based on type
- ✅ Warning if type can generate additional fee
- ✅ Impact preview (delay/acceleration notice)

---

### 4. TimelineEventMarkers

Markery na timeline pokazujące eventy na konkretnych datach.

```typescript
import { TimelineEventMarkers } from './components/TimelineEventMarkers';

// In your timeline component
<TimelineEventMarkers
  order={order}
  date={milestoneDate}
  language="pl"
  onEventClick={(event) => {
    // Show event details
    console.log('Event clicked:', event);
  }}
/>
```

**Features:**
- ✅ Red pulsing dot for critical events
- ✅ Orange dot for other events
- ✅ Count badge if multiple events on date
- ✅ Tooltip on hover with event details
- ✅ Shows up to 3 events in tooltip
- ✅ Click to view full event

**InlineEventMarker:**
```typescript
import { InlineEventMarker } from './components/TimelineEventMarkers';

<InlineEventMarker event={event} language="pl" />
```
- Compact inline badge
- Shows icon + timeline impact

---

## 👁️ Role-Based Visibility

### CLIENT widzi:

**Eventy które wpływają na:**
- ✅ Daty dostarczenia (timeline impact ≠ 0)
- ✅ Jego zadania (related tasks)
- ✅ Koszty dodatkowe (related fee lub can generate fee)
- ✅ Wydarzenia z jego odpowiedzialnością (responsibility = CLIENT)

**Specjalne traktowanie:**
- 💙 Blue notice box gdy event.responsibility = CLIENT:
  - "To wydarzenie wynika z decyzji/działania po Twojej stronie."

**NIE widzi:**
- ❌ Internal admin events (EQUIPMENT_FAILURE, TECHNICAL_ISSUE)
- ❌ Talent issues (unless affects timeline)

---

### TALENT widzi:

**Eventy które wpływają na:**
- ✅ Jego zadania (related tasks)
- ✅ Dni zdjęciowe (SCHEDULE_CHANGE)
- ✅ Lokacje (LOCATION_ISSUE)
- ✅ Pogodę (WEATHER_ISSUE)
- ✅ Timeline (impact ≠ 0)

**NIE widzi:**
- ❌ Financial events (unless affects his schedule)
- ❌ Client-specific events
- ❌ Admin internal issues

---

### ADMIN widzi:

**Wszystko:**
- ✅ **ALL EVENTS** - pełen dostęp
- ✅ Może tworzyć nowe eventy
- ✅ Może rozwiązywać eventy
- ✅ Może usuwać eventy
- ✅ Widzi pełne statystyki
- ✅ Widzi powiązania z kosztami i downtime

---

## 💰 Integracja z Finansami

### Generate Additional Fee from Event

**Flow:**

1. Event type `canGenerateAdditionalFee = true`
2. Admin klika "Generate Additional Fee" w actions menu
3. System tworzy draft `additionalFee`:

```typescript
const additionalFee = {
  causeCategory: mapEventTypeToFeeCategory(event.type),
  // CLIENT_DELAY → 'client_delay'
  // SCOPE_CHANGE → 'scope_change'
  // FORCE_MAJEURE → 'force_majeure'
  // etc.
  
  description: event.description, // Pre-filled
  amount: event.metadata?.estimatedCost || 0,
  currency: event.metadata?.currency || 'PLN',
  status: 'DRAFT',
  
  relatedEventId: event.id, // Link back to event
};

// Link event to fee
linkEventToAdditionalFee(event.id, additionalFee.id);
```

4. Admin może edytować fee details
5. Po zatwierdzeniu, fee jest linked do eventu
6. Event card pokazuje "Related Fee" badge

### Mapping Event Type → Fee Category

```typescript
const EVENT_TO_FEE_MAPPING = {
  CLIENT_DECISION_CHANGE: 'client_decision_change',
  CLIENT_DELAY: 'client_delay',
  SCOPE_CHANGE: 'scope_change',
  THIRD_PARTY_COST_INCREASE: 'third_party_cost',
  FORCE_MAJEURE: 'force_majeure',
  LOCATION_ISSUE: 'location_change',
  WEATHER_ISSUE: 'force_majeure',
  APPROVAL_DELAY: 'client_delay',
  RESOURCE_UNAVAILABLE: 'third_party_cost',
  UNFORESEEN: 'unforeseen',
};
```

---

## 📅 Integracja z Timeline

### Automatic Timeline Update Proposal

Gdy event ma `impactOnTimelineDays ≠ 0`, system może zaproponować update timeline:

```typescript
type TimelineUpdateProposal = {
  eventId: string;
  eventTitle: string;
  impactDays: number;
  affectedMilestones: Array<{
    milestoneId: string;
    milestoneName: string;
    currentDate: string;
    proposedDate: string; // currentDate + impactDays
  }>;
  affectedTasks: Array<{
    taskId: string;
    taskName: string;
    currentEndDate: string;
    proposedEndDate: string;
  }>;
  reason: string;
};

// Generate proposal
function generateTimelineUpdateProposal(event: ProjectEvent, order: Order): TimelineUpdateProposal {
  const proposal: TimelineUpdateProposal = {
    eventId: event.id,
    eventTitle: event.title,
    impactDays: event.impactOnTimelineDays,
    affectedMilestones: [],
    affectedTasks: [],
    reason: event.description,
  };

  // Find milestones after event date
  order.milestones?.forEach((milestone) => {
    if (new Date(milestone.date) > new Date(event.createdAt)) {
      const proposedDate = addDays(new Date(milestone.date), event.impactOnTimelineDays);
      proposal.affectedMilestones.push({
        milestoneId: milestone.id,
        milestoneName: milestone.name,
        currentDate: milestone.date,
        proposedDate: proposedDate.toISOString(),
      });
    }
  });

  // Find tasks after event date
  if (event.relatedTaskIds) {
    order.tasks?.filter(t => event.relatedTaskIds!.includes(t.id)).forEach((task) => {
      if (task.expectedEndDate) {
        const proposedDate = addDays(new Date(task.expectedEndDate), event.impactOnTimelineDays);
        proposal.affectedTasks.push({
          taskId: task.id,
          taskName: task.name,
          currentEndDate: task.expectedEndDate,
          proposedEndDate: proposedDate.toISOString(),
        });
      }
    });
  }

  return proposal;
}

// Apply proposal
function applyTimelineUpdate(proposal: TimelineUpdateProposal, order: Order) {
  // Update milestones
  proposal.affectedMilestones.forEach((m) => {
    const milestone = order.milestones?.find((ml) => ml.id === m.milestoneId);
    if (milestone) {
      milestone.date = m.proposedDate;
      milestone.shiftReason = `Event: ${proposal.eventTitle}`;
    }
  });

  // Update tasks
  proposal.affectedTasks.forEach((t) => {
    const task = order.tasks?.find((tk) => tk.id === t.taskId);
    if (task) {
      task.expectedEndDate = t.proposedEndDate;
    }
  });

  // Save
  saveOrder(order);
}
```

### Timeline Markers Integration

```typescript
// In your timeline component
import { TimelineEventMarkers } from './components/TimelineEventMarkers';

function MicroTimeline({ order }: { order: Order }) {
  return (
    <div className="flex items-center gap-2">
      {order.milestones?.map((milestone) => (
        <div key={milestone.id} className="relative">
          <div className="milestone-dot" />
          <p>{milestone.name}</p>
          
          {/* Event Marker */}
          <TimelineEventMarkers
            order={order}
            date={new Date(milestone.date)}
            language="pl"
          />
        </div>
      ))}
    </div>
  );
}
```

---

## 📊 Analytics & Reporting

### Event Statistics

```typescript
import {
  getProjectEvents,
  getEventsByType,
  getEventsByResponsibility,
  getUnresolvedEvents,
  calculateTotalTimelineImpact,
} from './services/projectEventService';

const stats = {
  total: getProjectEvents(orderId).length,
  unresolved: getUnresolvedEvents(orderId).length,
  clientEvents: getEventsByResponsibility(orderId, 'CLIENT').length,
  totalDelay: calculateTotalTimelineImpact(orderId), // +12 days
  criticalEvents: getProjectEvents(orderId).filter(
    (e) => e.metadata?.severity === 'critical'
  ).length,
};
```

### Export Events

```typescript
function exportEventsToCSV(orderId: string) {
  const events = getProjectEvents(orderId);
  const csv = [
    ['Date', 'Type', 'Title', 'Responsibility', 'Timeline Impact', 'Resolved'].join(','),
    ...events.map((e) =>
      [
        e.createdAt,
        e.type,
        e.title,
        e.responsibility,
        e.impactOnTimelineDays,
        e.resolved ? 'Yes' : 'No',
      ].join(',')
    ),
  ].join('\n');

  downloadCSV(csv, `project_events_${orderId}.csv`);
}
```

---

## 🚀 Production Checklist

### Backend Integration (Supabase)

1. **Create `project_events` table:**

```sql
CREATE TABLE project_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES orders(id),
  type VARCHAR(50) NOT NULL,
  responsibility VARCHAR(20) NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  created_by_user_id UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  
  impact_on_timeline_days INTEGER DEFAULT 0,
  related_task_ids TEXT[],
  related_additional_fee_id UUID REFERENCES additional_fees(id),
  
  metadata JSONB,
  
  resolved BOOLEAN DEFAULT FALSE,
  resolved_at TIMESTAMP,
  resolved_by_user_id UUID REFERENCES users(id),
  resolution_notes TEXT
);

CREATE INDEX idx_events_project ON project_events(project_id);
CREATE INDEX idx_events_type ON project_events(type);
CREATE INDEX idx_events_responsibility ON project_events(responsibility);
CREATE INDEX idx_events_unresolved ON project_events(project_id, resolved) WHERE resolved = FALSE;
CREATE INDEX idx_events_timeline_impact ON project_events(project_id, impact_on_timeline_days) WHERE impact_on_timeline_days != 0;
```

2. **Real-Time Subscriptions:**

```typescript
// Subscribe to new events
const subscription = supabase
  .channel('project_events')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'project_events',
      filter: `project_id=eq.${orderId}`,
    },
    (payload) => {
      // New event created
      console.log('New event:', payload.new);
      loadEvents(); // Refresh
      
      // Create notification
      if (payload.new.responsibility === 'CLIENT') {
        notifyClient(payload.new);
      }
    }
  )
  .subscribe();
```

3. **Auto-generate notification when event is created:**

```typescript
// After creating event
if (event.responsibility === 'CLIENT' && event.impactOnTimelineDays > 0) {
  createNotification({
    type: 'TIMELINE_SHIFTED',
    recipientUserId: clientId,
    title: 'Zmiana harmonogramu projektu',
    message: `Event "${event.title}" opóźnił projekt o ${event.impactOnTimelineDays} dni.`,
    relatedProjectId: event.projectId,
  });
}
```

---

## 🎯 Best Practices

1. **Zawsze podawaj szczegóły** - description should explain context and consequences
2. **Link do tasków** - zawsze linkuj eventy do related tasks
3. **Set realistic timeline impact** - dokładnie oszacuj wpływ na harmonogram
4. **Resolve events promptly** - nie zostawiaj otwartych eventów bez powodu
5. **Use severity appropriately** - critical tylko dla prawdziwych crisis
6. **Generate fees from events** - wykorzystuj integrację z finansami
7. **Track everything** - lepiej za dużo niż za mało logowania
8. **Transparent communication** - klient widzi swoje eventy, nie ukrywaj

---

**System gotowy do produkcji! 📊🚀**
