## HITRO Talent Commitments & Directory System

# Part 1: Talent Commitments & Reliability (Extended)

## Philosophy: Responsibility Without Punishment

**Upgrade from base system:** Fair accountability with concrete rules.

---

## Core Concepts

### 1. Commitment Object (Extended)

**New fields:**
```
CommitmentExtended:
  • priorityWeight (0-100, higher = older/more urgent)
  • projectPriority (LEGACY/ACTIVE_SENIOR/ACTIVE_JUNIOR/NEW)
  • acceptBy (12h standard, 60min rush)
  • canCompleteAfterDate (withdrawal option)
  • needsReplacement (vs. just delay)
```

---

## Acceptance Rules

### "Accept = Deliver" Principle

**Mandatory modal before acceptance:**

```
⚠️ Confirm Commitment

You are accepting participation in this project and commit to:
  • Delivering assigned tasks
  • Being available for key dates
  • Responding to feedback within SLA (24h)

This decision cannot be reversed without submitting an exception 
request to your Production Manager.

☑️ I understand and accept

[Yes, Accept Participation] [Decline / I Have Conflict]
```

### Acceptance SLA

```
Standard Project: 12 hours to accept
Rush Project: 60 minutes to accept

After expiration:
  → Status: EXPIRED
  → Auto-swap triggered
  → System finds replacement
```

---

## Old Projects First (Priority Rule)

### Problem

Talent cannot take new work at the expense of older commitments.

### Solution

**Capacity System:**
```
TalentCapacity:
  • hoursPerWeek: 40 (default)
  • wipLimit: 2 active projects (default)
  • currentUsage: tracked automatically
  • canTakeNewProject: boolean
```

**Priority Weight Calculation:**
```
Priority = (
  projectAgeWeight * 0.4 +
  deadlineProximity * 0.3 +
  riskLevel * 0.3
)

Older projects → Higher priority weight
```

### Conflict Detection

**When talent tries to accept new project:**

```
System checks:
  1. Active projects with AT_RISK tasks?
  2. Deadlines <3 days in older projects?
  3. WIP limit reached (2 projects)?
  4. Capacity hours exceeded?

If conflicts:
  → Show ConflictModal
  → Explain impact on older projects
  → Recommend: "Complete current projects first"
  → Allow override (with PM approval if severe)
```

**Example ConflictModal:**

```
⚠️ Priority Conflict Detected

You have 2 active projects with earlier deadlines:
  • Project Alpha: Due in 2 days (3 tasks remaining)
  • Project Beta: Due in 5 days (AT_RISK status)

By accepting this project, you confirm it won't delay current commitments.

💡 Recommendation:
Complete or hand off Project Alpha before accepting new work.

Options:
  ☑️ I understand and will manage both
  [Decline This Project] [Proceed Anyway]
```

---

## Skill Gap Detection (Auto)

### When It Triggers

**On talent assignment:**

```
System compares:
  TaskRequiredSkill (Level 1-5)
  vs.
  TalentSkillLevel (Level 1-5)

If gap detected:
  → Auto-suggest: SWAP or MENTOR
```

### Auto-Suggestions

```
If TalentSkillLevel < TaskRequiredSkill:

  1. Swap Talent
     • Find higher-skilled talent
     • Match score + availability
     • Cost comparison
  
  2. Assign Mentor
     • 30-60 min paid session
     • Level 5 expert
     • Deliverables: checklist + template → Knowledge Base
  
  3. Add Timebox (if EXPLORATION task)
     • Set time limit (60-120 min)
     • Require decision at end
```

---

## Withdraw Request (Extended Flow)

### Valid Reasons

```
1. ILLNESS — Health issue (you or family)
2. PERSONAL_EMERGENCY — Unexpected situation
3. SCHEDULING_CONFLICT — Unavoidable (e.g., family event)
4. SKILL_MISMATCH — Discovered after acceptance
5. CLIENT_VIOLATION — Client not providing feedback/assets
6. OTHER — Explain in details
```

### Withdraw Request Form

