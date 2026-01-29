# Smart Notifications Engine - Implementation Complete ✅

## 🎉 Overview

Kompletny system inteligentnych notyfikacji dla HITRO z:

- ✅ **Sekwencja Nudge → Escalate → Rescue** - automatyczna eskalacja z inteligentnym stopowaniem
- ✅ **Anti-spam rules** - max 3/dzień, cooldown 2h, bundling P2
- ✅ **Quiet Hours** - respektowanie czasu pracy użytkownika (20:30-08:00, weekend)
- ✅ **Role-based routing** - client/talent/PM/admin dostają tylko to co potrzebują
- ✅ **Deep linking** - 1-click do właściwej akcji
- ✅ **Multi-channel** - in-app, email, push, SMS (symulowane)
- ✅ **Premium copywriting PL/EN** - concierge tone, zero dark patterns
- ✅ **UI Components** - Toast, NotificationCenter, QuietHoursSettings, PreviewModal
- ✅ **Demo Page** - interaktywny playground dostępny przez `/?demo=notifications-engine`

---

## 📂 Struktura plików

### Backend / Services

```
/services/
  ├── smartNotificationsEngine.ts      # Główny orchestrator
  │   ├── SmartNotificationsEngine (class)
  │   ├── Anti-spam enforcement
  │   ├── Quiet hours checker
  │   ├── Escalation sequence builder
  │   ├── Deep link builder
  │   └── Notification creator
  │
  ├── notificationScheduler.ts         # Istniejący - timing & scheduling
  ├── emailService.ts                   # Istniejący - email delivery
  ├── pushNotificationService.ts        # Istniejący - mobile push
  └── smsService.ts                     # Istniejący - SMS delivery
```

### Frontend / Components

```
/components/notifications/
  ├── NotificationToast.tsx             # In-app toast (compact/normal)
  │   └── ToastQueue                    # Queue manager (max 1 visible)
  │
  ├── NotificationCenterEnhanced.tsx    # Inbox z zakładkami i filtrami
  │   ├── All / Action Required / Updates / Payments / Legal
  │   └── Filters: project, status, severity
  │
  ├── QuietHoursSettings.tsx            # User preferences
  │   ├── Weekday/weekend hours
  │   ├── Digest mode
  │   ├── Channel preferences
  │   └── P0 bypass toggle
  │
  └── NotificationPreviewModal.tsx      # Admin preview (email/push/SMS)
```

### Types & Config

```
/types/
  └── notifications.ts                  # ENHANCED
      ├── NotificationChannel (IN_APP | EMAIL | PUSH | SMS)
      ├── NotificationState (PENDING → SENT → DELIVERED → OPENED → CLICKED → ACTED)
      ├── EscalationLevel (NUDGE | ESCALATE | RESCUE)
      ├── NotificationPriority (P0 | P1 | P2)
      ├── QuietHoursConfig
      ├── AntiSpamConfig
      ├── ESCALATION_TIMERS
      └── NOTIFICATION_CONFIGS (wszystkie eventy z copywriting)
```

### Documentation

```
/docs/
  ├── notifications-engine.md           # Szczegółowa dokumentacja techniczna
  │   ├── Architecture
  │   ├── Priorytety & Escalation
  │   ├── Anti-spam rules
  │   ├── Quiet hours
  │   ├── Routing & permissions
  │   ├── Deep linking
  │   ├── API reference
  │   └── Przykłady użycia
  │
  ├── copy-notifications-pl-en.md       # Gotowy copywriting PL/EN
  │   ├── NUDGE templates
  │   ├── ESCALATE templates
  │   ├── RESCUE templates
  │   ├── Email templates (HTML)
  │   ├── Push templates
  │   └── SMS templates
  │
  └── event-catalog.md                  # Tabela eventów
      ├── Event → Priority mapping
      ├── Event → Routing mapping
      ├── Event → Channels mapping
      ├── Event → Deep links
      └── Metadata schemas
```

### Demo

```
/pages/
  └── NotificationsEngineDemoPage.tsx   # Interactive demo
      ├── Symulacja wszystkich eventów
      ├── Live preview (toast, inbox)
      ├── Quiet hours settings
      └── Stats dashboard
```

---

## 🚀 Quick Start

### 1. Dostęp do demo

```
http://localhost:5173/?demo=notifications-engine
```

### 2. Podstawowe użycie

