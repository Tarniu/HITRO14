# Notification Flow Diagrams

> **Wizualne przedstawienie jak działa Smart Notifications Engine**

---

## 📊 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      EVENT TRIGGERS                          │
│  (Order created, Task overdue, Brief missing, etc.)          │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              SmartNotificationsEngine.ts                     │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ createNotif  │→ │  Anti-Spam   │→ │ Quiet Hours  │      │
│  │              │  │   Checker    │  │   Checker    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Escalation  │  │   Routing    │  │ Deep Linking │      │
│  │  Sequence    │  │   Engine     │  │   Builder    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    NOTIFICATION QUEUE                        │
│                                                               │
│  [NUDGE (now)]  [ESCALATE (+2h)]  [RESCUE (+8h)]            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                   CHANNEL DISPATCHER                         │
│                                                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ IN_APP   │  │  EMAIL   │  │   PUSH   │  │   SMS    │   │
│  │  Toast   │  │  Service │  │  Service │  │  Service │   │
│  │  Center  │  │          │  │          │  │  (P0)    │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                        USER                                  │
│                                                               │
│  Views → Opens → Clicks → ACTS → [STOP ESCALATION]          │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Escalation Sequence Flow

```
EVENT: PAYMENT_REQUIRED
Priority: P0
User: client-123
Project: project-456

                    ┌──────────────────────┐
                    │   Event Triggered    │
                    │  (Order unpaid)      │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │  Create Notification │
                    │  type: PAYMENT_REQ   │
                    │  priority: P0        │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │  Check Anti-Spam     │
                    │  ✅ Can send (P0)    │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │  Check Quiet Hours   │
                    │  ✅ Bypass (P0)      │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │ Build Escalation Seq │
                    └──────────┬───────────┘
                               │
                ┌──────────────┴──────────────┐
                │                             │
                ▼                             ▼
     ┌──────────────────┐         ┌──────────────────┐
     │  NUDGE (T+0h)    │         │ ESCALATE (T+2h)  │
     │                  │         │                  │
     │ "Opłać teraz"    │         │ "To pilne -      │
     │                  │         │  opłać teraz"    │
     │ Channels:        │         │                  │
     │ - IN_APP         │         │ Channels:        │
     │ - EMAIL          │         │ - IN_APP         │
     │                  │         │ - EMAIL          │
     └────────┬─────────┘         │ - PUSH           │
              │                   └────────┬─────────┘
              │                            │
              │                            │
              │                            ▼
              │                   ┌──────────────────┐
              │                   │  RESCUE (T+8h)   │
              │                   │                  │
              │                   │ "Możemy pomóc:   │
              │                   │  • Zmień termin  │
              │                   │  • Kontakt PM"   │
              │                   │                  │
              │                   │ Channels:        │
              │                   │ - IN_APP         │
              │                   │ - EMAIL          │
              │                   │ - PUSH           │
              │                   │ - SMS (if < 12h) │
              │                   └────────┬─────────┘
              │                            │
              └────────────┬───────────────┘
                           │
                           ▼
                  ┌─────────────────┐
                  │   User Action   │
                  │   (Pays order)  │
                  └────────┬────────┘
                           │
                           ▼
                  ┌─────────────────┐
                  │ markAsActed()   │
                  │                 │
                  │ → STOP all      │
                  │   pending in    │
                  │   sequence      │
                  └─────────────────┘
```

---

## 🛡️ Anti-Spam Decision Tree

```
New Notification Request
         │
         ▼
    ┌─────────┐
    │ P0?     │───Yes──→ [ALLOW] (P0 bypasses anti-spam)
    └────┬────┘
         │ No
         ▼
    ┌──────────────────────┐
    │ Count notifications  │
    │ today for this user  │
    │ & project (non-P0)   │
    └────┬─────────────────┘
         │
         ▼
    ┌─────────┐
    │ >= 3?   │───Yes──→ [SUPPRESS] (Max daily limit)
    └────┬────┘
         │ No
         ▼
    ┌──────────────────────┐
    │ Check last same-type │
    │ notification time    │
    └────┬─────────────────┘
         │
         ▼
    ┌─────────┐
    │ < 2h?   │───Yes──→ [SUPPRESS] (Cooldown active)
    └────┬────┘
         │ No
         ▼
    ┌──────────────────────┐
    │ Part of escalation?  │
    └────┬─────────────────┘
         │
         ▼
    ┌─────────┐
    │ Acted?  │───Yes──→ [SUPPRESS] (User already acted)
    └────┬────┘
         │ No
         ▼
    ┌──────────┐
    │ Snoozed? │───Yes──→ [SUPPRESS] (User snoozed)
    └────┬─────┘
         │ No
         ▼
    ┌─────────┐
    │ [ALLOW] │ Send notification
    └─────────┘
```

