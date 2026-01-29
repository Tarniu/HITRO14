# Event Catalog - Smart Notifications Engine

> **Kompletna tabela mapowania eventów na notyfikacje**
> 
> Priority • Escalation • Routing • Channels • Deep Links

---

## 📊 Quick Reference Table

| Event | Priority | Escalation | Client | Talent | PM | Admin | Channels | Deep Link |
|-------|----------|------------|--------|--------|----|----|----------|-----------|
| PAYMENT_REQUIRED | P0 | 0h→2h→8h | ✅ | ❌ | ❌ | ✅ | IN_APP, EMAIL, PUSH | /project/:id/payments?payNow=true |
| RIGHTS_LICENSE_PAYMENT_REQUIRED | P0 | 0h→2h→8h | ✅ | ❌ | ✅ | ✅ | IN_APP, EMAIL, PUSH | /project/:id/licensing?payNow=true |
| RUSH_DETECTED | P0 | 0h→2h→8h | ✅ | ❌ | ✅ | ✅ | IN_APP, EMAIL, PUSH | /wizard/step/9?resolve=rush |
| ADDITIONAL_COST_PROPOSED | P0 | 0h→2h→8h | ✅ | ❌ | ✅ | ✅ | IN_APP, EMAIL, PUSH | /project/:id/finances?tab=additional-costs |
| BRIEF_REQUIRED | P1 | 0h→24h→48h | ✅ | ❌ | ✅ | ✅ | IN_APP, EMAIL | /project/:id/brief?focus=missing |
| ASSET_MISSING_BLOCKER | P1 | 0h→24h→48h | ✅ | ❌ | ✅ | ✅ | IN_APP, EMAIL | /project/:id/brief?section=assets |
| TASK_APPROVAL_REQUIRED | P1 | 0h→24h→48h | ✅ | ❌ | ❌ | ✅ | IN_APP, EMAIL | /project/:id/review?taskId=:taskId |
| CREW_PROPOSED | P1 | nie | ✅ | ❌ | ❌ | ✅ | IN_APP, EMAIL | /project/:id/team |
| CONSULTATION_BOOKED | P2 | nie | ✅ | ❌ | ❌ | ✅ | IN_APP, EMAIL | /project/:id/consultation |
| CONSULTATION_NO_SHOW | P1 | nie | ✅ | ❌ | ✅ | ✅ | IN_APP, EMAIL | /project/:id/consultation?reschedule=true&prepaid=60 |
| CLIENT_UNRESPONSIVE | P1 | nie | ❌ | ❌ | ✅ | ✅ | IN_APP, EMAIL | /admin/playbooks/client-unresponsive |
| TASK_ASSIGNED | P1 | nie | ❌ | ✅ | ❌ | ✅ | IN_APP, EMAIL | /tasks/:taskId |
| TASK_DUE_SOON | P1 | 0h→24h | ✅ | ✅ | ❌ | ✅ | IN_APP, EMAIL | /tasks/:taskId |
| TASK_OVERDUE | P0 | 0h→2h→8h | ✅ | ✅ | ✅ | ✅ | IN_APP, EMAIL, PUSH | /tasks/:taskId |
| MILESTONE_REACHED | P2 | nie | ✅ | ❌ | ❌ | ✅ | IN_APP | /project/:id/timeline |
| PROJECT_STARTED | P2 | nie | ✅ | ✅ | ✅ | ✅ | IN_APP | /project/:id |

---

## 🔥 P0 Critical Events

### PAYMENT_REQUIRED

**Trigger:** Order created but not paid  
**Priority:** P0  
**Escalation:** NUDGE (0h) → ESCALATE (2h) → RESCUE (8h)  
**SMS:** Yes, if deadline < 12h  

**Routing:**
- ✅ Client (decision maker)
- ✅ Admin (monitoring)

**Channels:**
- Nudge: IN_APP + EMAIL
- Escalate: + PUSH
- Rescue: + SMS (if deadline critical)

**Deep Link:** `/project/{projectId}/payments?payNow=true`

**CTA:**
- Nudge: "Opłać teraz"
- Escalate: "Opłać teraz"
- Rescue: "Opłać teraz" lub "Zmień termin"

**Metadata:**
```typescript
{
  orderId: string;
  projectName: string;
  cost: number;
  currency: string;
  deadline: string;
}
```

---

### RIGHTS_LICENSE_PAYMENT_REQUIRED

