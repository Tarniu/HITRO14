# HITRO Production Manager Autopilot

## Philosophy: Mission Control, Not Guessing

**Problem:** PMs waste time figuring out "what to do next." Empty dashboards. No guidance.

**Solution:** Autopilot that shows exactly 1-3 next steps, ready-to-use checklists, and zero guessing.

---

## Core Principle: PM First (Hard Gate)

**Every project requires PM assignment before anything else.**

### Rule

```
New Project Created
  ↓
Status: NEEDS_PM_ASSIGNMENT
  ↓
PM Assigned (Auto or Manual)
  ↓
Status: ACTIVE / PLANNING
  ↓
Other gates can be cleared
```

**If no certified PM available:**
- Fallback: Admin assigned as temporary PM
- Alert sent to admin team
- Flag project as "Needs certified PM"

### PM Requirements

Every PM must have:
```
Role: PRODUCTION_MANAGER
Certification: HITRO_CERTIFIED_PM = true
SLA:
  - Response time: <2h (business days)
  - Check-in frequency: Daily for active projects
```

---

## PM Auto-Assignment Algorithm

### Input

```
Project:
  - Type: Explainer / Documentary / Ads / Studio
  - Estimated duration: X days
  - Start date + Deadline
  - Rush project: Yes/No
  - On-site required: Yes/No
  - Location: City (if applicable)
  - Complexity: 1-10
  - Crew size: X people
  - Client tier: Standard / Premium / Enterprise
```

### Heuristic (Priority Order)

**1. Availability (40 points)**
- Available in project window
- No conflicts with shoots/consultations
- Has capacity (max 5 active projects)

**2. Current Load (25 points)**
- Active projects count
- Active tasks count
- Capacity percentage (0-100%)

**3. Specialization Match (20 points)**
- Type match (Explainer/Doc/Ads)
- Industry experience
- Similar project history

**4. Performance (10 points)**
- On-time delivery rate (0-100%)
- Communication rating (0-5)
- Rework rate (lower is better)

**5. Location/Logistics (5 points)**
- Same city (if on-site required)
- Travel availability
- Timezone match

### Output

```
Suggested PMs (Top 3):

1. Sarah Johnson (Recommended)
   Match: 94/100
   Reasoning:
     • Free slot in project window
     • Best on-time rate (98%)
     • Low current load (2/5 projects)
     • Explainer specialist
   Pros:
     • Available immediately
     • 15+ similar projects
     • Premium client experience
   Cons:
     • Remote (if on-site needed)

2. Mike Lee
   Match: 87/100
   Reasoning:
     • Available with 2-day delay
     • Good performance (92% on-time)
     • Medium load (3/5 projects)
   Pros:
     • Local (same city)
     • Can attend shoots
   
3. Anna White
   Match: 81/100
   ...
```

**If no PMs available:**
```
Fallback: Admin as PM

Reason: All certified PMs at capacity (5/5 projects).

Action:
  1. Admin assigned as temporary PM
  2. Alert sent to admin team
  3. Project flagged "Needs certified PM"
  4. Auto-reassign when PM becomes available
```

---

## PM Mission Control Dashboard

### Top Section: "Your Next Steps"

**Max 3 steps displayed. Rest in "See All."**

```
Step 1 (CRITICAL)
  🔴 Request Payment from Client
  
  Why: Project blocked until base scope paid.
  Time: 2 min
  Owner: PM
  Deadline: ASAP
  
  [Request Payment Now →]

Step 2 (HIGH)
  🟠 Complete Brief Verification
  
  Why: Brief missing key deliverables.
  Time: 5 min
  Owner: PM
  Deadline: Today
  
  [Review Brief →]

Step 3 (MEDIUM)
  🔵 Auto-Match Crew
  
  Why: 3 roles unassigned.
  Time: 10 min
  Owner: PM
  Deadline: Tomorrow
  
  [Match Crew →]
```

**Each step has:**
- Priority badge (Critical/High/Medium/Low)
- Title (1 line, clear action)
- Description (1 sentence, "why")
- Estimated time (15 sec – 2 hours)
- Owner (PM/Client/Talent/System)
- Deadline (ASAP/Today/Tomorrow/date)
- CTA button (direct link to action)

---

## Project Gates System

**7 gates that must be cleared for project to start:**