```
Withdraw Request

Current Progress:
  • Total Tasks: 5
  • Completed: 2

Reason: [Select from dropdown]

Details: [Textarea, min 20 characters]

Can you complete later?
  ○ Yes, I can finish after [Date picker]
  ● No, I need a replacement

☑️ I can complete some tasks (not all)

Impact:
  • Project: May cause delays, PM will find replacement
  • Timeline: +2-3 days if replacement needed
  • Your Earnings: Paid for completed tasks (2/5)
  • Reliability: Impact depends on reason and timing

[Cancel] [Submit Withdrawal Request]
```

### PM Decision (NBA)

**PM receives:**

```
Withdrawal Request: Mike (Editor)

Reason: Personal Emergency
Details: "Family member hospitalized, need to travel urgently"
Can complete after: Feb 25 (5 days)
Partial: Can finish 2/5 tasks

Actions:

1. Approve & Assign Replacement (Recommended)
   • Mike completes 2 tasks
   • Anna takes over remaining 3 tasks
   • Timeline: On schedule
   
2. Reschedule Tasks
   • Wait for Mike until Feb 25
   • Timeline: +5 days delay
   
3. Assign Mentor/Pairing
   • If skill issue, not emergency
   • Keep Mike with support

[Approve Withdrawal] [Reschedule] [Assign Mentor]
```

### Fair Rules

```
Withdrawal DOES NOT cause automatic financial penalty.

Reliability Impact:
  • Valid reason (illness, emergency): 0 points lost
  • With notice (>6h): 0-5 points lost
  • Last minute (<6h): -10 points
  • Ghosting/no-show: -15 points
```

---

## No-Show Extended Rules

### Timing Rules

```
Standard Notice: Must cancel 6h before
Rush Notice: Must cancel 2h before

Example:
  Shoot call: Feb 15, 10:00 AM
  Standard project: Cancel by Feb 15, 4:00 AM
  Rush project: Cancel by Feb 15, 8:00 AM
```

### Detection & Consequences

```
No-Show Detected:

1. PM Alert: CRITICAL
   → "Talent [Name] no-show on [Event]"
   → Auto-swap triggered
   → Top 3 replacements suggested

2. Client Messaging (Calm, Concierge):
   → "We've optimized your team to maintain the timeline."
   → (No panic, no details about no-show)

3. Reliability Impact:
   → -15 points
   → Bonus forfeited for project
   → Access to new projects limited (temp)
```

---

## Bonus System (Concrete Rules)

### Bonus Calculation

```
BasePay = hourlyRate * hours * complexity * rush * reliability

Bonuses (max +10% per project):

1. Early Finish Bonus (+5%):
   • Task delivered ≥24h before deadline
   • Zero rework needed
   • Client approved on first submission

2. Zero Rework Bonus (+3%):
   • No corrections needed
   • No technical errors
   • Meets brief 100%

3. Great Collaboration Bonus (+2%):
   • PM marks "Above & Beyond"
   • Proactive risk detection
   • Helped team members
```

### Example

```
Task: Edit Video

Base Pay: 1,200 PLN

Delivered: 30h before deadline (✓)
Rework: 0 rounds (✓)
PM rating: Above & Beyond (✓)

Bonuses:
  • Early Finish: +60 PLN (5%)
  • Zero Rework: +36 PLN (3%)
  • Great Collab: +24 PLN (2%)

Total Bonus: +120 PLN (10% — capped)

Final Payout: 1,320 PLN
```

### Project-Level Cap

```
Project with 5 tasks:
  • Task 1: +10% bonus = 120 PLN
  • Task 2: +10% bonus = 150 PLN
  • Task 3: +8% bonus = 100 PLN
  • Task 4: +10% bonus = 130 PLN
  • Task 5: +5% bonus = 70 PLN

Total Bonuses: 570 PLN
Cap: 10% of total base (if base = 5,000 PLN → cap = 500 PLN)
Excess: 70 PLN not paid (clearly communicated upfront)
```

---

## Gamification Ranks (Premium Branding)

### Talent Ranks