**Trigger:** Actor assignment requires license payment  
**Priority:** P0  
**Escalation:** NUDGE (0h) → ESCALATE (2h) → RESCUE (8h)  
**SMS:** Yes, if deadline < 12h  

**Routing:**
- ✅ Client (decision maker)
- ✅ PM (needs to know about blocker)
- ✅ Admin (monitoring)

**Deep Link:** `/project/{projectId}/licensing?payNow=true`

**CTA:**
- "Opłać licencję"

**Metadata:**
```typescript
{
  actorNames: string[];
  licenseCost: number;
  currency: string;
  deadline: string;
}
```

---

### RUSH_DETECTED

**Trigger:** Timeline calculation shows rush needed  
**Priority:** P0  
**Escalation:** NUDGE (0h) → ESCALATE (2h) → RESCUE (8h)  
**SMS:** No (user needs to see options, not just click)  

**Routing:**
- ✅ Client (decision maker)
- ✅ PM (needs to prepare rush crew)
- ✅ Admin (monitoring)

**Deep Link:** `/wizard/step/9?resolve=rush`

**CTA:**
- Nudge: "Wybierz opcję"
- Rescue: "Zmień termin" lub "Zatwierdź rush"

**Metadata:**
```typescript
{
  currentDeadline: string;
  standardDeadline: string;
  rushCostIncrease: number; // 30
  suggestedReschedule: string; // +3 days
}
```

---

### ADDITIONAL_COST_PROPOSED

**Trigger:** PM/Talent proposes additional cost (scope change, etc)  
**Priority:** P0 (requires financial decision)  
**Escalation:** NUDGE (0h) → ESCALATE (2h) → RESCUE (8h)  
**SMS:** Yes, if deadline < 24h  

**Routing:**
- ✅ Client (decision maker)
- ✅ PM (proposed the cost, needs response)
- ✅ Admin (monitoring)

**Deep Link:** `/project/{projectId}/finances?tab=additional-costs&costId={costId}`

**CTA:**
- "Przejrzyj" → pokazuje Approve/Reject buttons

**Metadata:**
```typescript
{
  costAmount: number;
  currency: string;
  reason: string;
  proposedBy: string; // PM name
  deadline: string;
}
```

---

## ⚠️ P1 Important Events

### BRIEF_REQUIRED

**Trigger:** Brief incomplete, blocking production planning  
**Priority:** P1  
**Escalation:** NUDGE (0h) → ESCALATE (24h) → RESCUE (48h)  

**Routing:**
- ✅ Client (needs to complete)
- ✅ PM (can help)
- ✅ Admin (monitoring)

**Deep Link:** `/project/{projectId}/brief?focus=missing`

**CTA:**
- Nudge: "Uzupełnij brief"
- Escalate: "Uzupełnij brief" + "Umów konsultację"
- Rescue: "Umów konsultację (gratis)"

**Metadata:**
```typescript
{
  missingFields: string[]; // ['targetAudience', 'tone', 'references']
  missingCount: number; // 3
}
```

---

### ASSET_MISSING_BLOCKER

**Trigger:** Required assets not uploaded, blocking task  
**Priority:** P1  
**Escalation:** NUDGE (0h) → ESCALATE (24h) → RESCUE (48h)  

**Routing:**
- ✅ Client (has the assets)
- ✅ PM (can help acquire)
- ✅ Admin (monitoring)

**Deep Link:** `/project/{projectId}/brief?section=assets`

**CTA:**
- "Dodaj pliki"

**Metadata:**
```typescript
{
  missingAssets: string; // "logo.svg, brand-guidelines.pdf"
  blockedTasks: string[]; // ['Editing', 'Color Grading']
  daysUntilDeadline: number;
}
```

---

### TASK_APPROVAL_REQUIRED

**Trigger:** Task completed by talent, waiting for client approval  
**Priority:** P1  
**Escalation:** NUDGE (0h) → ESCALATE (24h) → RESCUE (48h)  

**Routing:**
- ✅ Client (needs to review)
- ✅ Admin (monitoring)

**Deep Link:** `/project/{projectId}/review?taskId={taskId}`

**CTA:**
- Nudge: "Zatwierdź"
- Rescue: "Zatwierdź i kontynuuj" (proceed without full feedback)

**Metadata:**
```typescript
{
  taskId: string;
  taskName: string;
  talentName: string;
  completedAt: string;
  nextTaskBlocked: boolean;
}
```

---

### CREW_PROPOSED

