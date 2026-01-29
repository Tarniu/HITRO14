# HITRO Smart Next Action Engine

## Philosophy: "Mniej klików, więcej autonomii"

**Problem:** Użytkownik musi przeklikać 5 zakładek żeby znaleźć co robić. Czeka "nie wiem na co". Chaos belek i akcji.

**Solution:** Smart Next Action Engine - warstwa orchestration pokazująca **dokładnie co teraz** (1-5 akcji, nie lista ekranów).

**Zasady:**
- **Fair** — nie karze, tylko prowadzi
- **Motywujący** — momentum score, reliability badges
- **Concierge** — spokojny, pomocny ton
- **Autonomia** — 1-click actions, inline modals

---

## Universal Action Format

### Every Action Has:

```
┌───────────────────────────────────────────────┐
│ 🔴 Pay Invoice #INV-2025-015                  │ ← Title (6-9 words)
├───────────────────────────────────────────────┤
│                                               │
│ Why now: Project starts tomorrow. Payment    │ ← Reason (1 sentence)
│ required to assign crew.                      │
│                                               │
│ Owner: You (Client)                           │ ← Owner
│ Deadline: Today, 17:00 (in 3 hours)          │ ← Deadline
│                                               │
│ ──────────────────────────────────────────────│
│                                               │
│ Blocked by: None                              │ ← Dependencies
│                                               │
│ Impact: Unblocks                              │ ← Unlock Effects
│   • Crew assignment (3 talents)              │
│   • Shoot preparation                         │
│   • +0 days gained (on schedule)             │
│                                               │
│ ──────────────────────────────────────────────│
│                                               │
│ [Pay Now (15 sec)]   [Request Extension]     │ ← CTAs
│                                               │
└───────────────────────────────────────────────┘

SLA: We respond < 2h on weekdays
```

**Always includes:**
1. **Title** — Short, clear (max 9 words)
2. **Reason** — Why now (1 sentence)
3. **Owner** — Who executes
4. **Deadline** — When + countdown
5. **Blockers** — What blocks (if any)
6. **Impact** — What unlocks after
7. **Primary CTA** — Main action button
8. **Secondary CTA** — Alternative (optional)
9. **SLA** — Expected response time

---

## 3 Role Dashboards

### A) Client Dashboard

```
┌───────────────────────────────────────────────┐
│ Client Mission Control                         │
├───────────────────────────────────────────────┤
│                                               │
│ MOST IMPORTANT NOW                            │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ 🔴 P0: Pay Invoice #INV-2025-015         │  │
│ │                                          │  │
│ │ Why: Shoot starts tomorrow. Payment     │  │
│ │ required to assign crew.                 │  │
│ │                                          │  │
│ │ Impact: Unblocks crew + shoot prep      │  │
│ │                                          │  │
│ │ [Pay Now (15 sec)]                       │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ NEXT ACTIONS (2)                              │
│                                               │
│ 1. 🟡 P1: Review Cut v2 (due tomorrow)       │
│    Approve or request changes                 │
│    [Review Now (2 min)]                       │
│                                               │
│ 2. 🟢 P2: Invite Decision Owner               │
│    Add 1 person to make final approvals       │
│    [Invite Team (30 sec)]                     │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ OPTIONAL IMPROVEMENTS                         │
│                                               │
│ 💡 Schedule Creative Consultation            │
│    Get expert guidance on concept             │
│    [Learn More]                               │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ SLA STATUS                                    │
│   • Response time: < 2h on weekdays          │
│   • Last update: 1 hour ago                   │
│   • Next update: Tomorrow, 10:00             │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ MOMENTUM SCORE: 85/100 ⭐                     │
│   Excellent progress!                         │
│   • 3 days without blockers                   │
│   • 100% on-time responses                    │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ RECENT ACTIVITY                               │
│                                               │
│ • 2h ago — PM Anna assigned editor            │
│   → Unblocked: Editing phase                  │
│                                               │
│ • Yesterday — You approved Change Order #15   │
│   → Unblocked: Additional revision rounds     │
│                                               │
│ • 2 days ago — Brief approved                 │
│   → Unblocked: Pre-production                 │
│                                               │
└───────────────────────────────────────────────┘
```