```
VERIFIED (Base)
  Requirements:
    • Reliability ≥ 60
    • 1+ projects completed
    • On-time rate ≥ 70%
  Benefits:
    • Access to invitations
    • Profile visible

CERTIFIED
  Requirements:
    • Reliability ≥ 75
    • 5+ projects completed
    • On-time rate ≥ 85%
  Benefits:
    • Priority consideration
    • Premium clients access

ELITE CREW
  Requirements:
    • Reliability ≥ 90
    • 15+ projects completed
    • On-time rate ≥ 95%
    • Zero-rework rate ≥ 80%
  Benefits:
    • First access to high-value
    • Rate premium
    • Featured in proposals
    • Mentor opportunities

TRUSTED PARTNER (Top Tier)
  Requirements:
    • Reliability ≥ 95
    • 30+ projects completed
    • On-time rate ≥ 98%
    • Zero-rework rate ≥ 90%
    • 12+ months active
  Benefits:
    • Exclusive projects
    • Premium rate tier
    • Long-term partnerships
    • Platform input
    • Personal account manager
```

**Display (Client View):**
- Never show "premium badge"
- Show: "Certified by HITRO" (understated)
- Tone: Respect, not hierarchy

---

# Part 2: Talent Directory ("ZnanyLekarz")

## Philosophy: Professional Database with Privacy

**Like:** Doctor search + LinkedIn + Portfolio
**Not like:** Gig marketplace with ratings spam

---

## Role-Based Visibility

### Client View (Limited, Elegant)

**What clients see:**
```
Talent Profile (Client-Safe):
  • Display name or initials (privacy)
  • Role (Editor, Operator, etc.)
  • Rank badge ("Certified by HITRO")
  • Top 5 skills (highlighted)
  • Gear summary ("FX3 + G Master + Ronin")
  • Availability: "Available in project window"
  • Overall rating (0-100, no details)
  • 2 featured reviews (short)
  
  CTA: [Request Change]
```

### Admin/PM View (Full Data)

**What admin sees:**
```
Talent Profile (Admin):
  • Full name + contact
  • Complete availability calendar
  • Detailed gear inventory
  • Reliability score + metrics
  • No-show history (internal)
  • On-time / rework / responsiveness
  • Internal notes
  
  Actions:
    [Invite to Project]
    [Swap into Role]
    [Request Gear Rental]
    [Book Mentor Session]
    [View Internal Notes]
```

---

## Skill Verification System

### Verification Levels

```
UNVERIFIED
  • Talent hasn't claimed skill

SELF_DECLARED
  • Talent claims skill
  • No evidence yet

VERIFIED
  • PM/Admin reviewed
  • Portfolio checked
  • Approved

CERTIFIED (Highest)
  • Test completed
  • Portfolio reviewed
  • PM approval
  • Badge: "HITRO Certified"
```

### Verification Flow

```
1. Talent adds skill:
   Skill: DaVinci Resolve
   Level: 4 (self-declared)
   Portfolio: [3 links]

2. PM reviews:
   • Checks portfolio
   • Reviews past work
   • May request test task

3. Decision:
   ✓ VERIFIED → Badge added
   ✗ DENIED → Suggest lower level
   ? NEEDS_MORE_EVIDENCE → Request more work
```

---

## Gear Inventory

### Gear Categories

```
1. CAMERA (Sony FX3, Canon C70, etc.)
2. LENS (24-70 f/2.8, 70-200, etc.)
3. AUDIO (Boom mic, Lavalier, Recorder)
4. LIGHTING (LED panels, Softbox)
5. GRIP (Tripod, Gimbal, Slider)
6. OTHER (Monitors, Cables, etc.)
```

### Ownership Types

```
OWNED
  • Talent owns gear
  • Available for projects
  • No rental cost

RENTAL_AVAILABLE
  • Talent can arrange rental
  • Cost per day listed
  • Contacts provided

OPERATOR_ONLY
  • Talent operates only
  • Doesn't provide gear
```

### Gear Gap Detection

**In project:**