```typescript
import { SmartNotificationsEngine } from './services/smartNotificationsEngine';

// Initialize engine
const engine = new SmartNotificationsEngine();

// Schedule notification (creates escalation sequence)
const sequence = engine.scheduleNotification(
  'PAYMENT_REQUIRED',
  'client-123',
  'project-456',
  'pl',
  {
    orderNumber: 'ORD-2024-001',
    cost: 5000,
    currency: 'PLN',
  }
);

// Returns:
// [
//   { id: '...', escalationLevel: 'NUDGE', createdAt: 'now' },
//   { id: '...', escalationLevel: 'ESCALATE', createdAt: 'now + 2h' },
//   { id: '...', escalationLevel: 'RESCUE', createdAt: 'now + 8h' }
// ]

// Mark as acted (stops escalation)
engine.markAsActed('notif-123-nudge');

// Get pending notifications
const pending = engine.getPendingNotifications('client-123');
```

### 3. UI Components

```tsx
import { NotificationToast } from './components/notifications/NotificationToast';
import { NotificationCenterEnhanced } from './components/notifications/NotificationCenterEnhanced';
import { QuietHoursSettings } from './components/notifications/QuietHoursSettings';

// Toast
<NotificationToast
  notification={notification}
  onAction={() => handleAction(notification)}
  onDismiss={() => handleDismiss(notification.id)}
  onSnooze={(minutes) => handleSnooze(notification.id, minutes)}
/>

// Notification Center (inbox)
<NotificationCenterEnhanced
  notifications={notifications}
  onMarkAsRead={handleMarkAsRead}
  onMarkAllAsRead={handleMarkAllAsRead}
  onAction={handleAction}
/>

// Quiet Hours Settings
<QuietHoursSettings
  config={quietHoursConfig}
  onChange={(newConfig) => {
    setQuietHoursConfig(newConfig);
    engine.updateQuietHours(newConfig);
  }}
/>
```

---

## 📋 Event Types

### P0 Critical (0h → 2h → 8h)

- `PAYMENT_REQUIRED` - opłać zamówienie
- `RIGHTS_LICENSE_PAYMENT_REQUIRED` - opłać licencję aktorów
- `RUSH_DETECTED` - zmień termin lub zatwierdź rush
- `ADDITIONAL_COST_PROPOSED` - zatwierdź/odrzuć koszt
- `TASK_OVERDUE` - zadanie po terminie
- `URGENT_ACTION_NEEDED` - pilna akcja

### P1 Important (0h → 24h → 48h)

- `BRIEF_REQUIRED` - uzupełnij brief
- `ASSET_MISSING_BLOCKER` - dodaj brakujące pliki
- `TASK_APPROVAL_REQUIRED` - zatwierdź wykonane zadanie
- `CREW_PROPOSED` - poznaj swoją ekipę
- `CONSULTATION_NO_SHOW` - umów termin (prepaid)
- `FEEDBACK_REQUIRED` - dodaj feedback

### P2 Info (digest mode)

- `CONSULTATION_BOOKED` - potwierdzenie rezerwacji
- `MILESTONE_REACHED` - kamień milowy osiągnięty
- `PROJECT_STARTED` - projekt wystartował
- `TALENT_TASK_COMPLETE` - zadanie wykonane
- `COMMENT_ADDED` - dodano komentarz

### Internal (PM/Admin only)

- `CLIENT_UNRESPONSIVE` - klient nie odpowiada 48h
- `ESCALATION_CREATED` - eskalacja utworzona
- `CLIENT_DELAY_LOGGED` - opóźnienie klienta

---

## 🎯 Priorytety & Escalation

### Escalation Timers

**P0 Critical:**
```
NUDGE:    natychmiast
ESCALATE: po 2h
RESCUE:   po 8h LUB gdy deadline < 24h
SMS:      jeśli deadline < 12h
```

**P1 Important:**
```
NUDGE:    natychmiast
ESCALATE: po 24h
RESCUE:   po 48h LUB gdy deadline < 72h
SMS:      nie
```

**P2 Info:**
```
Digest:   1x dziennie o 17:30
Eskalacja: nie
```

### Stop Escalation Rules

Sekwencja **zatrzymuje się natychmiast** gdy:

1. ✅ User wykonał akcję (`state: ACTED`)
2. 😴 User kliknął "Snooze"
3. ✅ Akcja wykonana przez innego członka zespołu
4. 📅 Deadline zmieniony/przesunięty

---

## 🛡️ Anti-Spam Rules

### Żelazne zasady