**Client sees:**
- 1 Hero Action (most important)
- 2-4 Next Actions (prioritized)
- Optional Improvements (upsell, separate)
- SLA Status (response times, updates)
- Momentum Score (gamification, soft)
- Recent Activity (what unlocked recently)

---

### B) Talent Dashboard

```
┌───────────────────────────────────────────────┐
│ Talent Work Queue                              │
├───────────────────────────────────────────────┤
│                                               │
│ READY TO START (2)                            │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ ✅ Edit: Brand Video Q1                  │  │
│ │    Deadline: Jan 5                        │  │
│ │    Status: Ready                          │  │
│ │                                          │  │
│ │    ✓ Paid                                 │  │
│ │    ✓ PM approved                          │  │
│ │    ✓ Assets uploaded                      │  │
│ │                                          │  │
│ │    [Start Task Now]                       │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ ✅ Color Grade: Product Demo              │  │
│ │    Deadline: Jan 7                        │  │
│ │    Status: Can start early                │  │
│ │                                          │  │
│ │    ℹ️ Scheduled for Jan 6, but you can    │  │
│ │       start now (all conditions met)      │  │
│ │                                          │  │
│ │    [Start Early]  [Keep Scheduled]       │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ SCHEDULED (1)                                 │
│                                               │
│ 📅 Shoot: Social Content Batch               │
│    Scheduled: Jan 10                          │
│    [View Details]                             │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ BLOCKED (1)                                   │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ 🚫 Motion Graphics: Explainer            │  │
│ │    Deadline: Jan 8                        │  │
│ │    Status: Blocked                        │  │
│ │                                          │  │
│ │    ⚠️ Blocker: Waiting for client assets │  │
│ │       • Logo (high-res)                   │  │
│ │       • Brand guidelines                  │  │
│ │                                          │  │
│ │    Owner: Client                          │  │
│ │    Blocked since: 2 days                  │  │
│ │                                          │  │
│ │    [Request Assets (1 click)]             │  │
│ │    [Propose Workaround]                   │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ SMART SUGGESTIONS                             │
│                                               │
│ 💡 Skill Gap: Motion Graphics task            │
│    Confidence: 60% (Low for your skills)      │
│                                               │
│    Options:                                   │
│      • Request mentor pairing                 │
│      • Swap with experienced talent           │
│      • Accept with extended timeline          │
│                                               │
│    [Explore Options]                          │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ YOUR STATS                                    │
│   • Active projects: 3                        │
│   • Tasks ready: 2                            │
│   • Tasks blocked: 1                          │
│   • On-time rate: 95% ⭐                      │
│                                               │
│ BADGES                                        │
│   🏆 On-Time Excellence                       │
│   ⚡ Quick Responder (< 1h avg)               │
│                                               │
└───────────────────────────────────────────────┘
```

**Talent sees:**
- Work Queue (Ready/Scheduled/Blocked)
- Blocker Reasons (clear, with owner)
- One-Click Unblock (request assets/approval)
- Smart Suggestions (skill gap, mentor)
- Stats & Badges (motivation, no shame)

---

### C) PM Dashboard

