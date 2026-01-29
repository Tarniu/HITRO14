# HITRO AT RISK Engine & Review Orchestration

## Part 1: AT RISK Engine + Playbooks

### Philosophy: Detect Early, Rescue Fast

**Problem:** Projects fail when issues are detected too late. Manual firefighting = chaos.

**Solution:** Autopilot risk detection + step-by-step rescue playbooks.

---

## Task Types

### PRODUCTION
Clear deliverable, defined scope.

**Example:** Edit 2-minute brand video
- Estimate: 6-8 hours
- Definition of Done: Exported in 1080p, color graded, audio mixed
- Dependencies: Client approval of rough cut

### EXPLORATION
R&D, discovery, experimentation.

**Example:** Test 3 motion styles for client selection
- Timebox: 2 hours
- Outcome Required: Client selects 1 style
- Definition of Done: 3 style samples + recommendation

**Critical Rule:** EXPLORATION tasks MUST have timebox. No endless R&D.

---

## Risk States

```
OK
  → On track, no concerns

WATCH (Minor concern)
  → Blocked 24h
  → 70% of estimate used
  → Client feedback delayed

AT_RISK (Significant risk)
  → Blocked 48h
  → 100% of estimate used
  → No client feedback 48h

CRITICAL (Deadline in jeopardy)
  → Blocked 72h
  → 130% of estimate used
  → Deadline <12h
```

---

## Risk Detection Rules (Auto-Triggered)

### 1. Time Overrun (PRODUCTION)

```
Task: Edit Video
Estimate: 8h (likely)

Hours spent: 5.6h (70% of 8h)
  → Status: WATCH
  → System: Gentle notification to PM

Hours spent: 8h (100%)
  → Status: AT_RISK
  → System: Suggest playbook (Mentor/Swap)

Hours spent: 10.4h (130%)
  → Status: CRITICAL
  → System: Escalate to PM, propose immediate action
```

### 2. Timebox Exceeded (EXPLORATION)

```
Task: Test motion styles
Timebox: 2 hours

After 2h:
  → Require "Outcome Card": Decision + recommendation

If no outcome:
  → Status: AT_RISK
  → System: Suggest playbook (Timebox extension/Mentor/Scope Cut)
```

### 3. Blocked Dependencies

```
Task: Edit video
Blocked by: Client approval of rough cut
Blocked since: 18h
  → Status: OK (within 24h)

Blocked since: 30h
  → Status: WATCH
  → System: Gentle ping to client

Blocked since: 50h
  → Status: AT_RISK
  → System: "Proceed anyway" option to PM

Blocked since: 74h
  → Status: CRITICAL
  → System: Auto-suggest "Proceed with best available" if client pre-approved
```

### 4. No Client Feedback

```
Feedback needed: Review video draft
Requested: 20h ago
  → Status: OK

Requested: 30h ago
  → Gentle reminder to client

Requested: 50h ago
  → Status: AT_RISK
  → Offer decision: "Proceed / Extend deadline"

Requested: 74h ago
  → Status: CRITICAL
  → If client enabled "auto-proceed policy": Proceed automatically
  → Log audit trail
```

---

## Playbooks (Rescue Procedures)

### When to Use Which Playbook

| Playbook | Best For | Time Impact | Cost Impact |
|----------|----------|-------------|-------------|
| **TIMEBOX** | EXPLORATION, uncertainty | Prevents endless work | No cost |
| **MENTOR** | Low confidence, skill gap | Unblocks in hours | 150-250 PLN |
| **SWAP** | Wrong talent, major skill gap | 1-2 day handover | 0-500 PLN |
| **PARALLELIZE** | Large task, tight deadline | 30-50% faster | +400-800 PLN |
| **SCOPE_CUT** | Timeline at risk | Saves 1-5 days | Reduces cost |
| **EXTEND_DEADLINE** | Quality at risk | +3-7 days | No cost |
| **ESCALATE** | Complex situation | Depends | Depends |

---

### Playbook 1: TIMEBOX + DECISION

**When:** EXPLORATION task, uncertain outcome, no clear data.

