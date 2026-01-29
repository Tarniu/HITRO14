# 🔔 System Powiadomień z Priorytetami - Kompletna Dokumentacja

## Overview

System powiadomień HITRO z inteligentną personalizacją per rola (CLIENT/TALENT/ADMIN), priorytetami (CRITICAL/IMPORTANT/INFO) i zaawansowanymi filtrami.

---

## 📁 Nowe Pliki

```
/types/
  └── notifications.ts                 # Model Notification + typy + konfiguracja

/services/
  └── notificationService.ts           # Zarządzanie powiadomieniami

/components/
  ├── NotificationCenter.tsx           # Dzwonek w górnym pasku (dropdown)
  ├── CriticalNotificationsWidget.tsx  # Widget "Najważniejsze teraz"
  ├── ProjectNotificationTimeline.tsx  # Timeline powiadomień projektu
  └── NotificationDemo.tsx             # Demo wszystkich funkcji
```

---

## 🎯 Model Notification

### Struktura

```typescript
type Notification = {
  id: string;
  type: NotificationType;           // Typ powiadomienia
  priority: NotificationPriority;   // CRITICAL | IMPORTANT | INFO
  recipientUserId: string;
  relatedTaskId?: string;
  relatedProjectId: string;
  message: string;
  title: string;
  createdAt: string;
  readAt?: string;
  actionUrl?: string;               // URL do nawigacji
  actionLabel?: string;             // Tekst przycisku CTA
  metadata?: {                      // Dodatkowe dane
    orderId?: string;
    taskName?: string;
    projectName?: string;
    daysOverdue?: number;
    cost?: number;
    currency?: string;
    fromUser?: string;
    [key: string]: any;
  };
};
```

### Typy powiadomień (21 typów)

| Type | Icon | Default Priority | Description |
|------|------|------------------|-------------|
| `TASK_ASSIGNED` | 📋 | IMPORTANT | Przypisano zadanie |
| `TASK_DUE_SOON` | ⏰ | IMPORTANT | Zbliża się termin |
| `TASK_OVERDUE` | 🚨 | CRITICAL | Zadanie po terminie |
| `PROJECT_EVENT` | 📅 | INFO | Wydarzenie projektu |
| `SCHEDULE_CHANGE` | 🔄 | IMPORTANT | Zmiana harmonogramu |
| `ADDITIONAL_COST_PROPOSAL` | 💰 | IMPORTANT | Propozycja dodatkowych kosztów |
| `PAYMENT_REQUIRED` | 💳 | CRITICAL | Wymagana płatność |
| `PAYMENT_RECEIVED` | ✅ | INFO | Płatność otrzymana |
| `ESCALATION_CREATED` | ⚠️ | CRITICAL | Eskalacja utworzona |
| `CLIENT_DELAY_LOGGED` | ⏱️ | IMPORTANT | Opóźnienie klienta |
| `LOCATION_NOT_CONFIRMED` | 📍 | CRITICAL | Lokacja niepotwierdzona |
| `TALENT_TASK_COMPLETE` | ✓ | INFO | Zadanie wykonane |
| `FEEDBACK_REQUIRED` | 💬 | IMPORTANT | Wymagana opinia |
| `SCOPE_CHANGE` | 📝 | IMPORTANT | Zmiana zakresu |
| `TIMELINE_SHIFTED` | 📊 | IMPORTANT | Przesunięcie timeline |
| `URGENT_ACTION_NEEDED` | 🔥 | CRITICAL | Pilna akcja wymagana |
| `MILESTONE_REACHED` | 🎉 | INFO | Kamień milowy osiągnięty |
| `COMMENT_ADDED` | 💭 | INFO | Dodano komentarz |
| `FILE_UPLOADED` | 📎 | INFO | Przesłano plik |
| `APPROVAL_PENDING` | 👀 | IMPORTANT | Oczekuje zatwierdzenia |

### Priorytety

| Priority | Color | Use Case | Behavior |
|----------|-------|----------|----------|
| **CRITICAL** | Czerwony 🔴 | Blokuje produkcję, wymaga natychmiastowej akcji | Może generować bannery, pulsująca ikona dzwonka |
| **IMPORTANT** | Żółty 🟡 | Ważne wydarzenia, zbliżające się deadline'y | Standardowe powiadomienie, wymaga uwagi |
| **INFO** | Niebieski 🔵 | Statusy, update'y, logi | Informacyjne, nie wymaga akcji |

---

## 🎨 Komponenty

### 1. NotificationCenter (Dzwonek)

**Lokalizacja:** Górny pasek nawigacji (prawy róg)

