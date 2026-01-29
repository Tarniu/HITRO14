# HITRO Contracts & Legal + Feedback & Approvals Systems

## Part 1: Contracts & Legal Publishing System

### Philosophy: Legal Vault + Publishing Workflow

**Upgrade from base system:** Full publishing control with client/talent/admin visibility layers.

---

## Core Concepts

### 1. Role-Based Visibility

```
CLIENT (read-only):
  • Sees only PUBLISHED documents
  • Clean, concierge UX (no legal jargon)
  • Can sign, download, comment (if permissions allow)

TALENT (restricted):
  • Sees only documents assigned to their work
  • NDA, releases, agreements specific to them
  • Cannot see client contracts or billing

PM/ADMIN (full vault):
  • Sees ALL documents (drafts, internal, published)
  • Publishing controls
  • Signature queue management
  • Auto-suggest missing docs
```

---

## Document Types (Complete List)

```
1. MASTER_SERVICE_AGREEMENT — Main contract
2. SOW (Statement of Work) — Scope attachment
3. MILESTONES — Timeline & deliverables
4. CHANGE_ORDER_AGREEMENT — Scope changes
5. NDA — Non-disclosure
6. DPA_GDPR — Data processing (RODO)
7. TALENT_RELEASE — Talent image/voice rights
8. VOICE_OVER_LICENSE — VO specific
9. MUSIC_LICENSE — Music usage
10. LOCATION_RELEASE — Location permissions
11. PROPERTY_RELEASE — Props/property
12. MODEL_RELEASE — Models/actors
13. IMAGE_RIGHTS — Image usage rights
14. WORK_FOR_HIRE — Ownership transfer
15. CONSENT_GDPR — GDPR consent
16. DELIVERY_ACCEPTANCE — Protocol odbioru
17. OTHER — Custom documents
```

---

## Auto-Suggest Missing Docs (Smart Detection)

### Input Analysis

```
System analyzes project:
  • Type: Explainer / Ads / Documentary / Studio
  • Talent count: X people
  • Distribution: YouTube / TV / Social / Worldwide
  • Territory: Poland / EU / Global
  • Duration: 1 year / perpetual
  • Uses music: Yes/No
  • Uses stock: Yes/No
  • Uses AI: Yes/No
  • Has on-screen talent: Yes/No
  • Has voice-over: Yes/No
  • Has locations: Yes/No
```

### Output: Missing Docs List

```
Missing Documents (4 critical):

1. TALENT_RELEASE (CRITICAL)
   Why needed: Anna Nowak appears on screen
   Impact: Cannot legally use footage in ads without release
   Required from: TALENT (Anna)
   [Add from Template] [Request from Anna]

2. MUSIC_LICENSE (HIGH)
   Why needed: Using stock music in paid ads campaign
   Impact: Licensing violation if ads run without license
   Required from: PM (coordinate with music library)
   [Add from Template] [Link to license]

3. LOCATION_RELEASE (HIGH)
   Why needed: Shooting at private office location
   Impact: Cannot use footage if owner doesn't consent
   Required from: CLIENT (arrange with venue)
   [Add from Template] [Request from Client]

4. DELIVERY_ACCEPTANCE (MEDIUM)
   Why needed: Formal handoff protocol
   Impact: No proof of delivery/acceptance
   Required from: PM (prepare template)
   [Generate Now]

Summary:
  • Total missing: 4
  • Critical: 1
  • Blocks project start: Yes (Talent Release)
```

---

## Publishing Workflow (Critical)

### "Publish to Client" Action

**Triggers UNPROMPTABLE MODAL:**

```
⚠️ Publish Document to Client?

Document: Production Agreement (Master Service Agreement)
Version: 1.0

Warnings:
  ⚠️ COST_INFO_VISIBLE
  This document contains detailed cost breakdown and rates.

  ℹ️ NOT_FINAL
  Document is marked as draft (not final version).

What will happen:
  • Client will see this document in their portal
  • Client can download, print, and share this document
  • Client may see talent rates and cost details
  • Document version will be locked (edits create new version)
  • Changes will be tracked and visible to all parties

Who can see this document?
  ○ PRIVATE (Admin/PM only)
  ● CLIENT_VISIBLE (Client can see) ✓ Recommended
  ○ TALENT_VISIBLE (Talent can see)
  ○ PUBLIC (All parties)

What can they do?
  ○ VIEW (View and download only)
  ● COMMENT (Can leave comments)
  ○ SIGN_REQUIRED (Must sign before proceeding)

Please confirm:
  ☑️ I have reviewed sensitive data (RODO, rates, internal notes) *
  ☐ Document is final and approved for client view *
  ☐ All costs and rates are client-approved

[Cancel] [Publish Now]
```