**Trigger:** PM assigns crew, client review before start  
**Priority:** P1  
**Escalation:** None (FYI, but important to review)  

**Routing:**
- ✅ Client (review proposed crew)
- ✅ Admin (monitoring)

**Deep Link:** `/project/{projectId}/team`

**CTA:**
- "Zobacz ekipę"

**Metadata:**
```typescript
{
  crewMembers: Array<{
    name: string;
    role: string;
    avatarUrl: string;
  }>;
  projectStartDate: string;
}
```

---

### CONSULTATION_NO_SHOW

**Trigger:** Client didn't show up for booked consultation  
**Priority:** P1  
**Escalation:** None (but needs rescheduling)  

**Routing:**
- ✅ Client (needs to reschedule)
- ✅ PM (was waiting)
- ✅ Admin (tracking no-shows)

**Deep Link:** `/project/{projectId}/consultation?reschedule=true&prepaid=60`

**CTA:**
- "Umów termin"

**Metadata:**
```typescript
{
  consultationType: string; // "Brand Strategy"
  scheduledTime: string;
  duration: number; // 60 min
  isPrepaid: boolean; // true
}
```

---

## 📘 P2 Info Events

### CONSULTATION_BOOKED

**Trigger:** Client successfully booked consultation  
**Priority:** P2  
**Escalation:** None  
**Reminders:** 24h before, 1h before (separate notifications)  

**Routing:**
- ✅ Client (confirmation)
- ✅ Admin (calendar)

**Deep Link:** `/project/{projectId}/consultation`

**CTA:**
- "Zobacz szczegóły"

---

### MILESTONE_REACHED

**Trigger:** Project reaches major milestone  
**Priority:** P2  
**Escalation:** None  

**Routing:**
- ✅ Client (celebration!)
- ✅ Admin (tracking)

**Deep Link:** `/project/{projectId}/timeline`

**CTA:**
- "Zobacz postęp"

---

### PROJECT_STARTED

**Trigger:** All requirements met, production starts  
**Priority:** P2  
**Escalation:** None  

**Routing:**
- ✅ Client (FYI)
- ✅ Talent (FYI)
- ✅ PM (FYI)
- ✅ Admin (monitoring)

**Deep Link:** `/project/{projectId}`

**CTA:**
- "Otwórz projekt"

---

## 🔒 Internal Events (PM/Admin only)

### CLIENT_UNRESPONSIVE

**Trigger:** Client hasn't responded for 48h, deadline approaching  
**Priority:** P1 (or P0 if deadline < 48h)  
**Escalation:** None (internal, PM takes action)  

**Routing:**
- ❌ Client (not yet - rescue will ping them)
- ✅ PM (needs playbook)
- ✅ Admin (monitoring)

**Deep Link:** `/admin/playbooks/client-unresponsive?projectId={projectId}`

**CTA (for PM):**
- "Zobacz playbook"

**Playbook options:**
1. Proceed without remaining feedback (require explicit confirmation)
2. Reschedule (+N days)
3. Reduce scope (cut non-critical items)
4. Emergency call (last resort)

**Rescue notification to client:**
After PM attempts, send rescue to client:
- Title: "Ostatnia szansa na feedback"
- CTA: "Potwierdź kontynuację" lub "Poczekajcie, dodam feedback"

---

## 🔗 Deep Link Patterns

### Base Structure

```
/{section}/{projectId}/{subsection}?{params}
```

### Common Patterns

**Payment:**
```
/project/:projectId/payments?payNow=true
/project/:projectId/licensing?payNow=true
```

**Brief & Assets:**
```
/project/:projectId/brief?focus=missing
/project/:projectId/brief?section=assets
```

**Review & Approval:**
```
/project/:projectId/review?taskId=:taskId
/project/:projectId/finances?tab=additional-costs&costId=:costId
```

**Team & Crew:**
```
/project/:projectId/team
```

**Consultation:**
```
/project/:projectId/consultation
/project/:projectId/consultation?reschedule=true&prepaid=60
```

**Wizard:**
```
/wizard/step/:stepNumber?resolve=:issue
/wizard/step/9?resolve=rush
```

**Admin:**
```
/admin/playbooks/:playbookType?projectId=:projectId
```

---

## 📧 Channel Strategy

### IN_APP (zawsze włączone)

**Used for:** ALL notifications  
**Format:** Toast + Notification Center inbox  
**Retention:** 30 days  

### EMAIL