```typescript
{
  maxNotificationsPerDay: 3,        // Max 3/dzień/user/projekt (bez P0)
  cooldownMinutes: 120,             // 2h cooldown dla tego samego eventu
  bundlingThreshold: 3,             // Jeśli 3 P2 w 30 min → bundle
  bundlingWindowMinutes: 30,        // Okno bundlingu
  stopEscalationOnAction: true,     // Stop gdy ACTED=true
  stopEscalationOnSnooze: true,     // Stop gdy user snooze
}
```

### Szczegóły

- **Rule 1:** Max 3 notyfikacje/dzień (bez P0)
- **Rule 2:** 120 min cooldown na ten sam event (P1/P2)
- **Rule 3:** Bundling: 3 P2 w 30 min → 1 zbiorcza
- **Rule 4:** Stop escalation gdy user działa
- **Rule 5:** Zero dark patterns (bez straszenia, presji)

---

## 🌙 Quiet Hours

### Domyślna konfiguracja

```typescript
{
  enabled: true,
  weekdayStart: '20:30',
  weekdayEnd: '08:00',
  weekendMode: 'QUIET_ALL_DAY',     // Cały weekend cisza dla P2
  allowP0Always: true,               // P0 może ominąć
  digestMode: true,                  // P2 → digest
  digestTime: '17:30',               // Godzina wysyłki digest
}
```

### Reguły

**Dni robocze (Pon-Pt):**
- Cisza: 20:30 – 08:00
- P0: przechodzi (jeśli `allowP0Always: true`)
- P1: blokowane
- P2: bundle w digest

**Weekendy (Sob-Ndz):**
- `QUIET_ALL_DAY`: cały dzień cisza dla P2
- `SAME_AS_WEEKDAY`: jak dni robocze
- `DISABLED`: brak quiet hours

**Timezone:** `Europe/Warsaw` (domyślnie)

---

## 🔗 Deep Linking

Każda notyfikacja ma automatyczny deep link:

```typescript
const DEEP_LINKS = {
  PAYMENT_REQUIRED: '/project/:id/payments?payNow=true',
  RUSH_DETECTED: '/wizard/step/9?resolve=rush',
  BRIEF_REQUIRED: '/project/:id/brief?focus=missing',
  TASK_APPROVAL_REQUIRED: '/project/:id/review?taskId=:taskId',
  ADDITIONAL_COST_PROPOSED: '/project/:id/finances?tab=additional-costs',
  CONSULTATION_NO_SHOW: '/project/:id/consultation?reschedule=true&prepaid=60',
  ASSET_MISSING_BLOCKER: '/project/:id/brief?section=assets',
  CREW_PROPOSED: '/project/:id/team',
  RIGHTS_LICENSE_PAYMENT_REQUIRED: '/project/:id/licensing?payNow=true',
};
```

---

## 📧 Kanały dostarczenia

### IN_APP (zawsze)

- Toast notifications (floating, max 1 na raz)
- Notification Center (inbox z zakładkami)
- Real-time updates

### EMAIL

- P0, P1 (nie P2 chyba że digest)
- Professional HTML layout
- Unsubscribe link (poza P0)

### PUSH (mobile)

- P0, escalated P1
- Wymaga user permission
- Max ~160 znaków

### SMS (tylko P0)

- Tylko critical events
- Tylko jeśli deadline < 12h
- Max 160 znaków + short link

---

## 📊 Analytics

Track wszystkie eventy:

```typescript
analytics.track('notification_sent', {
  notificationId,
  type,
  priority,
  escalationLevel,
  channels,
  recipientUserId,
  projectId,
});

analytics.track('notification_opened', {
  notificationId,
  channel,
  timeToOpen, // seconds
});

analytics.track('notification_clicked', {
  notificationId,
  ctaLabel,
  deepLink,
});

analytics.track('notification_acted', {
  notificationId,
  actionTaken,
  timeToAction, // seconds
});
```

---

## 🧪 Testing

### Demo Mode

```
/?demo=notifications-engine
```

Features:
- ✅ Symulacja wszystkich typów notyfikacji
- ✅ Live preview w różnych kanałach
- ✅ Test quiet hours
- ✅ Test anti-spam rules
- ✅ Test escalation sequences
- ✅ Stats & monitoring

### Manual Testing Checklist