**Checkboxes:**
- Required checks (marked *) MUST be checked before publish
- Optional checks recommended but not blocking

---

## Document Versioning

### Version System

```
Document: Production Agreement

v1.0 (PUBLISHED on Feb 10)
  Created: Feb 8 by PM Anna
  Published: Feb 10 by PM Anna
  Status: Current version
  File: production_agreement_v1.0.pdf (245 KB)

v1.1 (DRAFT)
  Created: Feb 15 by PM Anna
  Status: Draft (not published)
  Changes:
    • Section 4.2: Updated delivery date (Feb 28 → March 5)
    • Section 6.1: Added clause about additional revisions
    • Clause added: Force majeure (Section 9)
  
  Impact: MAJOR (requires client review)
  [View Diff] [Publish v1.1]

Changelog:
  Feb 15 — Section 4.2 edited (Delivery date changed)
    Reason: Client requested extension
    Changed by: PM Anna
  
  Feb 15 — Clause added (Force majeure)
    Reason: Legal recommendation
    Changed by: Admin Legal Team
```

**Rules:**
- Published versions are IMMUTABLE
- Edits create new version automatically
- Client sees changelog when new version published
- Old versions remain accessible (audit trail)

---

## Signature Queue

### Queue Item

```
Signature Queue:

1. Production Agreement (v1.0)
   Signer: Jan Kowalski (CLIENT_DECIDER)
   Email: jan@client.com
   Status: REQUESTED (sent 3 days ago)
   Due: Feb 20 (2 days remaining)
   Reminders: 1 sent (gentle reminder on Feb 17)
   
   [Resend] [Send Reminder] [Mark Signed Manually]

2. Talent Release (Anna Nowak)
   Signer: Anna Nowak (TALENT)
   Email: anna@talent.com
   Status: OVERDUE (due Feb 15, now Feb 18)
   Overdue by: 3 days
   Reminders: 2 sent (last: Feb 16)
   
   ⚠️ BLOCKS SHOOTING (starts Feb 20)
   
   [Resend] [Escalate to PM] [Find Replacement]

3. NDA (Client Legal Team)
   Signer: Maria Nowak (CLIENT_LEGAL)
   Email: legal@client.com
   Status: SIGNED (Feb 12)
   Signed: ✓ Feb 12, 14:30
   IP: 192.168.1.1
   
   [View Signed Document]

Actions:
  [Send All Reminders] [Mark All Signed]
```

### Escalation Flow

```
Signature Overdue (3 days):

Type: GENTLE_REMINDER (24h before due)
  Subject: "Friendly reminder: Signature needed"
  Tone: Gentle, helpful
  [Send Now] [Skip]

Type: LAST_CALL (due date)
  Subject: "Today: Please sign Production Agreement"
  Tone: Urgent but professional
  [Send Now] [Skip]

Type: OVERDUE_ALERT (24h after due)
  Subject: "Action needed: Overdue signature"
  Tone: Formal
  PM Actions:
    • Send reminder
    • Schedule call
    • Escalate to admin
  [Choose Action]
```

---

## Document Gating Rules

### Gate Example: Talent Release

```
Document Gating Rule:

Document Type: TALENT_RELEASE
Blocks Action: SHOOTING_START
Required Status: [SIGNED]
Requires Payment: No

Scope:
  • Applies to: Anna Nowak (Talent ID: talent-123)
  • Blocks: Shoot day Feb 20

Current Status:
  ✗ NOT SIGNED (overdue 3 days)

Impact:
  🚫 BLOCKING — Cannot start shooting with Anna
  
Block Message (Admin):
  "Shooting blocked: Anna Nowak's talent release not signed.
   Options: 1) Get signature ASAP, 2) Shoot without Anna, 
   3) Reschedule shoot"

Client Message (Concierge):
  "We're finalizing legal paperwork for your shoot. 
   You'll be notified once everything is ready."

Can Override: Yes (Admin only)
Override Requires Approval: Yes (Legal Reviewer)
```