**Steps:**
```
1. Set Timebox (5 min)
   PM: Define limit (60-120 min)
   PM: Define outcome requirement

2. Execute Within Timebox (as defined)
   Talent: Research/test/explore
   Talent: Document findings

3. Make Decision (15 min)
   PM: Review findings
   PM: Choose "good enough" solution
   PM: Document decision
```

**Example:**
```
Task: Choose animation style for brand video

Problem: Client said "something modern" — 100 options exist.

Playbook:
  1. Timebox: 90 minutes
  2. Outcome: Test 3 styles, recommend 1
  3. Decision: Client selects from 3 (not 100)

Result: Decision made in 90 min vs. days of indecision.
```

---

### Playbook 2: MENTOR / PAIRING

**When:** Skill gap, low confidence, or task stalled.

**Steps:**
```
1. Identify Mentor (10 min)
   PM: Find Level 5 expert
   PM: Schedule 30-60 min session

2. Mentor Session (30-60 min)
   Talent: Explain challenge
   Mentor: Show approach
   Talent: Take notes

3. Create Deliverables (15 min)
   Talent: Write checklist
   Talent: Create template
   System: Add to Knowledge Base
```

**Example:**
```
Task: Color grade HDR footage

Problem: Talent has Level 2 HDR skills, task requires Level 4.

Playbook:
  1. Mentor: Sarah (Level 5 HDR expert)
  2. Session: 60 min, covers HDR workflow
  3. Deliverables:
     - HDR grading checklist
     - DaVinci preset pack
     - Reference images
     → Added to Knowledge Base

Result: Task unblocked, talent leveled up, KB enriched.
```

---

### Playbook 3: SWAP TALENT

**When:** Significant skill gap, prolonged stall, wrong match.

**Steps:**
```
1. Assess Progress (20 min)
   PM: Document completed work
   PM: List remaining work

2. Find Replacement (30 min)
   System: Auto-suggest matched talents
   PM: Select best match

3. Handover (1-2 hours)
   PM: Brief new talent
   PM: Transfer files
   New talent: Confirm approach
```

**Example:**
```
Task: Advanced motion graphics

Problem: Current talent (Mike) has After Effects Level 2, task needs Level 5.

Playbook:
  1. Mike completed 30% (storyboard)
  2. Replacement: Anna (Level 5, RI: 92)
  3. Handover: Mike's files → Anna
  4. Anna completes in 2 days vs. Mike's estimated 7 days

Result: Quality maintained, deadline met, Mike paid for work done.
```

---

### Playbook 4: SCOPE CUT

**When:** Timeline at risk, some elements "nice to have."

**Steps:**
```
1. Identify Cut Options (30 min)
   PM: List 2-3 reduction options
   PM: Estimate time savings
   PM: Assess impact

2. Present to Client (15 min)
   PM: Create decision card
   PM: Show impact analysis
   Client: Choose option

3. Execute Cut (20 min)
   PM: Update tasks
   PM: Adjust timeline
   PM: Communicate to team
```

**Example:**
```
Project: Brand video (3 min)

Problem: Deadline in 3 days, 5 days of work remaining.

Options:
  A. Remove animated intro (saves 2 days)
     Impact: Simpler opening, still professional
  
  B. Simplify motion graphics (saves 1.5 days)
     Impact: Static text vs. animated
  
  C. Cut B-roll scenes 3-5 (saves 1 day)
     Impact: Faster pacing, less variety

Client selects: Option B (simplify motion)

Result: Deadline met, quality maintained, client satisfied.
```

---

## PM Risk Center

**New tab in project: "Risk Center"**

### Risks by Priority

```
🔥 CRITICAL (2)
  • Task: Color grading — Blocked 74h (client approval)
    Playbook: Proceed with current version
    
  • Task: Motion graphics — 140% over estimate
    Playbook: Swap talent

⚠️ AT RISK (3)
  • Task: Sound design — No feedback 50h
    Playbook: Proceed anyway / Extend
    
  • Task: Exploration — Timebox exceeded
    Playbook: Decision required
    
  • Task: Edit — Skill gap detected
    Playbook: Mentor session

👁️ WATCH (1)
  • Task: Script approval — Blocked 28h
    Action: Gentle ping to client
```

