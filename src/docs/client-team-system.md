# HITRO Invite Collaborators / Client Team System

## Philosophy: "Prosto jak Google Drive, ale premium i produkcyjnie"

**Problem:** Chaos feedbacku. Wszyscy komentują, nikt nie decyduje. Email threads, Slack, WhatsApp = rozproszenie.

**Solution:** Jasne role (Viewer/Commenter/Approver), Permission Matrix, Decision Queue, Single Source of Truth.

---

## Where It Lives (3 Integration Points)

### 1. Project Tab: "Client Team"

```
Project Tabs:

• Overview
• Tasks
• Brief & Docs
• Proposals
• NEW: Client Team ← (visible to Client & Approver)
• Payments
• Contracts
• Timeline
• Activity

Visibility:
  • Client (project owner): Full access
  • Approver: Full access
  • Commenter: View only (can see team, not manage)
  • Viewer: View only (can see team, not manage)
```

---

### 2. Mission Control Widget

```
Client Mission Control:

Next Actions (if no Approver):

┌───────────────────────────────────────────────┐
│ 🎯 Action Needed                              │
├───────────────────────────────────────────────┤
│                                               │
│ 👥 Invite Decision Owner (30 sec)            │
│                                               │
│ Add 1 person from your company who will make │
│ final approvals and handle payments.          │
│                                               │
│ [Invite Approver Now]                        │
│                                               │
└───────────────────────────────────────────────┘

Priority: HIGH

───────────────────────────────────────────────

Next Actions (if pending invites):

┌───────────────────────────────────────────────┐
│ ⏳ Waiting for Team                           │
├───────────────────────────────────────────────┤
│                                               │
│ 2 people haven't accepted yet:               │
│   • john@company.com (sent 2 days ago)       │
│   • maria@company.com (sent 5 days ago)      │
│                                               │
│ [Send Reminders] [Manage Team]               │
│                                               │
└───────────────────────────────────────────────┘

Priority: MEDIUM
```

---

### 3. Wizard Integration (Optional Step)

```
Order Wizard Flow:

Steps 1-11: Package, brief, proposals, etc.
Step 12: Final confirmation & payment
→ NEW STEP (after project creation, optional):

┌───────────────────────────────────────────────┐
│ Add Team Members (Optional)                   │
├───────────────────────────────────────────────┤
│                                               │
│ Invite people from your company who should:  │
│   • Give feedback                             │
│   • Make final approvals                      │
│   • Handle payments                           │
│                                               │
│ You can skip this and add them later.        │
│                                               │
│ [Invite Team] [Skip for Now]                 │
│                                               │
└───────────────────────────────────────────────┘

Recommended: Yes (badge "Recommended")
Skip message: "You can invite team members anytime 
               from Client Team tab"
```

---

## 2 Invite Methods

### A) Email Invite (Default, Recommended)

```
Invite by Email

Email Address: *
  [input: colleague@company.com]

Name (optional):
  [input: John Doe]

Department (optional):
  [input: Marketing]

Role: *
  ○ Viewer — Read-only access
  ● Commenter — Can give feedback ✓
  ○ Approver — Final decision maker

Permissions:
  Preset: Commenter Feedback
  [Switch to Advanced]

Personal Message (optional):
  [textarea: "Hi John, please review our video project..."]

[Cancel] [Send Invitation]
```

**Email Sent:**

```
Subject: You're invited to [Project Name] on HITRO

Hi John,

You've been invited to the project "Brand Video Q1" 
on HITRO by [Your Name].

Your role: Commenter
You can: Leave feedback on videos, comment on briefs, 
view timeline

[Accept Invitation]

This link is private and assigned to your email 
(colleague@company.com).

Need help? Contact support@hitro.video

---
HITRO — Professional Video Production
```

---

### B) Secure Link (Optional)

```
Secure Link

Role: *
  ○ Viewer
  ● Commenter
  ○ Approver

Link Security Settings:

Link Expiration:
  [7 Days] [24 Hours] [Never] ← Selected

☑️ Require email verification
   (User must verify email before access)

Domain Restriction (optional):
  [@company.com]
  (Only emails from this domain can use link)

Max People (optional):
  [5]
  (Limit how many people can use this link)

[Cancel] [Generate Link]
```

**Generated Link:**