### 1. PM_ASSIGNED

**Status:** Complete / Incomplete
**Blocks:** Everything
**Owner:** Admin / System

**Requirements:**
- PM assigned (auto or manual)
- PM certification verified
- PM accepted project

**If incomplete:**
- Action: Auto-assign PM
- Fallback: Admin as temporary PM

---

### 2. PAYMENT_RECEIVED

**Status:** Complete / Incomplete / Blocked
**Blocks:** Production start
**Owner:** PM → Client

**Requirements:**
- Base scope invoice paid
- Change orders approved (if any)
- Licenses/permits paid

**If incomplete:**
- Action: PM sends payment request
- Template: "Request payment"
- Link to invoice/payment page

---

### 3. BRIEF_COMPLETE

**Status:** Complete / Incomplete / Blocked
**Blocks:** Crew assignment (soft)
**Owner:** Client → PM

**Requirements:**
- Goal defined
- Target audience defined
- Key messages (3-5)
- CTA clear
- Brand assets uploaded
- Deliverables list confirmed

**If incomplete:**
- Action: Request brief from client
- Template: "Complete brief"
- Option: Schedule Brand Consultation

---

### 4. OUTCOME_PLAN (Soft Gate)

**Status:** Complete / Incomplete / Skipped
**Blocks:** None (soft gate)
**Owner:** PM + Client

**Requirements:**
- Outcome objectives set
- Success metrics defined
- Timeline agreed
- Deliverables confirmed

**If incomplete:**
- Action: Create outcome plan
- Can skip with PM approval
- Recommended for Premium clients

---

### 5. CREW_ASSIGNED

**Status:** Complete / Incomplete / Blocked
**Blocks:** Production start
**Owner:** PM

**Requirements:**
- All roles assigned
- Talent commitments accepted
- Skill match verified (no critical gaps)
- Gear coverage confirmed

**If incomplete:**
- Action: Auto-match crew
- Action: Manually assign
- Action: Request mentor (if skill gap)

---

### 6. LEGAL_COMPLETE

**Status:** Complete / Incomplete / Blocked
**Blocks:** Production start (if talent or client contracts required)
**Owner:** PM → Talent/Client

**Requirements:**
- Talent contracts signed
- Client agreement signed
- NDA signed (if required)
- Rights & Likeness confirmed

**If incomplete:**
- Action: Generate contracts
- Action: Request signatures
- System auto-detects required docs

---

### 7. SCHEDULE_CONFIRMED

**Status:** Complete / Incomplete / Blocked
**Blocks:** Production start
**Owner:** PM

**Requirements:**
- Milestones set
- Shoot dates confirmed (if applicable)
- Review deadlines set
- Delivery date confirmed

**If incomplete:**
- Action: Generate timeline
- Action: Confirm with client
- System detects conflicts

---

## Gates Progress Bar (UI)

```
PM   Payment   Brief   Outcome   Crew   Legal   Schedule
✓      ✓        ○        ○        ○      ○        ○

Progress: 2/7 (29%)

Status: In Progress

Blocked by: Payment, Brief
```

**Colors:**
- ✓ Green = Complete
- ⏱️ Blue = In Progress
- ○ Gray = Incomplete
- 🚫 Red = Blocked
- ➖ Gray outline = Skipped

**Click any gate → Details + Next Action**

---

## Next Best Action (NBA) Engine

### Priority Logic

**1. Hard Gates (Priority: 100)**
- PM not assigned → "Assign PM"
- Payment not received → "Request payment"
- Crew critical roles missing → "Assign crew"

**2. Deadlines (Priority: 80)**
- Consultation <24h → "Confirm consultation"
- Shoot day <48h → "Confirm crew + gear"
- Review deadline <24h → "Follow up on feedback"

**3. Blockers (Priority: 90)**
- Client feedback missing >48h → "Request decision"
- Assets missing → "Request assets"
- Approval pending >72h → "Proceed anyway option"

**4. Risks (Priority: 70)**
- AT_RISK task → "Apply playbook"
- CRITICAL task → "Escalate"

### NBA Examples (Concrete)