```
┌───────────────────────────────────────────────┐
│ PM Mission Control                             │
├───────────────────────────────────────────────┤
│                                               │
│ DECISIONS NEEDED (3)                          │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ 🔴 P0: Approve Change Order #CO-015      │  │
│ │    Project: Brand Video Q1                │  │
│ │                                          │  │
│ │    Requested: 2 days ago                  │  │
│ │    By: Client                             │  │
│ │                                          │  │
│ │    Impact: Unblocks additional revisions │  │
│ │    Blocking: Yes (client waiting)         │  │
│ │                                          │  │
│ │    [Approve] [Reject] [Comment]           │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ 🟡 P1: Assign Editor to "Social Batch"   │  │
│ │    Project: Social Content Q1             │  │
│ │                                          │  │
│ │    Deadline: Tomorrow                     │  │
│ │    Impact: Unblocks editing phase         │  │
│ │                                          │  │
│ │    Auto-Match: Mike (95% match) ✓        │  │
│ │    Backup: Sarah (88% match)              │  │
│ │                                          │  │
│ │    [Assign Mike] [View All] [Auto-Match]  │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ 🟢 P2: Respond to Client Message          │  │
│ │    Project: Explainer Video               │  │
│ │                                          │  │
│ │    From: John Doe                         │  │
│ │    Received: 1 hour ago                   │  │
│ │    SLA: < 2h (✓ on track)                │  │
│ │                                          │  │
│ │    Quick Replies:                         │  │
│ │      [Status Update] [Request Feedback]   │  │
│ │      [Custom Reply]                       │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ BLOCKERS ACTIVE (2)                           │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ 🚫 Project: Brand Video Q1                │  │
│ │    Blocker: Missing client assets         │  │
│ │    Owner: Client                          │  │
│ │    Impact: 3 tasks blocked, -2 days lost │  │
│ │    Since: 2 days ago                      │  │
│ │                                          │  │
│ │    Playbooks:                             │  │
│ │      [Request Assets (1-click)]           │  │
│ │      [Proceed with Assumptions]           │  │
│ │      [Scope Cut (reduce quality)]         │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ 🚫 Project: Social Content Q1             │  │
│ │    Blocker: Talent unavailable            │  │
│ │    Owner: PM (you)                        │  │
│ │    Impact: 1 task blocked, -1 day         │  │
│ │    Since: 1 day ago                       │  │
│ │                                          │  │
│ │    Playbooks:                             │  │
│ │      [Swap Talent]                        │  │
│ │      [Mentor Pairing]                     │  │
│ │      [Reschedule]                         │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ AT RISK PROJECTS (1)                          │
│                                               │
│ ⚠️ Product Demo — Rush schedule              │
│    Risk: Shoot date conflicts with editor    │
│    Severity: HIGH                             │
│                                               │
│    Mitigations:                               │
│      [Propose New Timeline]                   │
│      [Assign Backup Editor]                   │
│      [Convert to Async Brief]                 │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ COMMS QUEUE (2 messages)                      │
│                                               │
│ • Client: "Can we add 2 more scenes?"         │
│   SLA: ⏰ Due in 1h                           │
│   [Quick Reply: Request Scope]                │
│                                               │
│ • Talent: "Missing brief attachment"          │
│   SLA: ✓ Responded                            │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ AUTO PROPOSALS                                │
│                                               │
│ 💡 Rush Fix: Brand Video Q1                   │
│    Detected: Timeline too tight               │
│    Proposal: Extend by 2 days                 │
│    Impact: -$0, +2 days, removes AT RISK     │
│    Confidence: 92%                            │
│                                               │
│    [Approve] [Modify] [Reject]                │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ YOUR STATS                                    │
│   • Active projects: 5                        │
│   • Decisions needed: 3                       │
│   • Blockers: 2                               │
│   • Risks: 1                                  │
│   • Messages overdue SLA: 0 ✓                │
│                                               │
└───────────────────────────────────────────────┘
```

**PM sees:**
- Decision Queue (approve/assign/respond)
- Blocker Queue (with playbooks)
- Risk Panel (AT RISK projects + mitigations)
- Comms Queue (SLA tracking)
- Auto Proposals (system suggestions)
- Stats (oversight)

---

## Priority Levels (P0/P1/P2)

### P0 — CRITICAL (Blocks Project)

**Triggers:**
- Missing payment (upfront required)
- No Approver assigned
- No PM assigned
- Missing critical brief
- Missing delivery date
- Missing assets for imminent shoot
- Legal blocker (no release for shoot tomorrow)

**UI:**
- Red dot 🔴
- "BLOCKS PROJECT" label
- Hero Action (top position)
- Cannot be dismissed

**Example:**
```
🔴 P0: Pay Invoice #INV-2025-015

Why: Shoot starts tomorrow. Payment required 
     to assign crew.

Impact: BLOCKS crew assignment + shoot

[Pay Now (15 sec)]
```