### One-Click Apply

```
PM clicks: "Apply Playbook: Mentor"

System:
  1. Shows mentor options (availability, cost)
  2. PM selects mentor + time
  3. System:
     - Schedules session
     - Notifies talent
     - Updates task status
     - Sends 1 clear message to talent
```

---

## Talent Risk Banner

**In "My Commitments" dashboard:**

```
⚠️ AT RISK: Color Grading Task

What's blocking:
  Client approval needed (waiting 50 hours)

What you can do:
  [Request PM Decision]

💡 Explain: We're waiting for client feedback. PM can decide to proceed with current version to keep project on schedule.
```

**CTA Actions (Context-Aware):**
- `REQUEST_MENTOR` → Opens mentor selection
- `REPORT_BLOCKER` → Opens blocker form for PM
- `PROPOSE_SCOPE_CUT` → Opens scope reduction suggestion
- `REQUEST_PM_DECISION` → Alerts PM to make call

---

## Client Decision Cards

**Client sees in Mission Control:**

```
Decision Needed: Proceed or Wait?

Context:
  We're waiting for final approval on video draft.
  2 of 3 reviewers responded (Sarah ✓, Tom ✓, Anna pending).

To keep project on schedule, we recommend proceeding with current feedback.

Options:

● Proceed (Recommended)
  Timeline: On schedule (delivery Friday)
  Quality: Uses feedback from 2 reviewers
  
○ Wait for all feedback
  Timeline: +3 days (delivery Monday)
  Quality: All 3 reviewers' input

Decide by: Tomorrow 2:00 PM (18 hours)

What if you don't respond:
  We'll proceed automatically (you enabled auto-proceed policy).

[Proceed] [Wait for All]
```

**Tone:** Concierge, never "AT RISK" or "CRITICAL" to client. Always "to keep on schedule" or "to protect quality."

---

## Auto Communication Format

Every message follows:

```
Subject: [What's Happening]

What's happening:
  [Clear statement of situation]

Why:
  [Root cause, no blame]

What we propose:
  [Solution with playbook]

What we need from you:
  [Specific action, 1-2 options max]

By when:
  [Deadline with timezone]

What happens if not:
  [Consequence, neutral tone]

[Primary CTA] [Secondary CTA]
```

**Example (to Client):**
```
Subject: Quick Decision Needed: Video Review

What's happening:
  We're ready to move to final color grading, but we're waiting for your approval of the current edit.

Why:
  To keep your delivery date (Friday), we need to start color work by tomorrow.

What we propose:
  Proceed with the edit as-is. If you spot changes later, we can address them in the included revision round.

What we need from you:
  Approve the current edit, or let us know if you need more time to review.

By when:
  Tomorrow (Wednesday) at 2:00 PM CET

What happens if not:
  To protect quality, we'll extend delivery to Monday (+3 days).

[Approve Current Edit] [Need More Time]
```

---

## Part 2: Review Rounds & Approval Orchestration

### Philosophy: Collect Feedback Without Paralysis

**Problem:** Projects stall waiting for stakeholder feedback. Endless revision loops.

**Solution:** Structured review rounds + "proceed anyway" + revision budget.

---

## Review Round Lifecycle

```
PENDING
  → Review created, not yet sent

IN_REVIEW
  → Sent to reviewers, collecting feedback

LOCKED
  → Review period ended (deadline passed)

APPROVED
  → Decision maker approved

CHANGES_REQUESTED
  → Revisions needed, start new round

EXPIRED
  → Deadline passed, no decision
```

---

## Reviewer Roles

| Role | Can View | Can Comment | Can Suggest | Can Approve |
|------|----------|-------------|-------------|-------------|
| **VIEW_ONLY** | ✓ | ✗ | ✗ | ✗ |
| **COMMENT** | ✓ | ✓ | ✗ | ✗ |
| **SUGGEST** | ✓ | ✓ | ✓ | ✗ |
| **DECISION_MAKER** | ✓ | ✓ | ✓ | ✓ |

