# HITRO Client Feedback Orchestrator

## Philosophy: Collect Feedback, Don't Get Stuck

The Feedback Orchestrator solves a critical problem: **collecting feedback from multiple stakeholders without blocking production indefinitely**.

**Core Principles:**
1. **Timebox reviews** — Every review has a deadline
2. **Proceed with what you have** — If not everyone responds, client decides
3. **No infinite loops** — System prevents analysis paralysis
4. **One next action** — Client always sees 1-2 clear steps
5. **AI reduces chaos** — Auto-summarize, detect conflicts, suggest change orders

---

## Core Concepts

### 1. Review Versions

Each deliverable goes through review cycles:
- **V1** — First draft
- **V2** — After client feedback
- **V3** — Final tweaks

Each version has:
- **Video file + timecode comments**
- **Stakeholders** (who needs to review)
- **Review window** (timebox: 24h/48h/72h)
- **Status** (IN_REVIEW / AT_RISK / APPROVED / CHANGES_REQUESTED)

### 2. Stakeholder Roles

| Role | Can Do | Blocks Project? |
|------|--------|----------------|
| **VIEWER** | View only | No |
| **COMMENTER** | View + comment | No |
| **APPROVER** | View + comment + approve | Optional |
| **FINAL_DECIDER** | Makes final call + change orders | Yes (default) |
| **EXTERNAL_GUEST** | Magic link access (no account) | No (default) |

**Key Insight:** Only "blocking" stakeholders prevent project from proceeding.

### 3. Review Window (Timebox)

Every review has a deadline:

```
Review Window: 48 hours
Start: Monday 10:00
Due: Wednesday 10:00

Progress:
  0-70%: Normal
  70-90%: AT RISK (reminders sent)
  90-100%: CRITICAL (decision required)
  >100%: Auto-proceed (if enabled)
```

**What happens at 70%:**
- System sends reminders
- PM sees "AT RISK" alert
- Client gets gentle nudge

**What happens at deadline:**
- If `proceedIfNoResponse = true` → Client gets decision modal
- If `proceedIfNoResponse = false` → Project pauses (rare)

---

## The "Proceed Decision" Flow

### Scenario: Not Everyone Responded

**Current status:**
- 5 stakeholders invited
- 3 responded (60%)
- 2 missing (external guests)
- 12 comments collected
- 12h until deadline

**System presents 3 options:**

#### Option 1: Proceed with Current Feedback ✅ RECOMMENDED
- **What:** Continue with 12 comments from 3 reviewers
- **Impact:** Project stays on schedule
- **Best for:** When missing stakeholders are non-blocking

#### Option 2: Extend Review Window by 24h
- **What:** Give more time for responses
- **Impact:** Delivery shifts by 1 day
- **Best for:** When key stakeholder needs more time

#### Option 3: Pause Project
- **What:** Wait indefinitely for all reviewers
- **Impact:** Timeline at risk, possible cost increase
- **Best for:** Rare cases (legal/compliance)

**Client chooses → Decision recorded → Production continues**

---

## Timecode Comments

### Comment Structure

```
Timecode: 01:23
Category: COPY
Severity: MUST
Author: Jane Kowalski (Final Decider)

"Company name should be 'ACME Corporation' not 'ACME Corp'"

Status: OPEN
Assigned to: Video Editor
```

### Categories

- **BUG** — Technical issue
- **STYLE** — Visual/design
- **COPY** — Text/script
- **TIMING** — Pacing/duration
- **AUDIO** — Sound/music/voice
- **LEGAL** — Legal/compliance
- **BRAND** — Brand guidelines
- **OTHER** — Misc

### Severity

- **NICE_TO_HAVE** — Optional improvement
- **SHOULD** — Recommended change
- **MUST** — Critical (blocks approval)

---

## AI Feedback Summary

### What It Does

After stakeholders comment, AI analyzes all feedback and generates:

**1. Top Changes**
- MUST changes (critical)
- SHOULD changes (recommended)
- NICE-TO-HAVE (optional)

**2. Conflict Detection**
```
Conflict: Timing
  Person A: "Make it shorter (2:30)"
  Person B: "Add more detail (3:00)"
  
Recommendation: PM to clarify priority with client
```