---

### P1 — HIGH (Risks Deadline)

**Triggers:**
- Feedback overdue (> 48h)
- Rush schedule detected
- Missing talent for scheduled task
- Approval needed (deadline < 48h)
- AT RISK status
- Client unresponsive (> 3 days)

**UI:**
- Orange dot 🟡
- "URGENT" or "DUE SOON" label
- Next Action Stack (position 1-2)
- Can be snoozed (max 24h)

**Example:**
```
🟡 P1: Review Cut v2

Why: Due tomorrow. Feedback needed to proceed 
     with color grade.

Impact: Delays color grade by 2 days

[Review Now (2 min)]  [Need More Time]
```

---

### P2 — MEDIUM/LOW (Optimization)

**Triggers:**
- Optional setup (invite team)
- Non-blocking improvements
- Upsell opportunities
- Nice-to-have documents
- Early preparation tasks

**UI:**
- Green dot 🟢
- No urgency label
- Next Action Stack (position 3-5)
- "Optional Improvements" section

**Example:**
```
🟢 P2: Invite Decision Owner

Why: Add 1 person to make final approvals 
     and handle payments.

Impact: Streamlines approval process

[Invite Team (30 sec)]  [Skip for Now]
```

---

## Sources of Truth (Engine Reads From)

### 1. Payments

**Checks:**
- Invoices: PAID / PENDING / OVERDUE
- Change Orders: SENT / APPROVED / REJECTED
- Licensing Fees: PENDING / PAID

**Generates:**
- P0: "Pay Invoice" (if upfront required)
- P1: "Approve Change Order" (if pending > 48h)
- P2: "Review Licensing Fees" (if optional)

---

### 2. Wizard

**Checks:**
- Wizard step: 1-12
- Status: INCOMPLETE / COMPLETE
- Blockers: Rush not chosen, No date selected

**Generates:**
- P0: "Complete Order" (if wizard incomplete)
- P0: "Choose Delivery Date" (if missing)
- P1: "Select Rush Option" (if deadline tight)

---

### 3. Brief & Docs

**Checks:**
- Brief exists: YES / NO
- Brief complete: YES / NO / PARTIAL
- Approval status: PENDING / APPROVED

**Generates:**
- P0: "Create Brief" (if missing)
- P1: "Complete Brief" (if partial)
- P1: "Approve Brief" (if pending approval)

---

### 4. Scheduling

**Checks:**
- Consultations: SCHEDULED / MISSED / PAST_DATE
- Availability: SET / NOT_SET
- Conflicts: YES / NO

**Generates:**
- P1: "Reschedule Consultation" (if past date)
- P2: "Set Availability" (if not set)
- P1: "Resolve Schedule Conflict" (if conflict)

---

### 5. Tasks

**Checks:**
- Tasks assigned: YES / NO
- Tasks ready: COUNT
- Tasks blocked: COUNT
- Tasks overdue: COUNT

**Generates:**
- P0: "Assign PM" (if no PM)
- P1: "Assign Talent to Tasks" (if unassigned)
- P1: "Unblock Tasks" (if blocked)
- P0: "Handle Overdue Tasks" (if critical overdue)

---

### 6. Talents & Crew

**Checks:**
- Talents assigned: COUNT
- Talents available: COUNT
- Skill gaps: YES / NO
- Backups available: YES / NO

**Generates:**
- P0: "Assign Crew" (if 0 talents for shoot)
- P1: "Handle Skill Gap" (if low confidence)
- P2: "Add Backup Talent" (if no backup)

---

### 7. Feedback & Approvals

**Checks:**
- Review items: COUNT
- Status: PENDING / APPROVED / STALE
- Feedback overdue: YES / NO

**Generates:**
- P1: "Give Feedback on Cut v2" (if due < 48h)
- P0: "Approve Final Deliverable" (if blocking)
- P1: "Handle Stale Review" (if > 48h overdue)

---

### 8. Contracts & Legal

**Checks:**
- Missing docs: COUNT
- Signature pending: COUNT
- Published to client: YES / NO
- Overdue signatures: COUNT