**Rule:** Only DECISION_MAKER can click "Approve" or "Request Changes."

---

## External Reviewers (Magic Links)

**Client wants boss/client to review, but they're not in system.**

**Flow:**
```
1. Client clicks: "Invite External Reviewer"

2. Modal:
   Email: boss@client.com
   Name: John (optional)
   Role: Comment
   
3. System generates:
   https://hitro.app/review/magic/abc123xyz
   Expires: 7 days
   
4. Boss receives email:
   "Review video for [Client] — no login needed"
   [Review Now]
   
5. Boss clicks → Views video → Leaves comments
   (No account, no registration)

6. Magic link expires automatically
```

**Security:**
- One-time or limited use
- Expires in 7 days (configurable)
- Revocable by client/PM
- No access to other projects

---

## "Proceed Anyway" Mechanism

**Problem:** PM waits for all reviewers, but 1 person doesn't respond. Project stalls.

**Solution:** PM requests permission to proceed.

### Flow

```
1. PM clicks: "Request Permission to Proceed"

2. System generates decision card to client:

   Decision Needed: Proceed with Current Feedback?
   
   Context:
     We have feedback from 2 of 3 reviewers:
       • Sarah ✓ (5 comments)
       • Tom ✓ (2 comments)
       • Anna ✗ (no response, pinged 2x)
   
   To keep delivery on schedule (Friday), we recommend proceeding.
   
   Options:
   
   ● Proceed (Recommended)
     Timeline: On schedule
     Quality: 7 comments to address
     
   ○ Wait for Anna
     Timeline: +3 days delay
     Quality: All 3 reviewers' input
   
   Decide by: Tomorrow 2:00 PM
   
   Auto-proceed:
     If you don't respond, we'll proceed automatically
     (you enabled this in project settings).

3. Client decision:
   - Clicks "Proceed" → Round locked, PM starts revisions
   - Clicks "Wait" → Extend deadline, ping Anna again
   - No response → Auto-proceed if enabled

4. System logs:
   [Audit] Client approved proceed with 2/3 reviewers at [timestamp]
```

---

## Revision Budget

**Every project has:**
- Included revisions (e.g., 2 rounds)
- Extra revision cost (e.g., 2,000 PLN per round)

### UI (Client View)

```
Revision Budget

Included: 2 rounds
Used: 1 round

Remaining: 1 round

[Review Current Draft]
```

### Overflow

```
⚠️ Extra Revision Needed

Your package includes 2 revision rounds.
Current round: 3

Additional cost: 2,000 PLN

This will be added to your invoice.

[Approve Extra Revision] [Reduce Scope Instead]
```

**Auto Change Order:**
- System detects round 3
- Creates draft change order
- PM approves
- Sent to client
- Client approves → Production continues

---

## Timecode Comments

**Video/audio player with pinned comments.**

### Comment Structure

```
Timecode: 01:23
Author: Sarah (Decision Maker)
Priority: MUST

"Logo appears too late. Move to 01:18."

Assigned to: Editor (Mike)
Status: Open

[Mark In Progress] [Resolve]
```

**Priorities:**
- **MUST** — Must fix (red)
- **SHOULD** — Should fix (orange)
- **NICE** — Nice to have (gray)

**Player Features:**
- Click timeline → Add comment at that time
- Click comment → Jump to timecode
- Filter: MUST/SHOULD/NICE
- Filter: Open/Resolved
- Filter: By author

---

## Review Hub (New Tab in Project)

### Assets List

```
Assets & Versions

Draft v1 (Video)
  Status: Approved ✓
  Round: 1 of 2
  Reviewed: Feb 15, 2025
  
Draft v2 (Video)
  Status: In Review
  Round: 2 of 2
  Due: Tomorrow 2:00 PM
  Responses: 2/3
  
  [View & Comment]

Final Cut (Video)
  Status: Pending
  Round: Not yet reviewed
```

### Timeline