```
┌───────────────────────────────────────────────┐
│ 🔗 Secure Access Link Generated               │
├───────────────────────────────────────────────┤
│                                               │
│ Link:                                         │
│ https://hitro.video/invite/xyz123abc          │
│                                               │
│ [Copy Link] [Send via Email]                  │
│                                               │
│ ──────────────────────────────────────────────│
│                                               │
│ Security:                                     │
│   • Expires: 7 days (Dec 28, 2025)           │
│   • Requires: Email verification              │
│   • Domain: @company.com only                 │
│   • Limit: 5 people                           │
│                                               │
│ Views: 0 / 5                                  │
│ Last accessed: Never                          │
│                                               │
│ [Extend Expiry] [Revoke Link]                │
│                                               │
└───────────────────────────────────────────────┘
```

**Security Levels:**

**7_DAYS (Default):**
- Expires in 7 days
- Good for: Team coordination
- Use when: Inviting multiple people

**24_HOURS:**
- Expires in 24 hours
- Good for: Urgent reviews
- Use when: Quick feedback needed

**PERPETUAL (Approver only):**
- Never expires
- Good for: Long-term access
- Use when: Decision owner needs permanent access

---

## 3 Roles (Clear & Simple)

### Viewer

**Can:**
- View project overview
- See timeline (read-only)
- Download files (if enabled)
- View published contracts (if PM allows)

**Cannot:**
- Comment
- Approve
- Access payments
- Make decisions

**Use case:** Stakeholder who needs visibility, not input.

---

### Commenter

**Can:**
- Everything Viewer can +
- Leave comments on:
  - Timecode reviews
  - Brief & Docs
  - Tasks
- Upload files (if enabled)
- See feedback from others

**Cannot:**
- Make final approvals
- Access payments
- Sign contracts (unless assigned)

**Use case:** Team member who gives feedback (marketing, product, etc.)

---

### Approver (Only 1 Active)

**Can:**
- Everything Commenter can +
- Make final approvals
- Access Payments & Costs
- Approve Change Orders
- Sign contracts
- See Decision Queue

**Special:**
- Badge: "Decision Owner"
- Only 1 per project
- Can delegate (future: Approver+)

**Cannot:**
- Be multiple people (system enforces)

**Use case:** Person who signs off and pays.

---

## Only 1 Approver Rule

**Scenario 1: Invite 2nd Approver**

```
┌───────────────────────────────────────────────┐
│ ⚠️ Only 1 Approver Allowed                    │
├───────────────────────────────────────────────┤
│                                               │
│ Sarah Johnson (sarah@company.com) is currently│
│ the Approver.                                 │
│                                               │
│ This invitation will:                         │
│   • Replace Sarah as Decision Owner           │
│   • Change Sarah to Commenter role            │
│   • Give John full approval access            │
│                                               │
│ This affects:                                 │
│   • Who can approve payments                  │
│   • Who makes final decisions                 │
│   • Who signs contracts                       │
│                                               │
│ [Cancel] [Replace Approver] [Set as Commenter]│
│                                               │
└───────────────────────────────────────────────┘

Options:
  1. Replace Approver
     → Sarah becomes Commenter
     → John becomes Approver

  2. Set as Commenter
     → Sarah stays Approver
     → John becomes Commenter
```

**Scenario 2: Change Existing Member to Approver**

```
Change Role: John Doe

Current: Commenter
New: Approver

⚠️ Warning:

Sarah Johnson is currently the Approver.
Changing John to Approver will automatically change 
Sarah to Commenter.

Confirm this change?

[Cancel] [Change Role]
```

---

## Permission Matrix (Simple + Advanced)

### Simple Mode (Default)

**3 Presets:**

```
VIEWER_SIMPLE

What they can do:
  ✓ View project overview
  ✓ See timeline (read-only)
  ✓ Download files (if allowed)
  ✗ Cannot comment
  ✗ Cannot approve
  ✗ No payment access

───────────────────────────────────────────────

COMMENTER_FEEDBACK

What they can do:
  ✓ Everything Viewer can
  ✓ Comment on videos (timecode)
  ✓ Comment on briefs
  ✓ See other people's feedback
  ✓ Upload files (if allowed)
  ✗ Cannot approve
  ✗ No payment access

───────────────────────────────────────────────

APPROVER_FULL

What they can do:
  ✓ Everything Commenter can
  ✓ Make final approvals
  ✓ Full access to Payments & Costs
  ✓ Approve Change Orders
  ✓ Sign contracts
  ✓ Decision Queue access
```

