# HITRO Talent Reliability & Rewards System

## Philosophy: Rewards Over Penalties

**Problem:** Traditional "penalty" systems demotivate talent. Unclear expectations lead to conflicts.

**Solution:** Fair accountability through rewards, clear commitments, and recovery paths.

---

## Core Principles

### 1. Ultra Fair (Not "Punishment System")

**❌ What We Don't Do:**
- Fines or financial penalties
- "Strikes" or warnings
- Public shaming
- Account suspension without cause

**✅ What We Do:**
- Bonuses for excellence (up to 20% base pay)
- Reliability Index (transparent scoring)
- Recovery plans (how to improve)
- Mentor support (when struggling)
- Clear communication (no surprises)

### 2. Commitment System (Not "Take It or Leave It")

**Every project requires explicit acceptance:**
```
Invitation → 12 hours to decide → Accept/Decline

If Accept:
  → Tasks added to "My Commitments"
  → Earnings forecast locked in
  → Priority queue updated

If Decline (within 12h):
  → No penalty
  → System finds replacement
  → Honest communication appreciated

If No Response (>12h):
  → Minor RI impact (-5 pts)
  → System finds replacement
  → Responsiveness score affected
```

### 3. "Old Projects Have Priority" (Critical Rule)

**Talent Dashboard Priority Queue:**
```
1. Tasks "Due Soon" in Active Projects (< 3 days)
2. Tasks in AT_RISK Projects
3. New Invitations
```

**Conflict Prevention:**
If talent tries to accept new project while having active backlog:
```
⚠️ Priority Conflict

You have 2 active projects with deadlines earlier than this one:
  • Project Alpha: Due in 2 days (3 tasks)
  • Project Beta: Due in 5 days (2 tasks)

By accepting this project, you confirm it won't delay current commitments.

Suggested: Take fewer tasks (2 instead of 5) or decline until current projects complete.

[Decline] [Accept with Full Scope] [Accept Reduced Scope]
```

---

## Commitment Lifecycle

### State Flow

```
INVITED (12h deadline)
  ↓ Accept
ACCEPTED
  ↓ Tasks assigned
ACTIVE
  ↓ All tasks done
COMPLETED

Or:

INVITED
  ↓ Decline (within 12h)
DECLINED (no penalty)

Or:

INVITED
  ↓ No response (>12h)
EXPIRED (minor RI impact)

Or:

ACTIVE
  ↓ Request withdrawal
WITHDRAW_REQUESTED
  ↓ PM decision
WITHDRAW_APPROVED / WITHDRAW_DENIED
```

---

## Withdrawal (Emergency Exit)

### When Allowed