```
Review Timeline

Feb 15 — Draft v1 approved (7 comments resolved)
Feb 16 — Draft v2 submitted for review
Feb 17 — Reminder sent to Anna
Feb 18 — PM requested proceed permission
```

### Pending Decisions

```
⚠️ Action Needed

Draft v2 Review
  Due: Tomorrow 2:00 PM
  Urgency: High
  
  [Make Decision]
```

---

## Auto Reminders (Zero Spam)

**Rules:**
- Max 1 reminder per day per reviewer
- Initial invite: Immediate
- Follow-up: 24h before deadline
- Final reminder: 2h before deadline

**Example:**
```
Day 1 (Mon 10:00): Initial invite sent
Day 2 (Tue 10:00): No action → Follow-up sent
Day 3 (Wed 12:00): 2h before deadline → Final reminder

After deadline: No more reminders
```

---

## Upsell Opportunities (Post-Review)

**Trigger smart offers after key moments:**

### 1. After Approval

```
✨ Suggestion: Variant Factory

You just approved your brand video (long-form).

We can create:
  • 3× 15-sec social clips
  • 1× 60-sec LinkedIn version
  • 1× 9:16 Instagram Story

Price: 1,500 PLN
Delivery: +2 days

[Create Variants] [Not Now]
```

### 2. After Delay (Multiple Rounds)

```
💡 Consider: Feedback Workshop

Your project has had 4 revision rounds (avg is 2).

We offer a 2-hour workshop to streamline feedback:
  • Align stakeholders upfront
  • Set decision criteria
  • Reduce revision rounds

Price: 800 PLN
Next available: Tomorrow

[Schedule Workshop] [Learn More]
```

### 3. After Global Distribution Selected

```
🌍 Suggestion: Localization Pack

You selected "Global" distribution channels.

Add:
  • Subtitles (5 languages)
  • Voice-over (English/Spanish)

Price: 2,500 PLN
Delivery: +5 days

[Add Localization] [Not Now]
```

**Timing:** Only show when relevant. Never spam.

---

## Best Practices

### For PMs

**1. Set Realistic Deadlines**
- Give reviewers 48-72h minimum
- Account for weekends
- Buffer for unexpected delays

**2. Use Proceed Wisely**
- Don't wait forever
- 2/3 responses often enough
- Document decision

**3. Track Revision Budget**
- Warn client at 80% (round 1.6 of 2)
- Prepare change order before overflow
- Explain value of included rounds

### For Clients

**1. Invite Right People**
- Decision maker = 1 person
- Commenters = stakeholders
- Viewers = FYI only

**2. Enable Auto-Proceed**
- If you trust PM to move forward
- Prevents endless waits
- Can always override

**3. Use Timecode Comments**
- Specific timestamp = clear feedback
- Priority (MUST/SHOULD/NICE) helps PM prioritize
- Assign to talent if you know who

---

## Integration: Risk + Review

**When review causes risk:**

```
Project: Brand Video
Task: Address client feedback

Risk detected:
  - Client submitted 15 MUST comments
  - Original estimate: 4h
  - Actual time needed: 12h
  
Risk state: AT_RISK

Playbook suggested: SCOPE_CUT or EXTEND_DEADLINE

PM decision:
  1. Contact client
  2. Show options:
     A. Address all 15 (extend +2 days)
     B. Address top 10 MUST, defer 5 SHOULD (on schedule)
  3. Client selects B
  4. PM marks 5 comments "Won't Fix (this round)"
  5. Project back on track
```

---

## Future Enhancements

**Risk Engine:**
1. **Predictive Risk** — ML predicts risk before it happens
2. **Team Patterns** — "This crew historically struggles with X"
3. **Auto-Apply Playbooks** — PM pre-approves, system executes

**Review:**
1. **AI Summary** — Auto-summarize 50 comments → 5 themes
2. **Video Annotations** — Draw on frame, not just timecode
3. **Approval Templates** — Checklists per project type

---

*HITRO Risk & Review — Detect early, rescue fast, collect feedback without paralysis.* 🎯✨