**Funkcje:**
- ✅ Ikona dzwonka z unread counter
- ✅ Pulsujący czerwony dot dla CRITICAL
- ✅ Dropdown z listą powiadomień
- ✅ Filtry: priority, project, read/unread
- ✅ Mark all as read
- ✅ Delete all
- ✅ Individual delete
- ✅ Click to navigate

**Użycie:**

```typescript
import { NotificationCenter } from './components/NotificationCenter';

<NotificationCenter
  user={currentUser}
  orders={orders}
  language="pl"
  onNotificationClick={(notification) => {
    // Custom handler
    console.log('Clicked:', notification);
  }}
/>
```

**Features:**
- Auto-refresh co 5 sekund
- Zamyka się po kliknięciu poza dropdown
- Animacje (Framer Motion)
- Responsive design
- Role-based filtering automatic

---

### 2. CriticalNotificationsWidget (Najważniejsze teraz)

**Lokalizacja:** Dashboard użytkownika

**Funkcje:**
- ✅ Pokazuje 3-5 najważniejszych nieprzeczytanych powiadomień
- ✅ Sortowanie: CRITICAL > IMPORTANT > INFO, potem data
- ✅ Click to navigate
- ✅ Auto mark as read po kliknięciu
- ✅ "All clear" state gdy brak krytycznych

**Użycie:**

```typescript
import { CriticalNotificationsWidget } from './components/CriticalNotificationsWidget';

<CriticalNotificationsWidget
  user={currentUser}
  language="pl"
  maxItems={5}
  onViewAll={() => {
    // Navigate to full notification center
  }}
  onNotificationClick={(notification) => {
    // Custom handler
  }}
/>
```

**States:**
- **All clear** (zielony) - Brak krytycznych powiadomień ✨
- **Critical items** (czerwony gradient) - Lista pilnych akcji

---

### 3. ProjectNotificationTimeline

**Lokalizacja:** Widok szczegółów projektu

**Funkcje:**
- ✅ Timeline powiadomień projektu
- ✅ Grupowanie po dacie
- ✅ Filtry: priority, show/hide read
- ✅ Visual timeline (pionowa linia z dotami)
- ✅ Pokazuje kto zareagował / nie zareagował
- ✅ Metadata: czas przeczytania, użytkownik, etc.

**Użycie:**

```typescript
import { ProjectNotificationTimeline } from './components/ProjectNotificationTimeline';

<ProjectNotificationTimeline
  order={currentOrder}
  user={currentUser}
  language="pl"
/>
```

**Visual Design:**
- Dots: Czerwone (CRITICAL), Żółte (IMPORTANT), Niebieskie (INFO)
- Cards: Border + background matching priority
- Read notifications: Opacity 60%
- Grouped by date with date headers

---

## 🔧 Service API

### Creating Notifications

#### High-Level Creators (Recommended)

```typescript
import {
  notifyTaskAssigned,
  notifyTaskDueSoon,
  notifyTaskOverdue,
  notifyScheduleChange,
  notifyAdditionalCostProposal,
  notifyLocationNotConfirmed,
  notifyUrgentActionNeeded,
} from './services/notificationService';

// Task assigned
notifyTaskAssigned(task, order, assignedUser, assignedByUser);

// Task due soon (1 day)
notifyTaskDueSoon(task, order, user, 1);

// Task overdue (3 days)
notifyTaskOverdue(task, order, user, 3);

// Schedule change
notifyScheduleChange(order, user, oldDate, newDate, 'Konflikt w harmonogramie');

// Additional cost proposal
notifyAdditionalCostProposal(order, client, 2000, 'PLN', 'Dodatkowy dzień zdjęciowy');

// Location not confirmed
notifyLocationNotConfirmed(order, user, shootingDate);

// Urgent action needed
notifyUrgentActionNeeded(order, user, 'Klient nie odpowiada!');
```

#### Low-Level Creator (Custom)

```typescript
import { createNotification } from './services/notificationService';

createNotification({
  type: 'TASK_OVERDUE',
  priority: 'CRITICAL',
  recipientUserId: user.id,
  relatedTaskId: task.id,
  relatedProjectId: order.id,
  title: '🚨 Zadanie po terminie',
  message: 'Zadanie "Review Script" jest 3 dni po terminie.',
  actionUrl: `/orders/${order.id}?task=${task.id}`,
  actionLabel: 'Działaj teraz',
  metadata: {
    orderId: order.id,
    taskName: task.name,
    daysOverdue: 3,
  },
});
```

### Reading Notifications

```typescript
import {
  getUserNotifications,
  getUnreadNotifications,
  getCriticalUnreadNotifications,
  getNotificationsByPriority,
  getNotificationsByType,
  getNotificationsByProject,
} from './services/notificationService';

// All notifications for user
const all = getUserNotifications(userId);

// Only unread
const unread = getUnreadNotifications(userId);

// Critical unread
const critical = getCriticalUnreadNotifications(userId);

// By priority
const important = getNotificationsByPriority(userId, 'IMPORTANT');

// By type
const taskNotifications = getNotificationsByType(userId, 'TASK_OVERDUE');

// By project
const projectNotifications = getNotificationsByProject(userId, orderId);
```