---

## Cost Integration

### Linking Documents to Costs

```
Document: Additional Revision Rounds (Change Order)

Linked to:
  • Change Order #CO-2025-002 (1,500 PLN)
  • Licensing Fee: Extended usage rights (3,000 PLN)
  • Milestone: Revision Phase 2 (Feb 25)

Total Amount: 4,500 PLN
Currency: PLN
Payment Status: PENDING

Gate Rule:
  ✗ Blocks Document Signing until PAID
  
  Reason: "Change Order must be paid before client can sign"
  
Client Message:
  "Please complete payment to proceed with additional revisions.
   Invoice #INV-2025-015 (4,500 PLN)
   [Pay Now]"

[View Invoice] [Mark as Paid] [Override Gate]
```

---

## Legal Vault View (PM/Admin)

### 3-Column Layout

```
┌─────────────────────────────────────────────────────────────┐
│ Contracts & Legal (Admin Vault)                             │
└─────────────────────────────────────────────────────────────┘

┌──────────────────┬──────────────────┬────────────────────┐
│ DRAFTS/INTERNAL  │ READY TO PUBLISH │ PUBLISHED          │
├──────────────────┼──────────────────┼────────────────────┤
│ 📄 NDA v2.0      │ 📄 MSA v1.1      │ 📄 MSA v1.0        │
│   Draft          │   Ready          │   Published Feb 10 │
│   [Edit]         │   [Publish]      │   ✓ Signed         │
│                  │                  │   [View]           │
│ 📄 Change Order  │ 📄 Talent Release│ 📄 SOW v1.0        │
│   Internal       │   Ready          │   Published Feb 12 │
│   [Review]       │   [Publish]      │   ⏳ Pending sigs  │
│                  │                  │   [Nudge]          │
│ 2 documents      │ 2 documents      │ 2 documents        │
└──────────────────┴──────────────────┴────────────────────┘

─────────────────────────────────────────────────────────────

Missing Documents Checklist:

⚠️ CRITICAL (1):
  • Talent Release (Anna Nowak)
    [Add from Template] [Request from Anna]

⚠️ HIGH (2):
  • Music License (stock music)
  • Location Release (office venue)

────────────────────────────────────────────────────────────

Signature Queue (3 pending):

1. Jan Kowalski (CLIENT_DECIDER) — MSA v1.0
   ⏰ Due: Feb 20 (2 days)
   [Send Reminder]

2. Anna Nowak (TALENT) — Talent Release
   🚫 OVERDUE: 3 days
   [Escalate]

3. Maria Nowak (CLIENT_LEGAL) — NDA
   ✓ SIGNED (Feb 12)

────────────────────────────────────────────────────────────

Recent Activity:

• Feb 15, 14:30 — PM Anna published MSA v1.1
• Feb 15, 10:15 — PM Anna edited SOW v1.0
• Feb 12, 16:45 — Maria Nowak signed NDA
```

---

## Client Legal View (Read-Only)

```
┌─────────────────────────────────────────────────────────────┐
│ Legal Documents                                              │
└─────────────────────────────────────────────────────────────┘

Your documents (2 published):

┌─────────────────────────────────────────────────────────────┐
│ 📄 Production Agreement (Master Service Agreement)          │
│                                                              │
│ Status: ✓ Signed                                            │
│ Published: Feb 10, 2025                                     │
│ Version: 1.0                                                │
│                                                              │
│ Signed by:                                                  │
│   ✓ Jan Kowalski (Feb 12)                                   │
│   ✓ HITRO Team (Feb 10)                                     │
│                                                              │
│ [View Document] [Download PDF]                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 📄 Scope of Work (Attachment)                               │
│                                                              │
│ Status: ⏳ Awaiting Your Signature                          │
│ Published: Feb 12, 2025                                     │
│ Version: 1.0                                                │
│                                                              │
│ Pending signatures:                                         │
│   ⏳ You (Jan Kowalski)                                      │
│   ✓ HITRO Team (Feb 12)                                     │
│                                                              │
│ [Review & Sign] [Download PDF]                              │
└─────────────────────────────────────────────────────────────┘

Summary:
  • Total documents: 2
  • Awaiting your signature: 1
  • Fully completed: 1

Next action:
  📝 Review and sign "Scope of Work"
  [Review Now]
```