**Generates:**
- P0: "Sign Contract" (if blocking shoot)
- P1: "Publish Contract to Client" (if ready)
- P1: "Request Signature" (if overdue)

---

### 9. Risk Signals

**Checks:**
- AT RISK: YES / NO
- Rush schedule: YES / NO
- Budget overrun: YES / NO
- Task estym > 70%: YES / NO
- Client unresponsive: YES / NO

**Generates:**
- P0: "Handle AT RISK" (if critical)
- P1: "Fix Rush Schedule" (if detected)
- P1: "Address Budget Risk" (if >90%)
- P1: "Nudge Client" (if unresponsive > 3 days)

---

## UI Patterns

### 1. Hero Action (Always 1)

```
┌───────────────────────────────────────────────┐
│ 🔴 MOST IMPORTANT NOW                         │
├───────────────────────────────────────────────┤
│                                               │
│ Pay Invoice #INV-2025-015                     │
│                                               │
│ Why: Shoot starts tomorrow. Payment required │
│      to assign crew.                          │
│                                               │
│ Impact: Unblocks crew (3 talents) + shoot    │
│                                               │
│ [Pay Now (15 sec)]                            │
│                                               │
└───────────────────────────────────────────────┘
```

**Rules:**
- Always top position
- Always visible (cannot collapse)
- P0 or P1 only
- 1-click action preferred
- Shows unlock effect

---

### 2. Next Action Stack (1-5 items)

```
NEXT ACTIONS (3)

┌─────────────────────────────────────────┐
│ 🟡 P1: Review Cut v2                     │
│    Due: Tomorrow                          │
│    [Review Now (2 min)]                   │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ 🟡 P1: Approve Change Order #CO-015      │
│    Impact: Unblocks revisions             │
│    [Approve] [Reject]                     │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ 🟢 P2: Invite Decision Owner              │
│    Optional but recommended               │
│    [Invite Team (30 sec)]                 │
└─────────────────────────────────────────┘
```

**Rules:**
- Max 5 actions
- Sorted by priority (P0 → P1 → P2)
- Can collapse P2 to "Optional" section
- Each has 1-2 CTAs

---

### 3. Work Queue (Talent View)

```
WORK QUEUE

Ready to Start (2)           Green section
Scheduled (1)                Blue section
Blocked (1)                  Red section
```

**Rules:**
- 3 tabs/sections
- Blocked shows blocker reason + CTA
- Ready shows "Start Now" button
- Scheduled shows "Can start early?" if conditions met

---

### 4. Blocker Reason Card

```
┌───────────────────────────────────────────────┐
│ 🚫 BLOCKED: Motion Graphics Task              │
├───────────────────────────────────────────────┤
│                                               │
│ ⚠️ Waiting for client assets:                │
│   • Logo (high-res)                           │
│   • Brand guidelines                          │
│                                               │
│ Owner: Client                                 │
│ Blocked since: 2 days                         │
│ Impact: -2 days lost                          │
│                                               │
│ [Request Assets (1-click)]                    │
│ [Propose Workaround]                          │
│                                               │
└───────────────────────────────────────────────┘
```

**Always shows:**
- Reason (clear, simple)
- Owner (who can unblock)
- Duration (since when)
- Impact (days lost, tasks blocked)
- Unblock actions (1-click if possible)

---

### 5. Inline Action Modal

**Example: Approve/Reject**

```
┌───────────────────────────────────────────────┐
│ Approve Change Order #CO-015                   │
├───────────────────────────────────────────────┤
│                                               │
│ Additional Revision Rounds                    │
│ Cost: +$2,000                                 │
│ Timeline: +3 days                             │
│                                               │
│ Requested by: Client (2 days ago)             │
│                                               │
│ Impact: Allows 2 more feedback rounds         │
│                                               │
│ ──────────────────────────────────────────────│
│                                               │
│ [Approve] [Reject] [Request Changes]          │
│                                               │
│ Notes (optional):                             │
│ [textarea]                                    │
│                                               │
│ [Cancel] [Submit]                             │
│                                               │
└───────────────────────────────────────────────┘
```