```
Required Gear (from brief):
  • Sony FX3 camera
  • 24-70 f/2.8 lens
  • Boom microphone
  • LED panel light

Covered by Crew:
  ✓ Sony FX3 (Mike owns)
  ✓ 24-70 lens (Mike owns)
  ✗ Boom mic (gap)
  ✗ LED panel (gap)

Rental Options:
  • Boom mic: Rental XYZ (200 PLN/day, available)
  • LED panel: Rental ABC (150 PLN/day, available)

Gear Runner: [Assign Mike] [PM will handle]

Logistics:
  • Pickup: Feb 20, 9:00 AM
  • Delivery: Shoot location
  • Return: Feb 21, 6:00 PM

Total Rental Cost: 350 PLN
```

---

## Crew Proposal Step (NEW in Order Wizard)

### When It Appears

**Between Step 10 (Brief) and Step 11 (Payment):**

```
Order Wizard Flow:

1-9. Project setup
10. Brief complete
→ NEW: 11. Crew Proposal ← (inserted here)
12. Payment & finalization
```

### Crew Proposal Screen

```
Proposed Crew for Your Project

We've selected specialists for your brand video:

┌─────────────────────────────────┐
│ Role: Camera Operator           │
│                                 │
│ [Avatar] Mike Johnson           │
│ Certified by HITRO              │
│                                 │
│ Top Skills:                     │
│ • Sony FX3 (Level 5) ✓         │
│ • Cinematography (Level 5) ✓   │
│ • Color Grading (Level 4) ✓    │
│                                 │
│ Gear: FX3 + G Master + Gimbal   │
│ Availability: ✓ Feb 20-22      │
│                                 │
│ [View Full Profile]             │
└─────────────────────────────────┘

[Similar cards for Editor, Sound, Motion]

─────────────────────────────────

Equipment & Rentals:

Covered by Crew:
  ✓ Camera (Mike)
  ✓ Lenses (Mike)
  ✓ Editing suite (Anna)

From Rental:
  • Boom microphone (200 PLN/day)
  • LED panel (150 PLN/day)
  
Total Rental: 350 PLN (included in quote)

Logistics: Mike will pick up and return gear

─────────────────────────────────

[Accept Proposed Crew] [Request Change]
```

### Request Change Flow

**Client clicks "Request Change":**

```
Request Crew Change

Which role would you like to change?
  ○ Camera Operator
  ○ Editor
  ○ Sound Designer
  ● Motion Designer

Why do you want a different person?
  ○ Prefer different style
  ○ Need specific skill/experience
  ○ Availability concern
  ● Other

Additional preferences:
[Textarea: "Looking for someone with more corporate
experience, our brand is very formal..."]

[Cancel] [Submit Change Request]
```

**PM receives:**

```
Client Requested Crew Change

Project: Brand Video
Role: Motion Designer
Current: Tom White

Reason: "Looking for more corporate experience"

Actions:
  1. Assign Different Talent
     → Show 3 alternatives with corporate portfolios
  
  2. Explain Current Choice
     → Call client, explain Tom's corporate work
  
  3. Schedule Call
     → Discuss preferences in detail

[Choose Action]
```

---

## Reviews & Ratings (No "Star Spam")

### Review Categories (Not Stars)

```
Client reviews talent in 3 categories:

1. Communication
   EXCELLENT / GOOD / FAIR / POOR

2. Timeliness
   EXCELLENT / GOOD / FAIR / POOR

3. Quality
   EXCELLENT / GOOD / FAIR / POOR

Comment: [Max 240 characters]
"Great work, very responsive, delivered early!"

Make public: ☑️ Yes (visible to other clients)
```

### Display to Clients

```
Reviews (2 featured):

★ "Exceptional editor, understood our brand perfectly"
   — Corporate Video Project, Jan 2025

★ "On time, professional, great communication"
   — Documentary Series, Dec 2024

Overall Rating: 92/100
  (Based on 15 projects)
```

### Internal Metrics (Admin Only)