---

## Rights & Licensing Integration

### Linking to Rights Vault

```
Document: Talent Release (Anna Nowak)

Linked Rights Assets:

1. Talent Image (Anna Nowak)
   Type: TALENT_IMAGE
   Rights Granted:
     • Commercial use
     • Advertising (TV, Online)
     • Social media
   Territory: Poland, EU
   Duration: 2 years (Feb 2025 - Feb 2027)
   Usage: Explainer video + promotional materials
   
   Release Status: ✓ SIGNED (Feb 15)

2. Talent Voice (Anna Nowak — Voice-Over)
   Type: TALENT_VOICE
   Rights Granted:
     • Commercial use
     • Broadcasting (TV, Radio, Online)
   Territory: Worldwide
   Duration: Perpetual
   
   Release Status: ⏳ PENDING

Compliance:
  ✗ NOT COMPLIANT
  
  Issues:
    • Voice-over release pending signature
    • Cannot deliver final video without voice rights

Blocks Delivery: Yes
  
  Impact: Final video delivery blocked until voice 
          rights signed

[Request Signature] [Escalate]
```

---

# Part 2: Feedback & Approvals System

## Philosophy: Eliminating Feedback Chaos

**Goal:** Clear decisions, fast approvals, no endless rounds.

---

## Review Item Object

```
Review Item:

Type: VIDEO_CUT
Name: "Brand Video — Cut v2"
Version: v2
Description: "Addressed client feedback from v1"

Status: SENT_FOR_REVIEW
Sent: Feb 15, 10:00
Due: Feb 18, 17:00 (3 days, 7 hours remaining)

Owner: PM Anna

Required Approvers:
  1. Jan Kowalski (CLIENT_DECIDER)
     Status: ⏳ Pending
     
  2. Maria Nowak (CLIENT_COLLABORATOR)
     Status: ✓ Approved (Feb 16)

Impact:
  "Blocks start of color grade"
  Milestone: Color Grade (starts Feb 20)

Preview: [Video player with timecode comments]
Duration: 2:15
Comments: 5 (3 unresolved)

[View & Review] [Approve] [Request Changes]
```

---

## Timecode Comments (Player)

### Video Player UI

```
┌─────────────────────────────────────────────────────────────┐
│ ▶️ Brand Video — Cut v2                        00:45 / 02:15│
├─────────────────────────────────────────────────────────────┤
│                                                              │
│                   [Video Frame]                              │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│ 🔴●────●─────────●──────────────────────────────────────────│
│ 00:00   00:15    00:32                             02:15    │
│        ↑        ↑                                           │
│      Comment  Comment                                       │
└─────────────────────────────────────────────────────────────┘

Comments (3 unresolved):

┌─────────────────────────────────────────────────────────────┐
│ 💬 00:15 — Jan Kowalski (CLIENT)                            │
│                                                              │
│ Tag: BRANDING | Priority: HIGH                              │
│                                                              │
│ "Logo should be bigger here, hard to read on mobile"       │
│                                                              │
│ 💬 Reply — PM Anna (PM)                                     │
│    "Noted! We'll increase logo size by 30%"                 │
│                                                              │
│ 👍 2 reactions                                               │
│                                                              │
│ Status: ⏳ Unresolved                                        │
│ [Mark Resolved] [Reply] [Add to Tasks]                      │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ 💬 00:32 — Maria Nowak (EXTERNAL_REVIEWER)                  │
│                                                              │
│ Tag: AUDIO | Priority: MEDIUM                               │
│                                                              │
│ "Music volume too loud, hard to hear VO"                    │
│                                                              │
│ 📎 Annotation attached [View]                               │
│                                                              │
│ Status: ⏳ Unresolved                                        │
│ [Mark Resolved] [Reply] [Add to Tasks]                      │
└─────────────────────────────────────────────────────────────┘

[Export Feedback to PDF] [Export to Clipboard] [Create Tasks]
```