---

### Advanced Mode (Per-Tab Toggles)

```
Permission Matrix (Advanced)

┌─────────────────┬──────┬──────────┬──────────┐
│ Tab/Feature     │Viewer│Commenter │ Approver │
├─────────────────┼──────┼──────────┼──────────┤
│ Mission Control │ VIEW │   VIEW   │   VIEW   │
│ Brief & Docs    │ VIEW │ COMMENT  │   EDIT   │
│ Feedback        │ NONE │ COMMENT  │ APPROVE  │
│ Timeline/Tasks  │ VIEW │   VIEW   │   EDIT   │
│ Payments/Costs  │ NONE │   NONE   │   FULL   │
│ Contracts/Legal │ VIEW*│  VIEW*   │ APPROVE  │
│ Files/Assets    │ VIEW │ COMMENT  │   EDIT   │
└─────────────────┴──────┴──────────┴──────────┘

* Only published documents (PM controls)

Special Permissions:

☐ Can download files
☐ Can upload files
☐ Can approve documents
☐ Can delegate approvals (Approver only)

[Save Custom Preset]
```

**Permission Levels:**

- **NONE** — No access
- **VIEW** — Read-only
- **COMMENT** — Can leave comments
- **EDIT** — Can edit/modify
- **APPROVE** — Can make final decisions
- **FULL** — Complete access (Payments only)

---

## Invite Process & States

### States

```
PENDING
  • Invitation sent
  • Not yet accepted
  • Show: "Pending" badge (yellow)
  • Actions: Resend, Revoke

ACCEPTED
  • Invitation accepted
  • Access granted
  • Show: "Active" badge (green)
  • Actions: Change Role, Remove Access

EXPIRED
  • Link/invite expired
  • No longer valid
  • Show: "Expired" badge (gray)
  • Actions: Resend with new link

REVOKED
  • Access removed by admin
  • No longer valid
  • Show: "Revoked" badge (red)
  • Actions: Re-invite

BOUNCED
  • Email failed to deliver
  • Show: "Failed" badge (red)
  • Actions: Fix email, Resend

FAILED
  • Other technical failure
  • Show: "Error" badge (red)
  • Actions: Retry, Contact Support
```

---

### Onboarding (After Acceptance)

**User clicks invitation link:**

```
┌───────────────────────────────────────────────┐
│ ✅ Access Granted                              │
├───────────────────────────────────────────────┤
│                                               │
│ Welcome to "Brand Video Q1"                   │
│                                               │
│ Your role: Commenter                          │
│                                               │
│ What you can do:                              │
│   1. Leave feedback on video cuts            │
│      → Review videos with timecode comments   │
│                                               │
│   2. Comment on creative brief                │
│      → Share your input on direction          │
│                                               │
│ Invited by: Sarah Johnson (sarah@company.com) │
│                                               │
│ [Go to Project]                               │
│                                               │
└───────────────────────────────────────────────┘

Mini Mission Control (Guest View):

Next Actions for You:

• Review Cut v2 (due tomorrow)
  [Review Now]

• Add feedback on Brief
  [View Brief]
```

---

## Client Team Dashboard

```
┌───────────────────────────────────────────────┐
│ Client Team                                    │
├───────────────────────────────────────────────┤
│                                               │
│ [Invite Team Member] [Generate Secure Link]   │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ Active Members (3)                            │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ 👤 Sarah Johnson                         │  │
│ │    sarah@company.com                     │  │
│ │    Marketing • Decision Owner            │  │
│ │    [Approver] ✓ Active                   │  │
│ │                                          │  │
│ │    Last active: 2 hours ago              │  │
│ │                                          │  │
│ │    [Change Role ▼] [Remove Access]       │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ 👤 John Doe                              │  │
│ │    john@company.com                      │  │
│ │    Product • Feedback                    │  │
│ │    [Commenter] ✓ Active                  │  │
│ │                                          │  │
│ │    Last active: Yesterday                │  │
│ │                                          │  │
│ │    [Change Role ▼] [Remove Access]       │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ 👤 Maria Garcia                          │  │
│ │    maria@company.com                     │  │
│ │    Legal • View Only                     │  │
│ │    [Viewer] ✓ Active                     │  │
│ │                                          │  │
│ │    Last active: 5 days ago               │  │
│ │                                          │  │
│ │    [Change Role ▼] [Remove Access]       │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ Pending Invites (2)                           │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ ⏳ alex@company.com                       │  │
│ │    Invited: 2 days ago                   │  │
│ │    Role: Commenter                       │  │
│ │                                          │  │
│ │    [Resend Invite] [Revoke]              │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ ⏳ kate@company.com                       │  │
│ │    Invited: 5 days ago • Expires tomorrow│  │
│ │    Role: Viewer                          │  │
│ │                                          │  │
│ │    [Resend Invite] [Revoke]              │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ Actions:                                      │
│   [Freeze Comments] [Export Member List]      │
│                                               │
└───────────────────────────────────────────────┘
```

