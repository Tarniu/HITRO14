# Smart Notifications Engine

> **System inteligentnych notyfikacji dla HITRO**
> 
> Nudge → Escalate → Rescue • Anti-spam • Quiet Hours • Premium Concierge Copy

---

## 📋 Spis treści

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Priorytety & Escalation](#priorytety--escalation)
4. [Anti-Spam Rules](#anti-spam-rules)
5. [Quiet Hours](#quiet-hours)
6. [Routing & Permissions](#routing--permissions)
7. [Deep Linking](#deep-linking)
8. [Event Catalog](#event-catalog)
9. [Kanały dostarczenia](#kanały-dostarczenia)
10. [API Reference](#api-reference)
11. [Przykłady użycia](#przykłady-użycia)

---

## Overview

Smart Notifications Engine to kompletny system notyfikacji dla HITRO, zaprojektowany aby:

- **Pchać projekt do przodu** - każda notyfikacja ma jasny CTA i cel
- **Nie męczyć użytkowników** - zaawansowane anti-spam rules
- **Być pomocny, nie stresujący** - premium concierge tone, zero dark patterns
- **Respektować prywatność** - quiet hours, digest mode, kontrola kanałów

### Kluczowe cechy

✅ **Sekwencja Nudge → Escalate → Rescue** - inteligentna eskalacja z automatycznym stopowaniem  
✅ **Anti-spam rules** - max 3/dzień, cooldown 2h, bundling  
✅ **Quiet hours** - respektowanie czasu pracy użytkownika  
✅ **Role-based routing** - client, talent, PM, admin dostają tylko to co potrzebują  
✅ **Deep linking** - 1-click do właściwej akcji  
✅ **Multi-channel** - in-app, email, push, SMS  
✅ **Premium copywriting** - PL/EN, concierge tone  

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                 SmartNotificationsEngine                     │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Anti-Spam   │  │ Quiet Hours  │  │   Routing    │      │
│  │    Rules     │  │   Enforcer   │  │    Engine    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Escalation  │  │   Bundling   │  │ Deep Linking │      │
│  │   Sequence   │  │    Logic     │  │   Builder    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │        Notification Channels          │
        ├───────────────────────────────────────┤
        │  IN_APP  │  EMAIL  │  PUSH  │  SMS   │
        └───────────────────────────────────────┘
```

### Komponenty

**Backend (Services)**
- `/services/smartNotificationsEngine.ts` - główny orchestrator
- `/services/notificationScheduler.ts` - timing & scheduling
- `/services/emailService.ts` - email delivery
- `/services/pushNotificationService.ts` - mobile push
- `/services/smsService.ts` - SMS delivery

**Frontend (UI)**
- `/components/notifications/NotificationToast.tsx` - in-app toasts
- `/components/notifications/NotificationCenterEnhanced.tsx` - inbox
- `/components/notifications/QuietHoursSettings.tsx` - user preferences
- `/components/notifications/NotificationPreviewModal.tsx` - admin preview

**Types & Config**
- `/types/notifications.ts` - typy, priorytety, konfiguracja eventów

---

## Priorytety & Escalation

### Priorytety

| Priorytet | Opis | Przykłady | Quiet Hours | SMS |
|-----------|------|-----------|-------------|-----|
| **P0** | Critical | Płatności, Legal, Rush deadline | Może ominąć | Tak (jeśli deadline < 12h) |
| **P1** | Important | Approval, Brief missing, Assets | Respektuje | Nie |
| **P2** | Info | Updates, Progress, FYI | Bundle w digest | Nie |

### Escalation Sequence

Każde powiadomienie z `enableEscalation: true` przechodzi przez sekwencję:

**NUDGE** (miękki, przyjazny)
- Cel: szybkie wykonanie 15-60s
- Kanały: in-app + email (opcjonalnie push)
- Ton: "Proszę o...", "Potrzebujemy..."

**ESCALATE** (gdy brak reakcji)
- Po X godzinach (zależnie od priorytetu)
- Dodaje "dlaczego teraz" + konsekwencja
- Kanały: + push, może dodać CC do Decision Maker

**RESCUE** (gdy ryzyko terminu / blokada)
- Propozycja 1-klik rozwiązań
- Przykłady: reschedule, scope cut, mentor, "proceed without feedback"
- Kanały: + SMS (tylko P0)
- Ping do PM/Admin

### Timery eskalacji

```typescript
P0 Critical:
  Nudge:    natychmiast
  Escalate: po 2h
  Rescue:   po 8h LUB gdy deadline < 24h
  SMS:      jeśli deadline < 12h

P1 Important:
  Nudge:    natychmiast
  Escalate: po 24h
  Rescue:   po 48h LUB gdy deadline < 72h
  SMS:      nie

P2 Info:
  Digest:   1x dziennie o 17:30
  Eskalacja: nie
```

### Stop Escalation Rules

Sekwencja eskalacji **zatrzymuje się natychmiast** gdy:

1. ✅ User wykonał akcję (`state: ACTED`)
2. 😴 User kliknął "Snooze"
3. ✅ Akcja została wykonana przez innego członka zespołu
4. 📅 Deadline został zmieniony/przesunięty

---

## Anti-Spam Rules

### Żelazne zasady

```typescript
const ANTI_SPAM_RULES = {
  maxNotificationsPerDay: 3,        // Max 3/dzień/user/projekt (bez P0)
  cooldownMinutes: 120,             // 2h cooldown dla tego samego eventu
  bundlingThreshold: 3,             // Jeśli 3 P2 w 30 min → bundle
  bundlingWindowMinutes: 30,        // Okno bundlingu
  stopEscalationOnAction: true,     // Stop gdy ACTED=true
  stopEscalationOnSnooze: true,     // Stop gdy user snooze
};
```

### Szczegóły

**Rule 1: Daily Limit**
- Max 3 notyfikacje/dzień/użytkownik/projekt
- **NIE licząc P0** (krytyczne zawsze przechodzą)
- Licznik resetuje się o północy (Europe/Warsaw)

**Rule 2: Cooldown**
- 120 min (2h) cooldown na powtórzenie tego samego eventu
- Dotyczy P1 i P2 (P0 może ominąć)
- Przykład: jeśli user dostał `BRIEF_REQUIRED` o 10:00, kolejne `BRIEF_REQUIRED` może dostać dopiero o 12:00

**Rule 3: Bundling**
- Jeśli 3 drobne P2 w 30 min → 1 zbiorcza notyfikacja
- Przykład: "3 nowe aktualizacje: • Task X completed • File uploaded • Comment added"

**Rule 4: Escalation Stop**
- Gdy user kliknie CTA lub "Snooze" → cała sekwencja eskalacji stop
- Automatyczne: gdy `state: ACTED` lub `state: SNOOZED`

**Rule 5: No Dark Patterns**
- Brak "straszenia" ("Your project will be cancelled!")
- Brak presji czasowej bez rzeczywistego powodu
- Ton zawsze concierge: pomocny, spokojny, profesjonalny

---

## Quiet Hours

### Domyślna konfiguracja

```typescript
const DEFAULT_QUIET_HOURS = {
  enabled: true,
  weekdayStart: '20:30',
  weekdayEnd: '08:00',
  weekendMode: 'QUIET_ALL_DAY',
  allowP0Always: true,
  digestMode: true,
  digestTime: '17:30',
};
```

### Reguły

**Dni robocze (Pon-Pt)**
- Quiet: 20:30 – 08:00
- P0: może przejść (jeśli `allowP0Always: true`)
- P1: blokowane
- P2: bundle w digest

**Weekendy (Sob-Ndz)**
- Tryb domyślny: `QUIET_ALL_DAY` (cały dzień cisza dla P2)
- P0: przechodzi
- P1: blokowane
- Można zmienić na `SAME_AS_WEEKDAY` lub `DISABLED`

**Digest Mode**
- P2 notyfikacje zbierane przez cały dzień
- Wysyłka o 17:30 (configurable)
- Format: "Dzienny przegląd projektów: 5 aktualizacji"

**Timezone**
- Domyślnie: `Europe/Warsaw`
- Quiet hours respektują timezone użytkownika
- Dostępność z user profile (`availability.workingHours`)

---

## Routing & Permissions

### Role-based Routing

```typescript
type NotificationRouting = {
  client: boolean;
  talent: boolean;
  pm: boolean;      // Production Manager
  admin: boolean;
};
```

### Event → Role mapping

| Event | Client | Talent | PM | Admin |
|-------|--------|--------|----|----|
| PAYMENT_REQUIRED | ✅ | ❌ | ❌ | ✅ |
| BRIEF_REQUIRED | ✅ | ❌ | ✅ | ✅ |
| TASK_APPROVAL_REQUIRED | ✅ | ❌ | ❌ | ✅ |
| CREW_PROPOSED | ✅ | ❌ | ❌ | ✅ |
| TASK_ASSIGNED | ❌ | ✅ | ❌ | ✅ |
| CLIENT_UNRESPONSIVE | ❌ | ❌ | ✅ | ✅ |
| ESCALATION_CREATED | ❌ | ❌ | ✅ | ✅ |

### RACI Matrix

**Client otrzymuje:**
- Payment, approvals, brief, assets, reschedule decisions
- **NIE otrzymuje:** wewnętrznych kar, "responsibility panel"

**Talent otrzymuje:**
- Assigned tasks, blockers, mentor suggestions, schedule changes
- **NIE otrzymuje:** płatności klienta (poza "projekt nieopłacony")

**PM / Admin otrzymuje:**
- Wszystko + alerts o ryzykach + brakach (crew, rental, legal)
- "Client unresponsive" + proponowane playbooki
- Rescue notifications z 1-klik rozwiązaniami

---

## Deep Linking

Każde powiadomienie ma automatyczny deep link do właściwej akcji.

### Format URL

```
/project/{projectId}/{section}?{params}
```

### Event → URL mapping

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

### Mobile Deep Links

Jeśli user jest w mobile app → deep link otwiera ekran wewnątrz aplikacji (nie webview).

Format mobile: `hitro://project/:id/:section?:params`

---

## Event Catalog

### Payment & Legal (P0)

**PAYMENT_REQUIRED**
- Priorytet: P0
- Eskalacja: 0h → 2h → 8h
- Routing: Client, Admin
- Copy PL: "Opłać zamówienie, aby zespół mógł wystartować"

**RIGHTS_LICENSE_PAYMENT_REQUIRED**
- Priorytet: P0
- Eskalacja: 0h → 2h → 8h
- Routing: Client, PM, Admin
- Copy PL: "Opłać licencję, aby aktorzy mogli rozpocząć pracę"

### Rush & Deadlines (P0)

**RUSH_DETECTED**
- Priorytet: P0
- Eskalacja: 0h → 2h → 8h
- Routing: Client, PM, Admin
- Copy PL: "Termin jest bardzo napięty. Wybierz: zmień termin lub zgłoś ekspres."

### Brief & Assets (P1)

**BRIEF_REQUIRED**
- Priorytet: P1
- Eskalacja: 0h → 24h → 48h
- Routing: Client, PM, Admin
- Copy PL: "Wypełnij 3 brakujące pola lub umów konsultację ze specjalistą"

**ASSET_MISSING_BLOCKER**
- Priorytet: P1
- Eskalacja: 0h → 24h → 48h
- Routing: Client, PM, Admin
- Copy PL: "Dodaj brakujące pliki: {missingAssets}"

### Approvals (P1)

**TASK_APPROVAL_REQUIRED**
- Priorytet: P1
- Eskalacja: 0h → 24h → 48h
- Routing: Client, Admin
- Copy PL: "Wykonawca czeka na Twoją akceptację: {taskName}"

**ADDITIONAL_COST_PROPOSED**
- Priorytet: P0 (wymaga decyzji finansowej)
- Eskalacja: 0h → 2h → 8h
- Routing: Client, PM, Admin
- Copy PL: "Zatwierdź lub odrzuć propozycję: {costAmount} {currency}"

### Team & Crew (P1)

**CREW_PROPOSED**
- Priorytet: P1
- Eskalacja: nie
- Routing: Client, Admin
- Copy PL: "Przejrzyj proponowanych wykonawców przed startem produkcji"

### Consultations (P1/P2)

**CONSULTATION_BOOKED**
- Priorytet: P2
- Eskalacja: nie
- Routing: Client, Admin

**CONSULTATION_NO_SHOW**
- Priorytet: P1
- Eskalacja: nie
- Routing: Client, PM, Admin
- Copy PL: "Umów nowy termin bez ponownej płatności (prepaid)"

### Internal (PM/Admin only)

**CLIENT_UNRESPONSIVE**
- Priorytet: P1 (lub P0 jeśli deadline < 48h)
- Routing: PM, Admin
- Rescue: playbook (proceed / reschedule / scope cut)

---

## Kanały dostarczenia

### IN_APP (zawsze włączone)

- Toast notifications (floating, max 1 na raz)
- Notification Center (inbox)
- Real-time updates
- Nie wymaga zgody użytkownika

### EMAIL

- Profesjonalny layout (logo, header, footer)
- Plain text fallback
- Unsubscribe link (z wyjątkiem P0)
- Respektuje quiet hours (poza P0)

### PUSH (mobile)

- iOS + Android
- Wymaga zgody użytkownika
- Limit 160 znaków
- Rich notifications z CTA buttons

### SMS (tylko P0)

- Tylko critical events
- Tylko jeśli deadline < 12h
- Max 160 znaków
- Zawsze z deep link skróconym (bit.ly)

---

## API Reference

### SmartNotificationsEngine

```typescript
class SmartNotificationsEngine {
  constructor(
    quietHoursConfig?: QuietHoursConfig,
    antiSpamConfig?: AntiSpamConfig
  );

  // Schedule notification (or sequence)
  scheduleNotification(
    type: NotificationType,
    recipientUserId: string,
    relatedProjectId: string,
    language: 'pl' | 'en',
    metadata?: Record<string, any>
  ): Notification[];

  // Mark as acted (stops escalation)
  markAsActed(notificationId: string): void;

  // Get pending notifications
  getPendingNotifications(userId: string): Notification[];

  // Get by priority
  getNotificationsByPriority(
    userId: string,
    priority: NotificationPriority
  ): Notification[];

  // Update configs
  updateQuietHours(config: QuietHoursConfig): void;
  updateAntiSpam(config: AntiSpamConfig): void;
}
```

### Helper Functions

```typescript
// Check if it's quiet hours
isQuietHours(config: QuietHoursConfig, timezone?: string): boolean;

// Can send notification (respects quiet hours)
canSendNotification(
  notification: Notification,
  quietHoursConfig: QuietHoursConfig
): boolean;

// Check anti-spam
checkAntiSpam(
  notification: Notification,
  recentNotifications: Notification[],
  config: AntiSpamConfig
): { canSend: boolean; reason?: string };

// Build escalation sequence
buildEscalationSequence(
  baseNotification: Notification,
  language: 'pl' | 'en'
): Notification[];

// Build deep link
buildDeepLink(notification: Notification): string;

// Create notification
createNotification(
  type: NotificationType,
  recipientUserId: string,
  relatedProjectId: string,
  language: 'pl' | 'en',
  metadata?: Record<string, any>
): Notification;
```

---

## Przykłady użycia

### 1. Schedule payment notification

```typescript
const engine = new SmartNotificationsEngine();

const sequence = engine.scheduleNotification(
  'PAYMENT_REQUIRED',
  'client-123',
  'project-456',
  'pl',
  {
    orderNumber: 'ORD-2024-001',
    projectName: 'Brand Campaign Q1',
    cost: 5000,
    currency: 'PLN',
  }
);

// Returns escalation sequence:
// [
//   { id: '...', escalationLevel: 'NUDGE', ... },
//   { id: '...', escalationLevel: 'ESCALATE', ... },
//   { id: '...', escalationLevel: 'RESCUE', ... }
// ]
```

### 2. Mark as acted (stop escalation)

```typescript
engine.markAsActed('notif-123-nudge');

// Cała sekwencja eskalacji zostaje zatrzymana
// ESCALATE i RESCUE notifications → state: SUPPRESSED
```

### 3. Check quiet hours

```typescript
const config: QuietHoursConfig = {
  enabled: true,
  weekdayStart: '20:30',
  weekdayEnd: '08:00',
  weekendMode: 'QUIET_ALL_DAY',
  allowP0Always: true,
  digestMode: true,
  digestTime: '17:30',
};

const isQuiet = isQuietHours(config, 'Europe/Warsaw');
// true jeśli teraz jest 21:00 w dni robocze
// lub weekend (jeśli weekendMode: QUIET_ALL_DAY)
```

### 4. Bundle P2 notifications

```typescript
const shouldBundle = shouldBundleNotifications(
  recentNotifications,
  DEFAULT_ANTI_SPAM
);

if (shouldBundle) {
  const bundled = bundleNotifications(recentNotifications, 'pl');
  // Returns single notification: "3 nowe aktualizacje"
}
```

### 5. Custom quiet hours per user

```typescript
// Get user's availability settings
const userAvailability = await getUserAvailability(userId);

const customQuietHours: QuietHoursConfig = {
  enabled: true,
  weekdayStart: userAvailability.workEndTime,
  weekdayEnd: userAvailability.workStartTime,
  weekendMode: userAvailability.worksWeekends ? 'DISABLED' : 'QUIET_ALL_DAY',
  allowP0Always: true,
  digestMode: true,
  digestTime: '17:30',
};

engine.updateQuietHours(customQuietHours);
```

---

## Testing

### Demo Page

Dostęp: `/?demo=notifications-engine`

Funkcje demo:
- ✅ Symulacja wszystkich typów notyfikacji
- ✅ Live preview w różnych kanałach (in-app, email, push, SMS)
- ✅ Test quiet hours
- ✅ Test anti-spam rules
- ✅ Test escalation sequences
- ✅ Stats & monitoring

### Unit Tests (TODO)

```bash
npm test services/smartNotificationsEngine.test.ts
```

---

## Deployment

### Environment Variables

```env
NOTIFICATIONS_QUIET_HOURS_ENABLED=true
NOTIFICATIONS_QUIET_HOURS_START=20:30
NOTIFICATIONS_QUIET_HOURS_END=08:00
NOTIFICATIONS_ANTI_SPAM_MAX_DAILY=3
NOTIFICATIONS_ANTI_SPAM_COOLDOWN_MINUTES=120
NOTIFICATIONS_DIGEST_TIME=17:30
NOTIFICATIONS_SMS_ENABLED=false  # Disable SMS in dev/staging
```

### Monitoring

Track w analytics:
- Notification sent count (by type, priority, channel)
- Escalation triggered count
- Anti-spam suppression count
- User action rate (clicked CTA / total sent)
- Snooze rate
- Quiet hours bypass count (P0 notifications)

---

## Roadmap

- [ ] ML-based optimal send time (per user)
- [ ] A/B testing for copy variations
- [ ] WhatsApp integration
- [ ] Slack integration (for PM/Admin)
- [ ] Voice call notifications (P0, last resort)
- [ ] Notification preferences per event type
- [ ] Custom escalation timers per project type

---

## Support

- 📧 Email: dev@hitro.eu
- 📚 Docs: `/docs/notifications-engine.md`
- 🎨 Copy: `/docs/copy-notifications-pl-en.md`
- 🗂️ Event Catalog: `/docs/event-catalog.md`

---

**Last updated:** December 2024  
**Version:** 1.0.0  
**Author:** HITRO Engineering Team