**Comment Tags:**
- BUG (technical issue)
- CREATIVE (creative feedback)
- LEGAL (legal/compliance)
- BRANDING (brand guidelines)
- AUDIO (audio issue)
- TEXT (text/copy)
- PACING (timing/pacing)
- COLOR (color/grading)
- GENERAL

**Priority:** LOW / MEDIUM / HIGH / CRITICAL

---

## Approval Flow (3 Clear CTAs)

### Client Decision Screen

```
┌─────────────────────────────────────────────────────────────┐
│ Brand Video — Cut v2                                        │
│                                                              │
│ Your decision:                                              │
└─────────────────────────────────────────────────────────────┘

[✅ Approve]
  This version is approved. Proceed to next phase.
  Impact: Color grade starts immediately.

[🛠️ Request Changes]
  I have feedback that needs to be addressed.
  Required: Select categories + add comments
  Impact: New version will be created.

[⏳ Need More Time]
  I need additional time to review.
  Required: Provide new deadline (max +7 days)
  Impact: Timeline extended by X days.

Choose one option to proceed.
```

**If "Request Changes":**

```
Request Changes

Select categories (at least 1):
  ☑️ BRANDING
  ☐ CREATIVE
  ☑️ AUDIO
  ☐ TEXT
  ☐ PACING

Summary (required, min 20 characters):
  [Textarea: "Logo needs to be bigger, audio mix needs adjustment..."]

Timecode comments:
  ✓ 00:15 — Logo size (HIGH)
  ✓ 00:32 — Audio volume (MEDIUM)

Impact:
  • Editor will address 2 comments
  • New version (v3) created
  • Timeline: +2 days for revisions

[Cancel] [Submit Changes]
```

**Auto-creates tasks:**
```
Tasks Created from Feedback:

1. Task: Increase logo size at 00:15
   Assigned to: Mike (Editor)
   Priority: HIGH
   Linked comment: 00:15

2. Task: Adjust audio mix at 00:32
   Assigned to: Anna (Sound Designer)
   Priority: MEDIUM
   Linked comment: 00:32
```

**If "Need More Time":**

```
Need More Time

Current due date: Feb 18, 17:00
Maximum extension: +7 days (Feb 25)

New due date:
  [Date picker: Feb 20, 17:00] (+2 days)

Reason (optional):
  [Textarea: "Need to gather feedback from marketing team..."]

Impact:
  • Color grade delayed by 2 days
  • Final delivery: Feb 28 → March 2

[Cancel] [Extend Deadline]
```

---

## "Proceed Request" (PM Feature)

### Scenario

PM waiting for client feedback, but deadline approaching.

### PM Action

```
┌─────────────────────────────────────────────────────────────┐
│ Review Item: Brand Video — Cut v2                           │
│ Status: STALE (overdue 2 days)                              │
│                                                              │
│ Actions:                                                     │
│   [Proceed Request] [Schedule Approval Call] [Lock & Move On]│
└─────────────────────────────────────────────────────────────┘

PM clicks "Proceed Request"
```

### Modal (PM drafts)

```
Request to Proceed

What we're waiting for:
  Client approval on Cut v2

Why we need to move forward:
  Color grade must start by Feb 20 to meet delivery deadline

Risks if we proceed:
  • If client requests major changes after color grade, 
    additional costs may apply (re-grading)
  • Timeline extension may be needed

Client will choose:
  A) Proceed & Accept Risk — Go ahead with color grade
  B) Wait X Days — I need more time to review

[Cancel] [Send to Client]
```

### Client Receives