---

## Member Actions

### Change Role

```
Change Role: John Doe

Current role: Commenter

New role:
  ○ Viewer
  ● Commenter (no change)
  ○ Approver

⚠️ Changing to Approver will replace Sarah Johnson 
   as the Decision Owner.

[Cancel] [Change Role]
```

---

### Remove Access

```
Remove Access: Maria Garcia

⚠️ This person will lose access to:
  • All project materials
  • Comments they left (remain visible)
  • Files they uploaded

This action is immediate and cannot be undone.

Are you sure?

[Cancel] [Remove Access]
```

---

### Resend Invite

```
Resend Invitation

To: kate@company.com
Original invite: 5 days ago
Expires: Tomorrow (24 hours)

Options:

☐ Update personal message
  [textarea: "Hi Kate, gentle reminder..."]

☑️ Extend expiry to +7 days
  New expiry: Jan 4, 2026

[Cancel] [Resend Invitation]
```

---

### Freeze Comments (Global Toggle)

```
Freeze Comments

Temporarily disable comments from all team members.

Use when: Final review in progress, preventing 
          conflicting feedback

Duration:
  ○ 24 hours
  ● 48 hours
  ○ Until unfrozen manually

Exceptions (can still comment):
  ☑️ Approver (Sarah Johnson)
  ☐ PM/Admin

Message shown to team:
  "Comments temporarily disabled while final 
   approval is in progress"

[Cancel] [Freeze Comments]
```

---

## Anti-Chaos Features

### 1. Decision Queue (Approver Only)

```
Decision Queue

You have 5 decisions pending:

┌───────────────────────────────────────────────┐
│ 🔴 HIGH PRIORITY (2)                          │
├───────────────────────────────────────────────┤
│                                               │
│ 1. Approve Change Order #CO-015              │
│    Additional revision rounds (+$2,000)       │
│    Requested by: PM Anna (2 days ago)         │
│    Blocking: Production schedule              │
│                                               │
│    [Approve] [Reject] [Comment]               │
│                                               │
│ ───────────────────────────────────────────────│
│                                               │
│ 2. Review & Approve Cut v3                    │
│    Final video cut for approval               │
│    Requested by: Editor Mike (1 day ago)      │
│    Blocking: Color grade start                │
│                                               │
│    [Approve] [Request Changes] [View]         │
│                                               │
└───────────────────────────────────────────────┘

┌───────────────────────────────────────────────┐
│ 🟡 MEDIUM PRIORITY (3)                        │
├───────────────────────────────────────────────┤
│                                               │
│ 3. Sign Production Agreement                  │
│    Legal document for project                 │
│    Requested by: PM Anna (3 days ago)         │
│                                               │
│    [Review & Sign] [Ask Question]             │
│                                               │
│ 4. Approve Music License Fee                  │
│    Stock music license ($500)                 │
│    Requested by: PM Anna (4 days ago)         │
│                                               │
│    [Approve] [Reject]                         │
│                                               │
│ 5. Feedback on Brief v2                       │
│    Updated creative direction                 │
│    Requested by: John Doe (5 days ago)        │
│                                               │
│    [Review Brief]                             │
│                                               │
└───────────────────────────────────────────────┘

Summary:
  • 2 blocking production
  • 5 total pending
  • Oldest: 5 days
```

---

### 2. Single Source of Truth

**Scenario: Comment left outside system**