### Managing Notifications

```typescript
import {
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
} from './services/notificationService';

// Mark single as read
markNotificationAsRead(notificationId, userId);

// Mark all as read
const count = markAllNotificationsAsRead(userId);

// Delete single
deleteNotification(notificationId, userId);

// Delete all
const deletedCount = deleteAllNotifications(userId);
```

---

## 👥 Role-Based Visibility

### CLIENT widzi:
- ✅ TASK_DUE_SOON - swoje zadania
- ✅ TASK_OVERDUE - swoje zadania
- ✅ SCHEDULE_CHANGE - zmiany timeline
- ✅ ADDITIONAL_COST_PROPOSAL - propozycje kosztów
- ✅ PAYMENT_REQUIRED - płatności
- ✅ LOCATION_NOT_CONFIRMED - lokacje
- ✅ FEEDBACK_REQUIRED - opinie
- ✅ APPROVAL_PENDING - zatwierdzenia
- ✅ PROJECT_EVENT - wydarzenia
- ❌ ESCALATION_CREATED - tylko admin
- ❌ CLIENT_DELAY_LOGGED - tylko admin

### TALENT widzi:
- ✅ TASK_ASSIGNED - przypisane taski
- ✅ TASK_DUE_SOON - zbliżające się terminy
- ✅ TASK_OVERDUE - opóźnione taski
- ✅ SCHEDULE_CHANGE - zmiany planów
- ✅ PROJECT_EVENT - wydarzenia
- ✅ COMMENT_ADDED - komentarze
- ❌ ADDITIONAL_COST_PROPOSAL - tylko client/admin
- ❌ PAYMENT_REQUIRED - tylko client/admin

### ADMIN widzi:
- ✅ **WSZYSTKIE** powiadomienia
- ✅ ESCALATION_CREATED - eskalacje
- ✅ CLIENT_DELAY_LOGGED - opóźnienia klienta
- ✅ SCOPE_CHANGE - zmiany zakresu
- ✅ Konflikty harmonogramów
- ✅ Niezaakceptowane koszty
- ✅ Wszystkie opóźnienia

### Automatyczne filtrowanie

```typescript
import { filterNotificationsForRole } from './types/notifications';

const allNotifications = getUserNotifications(userId);
const roleFiltered = filterNotificationsForRole(allNotifications, user.type);
// Returns only notifications relevant for user's role
```

---

## 🎯 Integration Example

### Dashboard Integration

```typescript
import { CriticalNotificationsWidget } from './components/CriticalNotificationsWidget';
import { NotificationCenter } from './components/NotificationCenter';

function Dashboard({ user, orders }) {
  return (
    <div>
      {/* Header with notification bell */}
      <header className="flex items-center justify-between p-4">
        <h1>Dashboard</h1>
        <NotificationCenter user={user} orders={orders} language="pl" />
      </header>

      {/* Critical notifications widget */}
      <div className="grid grid-cols-1 gap-6">
        <CriticalNotificationsWidget
          user={user}
          language="pl"
          maxItems={5}
        />
        {/* Other dashboard widgets */}
      </div>
    </div>
  );
}
```

### Project View Integration

```typescript
import { ProjectNotificationTimeline } from './components/ProjectNotificationTimeline';

function ProjectDetail({ order, user }) {
  return (
    <div>
      {/* Project details */}
      <ProjectHeader order={order} />
      
      {/* Tabs */}
      <Tabs>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="notifications">
          <ProjectNotificationTimeline
            order={order}
            user={user}
            language="pl"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

### Auto-Trigger on Events

```typescript
// When task becomes overdue
function checkTaskDeadlines(orders: Order[], users: User[]) {
  orders.forEach(order => {
    order.tasks?.forEach(task => {
      if (task.status === 'DELAYED' && task.delayDays && task.delayDays > 0) {
        // Find assignee
        const assignee = users.find(u => u.id === task.assignee);
        if (assignee) {
          // Create notification
          notifyTaskOverdue(task, order, assignee, task.delayDays);
        }
      }
    });
  });
}

// Run in interval
setInterval(() => checkTaskDeadlines(orders, users), 60 * 60 * 1000); // Every hour
```

---

## 🎨 Visual Design Guidelines

### Priority Colors

```typescript
CRITICAL: {
  bg: 'bg-red-50',
  text: 'text-red-900',
  border: 'border-red-200',
  icon: 'text-red-600',
}

IMPORTANT: {
  bg: 'bg-yellow-50',
  text: 'text-yellow-900',
  border: 'border-yellow-200',
  icon: 'text-yellow-600',
}