**Empty Brief:**
```
NBA:
  Title: Request Brief from Client
  Description: Brief is empty. Need goal, target, key messages.
  Time: 2 min
  Owner: PM
  Deadline: ASAP
  CTA: Send Brief Request
  
Action opens:
  Pre-filled message to client:
  "Hi [Client],
   
   To start your project, we need a few details:
   • Goal: What's the main objective?
   • Target audience: Who will watch this?
   • Key messages: 3-5 main points to communicate
   • CTA: What action should viewers take?
   
   You can fill this in here: [Link to brief]
   
   Or, if you'd like help defining this, we can schedule a 
   30-min Brand Consultation: [Schedule]
   
   Best,
   [PM Name]"
```

**Payment Pending:**
```
NBA:
  Title: Send Payment Request to Client
  Description: Base scope not paid. Project cannot start.
  Time: 1 min
  Owner: PM
  Deadline: ASAP
  CTA: Send Payment Request
  
Action opens:
  Pre-filled message to client:
  "Hi [Client],
   
   To start production, we need payment for the base scope:
   
   Invoice #: INV-2025-001
   Amount: 15,000 PLN
   Payment link: [Link]
   
   Once paid, we'll begin immediately.
   
   Expected start: 24 hours after payment
   
   Best,
   [PM Name]"
```

**Crew Unassigned:**
```
NBA:
  Title: Auto-Match Crew
  Description: 3 roles need assignment (Editor, Motion, Sound).
  Time: 10 min
  Owner: PM
  Deadline: Tomorrow
  CTA: Match Crew Now
  
Action opens:
  Crew Auto-Match screen:
  
  Role: Editor
    Suggested:
      1. Anna (Match: 94%, RI: 92, Available: Today)
      2. Mike (Match: 88%, RI: 85, Available: Tomorrow)
    
  Role: Motion Designer
    Suggested:
      1. Tom (Match: 92%, RI: 90, Available: Today)
    
  [Assign All Top Matches] [Customize]
```

**Rush Project:**
```
NBA:
  Title: Propose Express Fee or New Timeline
  Description: Deadline is 3 days, estimated work is 7 days.
  Time: 5 min
  Owner: PM
  Deadline: Today
  CTA: Propose Options
  
Action opens:
  Client Decision Card:
  
  Option A: Express Production (+3,000 PLN)
    • Dedicated crew
    • Priority pipeline
    • Delivery: 3 days (as requested)
    
  Option B: Standard Timeline (No extra cost)
    • Delivery: 7 days
    • Quality maintained
    
  [Send to Client]
```

---

## PM Playbooks & Checklists

### Playbooks = Pre-Built Workflows

**7 Playbooks:**

1. **Brief Verification**
2. **Payment & Billing Gate**
3. **Crew & Roles Assignment**
4. **Gear & Rentals**
5. **Location & Permits**
6. **Contracts & Legal**
7. **Schedule & Timeline**

---

### Playbook 1: Brief Verification

**Checklist:**

```
☑️ Goal/Objective defined
   What is the main purpose?
   [✓] / [Request from client]

☑️ Target Audience defined
   Who will watch/consume this?
   [✓] / [Request from client]

☑️ Key Messages (3-5)
   What are the main points?
   [✓] / [Request from client]

☑️ CTA (Call to Action)
   What action should audience take?
   [✓] / [Request from client]

☑️ Brand Assets uploaded
   Logo, colors, fonts, guidelines
   [✓] / [Request from client]

☑️ Deliverables confirmed
   Format, length, versions
   [✓] / [Request from client]

Progress: 3/6 (50%)

[Request Missing Info] [Mark Complete]
```

**If gaps:**
- Button: "Request Brief Completion"
- Opens pre-filled message to client
- OR
- Button: "Schedule Brand Consultation" (30/60 min)

---

### Playbook 2: Payment & Billing Gate

**Checklist:**

```
☑️ Base Scope Invoice Sent
   Status: Paid / Pending / Overdue
   [✓ Paid on Feb 15]

☑️ Change Orders Approved (if any)
   Status: None / Pending / Approved
   [No change orders]

☑️ Licenses/Permits Paid (if applicable)
   Status: N/A / Paid / Pending
   [N/A]

Progress: 3/3 (100%)

[✓ Payment Complete]
```

**If pending:**
- Button: "Send Payment Request"
- Pre-filled message to client
- Shows: Invoice link, amount, deadline

---

### Playbook 3: Crew & Roles Assignment