**Types:**
- APPROVE_REJECT — Approve/Reject with notes
- PAY_NOW — Payment method selection
- UPLOAD_FILE — Drag&drop or link
- SEND_MESSAGE — Pre-filled templates
- ASSIGN_TALENT — Talent picker + auto-match
- RESCHEDULE — Date/time picker

---

## Inline Actions (1-Click Where Possible)

### Client:
- **Pay Now** → Payment modal (saved card / new card)
- **Approve** → Confirm modal → Done
- **Give Feedback** → Timecode player
- **Upload Asset** → Drag&drop modal
- **Invite Team** → Email input + role

### Talent:
- **Start Task** → Confirm → Status IN_PROGRESS
- **Request Asset** → Pre-filled message to client → Send
- **Request Approval** → Pre-filled message to PM → Send
- **Propose Mentor** → Mentor picker → Submit
- **Complete Task** → Mark DONE + upload deliverable

### PM:
- **Approve** → Confirm → Done
- **Assign Talent** → Talent picker (auto-match highlighted) → Assign
- **Send Status Update** → Template selection → Send
- **Resolve Blocker** → Playbook picker → Execute
- **Handle Risk** → Mitigation picker → Execute

---

## Smart Suggestions (Proactive)

### Example: Missing Assets

```
💡 SMART SUGGESTION

Missing brand assets for Motion Graphics task

What's needed:
  • Logo (high-res, vector)
  • Brand guidelines (PDF)
  • Color palette (hex codes)

Impact: Blocks 1 task, -2 days if not resolved

[Request from Client (1-click)]
[Use Placeholder & Proceed]
```

**Suggestion Types:**
- REQUEST_ASSETS — Missing files
- PROPOSE_RESCHEDULE — Rush detected
- REQUEST_FEEDBACK_APPROVAL — Overdue review
- TRIGGER_AUTO_MATCH — Missing talent
- SEND_BRIEF_TEMPLATE — Empty brief
- HANDLE_MISSED_CONSULTATION — Past date

---

### Example: Rush Schedule

```
💡 SMART SUGGESTION

Rush schedule detected

Timeline too tight:
  • 5 days for 8-day workflow
  • High risk of delay

Recommendations:
  1. Extend deadline by 3 days (preferred)
  2. Reduce scope (remove 2 scenes)
  3. Add rush fee (+30%, faster crew)

[Propose New Timeline (auto-calculated)]
[Discuss with PM]
```

---

### Example: Skill Gap

```
💡 SMART SUGGESTION

Skill gap detected: Motion Graphics task

Your confidence: 60% (Low for this task)
Task difficulty: HIGH
Deadline: 3 days

Options:
  1. Request mentor pairing
     → Work with expert, learn + deliver
  
  2. Swap with experienced talent
     → Let someone else handle it
  
  3. Accept with extended timeline
     → +2 days to learn & execute

[Explore Options]
```

---

## Blocker Reasons (Clear Messaging)

### Format:

```
⚠️ Blocker: [TYPE]

[Specific reason]

Owner: [WHO can unblock]
Since: [DURATION]
Impact: [CONCRETE numbers]

[Unblock Action CTA]
```

### Examples:

**1. Waiting for Payment**
```
⚠️ Blocker: Payment Pending

Client hasn't paid Invoice #INV-2025-015 yet

Owner: Client
Since: 2 days
Impact: Blocks crew assignment (3 talents)

[Nudge Client] [Contact PM]
```

**2. Waiting for Approval**
```
⚠️ Blocker: PM Approval Pending

PM needs to approve task before you can start

Owner: PM Anna
Since: 1 day
Impact: Delays start by 1 day

[Send Reminder to PM]
```

**3. Missing Assets**
```
⚠️ Blocker: Missing Client Assets

Waiting for:
  • Logo (high-res)
  • Brand guidelines

Owner: Client
Since: 3 days
Impact: Blocks task, -3 days lost

[Request Assets (1-click)]
[Proceed with Placeholder]
```