---

## 🌙 Quiet Hours Decision Tree

```
Notification Ready to Send
         │
         ▼
    ┌──────────────┐
    │ Quiet Hours  │
    │ enabled?     │
    └────┬─────────┘
         │
         ▼
    ┌─────────┐
    │ NO      │───→ [SEND IMMEDIATELY]
    └─────────┘
         │ YES
         ▼
    ┌─────────┐
    │ P0?     │───Yes──→ [SEND] (P0 bypasses quiet hours)
    └────┬────┘
         │ No
         ▼
    ┌──────────────────┐
    │ Get current time │
    │ (Europe/Warsaw)  │
    └────┬─────────────┘
         │
         ▼
    ┌─────────┐
    │Weekend? │
    └────┬────┘
         │
    ┌────┴──────────┐
    │               │
    ▼               ▼
┌────────┐    ┌────────────┐
│ YES    │    │ NO         │
└───┬────┘    └────┬───────┘
    │              │
    ▼              ▼
┌───────────────┐  ┌──────────────┐
│ Weekend Mode  │  │ Is it between│
│ setting?      │  │ 20:30-08:00? │
└───┬───────────┘  └────┬─────────┘
    │                   │
    ▼                   ▼
┌──────────┐       ┌─────────┐
│QUIET_ALL │─Yes─→ │  YES    │─→ [SUPPRESS or DIGEST]
│_DAY?     │       └─────────┘
└────┬─────┘             │ No
     │ No                ▼
     ▼              [SEND IMMEDIATELY]
[SEND IMMEDIATELY]
```

---

## 📨 Channel Selection Logic

```
Notification Created
         │
         ▼
    ┌────────────┐
    │ Get config │
    │ for event  │
    │ type       │
    └────┬───────┘
         │
         ▼
┌────────────────────┐
│ defaultChannels:   │
│ [IN_APP, EMAIL]    │
└────────┬───────────┘
         │
         ▼
    ┌─────────────┐
    │ Escalation  │
    │ level?      │
    └────┬────────┘
         │
    ┌────┴──────────────┐
    │                   │
    ▼                   ▼
┌────────┐        ┌──────────┐
│ NUDGE  │        │ ESCALATE │─→ Add PUSH
└────────┘        └──────────┘
    │                   │
    │                   ▼
    │             ┌──────────┐
    │             │ RESCUE   │─→ Add PUSH
    │             └────┬─────┘
    │                  │
    │                  ▼
    │             ┌─────────┐
    │             │ P0 AND  │
    │             │deadline │─Yes─→ Add SMS
    │             │< 12h?   │
    │             └─────────┘
    │                  │ No
    └──────────┬───────┘
               │
               ▼
         ┌──────────┐
         │ Check    │
         │ user     │
         │ prefs    │
         └────┬─────┘
              │
              ▼
         ┌──────────┐
         │ FINAL    │
         │ CHANNELS │
         │ LIST     │
         └──────────┘
```

---

## 🎯 User Journey: Payment Required

```
┌──────────────────────────────────────────────────────────┐
│                    T+0h (NUDGE)                          │
└──────────────────────────────────────────────────────────┘

CLIENT SEES:
┌─────────────────────────────────────┐
│ 💳 Płatność wymagana                │
│                                     │
│ Opłać zamówienie, aby zespół       │
│ mógł wystartować.                   │
│                                     │
│ [Opłać teraz]  [Za 1h]              │
│                                     │
│ ~2 min                              │
└─────────────────────────────────────┘

USER ACTIONS:
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│ Clicks "Opłać"  │  │ Clicks "Za 1h"  │  │ Ignores         │
│ → Pays          │  │ → Snooze        │  │                 │
└────────┬────────┘  └────────┬────────┘  └────────┬────────┘
         │                    │                     │
         ▼                    ▼                     │
    [ACTED]              [SNOOZED]                  │
         │                    │                     │
         └────────────┬───────┘                     │
                      │                             │
                      ▼                             │
              [STOP ESCALATION]                     │
                                                    │
                                                    ▼
┌──────────────────────────────────────────────────────────┐
│                  T+2h (ESCALATE)                         │
└──────────────────────────────────────────────────────────┘

CLIENT SEES (if not acted):
┌─────────────────────────────────────┐
│ 🔥 Pilne: płatność wymagana         │
│                                     │
│ Opłać zamówienie, aby zespół       │
│ mógł wystartować. To pilne –       │
│ produkcja czeka na płatność.       │
│ Każdy dzień opóźnienia przesuwa    │
│ termin dostawy.                     │
│                                     │
│ [Opłać teraz]  [Skontaktuj PM]      │
└─────────────────────────────────────┘

+ PUSH notification on mobile

USER ACTIONS:
Same as above
                                                    │
                                                    ▼
┌──────────────────────────────────────────────────────────┐
│                  T+8h (RESCUE)                           │
└──────────────────────────────────────────────────────────┘

CLIENT SEES (if still not acted):
┌─────────────────────────────────────┐
│ 🆘 Projekt czeka na płatność        │
│                                     │
│ Opłać zamówienie lub wybierz       │
│ jedną z opcji pomocy:               │
│                                     │
│ [Opłać teraz]                       │
│ [Zmień termin (+3 dni)]             │
│ [Skontaktuj z opiekunem]            │
└─────────────────────────────────────┘

+ PUSH notification
+ SMS (if deadline < 12h):
  "HITRO: Płatność wymagana. Opłać
   zamówienie - zespół czeka.
   https://hit.ro/p/abc123"

PM/ADMIN SEES:
┌─────────────────────────────────────┐
│ 📊 Client unresponsive              │
│                                     │
│ Project XYZ awaits payment (8h).    │
│ Deadline in 3 days.                 │
│                                     │
│ [View Playbook]                     │
│                                     │
│ Suggested actions:                  │
│ • Proceed with payment plan         │
│ • Reschedule delivery               │
│ • Contact client (emergency call)   │
└─────────────────────────────────────┘
```