```
💬 Comment Detected

John Doe left feedback via email/Slack:

"The logo needs to be bigger at 0:23"

┌───────────────────────────────────────────────┐
│ 💡 Suggestion                                  │
├───────────────────────────────────────────────┤
│                                               │
│ Move this to Timecode Review?                │
│                                               │
│ Why: Keeps all video feedback in one place   │
│      with precise timecodes                   │
│                                               │
│ This will:                                    │
│   • Create comment at 00:23                   │
│   • Tag as "BRANDING"                         │
│   • Notify editor                             │
│   • Keep audit trail                          │
│                                               │
│ [Move to Review] [Keep in Email]              │
│                                               │
└───────────────────────────────────────────────┘
```

---

### 3. Approver Final Authority

**Scenario: Conflicting feedback**

```
Conflicting Feedback Detected

Cut v2 — Scene at 00:45:

John Doe (Commenter):
  "Make logo bigger"

Maria Garcia (Commenter):
  "Logo is already too big, make smaller"

───────────────────────────────────────────────

⚠️ Approver Decision Needed

Sarah Johnson (Approver), please resolve:

Options:
  ○ Agree with John (bigger logo)
  ○ Agree with Maria (smaller logo)
  ○ Keep current size
  ○ Custom decision

Notes (optional):
  [textarea: "Let's go with John's feedback..."]

[Cancel] [Submit Decision]
```

**Result:**

```
✅ Decision Made

Sarah Johnson decided: Agree with John (bigger logo)

Notes: "Let's go with John's feedback. Logo needs 
        more visibility for mobile viewers."

Status:
  • John's comment: Approved by Approver
  • Maria's comment: Noted but overridden
  • Editor task created: "Increase logo size at 00:45"

All team members notified.
```

---

## Integrations

### 1. Payments & Costs (Approver Only)

**Non-Approver tries to access:**

```
┌───────────────────────────────────────────────┐
│ 🔒 Approver Access Only                        │
├───────────────────────────────────────────────┤
│                                               │
│ Only the Decision Owner can access Payments   │
│ & Costs.                                      │
│                                               │
│ Current Approver:                             │
│   Sarah Johnson (sarah@company.com)           │
│                                               │
│ Need to view or approve a payment?            │
│                                               │
│ [Request Access from Sarah] [Contact PM]      │
│                                               │
└───────────────────────────────────────────────┘
```

**Click "Request Access":**

```
Request Payment Access

To: Sarah Johnson (sarah@company.com)

Message (pre-filled):

Hi Sarah,

I need to view [Invoice #INV-2025-015] for the 
additional revision rounds.

Can you help?

Thanks,
John

[Edit Message] [Send Request]
```

**Sarah receives:**

```
🔔 Payment Access Request

From: John Doe (john@company.com)
Project: Brand Video Q1

Message:
  "I need to view Invoice #INV-2025-015 for the 
   additional revision rounds. Can you help?"

Actions:
  • Forward invoice to John via email
  • Schedule call to discuss
  • Approve payment yourself

[Forward Invoice] [Reply to John]
```

---

### 2. Contracts & Legal

**Document Published by PM:**

```
Contracts & Legal

Published Documents (2):

┌───────────────────────────────────────────────┐
│ 📄 Production Agreement                        │
│    Published: Dec 20, 2025                    │
│    Status: Awaiting Your Signature            │
│                                               │
│    Viewed by:                                 │
│      ✓ Sarah Johnson (Approver) — Dec 20     │
│      ✓ Maria Garcia (Viewer) — Dec 21        │
│      ✗ John Doe (Commenter) — Not viewed yet │
│                                               │
│    [Review & Sign] [Download PDF]             │
│                                               │
└───────────────────────────────────────────────┘

Activity Log:
  • Dec 20, 14:30 — PM Anna published document
  • Dec 20, 15:00 — Sarah viewed (5 min)
  • Dec 21, 10:15 — Maria viewed (2 min)
```

**Permission Check:**

```
Viewer (Maria) permission:
  • Can view published documents: ✓ (if PM allows)
  • Can download: ✓ (if PM allows)
  • Can sign: ✗ (Approver only)
  • Can comment: ✗ (Commenter+ only)

Commenter (John) permission:
  • Can view published documents: ✓
  • Can download: ✓
  • Can sign: ✗ (Approver only)
  • Can comment: ✓ (if PM allows)

Approver (Sarah) permission:
  • Can view all published: ✓
  • Can download: ✓
  • Can sign: ✓
  • Can comment: ✓
```