---

## Playbook Buttons (PM)

### When Blocker Active:

```
PLAYBOOKS (choose resolution):

[Timebox]
  Set hard deadline, proceed after X hours
  Risk: LOW

[Mentor Pairing]
  Pair talent with expert for this task
  Risk: LOW, +cost minimal

[Swap Talent]
  Replace with available talent
  Risk: MEDIUM (new person)

[Scope Cut]
  Reduce deliverable quality/scope
  Risk: HIGH (quality impact)

[Request Client Decision]
  Ask client to choose direction
  Risk: LOW, +time wait

[Proceed with Assumptions]
  Move forward with best guess
  Risk: HIGH, requires approval
```

**Each playbook:**
- Label (clear action)
- Description (what happens)
- Risk level (LOW/MEDIUM/HIGH)
- Impact (time/cost/quality)
- CTA button

---

## Edge Cases (Critical Handling)

### 1. Project Not Indexed

**Scenario:** Order created but not visible in Active Orders

**Client sees:**
```
⚠️ Your order is being processed

Status: Verification in progress
Created: 2 hours ago

What's happening:
  • Payment confirmed ✓
  • PM assignment in progress...
  • Project setup in progress...

Expected: Visible within 24h

[View Order Status] [Contact Support]
```

**PM sees:**
```
⚠️ Order not indexed

Order ID: #O-2025-123
Status: CREATED but not indexed

Actions:
  [Run Sync] [Check Status] [Manual Index]
```

---

### 2. Wizard Blocked (Rush Required)

**Scenario:** Can't proceed without choosing rush/date

**Client sees:**
```
🚫 Cannot Proceed

You need to choose:
  • Delivery date (when do you need this?)
  • Rush option (if deadline < 7 days)

Timeline too tight?
  • Standard: 10 days minimum
  • Rush: 5-7 days (+30% fee)

[Choose Date] [Request Custom Timeline]

"Next" button disabled until选择ected
```

**Wizard:**
- "Next" button: DISABLED
- Tooltip: "Choose delivery date to proceed"
- Highlight: Date picker + Rush toggle

---

### 3. Consultation Past Date

**Scenario:** Consultation scheduled for yesterday

**Client sees:**
```
⏰ Consultation Missed

Scheduled: Yesterday, 15:00
Status: Past date

What now?

Option 1: Reschedule (no extra charge)
  [Pick New Date]

Option 2: Proceed without consultation
  We'll work from your brief
  [Proceed with Brief]

Option 3: Convert to async questionnaire
  Answer questions at your pace
  [Start Questionnaire]
```

**PM sees:**
```
⏰ Consultation Past Date

Client: John Doe
Project: Brand Video Q1
Scheduled: Yesterday, 15:00

Status: MISSED

Actions:
  [Reschedule (auto, no charge)]
  [Proceed (brief only)]
  [Convert to Async]
  [Mark as Completed (if actually happened)]

Decision needed: Can we proceed?
```

---

### 4. Talent Cannot Start

**Always shows blocker reason:**

```
🚫 Cannot Start Task

Task: Edit — Brand Video Q1
Deadline: Jan 5

Blockers (2):

1. ⚠️ Payment Pending
   Client hasn't paid yet
   Owner: Client
   [Send Reminder to Client]

2. ⚠️ PM Approval Needed
   PM needs to approve task
   Owner: PM Anna
   [Send Reminder to PM]

You'll be notified when unblocked.
```

---

## Gamification (Soft, Premium)

### 1. Momentum Score (0-100)

```
MOMENTUM SCORE: 85/100 ⭐

Label: Excellent progress!

Factors:
  • +20: No blockers (3 days streak)
  • +15: 100% on-time responses
  • +10: All tasks assigned
  • +10: Active progress (3 tasks this week)
  • +5: Client engaged (daily activity)
  • -10: 1 risk detected
  • +15: Payment on time
  • +10: Brief approved

Streak: 3 days without blockers 🔥

Trend: ↗️ UP (improving)
```

**Not called:**
- "Score" ❌
- "Points" ❌
- "Level" ❌