```
Performance Metrics:
  • Reliability Score: 92
  • On-Time Rate: 98%
  • Rework Rate: 5% (low)
  • Responsiveness: 1.2h avg
  • Projects: 28 completed
  • No-shows: 0
  • Withdrawals: 1 (approved, illness)
```

---

## Talent Directory Search

### Filters

```
Search Talents:

Role: [Dropdown: All / Editor / Operator / ...]

Skills:
  + Add Required Skill
  DaVinci Resolve (Min Level: 4)
  Color Grading (Min Level: 3)

Availability:
  From: [Feb 20]
  To: [Feb 25]

Gear:
  ☑️ Camera
  ☑️ Audio equipment
  ☐ Lighting

Location:
  ☑️ Warsaw
  ☑️ Kraków

Min Reliability: [Slider: 60-100]

[Search]
```

### Sort Options

```
Sort by:
  • Best Match (algorithm)
  • Reliability (highest first)
  • Rating (highest first)
  • Available Now
  • A-Z
```

### Results

```
12 talents found

[Talent Card: Mike Johnson]
  Match: 94/100
  Reasons: • Perfect skill match • Available • Owns gear
  
  Elite Crew | 98% On-Time | Warsaw
  
  [View Profile] [Invite to Project]

[Talent Card: Anna Lee]
  Match: 88/100
  ...
```

---

## Admin: Clickable Talents List (Fixed)

**Problem:** Admin → Talents list was not clickable.

**Solution:**

```
Admin Dashboard → Talents

Grid of Talent Cards (clickable):

┌─────────────────────┐  ┌─────────────────────┐
│ [Avatar]            │  │ [Avatar]            │
│ Mike Johnson        │  │ Anna Lee            │
│ Camera Operator     │  │ Editor              │
│ Elite Crew          │  │ Certified           │
│                     │  │                     │
│ 15 projects         │  │ 12 projects         │
│ 98% on-time         │  │ 95% on-time         │
│                     │  │                     │
│ [View Profile →]    │  │ [View Profile →]    │
└─────────────────────┘  └─────────────────────┘

Click card → Opens TalentProfileDrawer
```

---

## Premium Branding (Copy)

### Instead of "Premium User"

```
Client Tiers:
  ❌ Basic / Premium / Enterprise
  ✅ Partner / Priority Care / Concierge Support

Talent Ranks:
  ❌ Bronze / Silver / Gold
  ✅ Verified / Certified / Elite Crew / Trusted Partner

Tone:
  • Respectful: "You are important"
  • Collaborative: "We work together"
  • Premium: "White-glove service"
  • No visible hierarchies to clients
```

---

## Best Practices

### For Talents

1. **Accept Only What You Can Deliver**
   - Check capacity before accepting
   - Complete older projects first
   - Communicate conflicts early

2. **Build Reputation**
   - Deliver early = +5% bonus
   - Zero rework = +3% bonus
   - Help team = +2% bonus

3. **Use Withdrawal Wisely**
   - Valid reasons = no penalty
   - Communicate ASAP (6h+ notice)
   - Offer solutions (partial completion, return date)

### For PMs

1. **Match Skills Precisely**
   - Use auto-detection
   - Suggest mentor if gap
   - Swap if critical mismatch

2. **Respect Capacity**
   - Don't overload talents
   - Honor WIP limits
   - Support older projects first

3. **Handle Withdrawals Fairly**
   - Approve genuine emergencies
   - Find replacements quickly
   - Compensate completed work

### For Clients

1. **Review Crew Proposals**
   - Check proposed team
   - Request changes if needed
   - Trust expert matching

2. **Give Meaningful Feedback**
   - Use categories (not just stars)
   - Write specific comments
   - Help future projects

---

## Future Enhancements

1. **AI Skill Assessment** — Auto-verify skills via tests
2. **Talent Portfolios** — Integrated showcase
3. **Team Matching** — Suggest compatible crews
4. **Predictive Availability** — ML-based booking
5. **Talent Referrals** — Recommend other talents

---

*HITRO Talent System — Fair, transparent, rewarding.* 🎯✨