---

### 3. Feedback & Approvals

**Timecode Review:**

```
Review Item: Cut v2

Comments (5):

┌───────────────────────────────────────────────┐
│ 💬 00:23 — John Doe (Commenter)                │
│    Tag: BRANDING • Priority: HIGH              │
│                                               │
│    "Logo should be 30% bigger for mobile"     │
│                                               │
│    └─ Reply — Sarah Johnson (Approver)        │
│       "Approved. Editor, please implement."   │
│       ✅ Decision Made                         │
│                                               │
└───────────────────────────────────────────────┘

┌───────────────────────────────────────────────┐
│ 💬 00:45 — Maria Garcia (Viewer)               │
│    Tag: GENERAL • Priority: LOW                │
│                                               │
│    "Nice transition here"                     │
│                                               │
│    Status: ℹ️ Informational (not actionable)   │
│                                               │
└───────────────────────────────────────────────┘

───────────────────────────────────────────────

Final Approval (Approver only):

Sarah Johnson (Approver):

[✅ Approve] [🛠️ Request Changes] [⏳ Need Time]
```

---

### 4. Mission Control (Team View)

**Approver sees:**

```
Client Mission Control

Your Role: Decision Owner

Next Actions (3):

1. 🔴 Approve Change Order #CO-015
   Additional revisions ($2,000)
   [Approve Now]

2. 🟡 Review Cut v3
   Final video approval needed
   [Review & Approve]

3. 🟢 Sign Production Agreement
   Legal document ready
   [Review & Sign]

───────────────────────────────────────────────

Team Activity:

• John left 2 comments on Cut v2 (2 hours ago)
• Maria viewed Brief v2 (Yesterday)
• PM Anna published Contract (2 days ago)

[View Full Team Activity]
```

**Commenter sees:**

```
Client Mission Control

Your Role: Feedback

Next Actions (2):

1. 🟡 Add feedback on Cut v2
   Review due tomorrow
   [Review Now]

2. 🟢 Comment on Brief v2
   Updated creative direction
   [View Brief]

───────────────────────────────────────────────

Team Activity:

• Sarah approved Change Order (1 hour ago)
• Maria commented on Brief (Yesterday)

[View Full Team Activity]
```

**Viewer sees:**

```
Client Mission Control

Your Role: View Only

Project Status:

• Timeline: On track
• Next milestone: Color Grade (Jan 5)
• Latest update: Cut v2 sent for review

───────────────────────────────────────────────

Recent Activity:

• Cut v2 published (Today)
• Brief updated (Yesterday)
• Production Agreement signed (2 days ago)

[View Full Timeline]
```

---

## Security & Audit

### Audit Log

```
Team Activity Log

┌───────────────────────────────────────────────┐
│ Dec 28, 14:30 — Sarah Johnson invited          │
│   Action: Invited                             │
│   Role: Approver                              │
│   By: Project Owner                           │
│   IP: 192.168.1.1                             │
│                                               │
│ Dec 28, 15:00 — Sarah accepted invite         │
│   Action: Accepted                            │
│   IP: 192.168.1.1                             │
│                                               │
│ Dec 29, 10:15 — John Doe invited              │
│   Action: Invited                             │
│   Role: Commenter                             │
│   By: Sarah Johnson                           │
│   IP: 192.168.1.2                             │
│                                               │
│ Dec 29, 16:30 — Maria Garcia role changed     │
│   Action: Role Changed                        │
│   From: Commenter → Viewer                    │
│   By: Sarah Johnson                           │
│   Reason: "No longer needs to comment"        │
│   IP: 192.168.1.2                             │
│                                               │
│ Dec 30, 09:00 — Alex removed                  │
│   Action: Revoked                             │
│   By: Sarah Johnson                           │
│   Reason: "Left company"                      │
│   IP: 192.168.1.2                             │
│                                               │
└───────────────────────────────────────────────┘

Filters:
  [All Actions ▼] [All Members ▼] [Last 7 Days ▼]

[Export Log]
```

---

### Instant Revocation