```
┌─────────────────────────────────────────────────────────────┐
│ 🔔 Decision Needed: Proceed with Color Grade?               │
└─────────────────────────────────────────────────────────────┘

What we're waiting for:
  Your approval on Cut v2

Why we need to move forward:
  To meet your delivery deadline (Feb 28), we need to start
  color grading by Feb 20.

Risks if we proceed:
  • Major changes after color grade may incur additional costs
  • Timeline extension may be needed for significant changes

Your decision:

○ Yes, proceed (I accept the risk)
  Impact: Color grade starts today, delivery on schedule

● No, I need more time
  I can provide feedback by: [Feb 22] (+2 days)
  Impact: Delivery delayed to March 2

Additional notes:
  [Textarea: "Still gathering feedback from stakeholders..."]

[I Need to Think] [Submit Decision]
```

**Audit Trail:**

```
Proceed Request Log:

Request ID: PR-2025-015
Review Item: Brand Video — Cut v2
Requested by: PM Anna (Feb 18, 14:30)

Client Decision: WAIT_X_DAYS
Wait until: Feb 22
Notes: "Still gathering feedback from stakeholders"
Decided: Feb 18, 16:15

Audit Note: "Client approved timeline extension. No additional 
charges for 2-day delay. Recorded for legal/billing."
```

---

## External Reviewers

### Invite Reviewers

```
Invite External Reviewers

Review Item: Brand Video — Cut v2

Add reviewers (email):
  [input: marketing@client.com]
  [input: ceo@client.com]
  [+ Add Another]

Access level:
  ○ VIEWER (Can view only)
  ● COMMENTER (Can leave comments)
  ○ COMMENTER_APPROVE (Can comment + approve)

Access link expires:
  [Date picker: Feb 25] (7 days)

[Cancel] [Send Invitations]
```

### Reviewer Status

```
External Reviewers (3):

1. marketing@client.com
   Role: COMMENTER
   Status: ✓ COMMENTED (Feb 16)
   Comments: 2
   Last activity: Feb 16, 15:30

2. ceo@client.com
   Role: COMMENTER_APPROVE
   Status: ✓ VIEWED (Feb 17)
   Comments: 0
   Last activity: Feb 17, 10:00

3. legal@client.com
   Role: VIEWER
   Status: ⏳ NO ACTIVITY
   Invited: Feb 15
   
[Nudge All] [Send Individual Reminders]
```

**Nudge All:**

```
Send Reminder to External Reviewers

Recipients (1 with no activity):
  • legal@client.com (no activity since Feb 15)

Message:
  "Hi,
   
   Friendly reminder: Your feedback is needed on Brand Video Cut v2.
   
   Review link: [link]
   Due: Feb 18
   
   Best,
   HITRO Team"

[Cancel] [Send Reminder]
```

---

## Escalations & Reminders (No Spam)

### Timeline

```
Review Item: Brand Video — Cut v2
Sent: Feb 15
Due: Feb 18

Escalation Schedule:

1. GENTLE_REMINDER (24h before due — Feb 17)
   ✓ Sent: Feb 17, 17:00
   Subject: "Friendly reminder: Feedback needed tomorrow"
   Tone: Gentle

2. LAST_CALL (due date — Feb 18)
   ✓ Sent: Feb 18, 17:00
   Subject: "Today: Please approve Brand Video Cut v2"
   Tone: Urgent

3. STALE_ALERT (24h after due — Feb 19)
   Status: STALE
   
   PM Playbook:
     1. Proceed Request (Recommended)
        → Ask client to proceed or wait
     
     2. Schedule 15-min Approval Call
        → Quick call to make decision
     
     3. Lock Current Version & Move On
        → Proceed with current version
   
   [Choose Action]
```

---

## Gating Logic

### Blocking Milestone

```
Review Item: Brand Video — Cut v2
Status: STALE (overdue 2 days)

Blocking:
  ✗ Milestone: Color Grade (starts Feb 20)
  ✗ Actions: Color grading, Final delivery prep

Project Impact: AT_RISK

Timeline:
  Overdue: 2 days
  Impact on delivery: +2 days (Feb 28 → March 2)

Client Dashboard (Next Action):
  📝 Give feedback on Brand Video Cut v2
  
  Message: "Your approval is needed to proceed with color 
           grading. Review now to stay on schedule."
  
  [Review Now] [Request Extension]
```

---

## Smart Upsell Opportunities

### Trigger 1: Many Change Requests