**Checklist:**

```
☑️ Editor assigned
   Mike (Match: 94%, RI: 92)
   [✓ Accepted]

☐ Motion Designer assigned
   Status: Unassigned
   [Auto-Match] [Manual Assign]

☐ Sound Designer assigned
   Status: Unassigned
   [Auto-Match] [Manual Assign]

☑️ Skill gaps checked
   Motion: Gap detected (Level 2 vs Level 4 required)
   [Suggest Mentor] [Swap Talent]

Progress: 2/4 (50%)

[Auto-Match All] [Review Crew]
```

**Auto-Match:**
- System suggests top 3 per role
- Shows: Match score, RI, availability, rate
- PM selects or auto-assigns top match

---

### Playbook 4: Gear & Rentals

**Checklist:**

```
☑️ Gear Requirements Defined
   From brief/shoot plan
   [✓ Complete]

☐ Crew Gear Coverage
   Camera: ✓ Covered by Mike (owns Sony A7S III)
   Lens: ✓ Covered
   Audio: ✗ Gap (Boom mic needed)
   Lighting: ✗ Gap (LED panel needed)
   
   [Find Rentals]

☐ Rentals Booked
   Boom mic: Rental XYZ (Available, 200 PLN/day)
   LED panel: Rental ABC (Available, 150 PLN/day)
   
   [Book Rentals]

☐ Gear Runner Assigned
   Who picks up/returns gear
   [Assign Talent] [PM will handle]

☐ Logistics Confirmed
   Pickup: Feb 20, 9:00 AM
   Delivery to: Shoot location
   Return: Feb 21, 6:00 PM
   
   [Confirm]

Progress: 1/5 (20%)
```

---

### Playbook 5: Location & Permits

**Checklist:**

```
☐ Location Requirements
   From brief: Office, modern, natural light
   [✓ Defined]

☐ Location Options Scouted
   Option A: Studio X (Available, 1,000 PLN/day)
   Option B: Client office (Free, confirm access)
   Option C: Coworking space Y (500 PLN/day)
   
   [Propose to Client]

☐ Location Confirmed
   Status: Pending client decision
   [Follow Up]

☐ Permits Required?
   Public space: No
   Private property: Yes (owner consent needed)
   
   [Generate Permit Checklist]

☐ Permits Obtained
   Owner consent: Pending signature
   [Send Request]

Progress: 1/5 (20%)
```

---

### Playbook 6: Contracts & Legal

**Checklist:**

```
☐ Required Documents Identified
   System auto-detects based on project type:
   • Talent Agreement (Editor, Motion, Sound)
   • Client Production Agreement
   • NDA (if selected by client)
   • Rights & Likeness (if talent on camera)
   
   [✓ Complete]

☐ Documents Generated
   Editor Agreement: Generated
   Motion Agreement: Generated
   Sound Agreement: Generated
   Client Agreement: Generated
   
   [✓ Complete]

☐ Signatures Collected
   Editor: ✓ Signed (Feb 15)
   Motion: Pending
   Sound: Pending
   Client: ✓ Signed (Feb 14)
   
   [Send Reminders]

☐ Documents Shared with Client
   ⚠️ Confirm before sharing
   [Confirm & Share]

Progress: 2/4 (50%)
```

**Confirm Modal (before sharing):**
```
⚠️ Share Legal Documents with Client?

Documents to share:
  • Talent Agreement - Editor (Mike)
  • Talent Agreement - Motion Designer (Anna)
  • Client Production Agreement (signed)

Client will see:
  • Talent names
  • Rates (if included in doc)
  • Terms

Are you sure you want to share these documents?

[Cancel] [Yes, Share Documents]
```

---

### Playbook 7: Schedule & Timeline

**Checklist:**

```
☐ Milestones Defined
   Pre-production: Feb 15-20
   Shoot day: Feb 21
   Edit: Feb 22-25
   Review: Feb 26-27
   Delivery: Feb 28
   
   [✓ Complete]

☐ Conflicts Detected
   None
   [✓ OK]

☐ Crew Availability Confirmed
   Editor (Mike): ✓ Available Feb 22-25
   Motion (Anna): ✗ Conflict Feb 24
   
   [Resolve Conflict]

☐ Client Review Deadlines Set
   Draft v1: Feb 26, 2:00 PM
   Final approval: Feb 27, 5:00 PM
   
   [Send to Client]

☐ Buffer Added
   Final delivery: Feb 28 (1 day buffer)
   [✓ Complete]

Progress: 4/5 (80%)
```