**3. Scope Change Detection**
```
Detected: NEW_SCENE
  Comment: "Can we add a product demo scene?"
  
Impact:
  +3 days
  +5,000 PLN
  Complexity: MEDIUM
  
Action: Create Change Order
```

**4. Sentiment Analysis**
- POSITIVE → Ready to approve
- NEUTRAL → Some changes needed
- NEGATIVE → Major concerns

**5. Recommendations**
- Prioritized actions for PM
- Assigned to (CLIENT/PM/TALENT)

---

## Change Orders (from Feedback)

### Auto-Detection

AI detects scope changes from comments:

**Triggers:**
- "Can we add..." → NEW_SCENE / NEW_TALENT
- "In Spanish too" → NEW_LANGUAGE
- "16:9 and 9:16" → NEW_FORMAT
- "One more round" → ADDITIONAL_ROUNDS
- "Use in paid ads" → PAID_USAGE

**System creates draft change order:**
```
Title: Add Spanish Version
Description: Client requests Spanish translation + voice-over

Impact:
  Timeline: +5 days (new delivery: Feb 20)
  Budget: +8,000 PLN
    - Translation: 2,000 PLN
    - Spanish voice talent: 4,000 PLN
    - Editing/mixing: 2,000 PLN
  
  New Deliverables:
    - Spanish version (3:00)
    - Spanish SRT subtitles

Status: DRAFT
```

**PM reviews → Sends to client → Client approves → Scope updated**

---

## External Guests (Magic Links)

### How It Works

**Problem:** Client wants their client to review, but don't want them in system.

**Solution:** Magic links

**PM/Client invites:**
```
Email: endclient@external.com
Name: External Stakeholder
Role: EXTERNAL_GUEST
Generate magic link: ✓
```

**System creates:**
```
https://hitro.app/review/magic/abc123xyz

Expires: 7 days
Permissions: View + Comment (optional)
```

**External guest:**
- Clicks link
- No login required
- Watches video
- Leaves comments (if enabled)
- Simple "Looks good" or "Needs changes" button

**Security:**
- Link expires after 7 days
- One-time use option
- No access to project data
- Comments visible to PM/client only

---

## Review Status Flow

```
DRAFT
  ↓ (PM uploads version)
IN_REVIEW
  ↓ (70% time elapsed, no key responses)
AT_RISK
  ↓ (Stakeholders comment)
WAITING_APPROVAL
  ↓ (Final decider approves)
APPROVED ✓
```

**Or:**

```
WAITING_APPROVAL
  ↓ (Final decider requests changes)
CHANGES_REQUESTED
  ↓ (Talent creates V2)
[back to IN_REVIEW]
```

**Or:**

```
AT_RISK
  ↓ (Client chooses "Proceed")
PROCEEDED
  ↓ (Production continues)
```

---

## Risk Alerts

### Automatic Detection

System monitors and alerts:

**1. APPROACHING_DEADLINE**
```
Severity: HIGH
75% of review window elapsed
2 key stakeholders haven't responded

Actions:
  1. Send reminder to stakeholders
  2. Present "proceed decision" to client
```

**2. MISSING_KEY_APPROVER**
```
Severity: CRITICAL
Final decider hasn't responded
Deadline in 6 hours

Actions:
  1. Send urgent reminder
  2. Call client (PM action)
```

**3. CONFLICTING_FEEDBACK**
```
Severity: MEDIUM
2 stakeholders have opposing views

Actions:
  1. PM to clarify with client
  2. Schedule quick call
```

**4. SCOPE_CREEP_DETECTED**
```
Severity: HIGH
Comments suggest scope expansion

Actions:
  1. Create change order draft
  2. Discuss budget/timeline with client
```

**5. NO_RESPONSE**
```
Severity: HIGH
0 stakeholders responded in 36h

Actions:
  1. Check if emails delivered
  2. Call client
```

**6. DEADLINE_PASSED**
```
Severity: CRITICAL
Review deadline passed, no decision

Actions:
  1. Auto-proceed (if enabled)
  2. Escalate to PM
```

---

## Client Experience: Minimal Clicks

### Review Page (Client View)