```
Remove Access: John Doe

⚠️ This action is immediate:

What happens:
  • Access revoked instantly
  • Active sessions terminated
  • Links invalidated
  • Cannot view project anymore

What stays:
  • Comments left (remain visible)
  • Files uploaded (remain in project)
  • Activity log (audit trail)

Notify John?
  ☑️ Send email notification
     "Your access to [Project] has been removed"

Reason (internal note):
  [textarea: "No longer working on this project"]

[Cancel] [Remove Access Now]
```

**Result:**

```
✅ Access Removed

John Doe no longer has access.

• Active sessions: Terminated
• Links: Invalidated
• Comments: Remain (5 comments)
• Files: Remain (2 uploads)

Email sent: ✓

[View Audit Log]
```

---

### 2FA (Future-Ready Placeholder)

```
Two-Factor Authentication

🔒 Coming Soon

Add extra security for sensitive roles.

Features (planned):
  • SMS verification
  • Email codes
  • Authenticator apps
  • Required for Approver role

[Learn More] [Join Waitlist]
```

---

## Empty States & Errors

### Empty: No Team Members

```
┌───────────────────────────────────────────────┐
│                                               │
│              [Icon: Users 👥]                  │
│                                               │
│         No Team Members Yet                    │
│                                               │
│ You're the only one with access to this       │
│ project. Invite your team to collaborate.     │
│                                               │
│ Recommended:                                  │
│   • Add 1 Decision Owner (Approver)           │
│   • Add team members who give feedback        │
│                                               │
│       [Invite Approver] [Invite Team]         │
│                                               │
└───────────────────────────────────────────────┘
```

---

### Error: Email Failed

```
┌───────────────────────────────────────────────┐
│ ⚠️ Invitation Failed                           │
├───────────────────────────────────────────────┤
│                                               │
│ Could not send invitation to:                 │
│   john@company.com                            │
│                                               │
│ Reason: Email address bounced                 │
│                                               │
│ Possible fixes:                               │
│   • Check email address for typos             │
│   • Try different email address               │
│   • Use secure link instead                   │
│                                               │
│ [Fix Email] [Generate Link] [Contact Support] │
│                                               │
└───────────────────────────────────────────────┘
```

---

### Error: Link Expired

```
┌───────────────────────────────────────────────┐
│ ⏰ Invitation Expired                          │
├───────────────────────────────────────────────┤
│                                               │
│ This invitation link has expired.             │
│                                               │
│ Expired: Dec 25, 2025 (3 days ago)           │
│ Project: Brand Video Q1                       │
│                                               │
│ Contact the person who invited you for a      │
│ new link, or reach out to the project owner.  │
│                                               │
│ [Contact Project Owner]                       │
│                                               │
└───────────────────────────────────────────────┘
```

---

## Best Practices

### For Project Owners / Approvers

**1. Invite Early**
- Add Decision Owner first
- Then add feedback team
- Set clear roles upfront

**2. Keep It Simple**
- Use Simple permission presets
- Only use Advanced if needed
- Don't over-invite (quality > quantity)

**3. Manage Actively**
- Check pending invites weekly
- Resend if no response after 3 days
- Remove inactive members

**4. Use Decision Queue**
- Check daily
- Prioritize blocking items
- Don't let decisions pile up

**5. Enforce Single Source**
- Move external feedback to system
- Keep everything in one place
- Use Freeze Comments wisely

---

### For Team Members

**1. Accept Promptly**
- Click invitation within 24h
- Complete email verification
- Check onboarding screen

**2. Stay Active**
- Log in regularly
- Respond to notifications
- Leave clear, actionable feedback

**3. Know Your Role**
- Understand what you can/can't do
- Don't expect Approver powers if Commenter
- Ask if unclear

**4. Use System Features**
- Timecode comments (not email)
- Decision Queue (if Approver)
- Comment threads (not separate messages)

---

## Future Enhancements

1. **Approver+ Delegation** — Temporary delegation to another person
2. **Role Templates** — Save custom permission presets
3. **Bulk Actions** — Invite multiple people at once
4. **Activity Alerts** — Real-time notifications
5. **2FA** — Two-factor authentication
6. **Guest Analytics** — See who's engaging most
7. **Comment Moderation** — Hide/flag inappropriate comments
8. **Team Reports** — Export activity summaries

---

*HITRO Client Team — Clear roles, clean feedback, calm decisions.* 👥✨