**If conflicts detected:**
```
⚠️ Timeline Conflict

Motion Designer (Anna) unavailable Feb 24.

Options:
  A. Swap Motion Designer
     Find replacement for Feb 24
     
  B. Adjust timeline
     Move motion work to Feb 23
     
  C. Split work
     Anna does 50% on Feb 23, replacement finishes

[Choose Option]
```

---

## Crew Auto-Match Screen

```
Auto-Match Crew

Project: Brand Explainer Video
Roles needed: 3

─────────────────────────────────

Role: Editor

Suggested Talents (Top 3):

1. Mike Johnson (Recommended)
   Match: 94/100
   • Skill fit: 98% (DaVinci Level 5)
   • Availability: Today
   • Gear: ✓ Owns gear
   • RI: 92 (Excellent)
   • Rate: 150 PLN/h
   
   [Assign Mike]

2. Anna Lee
   Match: 88/100
   ...

─────────────────────────────────

Role: Motion Designer

Suggested Talents (Top 3):

1. Tom White (Recommended)
   Match: 92/100
   • Skill fit: 95% (After Effects Level 5)
   • Availability: Tomorrow
   • Gear: ✓ Software license
   • RI: 90 (Excellent)
   • Rate: 180 PLN/h
   
   ⚠️ Minor skill gap: Cinema 4D (Need Level 3, has Level 2)
   Suggestion: 30-min mentor session (+150 PLN)
   
   [Assign Tom] [Assign with Mentor]

─────────────────────────────────

Role: Sound Designer

Suggested Talents (Top 3):

1. Sarah Kim
   Match: 96/100
   ...

─────────────────────────────────

Summary:
  Total roles: 3
  Matched: 3
  Perfect matches: 2
  Partial matches: 1 (Tom - needs mentor)

Total cost estimate: 15,800 PLN
  (Includes mentor session for Tom)

[Assign All Top Matches] [Customize Selections]
```

---

## No-Show Handling (Consultations)

### Client No-Show

**Scenario:**
```
Brand Consultation (60 min)
Scheduled: Feb 15, 2:00 PM
Client: Did not join
Status: No-show (detected at 2:15 PM)
```

**PM View:**
```
⚠️ Client No-Show: Brand Consultation

Client did not join the consultation.

Original booking:
  Duration: 60 min (Paid: 600 PLN)
  
Next steps:

Option A: Reschedule (Recommended)
  • Client already paid for 60 min
  • Pre-select 60 min (30/120 disabled)
  • Propose 2 time slots
  
  [Reschedule Consultation]

Option B: Proceed Without Consultation
  • Requires client approval
  • PM can start with available brief
  
  [Request Approval to Proceed]

Option C: Escalate to Admin
  • If client unresponsive
  
  [Escalate]
```

**Reschedule Modal (Pre-Filled):**
```
Reschedule Brand Consultation

Client no-showed on Feb 15, 2:00 PM.

Duration: 60 min (Pre-selected, paid)
  ○ 30 min (Disabled - client paid for 60)
  ● 60 min (Selected)
  ○ 120 min (Disabled - client paid for 60)

Available slots:
  ☑️ Tomorrow (Feb 16) at 10:00 AM
  ☑️ Feb 17 at 2:00 PM

Message to client:
  "Hi [Client],
   
   We missed you at today's consultation (Feb 15, 2:00 PM).
   
   No worries! Since you've already paid, let's reschedule.
   
   Available times:
   • Tomorrow (Feb 16) at 10:00 AM
   • Feb 17 at 2:00 PM
   
   Which works better for you?
   
   Best,
   [PM Name]"

[Send Reschedule Request]
```

**Key Rule:**
- **Client already paid → Same duration pre-selected**
- Other durations disabled (grayed out)
- No additional payment required

---

### Talent No-Show

**Scenario:**
```
Brand Consultation with Specialist
Scheduled: Feb 15, 2:00 PM
Talent: Did not join
Status: No-show
```