**Top:**
```
┌─────────────────────────────────────────┐
│ ✅ Version 1 Review                     │
│ IN_REVIEW                               │
│                                         │
│ ⏱️ 12h remaining                        │
│ Due: Wednesday, 10:00 AM                │
│                                         │
│ 👉 Next Step:                           │
│ Make Decision (2 min)                   │
│ [Make Decision]                         │
└─────────────────────────────────────────┘
```

**Video + Comments:**
```
[▶️ Video Player]

Comments (12):
  00:15 - MUST - Company name correction
  00:45 - SHOULD - Timing adjustment
  02:00 - MUST - Logo update
```

**Right Sidebar:**
```
Reviewers (3/5 responded)
  ✅ Jane (Final Decider) - Commented
  ✅ Tom (Approver) - Approved
  ⏳ External Guest - Invited
  ⏳ Sales Director - Invited
  
[Invite More]
```

**AI Summary:**
```
🤖 AI Summary

Must Change: 3
Should Change: 6
Nice-to-Have: 3

Overall: Positive Feedback
Ready to approve after addressing 3 critical items

[View Full Summary]
```

**Always 1 Next Action:**
- "Add your feedback" → [Add Comment]
- "Approve version" → [Approve] [Request Changes]
- "Decide: Proceed or wait?" → [Make Decision]

---

## PM Experience: Full Control

### PM Dashboard

**Tabs:**
1. Active Reviews
2. All Comments
3. Stakeholders
4. AI Summary
5. Change Orders
6. Risk Alerts

**Risk Controls:**
- Force send reminder
- Change deadline
- Mark stakeholder as blocking/non-blocking
- Lock version (no more comments)
- Create manual change order

**Timeline Integration:**
- Review delays → Timeline updates
- Change orders → Milestone shifts
- Risk alerts → Dashboard warnings

---

## Integration Points

### 1. Client Mission Control
- Shows active review status
- Next action CTA
- Urgent alerts

### 2. Payments & Costs
- Change orders → New costs
- Client approves → Invoice updated

### 3. Timeline/Schedule
- Review decisions affect dates
- "Proceed" vs "Extend" updates milestones

### 4. Contracts/Rights Vault
- If feedback requests paid ads → Check licenses
- If new talent needed → Check releases

### 5. Activity Feed
- Version uploaded → Event
- Comment added → Event
- Decision made → Event
- Change order created → Event

---

## Best Practices

### For PM

**1. Set Realistic Windows**
- 24h for simple reviews
- 48h for complex (default)
- 72h for many stakeholders

**2. Mark Blocking Wisely**
- Only final decider = blocking (usually)
- External guests = non-blocking (usually)

**3. Send Reminders Early**
- At 50% (gentle)
- At 70% (nudge)
- At 90% (urgent)

**4. Use AI Summary**
- Share with client
- Helps prioritize changes
- Detects conflicts early

**5. Proceed Proactively**
- Don't wait forever for external guests
- Client's deadline matters most

### For Client

**1. Invite Right People**
- Fewer is better (3-5 max)
- Mark only true decision-makers as blocking

**2. Respond Quickly**
- Delays cascade
- Team is waiting

**3. Trust "Proceed" Option**
- If you have enough feedback → go
- Waiting for 100% often wastes time

**4. Use Timecode Comments**
- Specific = faster fixes
- "At 1:23" vs "somewhere in the middle"

---

## Gamification (Subtle)

**Progress indicators:**
```
Review Completion: 3/5 reviewers (60%)
[████████░░] 

Time Saved: 35 minutes
(vs. email back-and-forth)

Your average response time: 14h
(Industry avg: 48h) ⭐
```

**Premium language:**
- ✓ "On-time secured"
- ✓ "Priority care active"
- ✓ "Concierge-level support"

**No infantile badges:**
- ❌ "Super Reviewer!"
- ❌ "Speedster Badge"

---

## Future Enhancements

1. **Video Annotations** — Draw on frame, not just timecode
2. **Voice Comments** — Record audio feedback
3. **Version Comparison** — Side-by-side V1 vs V2
4. **Smart Transcripts** — AI transcribes video, client comments on text
5. **Approval Templates** — Pre-defined review checklists

---

*HITRO Feedback Orchestrator — Collect feedback, keep moving.* 🎬✨