**Used for:** P0, P1 (not P2 unless digest)  
**Format:** Professional HTML email  
**Unsubscribe:** Available (except P0)  
**Digest:** P2 bundled, sent at 17:30  

### PUSH (mobile)

**Used for:** P0, escalated P1  
**Format:** System notification (iOS/Android)  
**Requires:** User permission  
**Character limit:** ~160 chars  

### SMS

**Used for:** P0 only, deadline critical  
**Trigger conditions:**
- P0 priority
- Deadline < 12h
- No response to previous channels
**Character limit:** 160 chars  
**Cost:** High - use sparingly  
**Format:** Always include short link  

---

## 🎯 Event Metadata Schema

### Common Fields (all events)

```typescript
{
  // Core
  orderId: string;
  projectId: string;
  projectName: string;
  
  // Timing
  createdAt: string;
  deadline?: string;
  daysUntilDeadline?: number;
  
  // User
  recipientUserId: string;
  recipientName: string;
  recipientEmail: string;
  
  // Cost (if applicable)
  cost?: number;
  currency?: string;
}
```

### Event-Specific Fields

**PAYMENT_REQUIRED:**
```typescript
{
  paymentMethod?: 'card' | 'transfer' | 'invoice';
  invoiceUrl?: string;
}
```

**RUSH_DETECTED:**
```typescript
{
  currentDeadline: string;
  standardDeadline: string;
  rushCostIncrease: number;
  suggestedReschedule: string;
}
```

**BRIEF_REQUIRED:**
```typescript
{
  missingFields: string[];
  missingCount: number;
  briefCompletionPercent: number;
}
```

**ASSET_MISSING_BLOCKER:**
```typescript
{
  missingAssets: string;
  blockedTasks: string[];
  assetTypes: string[]; // ['image', 'video', 'document']
}
```

**TASK_APPROVAL_REQUIRED:**
```typescript
{
  taskId: string;
  taskName: string;
  talentName: string;
  talentAvatar: string;
  completedAt: string;
  deliverableUrl?: string;
}
```

---

## 🔄 Event Lifecycle

```
┌─────────────┐
│   TRIGGER   │ Event occurs in system
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   CREATE    │ createNotification(type, user, project, metadata)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ ANTI-SPAM   │ checkAntiSpam() → canSend: true/false
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ QUIET HOURS │ canSendNotification() → respect quiet hours
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ ESCALATION  │ buildEscalationSequence() → [NUDGE, ESCALATE, RESCUE]
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   SEND      │ Dispatch to channels (IN_APP, EMAIL, PUSH, SMS)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   TRACK     │ state: SENT → DELIVERED → OPENED → CLICKED → ACTED
└─────────────┘
```

---

## 📊 Analytics Events

Track each notification:

```typescript
analytics.track('notification_sent', {
  notificationId: string;
  type: NotificationType;
  priority: NotificationPriority;
  escalationLevel?: EscalationLevel;
  channels: NotificationChannel[];
  recipientUserId: string;
  projectId: string;
});

analytics.track('notification_opened', {
  notificationId: string;
  channel: NotificationChannel;
  timeToOpen: number; // seconds
});

analytics.track('notification_clicked', {
  notificationId: string;
  ctaLabel: string;
  deepLink: string;
});

analytics.track('notification_acted', {
  notificationId: string;
  actionTaken: string;
  timeToAction: number; // seconds
});

analytics.track('notification_snoozed', {
  notificationId: string;
  snoozeDuration: number; // minutes
});

analytics.track('notification_suppressed', {
  notificationId: string;
  reason: 'ANTI_SPAM' | 'QUIET_HOURS' | 'ESCALATION_STOPPED';
});
```

---

## 🎨 UI/UX Guidelines

### Toast Positioning
- Top-right corner
- Max 1 visible at a time
- Queue additional toasts
- Auto-dismiss after 5s (P2) or 10s (P1/P0)
- User can dismiss manually
- User can snooze (P1/P2 only)

### Notification Center
- Bell icon in header (with badge count)
- Tabs: All / Action Required / Updates / Payments / Legal
- Filters: Project, Status, Priority, Date
- Mark as read on click
- "Mark all as read" batch action
- Infinite scroll with pagination

### Email Layout
- Mobile-responsive
- Plain text fallback
- Logo at top
- Clear hierarchy (title → body → CTA)
- Footer with unsubscribe
- No images in critical path (CTA must work without images)

---

**Last updated:** December 2024  
**Version:** 1.0.0  
**Maintained by:** HITRO Engineering Team