INFO: {
  bg: 'bg-blue-50',
  text: 'text-blue-900',
  border: 'border-blue-200',
  icon: 'text-blue-600',
}
```

### Notification Badge States

- **Unread Count > 0:** Red badge with number
- **Critical Unread:** Pulsing red dot on bell icon
- **All Read:** Gray bell, no badge

### Animations

- **New Notification:** Scale + fade in
- **Mark as Read:** Opacity transition
- **Delete:** Slide out + fade
- **Bell Ring:** Shake animation on new critical

---

## 📊 Analytics & Monitoring

### Get Unread Count by Priority

```typescript
import { getUnreadCountByPriority } from './types/notifications';

const counts = getUnreadCountByPriority(getUserNotifications(userId));
console.log(counts);
// {
//   CRITICAL: 2,
//   IMPORTANT: 5,
//   INFO: 10
// }
```

### Track User Engagement

```typescript
// Track when user opens notification center
logEvent('notification_center_opened', { userId });

// Track notification clicked
logEvent('notification_clicked', {
  userId,
  notificationId,
  type: notification.type,
  priority: notification.priority,
});

// Track mark as read
logEvent('notification_read', {
  userId,
  notificationId,
  timeToRead: Date.now() - new Date(notification.createdAt).getTime(),
});
```

---

## 🚀 Production Checklist

### Backend Integration (Supabase)

1. **Create `notifications` table:**

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type VARCHAR(50) NOT NULL,
  priority VARCHAR(20) NOT NULL,
  recipient_user_id UUID NOT NULL REFERENCES users(id),
  related_task_id UUID REFERENCES tasks(id),
  related_project_id UUID NOT NULL REFERENCES orders(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  action_url TEXT,
  action_label TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  read_at TIMESTAMP
);

CREATE INDEX idx_notifications_recipient ON notifications(recipient_user_id);
CREATE INDEX idx_notifications_unread ON notifications(recipient_user_id, read_at) WHERE read_at IS NULL;
CREATE INDEX idx_notifications_priority ON notifications(priority);
CREATE INDEX idx_notifications_project ON notifications(related_project_id);
```

2. **Setup Real-Time:**

```typescript
// Subscribe to new notifications
const subscription = supabase
  .channel('notifications')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'notifications',
      filter: `recipient_user_id=eq.${userId}`,
    },
    (payload) => {
      // Show toast + play sound
      toast.success(payload.new.title);
      playNotificationSound('default');
      
      // Refresh notifications
      loadNotifications();
    }
  )
  .subscribe();
```

3. **Replace localStorage with Supabase:**

```typescript
// notificationService.ts
export async function getUserNotifications(userId: string): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function createNotification(notification: Omit<Notification, 'id' | 'createdAt'>): Promise<Notification> {
  const { data, error } = await supabase
    .from('notifications')
    .insert({
      type: notification.type,
      priority: notification.priority,
      recipient_user_id: notification.recipientUserId,
      related_task_id: notification.relatedTaskId,
      related_project_id: notification.relatedProjectId,
      title: notification.title,
      message: notification.message,
      action_url: notification.actionUrl,
      action_label: notification.actionLabel,
      metadata: notification.metadata,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}
```

### Performance Optimization

1. **Pagination:**

```typescript
// Load notifications in batches
const NOTIFICATIONS_PER_PAGE = 20;

async function loadNotificationsPage(userId: string, page: number) {
  const { data } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_user_id', userId)
    .order('created_at', { ascending: false })
    .range(page * NOTIFICATIONS_PER_PAGE, (page + 1) * NOTIFICATIONS_PER_PAGE - 1);
  
  return data;
}
```

2. **Cleanup Old Notifications:**

```typescript
// Run daily - delete notifications older than 90 days
async function cleanupOldNotifications() {
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  await supabase
    .from('notifications')
    .delete()
    .lt('created_at', ninetyDaysAgo.toISOString());
}
```

---

## 🎯 Best Practices

1. **Always set meaningful actionUrl** - każde powiadomienie powinno prowadzić do konkretnej akcji
2. **Use appropriate priority** - nie nadużywaj CRITICAL, tylko dla prawdziwych pilnych sytuacji
3. **Personalize messages** - używaj user.profile.preferredLanguage
4. **Include context in metadata** - przydatne do analytics i debugowania
5. **Clean up old notifications** - usuń stare (> 90 dni) regularnie
6. **Test with different roles** - upewnij się że każda rola widzi właściwe powiadomienia
7. **Monitor unread count** - jeśli user ma > 50 nieprzeczytanych, coś jest nie tak
8. **Track engagement** - mierz click-through rate i time-to-read

---

**System gotowy do produkcji! 🚀**