---

## 🔁 State Transitions

```
PENDING
   │
   ▼
SENT ─────────────────┐
   │                  │
   ▼                  │
DELIVERED             │
   │                  │
   ▼                  │
OPENED                │
   │                  │
   ▼                  │
CLICKED               │
   │                  │
   ▼                  │
ACTED ←───────────────┘
   │
   └─→ [STOP ESCALATION]


Alternative paths:

PENDING → SUPPRESSED (anti-spam / quiet hours)
PENDING → SNOOZED (user clicked snooze)
SENT → SNOOZED (user snoozed after seeing)
```

---

## 📊 Priority Matrix

```
                    CRITICAL ←──────────→ INFO
                        
P0: Critical        ┌─────────────────────┐
(Payment, Legal,    │ • Send immediately  │
Rush, Overdue)      │ • Bypass quiet hrs  │
                    │ • NUDGE → ESCALATE  │
                    │   → RESCUE          │
                    │ • SMS if urgent     │
                    └─────────────────────┘
                              ▲
                              │
                              │
P1: Important       ┌─────────────────────┐
(Approval, Brief,   │ • Send immediately  │
Assets, Feedback)   │ • Respect quiet hrs │
                    │ • NUDGE → ESCALATE  │
                    │   → RESCUE          │
                    │ • No SMS            │
                    └─────────────────────┘
                              ▲
                              │
                              │
P2: Info            ┌─────────────────────┐
(Updates,           │ • Bundle in digest  │
Progress, FYI)      │ • Send once daily   │
                    │ • No escalation     │
                    │ • No PUSH/SMS       │
                    └─────────────────────┘
```

---

## 🎨 UI Component Hierarchy

```
App.tsx
  │
  ├─ NotificationBell (header)
  │    └─ Badge (unread count)
  │
  ├─ ToastQueue (floating, top-right)
  │    └─ NotificationToast (max 1 visible)
  │         ├─ Title
  │         ├─ Message
  │         ├─ CTA Button
  │         ├─ Snooze Button
  │         └─ Dismiss Button
  │
  ├─ NotificationCenterEnhanced (modal/drawer)
  │    ├─ Tabs
  │    │    ├─ All
  │    │    ├─ Action Required
  │    │    ├─ Updates
  │    │    ├─ Payments
  │    │    └─ Legal
  │    │
  │    ├─ Filters
  │    │    ├─ Project
  │    │    ├─ Status (unread/read/all)
  │    │    └─ Priority (P0/P1/P2)
  │    │
  │    └─ NotificationList
  │         └─ NotificationItem (multiple)
  │              ├─ Icon
  │              ├─ Title
  │              ├─ Message
  │              ├─ "Why it matters"
  │              ├─ CTA Button
  │              ├─ Time ago
  │              └─ Escalation badge
  │
  └─ UserSettings
       └─ QuietHoursSettings
            ├─ Enable toggle
            ├─ Weekday hours picker
            ├─ Weekend mode selector
            ├─ P0 bypass toggle
            ├─ Digest mode toggle
            └─ Channel preferences
                 ├─ IN_APP (always on)
                 ├─ EMAIL toggle
                 ├─ PUSH toggle
                 └─ SMS toggle
```

---

**Last updated:** December 2024  
**Version:** 1.0.0