**Valid reasons:**
1. **Illness** — health issue (yours or family)
2. **Personal Emergency** — unexpected event
3. **Scheduling Conflict** — unavoidable (e.g., family event booked months ago)
4. **Skill Mismatch** — discovered after acceptance (e.g., task requires software you don't have)
5. **Client Violation** — client not providing feedback/payment (PM validates)

### Withdrawal Request Flow

**Modal:**
```
Request Withdrawal

Project: Brand Video
Role: Editor
Tasks: 5 total, 2 completed

⚠️ Impact:
  • Project: May cause delays, PM will find replacement
  • Earnings: You'll receive pay for completed tasks only
  • Reliability: Impact depends on timing and reason

Reason for Withdrawal: [Dropdown]
  ○ Illness
  ○ Personal Emergency
  ○ Scheduling Conflict
  ○ Skill Mismatch
  ○ Client Violation
  ○ Other

Details: [Textarea]
Provide context so PM can help...

Can you complete partial tasks?
☑️ Yes, I can finish Task A and B (2/5)

Proposed return date (if applicable):
[Date picker]

[Cancel] [Submit Withdrawal Request]
```

**PM Decision:**
```
Withdrawal Request: John (Editor)

Reason: Personal Emergency
Details: "Family member hospitalized, need to travel urgently."
Partial completion: Can finish 2/5 tasks
Notice: 18 hours before deadline

Decision:
  ○ Approve (no RI penalty, find replacement for 3 tasks)
  ○ Approve with partial completion (2 tasks done, 3 swapped)
  ○ Deny (critical project, negotiate alternative)

PM Notes:
[Textarea]

[Deny] [Approve Withdrawal]
```

**RI Impact:**
```
Withdrawal with 12h+ notice:     0 pts (no penalty)
Withdrawal with 6-12h notice:   -5 pts (minor)
Withdrawal <6h before deadline: -10 pts (significant)
Withdrawal approved (illness):   0 pts (compassion)
```

---

## Skill Matching & Auto-Swap

### Task Requirements

Every task defines:
```
Task: Color Grading (Scene 1-5)

Required Skills:
  • DaVinci Resolve: Level 4
  • Color Grading: Level 4
  • HDR Workflow: Level 3

Complexity: L (Large)
Estimated Hours: 8h
```

### Talent Profile

Every talent has:
```
Talent: John

Skills:
  • DaVinci Resolve: Level 5 ✓ (Verified by HITRO)
  • Color Grading: Level 4 ✓ (Verified)
  • HDR Workflow: Level 2 ❌ (Gap: -1)

Gear:
  • DaVinci Studio License ✓
  • Calibrated Monitor ✓
```

### Match Result

```
Skill Match: John → Color Grading Task

Match Score: 85/100

Gaps:
  • HDR Workflow: Required 3, Current 2 (Gap: -1)

Recommendation: ASSIGN_WITH_MENTOR

Reasoning: "Talent meets most requirements but HDR workflow is below minimum. Suggest 30-min mentor session with Sarah (Level 5 HDR expert) before task start."

[Assign with Mentor] [Find Different Talent]
```

### Auto-Swap Trigger

**When gap is critical (>2 levels):**
```
🚨 Skill Mismatch Detected

Task: Advanced Motion Graphics
Required: After Effects Level 5

Talent: Mike
Current: After Effects Level 2

Gap: -3 levels (CRITICAL)

Action: Auto-swap initiated

Suggested Replacements:
  1. Anna (Level 5, RI: 92, Available: Tomorrow)
  2. Tom (Level 5, RI: 88, Available: Today)

[Assign Anna] [Assign Tom] [Keep Mike with Intensive Mentor]
```

---

## Mentor Marketplace

### When Suggested

**Auto-suggest mentor when:**
- Skill gap = 1 level (close but not quite)
- Task marked "Low confidence"
- Project AT_RISK and talent needs support
- Talent requests help

### Mentor Request Flow

**Modal:**
```
Request Mentor Support

Task: HDR Color Grading
Skill Gap: HDR Workflow (Need 3, Have 2)

Available Mentors (Level 5):

● Sarah Johnson (Recommended)
  Specializes in: HDR, Color Science
  Availability: Tomorrow 10:00 AM, 2:00 PM
  Rating: 4.9/5 (23 sessions)

○ Mark Lee
  Specializes in: Color Grading, DaVinci
  Availability: Today 4:00 PM
  Rating: 4.7/5 (18 sessions)

Session Duration:
  ○ 30 min — 150 PLN
  ● 60 min — 250 PLN (Recommended)

Payment:
  ● Learning Budget (Project has 500 PLN available)
  ○ Change Order to Client (if budget exceeded)
  ○ My Account (personal investment)

What you'll get:
  ✓ 1-on-1 session with expert
  ✓ Written notes & checklist
  ✓ Template/preset files (if applicable)
  ✓ Added to Knowledge Base for future reference

[Cancel] [Schedule Session]
```

### Mentor Deliverables

**After session:**
```
Mentor Session Complete

Session: HDR Workflow Basics
Duration: 60 min
Mentor: Sarah Johnson

Deliverables:
  ✓ Session notes (PDF)
  ✓ HDR grading checklist
  ✓ DaVinci preset pack
  ✓ Reference images

Added to Knowledge Base: ✓
Category: Color Grading > HDR

Feedback for Mentor:
[5-star rating + optional comment]

[Done]
```

**Knowledge Base auto-populated:**
- Future talents working on HDR get this resource
- Searchable by skill + task type
- Reduces need for repeat sessions

---

## Earnings Model: Base + Holdback + Bonus

### Formula

```
Base Pay (BP) = 
  Hourly Rate 
  × Estimated Hours 
  × Complexity Multiplier 
  × Rush Multiplier 
  × Reliability Multiplier

Holdback (HB) = 10% of BP
  → Paid after quality acceptance

Potential Bonus (BON) = Up to 20% of BP
  → On-time: +8%
  → Quality: +8%
  → Proactivity: +4%

Total Payout = BP + BON (if earned)
```

### Multipliers (Exact Numbers)

**Complexity:**
```
S (Small):    0.9×
M (Medium):   1.0×
L (Large):    1.2×
XL (X-Large): 1.5×
```

**Rush:**
```
NONE:         1.0×
R1 (Mild):    1.2×
R2 (Hard):    1.35×
R3 (Extreme): 1.5×
```

**Reliability (applies to new invites only):**
```
RI ≥ 90:  1.10× (Excellent)
RI 75-89: 1.05× (Good)
RI 60-74: 1.00× (Standard)
RI < 60:  0.95× (Needs Improvement)
```

### Example Calculation

```
Task: Color Grading
Hourly Rate: 100 PLN
Estimated Hours: 8h
Complexity: L (1.2×)
Rush: R1 (1.2×)
Talent RI: 88 (1.05×)

Base Pay = 100 × 8 × 1.2 × 1.2 × 1.05
         = 1,209.6 PLN

Holdback = 10% = 120.96 PLN
  → Paid after client approves work

Potential Bonus = 20% = 241.92 PLN
  → On-time: +96.77 PLN
  → Quality: +96.77 PLN
  → Proactivity: +48.38 PLN

Total if all bonuses: 1,451.52 PLN
```

### Bonus Breakdown

**On-Time Bonus (+8%):**
- Task delivered before or on deadline
- No PM extensions granted
- Client receives deliverable on time

**Quality Bonus (+8%):**
- ≤ 1 round of revisions
- No technical errors (export issues, sync problems)
- Meets brief requirements

**Proactivity Bonus (+4%):**
- Detected project risk early
- Suggested improvements (approved by PM)
- "Overdelivery" that added value
- Helped other team members

---

## No-Show & Incidents (Without Financial Penalties)

### Incident Types & RI Impact

```
No-Show on Call/Consultation:      -15 pts
No Response to PM (24h workdays):   -5 pts (max 1/day)
Withdraw Approved (12h+ notice):     0 pts
Withdraw Last Minute (<6h):        -10 pts
Late Delivery (1-2 days):           -3 pts
Late Delivery (3+ days):            -8 pts
Quality Issue (minor rework):       -2 pts
Quality Issue (major rework):       -7 pts
```

### Consequences (Not Punishments)

**Instead of fines:**
1. **RI Points Lost** — affects future invite multiplier
2. **Bonus Forfeiture** — lose on-time/quality bonus for that task
3. **Access Restriction** — temporarily limited invites to new high-value projects
4. **Recovery Plan** — clear path to rebuild score

### No-Show Handling (PM View)

**Modal:**
```
No-Show Incident

Talent: Mike (Editor)
Incident: Did not join client review call
Scheduled: Feb 15, 2:00 PM
Project: Brand Video
Client Affected: ✓ Yes (critical)

Current RI: 78
Projected RI after incident: 63 (-15 pts)

Options:

● Reschedule (Recommended)
  → Find new time with Mike
  → -15 RI points
  → Bonus: On-time forfeited

○ Swap Talent
  → Replace Mike with Anna
  → -15 RI points for Mike
  → Client not delayed

○ Escalate to Admin
  → Pattern of no-shows (3rd time)
  → May trigger account review

○ Resolve (False Alarm)
  → Mike did attend (system error)
  → No RI impact

PM Notes:
[Textarea]

[Cancel] [Apply Decision]
```

**Talent View (after no-show):**
```
⚠️ Missed Call Alert

You did not join the client review call on Feb 15 at 2:00 PM.

Impact:
  • Reliability Index: -15 points (78 → 63)
  • On-time bonus: Forfeited for this project
  • Client: Had to reschedule (project slightly delayed)

What happens next:
  1. Your PM will contact you to reschedule
  2. You can explain if there was an emergency
  3. Recovery plan will be provided

If this was an error or emergency:
[Contact PM] [Explain Situation]
```

---

## Reliability Index (0-100)

### Score Breakdown

```
Total: 100 points

On-Time Delivery:    40 pts
  → % of tasks delivered on/before deadline

Response Time:       20 pts
  → Average time to respond to PM pings

Quality Score:       25 pts
  → % of tasks with ≤1 revision round

Proactivity:         15 pts
  → Early risk detection, helpful suggestions
```

### Tiers

```
90-100: EXCELLENT
  • Premium invite multiplier (1.10×)
  • Priority for high-value projects
  • Badge: "Trusted Crew"
  • Message: "Exceptional reliability — trusted for critical projects"

75-89: GOOD
  • Good invite multiplier (1.05×)
  • Access to most projects
  • Badge: "On-Time Operator"
  • Message: "Strong reliability — consistently delivers on time"

60-74: STANDARD
  • Standard multiplier (1.00×)
  • Access to standard projects
  • Badge: None
  • Message: "Standard reliability — room for improvement"

<60: NEEDS IMPROVEMENT
  • Reduced multiplier (0.95×)
  • Limited to smaller projects until improvement
  • Badge: None
  • Message: "Focus on consistent delivery to rebuild trust"
  • Recovery Plan: Provided automatically
```

### Recovery Plan (Auto-Generated)

```
🎯 Recovery Plan

Current Score: 58/100
Target Score: 75/100 (Good tier)
Gap: +17 points

Actions to Take:

1. Complete 5 tasks on-time in a row
   → +10 points
   → Timeframe: Next 2-3 weeks

2. Complete 3 projects without incidents
   → +10 points
   → Timeframe: Next month

3. Proactive risk detection (approved by PM)
   → +3 points per detection
   → Look for: Brief gaps, timeline issues, resource needs

Estimated time to recovery: 4-6 weeks

Your PM is here to support you. Schedule a check-in if needed.

[Schedule PM Check-In] [View Detailed Plan]
```

---

## Gamification (Prestige, Not Childish)

### Talent Badges

**Earned Automatically:**

```
On-Time Operator
  • 10 tasks delivered on-time in a row
  • Tier: Silver
  • Benefit: +2 RI points

Zero-Rework Editor
  • 5 tasks accepted with 0 revisions
  • Tier: Gold
  • Benefit: +5 RI points

Production Anchor
  • 3 projects rescued from AT_RISK
  • Tier: Platinum
  • Benefit: +10 RI points, priority invites

Trusted Crew
  • RI ≥ 90 for 3 months straight
  • Tier: Platinum
  • Benefit: 1.10× multiplier locked

Mentor Guide
  • 10 mentor sessions completed
  • Tier: Gold
  • Benefit: Mentor rate +20%
```

### Streaks

**Displayed in Dashboard:**
```
Current Streaks:

🔥 On-Time Delivery: 7 projects
   Next milestone: 10 projects → +5 RI points

✨ Zero Rework: 3 tasks
   Next milestone: 5 tasks → "Zero-Rework Editor" badge

🎯 No Incidents: 12 days
   Next milestone: 30 days → +3 RI points
```

### Impact Score

```
Production Impact:

Projects Rescued: 2
  → Detected brief gaps before production started
  → Saved 3 days of rework

Early Warnings: 5
  → Proactive risk reports
  → PM acted before issues escalated

Mentor Sessions Led: 3
  → Helped junior talents level up
  → Added 3 resources to Knowledge Base
```

---

## Client View (Minimal, Trust-Building)

**Clients don't see scores. They see trust signals.**

```
Project Crew

✓ Verified Crew
Your project is staffed with HITRO-verified professionals.

Crew Reliability: High

What this means:
  • All crew members have proven track records
  • On-time delivery history: Excellent
  • Quality consistency: High
  • Zero recent incidents

You're in trusted hands.
```

**Never show client:**
- Individual RI scores
- Incidents/no-shows
- Recovery plans
- Detailed breakdowns

**Only show if critical:**
```
⚠️ Crew Adjustment

One team member had to withdraw due to a personal emergency.
We've assigned an equally qualified replacement (Sarah, Editor).

No impact on your timeline or quality.

[View New Crew Member]
```

---

## PM/Admin: Crew Control Panel

### Gaps Detection

```
🚨 Crew Gaps

Project: Brand Video

Missing:
  1. Sound Designer (Critical)
     Tasks affected: 3
     Deadline: 5 days
     Suggested:
       • Mike (RI: 92, Available: Tomorrow)
       • Anna (RI: 88, Available: Today)

  2. Motion Designer (High)
     Tasks affected: 2
     Deadline: 7 days
     Suggested:
       • Tom (RI: 85, Available: 2 days)

[Auto-Assign Top Match] [Manual Selection]
```

### Auto-Swap Suggestions

```
⚠️ Swap Recommended

Current: John (Editor)
Reason: Skill Mismatch (After Effects Level 2, Need Level 5)
Task: Advanced Motion Graphics

Suggested Replacements:
  1. Anna
     Match: 98/100
     RI: 92
     Available: Tomorrow
     Cost: +200 PLN (higher rate)

  2. Tom
     Match: 95/100
     RI: 88
     Available: Today
     Cost: Same as John

[Swap to Anna] [Swap to Tom] [Keep John with Mentor]
```

### Incident Log

```
Incident History

Feb 15 — Mike — No-Show on Call
  Resolved: Rescheduled
  RI Impact: -15 (78 → 63)
  Status: ✓ Resolved

Feb 12 — Sarah — Late Response (24h)
  Resolved: Responded after ping
  RI Impact: -5 (90 → 85)
  Status: ✓ Resolved

Feb 10 — Tom — Quality Issue (Minor)
  Resolved: Fixed in 2h
  RI Impact: -2 (87 → 85)
  Status: ✓ Resolved
```

### Lock Crew

```
Lock Crew?

Once locked:
  • Crew cannot be changed without approval
  • Production starts
  • Invites finalized

All roles filled: ✓
All skills verified: ✓
All talents accepted: ✓

[Cancel] [🔒 Lock Crew]
```

---

## Best Practices

### For Talents

**1. Accept Only What You Can Deliver**
- Check priority queue before accepting
- Old projects finish first
- Be honest about capacity

**2. Communicate Early**
- Problems? Tell PM within 24h
- Need help? Request mentor
- Emergency? Submit withdrawal ASAP

**3. Build Reliability**
- Deliver on-time = bonus
- Quality first-time = bonus
- Proactive = bonus + RI boost

**4. Use Recovery Plans**
- RI dropped? Follow the plan
- 5 on-time tasks = +10 pts
- Mentor a junior = +5 pts

### For PMs

**1. Match Skills Precisely**
- Don't assign Level 2 to Level 5 tasks
- Use auto-swap suggestions
- Offer mentors for gaps

**2. Respond to Withdrawals Fast**
- Approve genuine emergencies
- Find replacements quickly
- Don't penalize honesty

**3. Track Reliability Trends**
- 3 incidents = pattern check
- Support struggling talents
- Reward consistent performers

**4. Lock Crew Before Production**
- Verify all skills
- Confirm all acceptances
- Lock to prevent chaos

---

## Future Enhancements

1. **Skill Verification Tests** — Certify talent levels
2. **Peer Reviews** — Crew rates each other
3. **Learning Paths** — Level up from 2 → 5
4. **Team Bonuses** — Whole crew delivers on-time
5. **Talent Referrals** — Recommend other talents

---

*HITRO Talent Reliability — Fair, clear, rewarding.* ✨🎯