- [ ] P0 omija quiet hours
- [ ] P1 respektuje quiet hours
- [ ] P2 bundluje w digest
- [ ] Max 3 notyfikacje/dzień (bez P0)
- [ ] 2h cooldown działa
- [ ] Escalation stopuje po akcji
- [ ] Snooze stopuje escalation
- [ ] Deep linki działają
- [ ] Toast auto-dismiss
- [ ] Notification Center tabs
- [ ] Quiet Hours settings save

---

## 🎨 Copywriting Guidelines

### DO ✅

- Jasność: 1 linia tytuł, 1-2 linie body
- Akcja: zawsze clear CTA
- Dlaczego: "Why it matters"
- Czas: "~30 sek", "~2 min"
- Pomoc: rescue oferuje opcje
- Spokój: ton concierge, pomocny

### DON'T ❌

- ❌ Straszenie ("cancelled!")
- ❌ "Premium client" / "VIP"
- ❌ CAPS LOCK
- ❌ Fake urgency ("LAST CHANCE!!!")
- ❌ Emoji spam
- ❌ Jargon bez wyjaśnienia

---

## 📦 Integration Examples

### 1. Trigger payment notification

```typescript
// When order is created but unpaid
orderService.on('orderCreated', async (order) => {
  if (!order.isPaid) {
    engine.scheduleNotification(
      'PAYMENT_REQUIRED',
      order.clientId,
      order.id,
      order.language || 'pl',
      {
        orderNumber: order.number,
        projectName: order.projectName,
        cost: order.totalCost,
        currency: order.currency,
        deadline: order.paymentDeadline,
      }
    );
  }
});
```

### 2. Mark as acted when user pays

```typescript
// When payment is received
paymentService.on('paymentReceived', async (payment) => {
  // Find all PAYMENT_REQUIRED notifications for this order
  const notifications = await getNotificationsByType(
    payment.orderId,
    'PAYMENT_REQUIRED'
  );

  // Mark all as acted (stops escalation)
  notifications.forEach((notification) => {
    engine.markAsActed(notification.id);
  });
});
```

### 3. Check quiet hours before custom send

```typescript
import { canSendNotification, DEFAULT_QUIET_HOURS } from './services/smartNotificationsEngine';

const notification = createNotification(...);

if (canSendNotification(notification, DEFAULT_QUIET_HOURS)) {
  await sendNotification(notification);
} else {
  // Schedule for later (after quiet hours)
  await scheduleForLater(notification);
}
```

---

## 🚢 Deployment Checklist

- [ ] Environment variables set
- [ ] Email templates tested
- [ ] Push notification credentials configured
- [ ] SMS provider API key (if using)
- [ ] Analytics tracking enabled
- [ ] Quiet hours default config confirmed
- [ ] Anti-spam rules tuned per environment
- [ ] Demo mode disabled in production
- [ ] Monitoring alerts set up
- [ ] User preferences migration (if needed)

---

## 📚 Documentation

- **Technical:** `/docs/notifications-engine.md`
- **Copywriting:** `/docs/copy-notifications-pl-en.md`
- **Event Catalog:** `/docs/event-catalog.md`
- **Demo:** `/?demo=notifications-engine`

---

## 🎯 Roadmap

- [ ] ML-based optimal send time (per user)
- [ ] A/B testing for copy variations
- [ ] WhatsApp integration
- [ ] Slack integration (PM/Admin)
- [ ] Voice call notifications (P0 last resort)
- [ ] Per-event-type preferences
- [ ] Custom escalation timers per project

---

## ✅ Implementation Status

**Status:** ✅ **COMPLETE**  
**Version:** 1.0.0  
**Date:** December 2024  

**Completed:**
- ✅ Core engine (SmartNotificationsEngine)
- ✅ All UI components (Toast, Center, Settings, Preview)
- ✅ Event catalog (15+ events with P0/P1/P2)
- ✅ Escalation sequences (Nudge → Escalate → Rescue)
- ✅ Anti-spam rules (max 3/day, cooldown, bundling)
- ✅ Quiet hours (weekday/weekend, P0 bypass)
- ✅ Deep linking (all events)
- ✅ Premium copywriting PL/EN
- ✅ Demo page (interactive playground)
- ✅ Documentation (3 docs files)

**Ready for:**
- ✅ Integration testing
- ✅ User acceptance testing
- ✅ Production deployment

---

**Questions?** Zobacz `/docs/notifications-engine.md` lub uruchom demo: `/?demo=notifications-engine`

---

**Built with:** ❤️ by HITRO Engineering Team  
**License:** Proprietary  
**Contact:** dev@hitro.eu