**Called:**
- "Momentum" ✓
- "Progress health" ✓
- "Project flow" ✓

---

### 2. Reliability Badges (Elegant)

**Client:**
```
No badges for clients (avoid pressure)
```

**Talent:**
```
🏆 On-Time Excellence
    95% tasks delivered on time

⚡ Quick Responder
    < 1h average response time

🎯 Reliability Champion
    50 tasks completed, 0 no-shows
```

**PM:**
```
💼 Concierge Support Enabled
    Premium client care active

⏱️ Quick Responder
    < 2h average response time

🎖️ Dedicated PM
    Assigned to 5+ active projects
```

**Not called:**
- "Premium client" ❌ (feels exclusive)
- "VIP" ❌ (cheesy)
- "Gold member" ❌ (transactional)

**Called:**
- "Concierge support" ✓
- "Dedicated PM" ✓
- "On-time excellence" ✓

---

### 3. Streak Display

```
🔥 5 days without blockers

Keep it up! Projects move fastest when 
momentum is high.
```

**Not:**
- "Don't break the streak!" ❌ (pressure)
- "You're on fire!" ❌ (too casual)

**Yes:**
- "Keep it up!" ✓
- "Excellent momentum" ✓
- "Great progress" ✓

---

## SLA Widget

```
┌───────────────────────────────────────────────┐
│ SLA STATUS                                     │
├───────────────────────────────────────────────┤
│                                               │
│ Response Time: < 2h on weekdays               │
│ Update Frequency: Daily                       │
│                                               │
│ Last Update: 1 hour ago                       │
│   "PM Anna: Crew assigned, shoot confirmed"   │
│                                               │
│ Next Update: Tomorrow, 10:00 AM               │
│   "Project status + timeline check"           │
│                                               │
│ ✓ No overdue items                            │
│                                               │
└───────────────────────────────────────────────┘
```

**PM has:**
```
⚠️ SLA ALERT

Project: Brand Video Q1
Last update: 26 hours ago (>24h)

Action needed:
  [Send Status Update (1-click)]

Templates:
  • "Timeline update"
  • "Waiting for client feedback"
  • "Shoot completed, editing starts Monday"
```

---

## Best Practices

### For Clients

**1. Check Hero Action Daily**
- Top card = most important
- Usually 15-60 sec to complete
- Unblocks project immediately

**2. Use 1-Click Actions**
- "Pay Now" → 15 sec
- "Approve" → 30 sec
- Don't delay critical items

**3. Watch Momentum Score**
- High score = smooth project
- Drops = something needs attention
- Not a punishment, just a signal

---

### For Talents

**1. Start with "Ready to Start"**
- Green section = can work now
- Don't wait for scheduled date if unblocked

**2. Handle Blockers Proactively**
- "Request Assets" = 1 click
- Don't wait days in silence
- Use inline actions

**3. Accept Help (No Shame)**
- Skill gap? → Request mentor
- Overloaded? → Request swap
- Better to ask than fail silently

---

### For PMs

**1. Decision Queue First**
- Blocking items = top priority
- Use inline approve/reject
- Don't let pile up

**2. Use Playbooks for Blockers**
- Don't manually figure out solutions
- Playbooks = proven patterns
- Choose, click, done

**3. Auto Proposals = Trust System**
- AI suggests fixes
- 90%+ confidence = safe
- Review, approve, move on

**4. SLA Discipline**
- Update every 24h minimum
- Use templates (1-click)
- Clients feel "wow" from updates

---

## Future Enhancements

1. **AI Learning** — Engine learns user patterns, improves suggestions
2. **Voice Actions** — "Approve this", "Send update"
3. **Predictive Actions** — "You'll need to approve X tomorrow"
4. **Batch Actions** — Approve 3 items at once
5. **Mobile Optimized** — Swipe actions, push notifications
6. **Team Coordination** — Multi-PM projects, handoff smooth
7. **Client Preferences** — Learn cadence, auto-adjust SLA

---

*HITRO Smart Next Action Engine — Less clicks, more momentum.* 🚀✨