**PM View:**
```
⚠️ Talent No-Show: Brand Consultation

Talent (Mike - Specialist) did not join.

Impact:
  • Client waiting
  • Consultation blocked
  • Project start delayed

Actions:

Option A: Reschedule with Same Talent
  • PM discusses with Mike
  • Talent gets internal note (strike)
  
  [Reschedule with Mike]

Option B: Assign Replacement Talent
  • Find different specialist
  • Brief new talent
  
  [Find Replacement]

Option C: Escalate
  • Pattern of no-shows (if 3rd time)
  
  [Escalate to Admin]

Talent RI Impact: -15 points
```

---

## Communication Templates

### Template: Request Brief

**To:** Client
**Tone:** Concierge

```
Subject: Let's Complete Your Project Brief

Hi [Client Name],

Great to have you with HITRO!

To start your [Project Type], we need a few details:

1. Goal: What's the main objective?
2. Target Audience: Who will watch this?
3. Key Messages: 3-5 main points to communicate
4. CTA: What action should viewers take?
5. Brand Assets: Logo, colors, fonts (if available)

You can fill this in here: [Link to Brief]

Or, if you'd like help defining your vision, we can schedule 
a 30-min Brand Consultation: [Schedule Link]

Looking forward to creating something great!

Best,
[PM Name]
Production Manager
```

---

### Template: Request Payment

**To:** Client
**Tone:** Professional

```
Subject: Ready to Start — Payment Required

Hi [Client Name],

Your project is ready to begin!

To kick off production, we need payment for the base scope:

Invoice: #INV-2025-001
Amount: [Amount] PLN
Payment link: [Link]

Once paid, we'll start immediately:
  Expected start: 24 hours after payment
  Delivery: [Deadline]

Questions? Just reply to this message.

Best,
[PM Name]
Production Manager
```

---

### Template: Propose Timeline Change

**To:** Client
**Tone:** Concierge

```
Subject: Timeline Adjustment Needed

Hi [Client Name],

After reviewing your project requirements, we've identified a 
potential timeline concern:

Current deadline: [Date]
Estimated work: [X] days

To deliver quality on time, we have two options:

Option A: Express Production (+[Amount] PLN)
  • Dedicated crew
  • Priority pipeline
  • Delivery: [Original Deadline]

Option B: Standard Timeline (No extra cost)
  • Delivery: [New Deadline] (+[X] days)
  • Quality maintained
  • No rush fees

Which works better for you?

[Choose Option A] [Choose Option B]

Best,
[PM Name]
Production Manager
```

---

## Empty States (UX Rules)

**Every empty state must:**
1. Explain why it's empty
2. Show what to do next
3. Have 1 clear CTA

### Example: Empty Mission Control

```
[Icon: Clipboard]

No Projects Yet

You haven't been assigned to any projects.

What happens next:
  • New projects are auto-assigned based on your 
    availability and specialization
  • You'll be notified when assigned
  • Check back here for your mission control

[View All Projects] [Update Availability]
```

### Example: Empty Next Steps

```
[Icon: CheckCircle]

All Caught Up!

No immediate actions needed.

Your project is on track:
  • All gates cleared
  • No risks detected
  • Next milestone: [Date]

[View Full Project] [Review Timeline]
```

---

## Best Practices for PMs

### 1. Check Mission Control Daily

**Morning routine:**
- Review "Your Next Steps"
- Check gates progress
- Resolve blockers (red items)
- Communicate with client if needed

### 2. Use Checklists

**Don't guess:**
- Each project type has playbook
- Follow checklist sequentially
- Mark complete as you go
- System tracks progress

### 3. Communicate Proactively

**Before client asks:**
- Status updates at milestones
- Flag risks early
- Propose solutions, not just problems

### 4. Leverage Automation

**Let system help:**
- Auto-match crew (don't search manually)
- Use templates (don't write from scratch)
- Let NBA engine prioritize (don't guess)

---

## Future Enhancements

1. **AI Briefing** — PM asks questions, AI generates brief
2. **Predictive NBA** — System predicts next actions before they're critical
3. **Voice Commands** — "Assign crew to Project X"
4. **Mobile App** — Check next steps on phone
5. **PM Copilot Chat** — Ask "What should I do about late client feedback?"

---

*HITRO PM Autopilot — Mission Control, not guessing.* 🎯🚀