```
🎯 Upsell Detected

Triggered by: MANY_CHANGE_REQUESTS
  • Client requested 8 changes in v1
  • Client requested 6 changes in v2
  • Pattern: Iterative refinement

Opportunity:

📦 Additional Revision Rounds Package
  
  What it is:
    3 extra revision rounds beyond standard (2 rounds)
    
  Benefit:
    Perfect your video without timeline pressure or 
    additional per-round fees
    
  Cost: 2,500 PLN
  
  [Learn More] [Add to Project] [Not Now]

Tone: CONCIERGE (helpful, no pressure)
Display: AFTER_DECISION (after client submits v2 feedback)
```

### Trigger 2: External Reviewers Blocking

```
🎯 Upsell Detected

Triggered by: EXTERNAL_REVIEWERS_BLOCKING
  • 5 external reviewers invited
  • 3 with no activity (3+ days)
  • Blocking final approval

Opportunity:

📞 Moderated Approval Call (15 min)

What it is:
  PM-led call with all stakeholders to make 
  decisions in real-time
  
Benefit:
  Skip endless email threads. Make decisions together.
  Get approval in 15 minutes, not 2 weeks.
  
Cost: 500 PLN (one-time)
  
Available slots:
  • Tomorrow (Feb 20) at 10:00
  • Feb 21 at 14:00
  
[Schedule Call] [Not Now]
```

### Trigger 3: Variant Request

```
🎯 Upsell Detected

Triggered by: VARIANT_REQUEST
  • Client comment: "Can we get this in 9:16 for Instagram?"

Opportunity:

🎬 Variant Factory: 8-30 Versions

What it is:
  Optimized versions for every platform:
    • YouTube Shorts (9:16, 60s)
    • Instagram Reels (9:16, 60s)
    • TikTok (9:16, 60s)
    • LinkedIn (1:1, 90s)
    • Facebook (1:1, 60s)
    • Twitter (16:9, 45s)
    + Custom variants
    
Benefit:
  One master video → 8-30 platform-optimized versions
  Maximize reach across all channels
  
Cost: From 150 PLN/variant (bulk discount)
  
Example: 8 variants = 1,200 PLN (vs. 2,400 PLN individual)

[Get Quote] [Learn More] [Not Now]
```

---

## Empty States & UX

### Empty: No Review Items

```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│                      [Icon: Checkmark]                       │
│                                                              │
│               No Materials for Review Yet                    │
│                                                              │
│ You'll see deliverables here as they're ready for your      │
│ approval. We'll notify you when there's something to review. │
│                                                              │
│         [View Project Timeline] [Contact Your PM]           │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Success: All Approved

```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│                      [Icon: Party 🎉]                        │
│                                                              │
│               Everything Approved!                           │
│                                                              │
│ All review items are approved. We're working on your        │
│ next deliverable.                                           │
│                                                              │
│ Next milestone: Final Delivery (Feb 28)                     │
│                                                              │
│              [View Full Timeline]                           │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Best Practices

### For Clients

1. **Review Promptly**
   - Faster feedback = faster delivery
   - Use timecode comments for clarity
   - Approve or request changes (don't leave pending)

2. **Be Specific**
   - Pin comments to exact timestamp
   - Use tags (Branding, Audio, Creative)
   - Explain "why" not just "what"

3. **Consolidate Feedback**
   - Gather all stakeholders before reviewing
   - Use external reviewers feature
   - Make decisions, not suggestions

### For PMs

1. **Set Clear Due Dates**
   - Realistic timelines
   - Build in buffer
   - Communicate impact of delays

2. **Use Proceed Requests Wisely**
   - Only when deadline critical
   - Explain risks clearly
   - Document decisions (audit trail)

3. **Manage External Reviewers**
   - Limit to key decision-makers
   - Nudge politely after 48h
   - Consider moderated call if >5 reviewers

---

## Future Enhancements

1. **AI Summary** — Auto-summarize feedback trends
2. **Voice Comments** — Record voice notes on timecode
3. **Live Review Sessions** — Real-time collaborative review
4. **A/B Testing** — Show multiple versions, client picks
5. **Auto-Translation** — Translate comments for global teams

---

*HITRO Legal & Feedback Systems — Professional, clear, fast.* 🎯✨
