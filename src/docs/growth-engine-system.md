# HITRO Concierge Growth Engine

## Philosophy: Right Offer, Right Time, Right Tone

**Problem:** Generic upsells feel pushy. Missed opportunities for value-add. Client confusion about "what's next."

**Solution:** Context-aware recommendations with concierge tone. No spam. Auto-suppression. Fair pricing.

---

## Core Principles

### 1. Concierge Tone (Not "Premium Badge")

**❌ Banned:**
- "Premium client"
- "Exclusive offer"
- "VIP access"
- "Limited time only"

**✅ Required:**
- "Your account has priority support"
- "We've assigned a dedicated production manager"
- "Fast-track delivery is available"
- "To keep your project on schedule..."

**Copy Format (Max 2 lines each):**
```
What: "We can refine your brief in 60 minutes..."
Why: "...so the film delivers on KPIs without revision rounds."
When: "Next available: Tomorrow 11:00 AM"
CTA: [Schedule Now] [Learn More]
```

### 2. Anti-Spam Rules

**Max 1 banner per screen** + 1 secondary suggestion in sidebar

**Suppression triggers:**
- User clicks "Not now" → Hide 14 days
- Service scheduled → Replace banner with "Scheduled" state
- Service paid → Only show follow-up in "Next Steps" section
- Max 3 shows per week per offer

**Override conditions:**
- Project AT_RISK
- Payment overdue
- Critical blocker (no brief, no outcome plan)

### 3. Fair Pricing

**Transparent:**
- All prices shown upfront
- No hidden fees
- Clear inclusions/exclusions

**Tiered options:**
```
30 min: 300 PLN
60 min: 500 PLN (recommended, save 20%)
120 min: 900 PLN (save 25%)
```

**Down-sell alternatives:**
- Free 15-min producer call (entry option)
- Scope cut plan (no additional cost)
- Payment split (14-day invoice)

---

## Offer Types

### Upsell
Higher-tier service that enhances current project.

**Examples:**
- Brand Consultation 90 min (when brand data missing)
- Workshop 9h (comprehensive brand package)
- Outcome Sprint 90 min (add KPI tracking)
- Revision Pack (extra rounds)

### Cross-Sell
Complementary service that adds value.

**Examples:**
- Localization Bundle (translate to Spanish)
- Multi-format Pack (16:9 + 9:16 + 1:1)
- Brief Refinement Call (improve creative direction)

### Down-Sell
Accessible alternative for budget-conscious clients.

**Examples:**
- Free 15-30 min Producer Call (vs. paid consultation)
- Scope Cut Plan (reduce deliverables, no cost)
- Payment Split (invoice 14 days vs. immediate)

---

## Trigger Map: Where & When to Show

### 1. Brand Overview (My Brands)

**Trigger:** Brand has incomplete data
**Detect:**
- No brand directory link
- No brandbook
- < 30% data completeness

**Offer:** Brand Consultation 90 min + Workshop 9h

**Banner:**
```
🎨 Build Your Production-Ready Brand Package

What: We can transform your brand into a complete "production starter kit" in 90 minutes
Why: So every future project starts with clear guidelines and no creative guesswork
When: Next available: Tomorrow 11:00 AM

[Schedule Consultation] [See Workshop Details]
```

**Suppression:**
- If consultation scheduled → Show "Consultation Scheduled: Feb 20, 11:00 AM [Reschedule]"
- If consultation paid+fulfilled → Move to "Next Steps: Follow-up Consultation?"

---

### 2. Project → Brief & Docs

**Trigger:** Brief empty or poor quality
**Detect:**
- Brief < 200 words
- No outcome plan
- No target audience defined
- No KPIs

**Offer:** Brief Refinement Call 60 min + Free 15-min Producer Call (down-sell)

**Banner (if brief empty):**
```
📋 Start Strong with a Solid Brief

What: Free 15-minute call with your producer to map out project essentials
Why: A clear brief prevents revision rounds and keeps timeline on track
When: Available today, 2:00 PM or 4:00 PM

[Schedule Free Call] [Not Now]
```

**Banner (if brief poor):**
```
🎯 Refine Your Brief to Hit KPIs

What: 60-minute strategy session to nail down creative direction and success metrics
Why: Films built on clear briefs deliver measurable results without guesswork
When: Next slot: Tomorrow 10:00 AM

[Book 60-min Session] [Free Quick Call Instead]
```

---

### 3. Project → Review / Feedback

**Trigger:** Too many revision rounds
**Detect:**
- Revisions used > included (e.g., 3/2)
- Project marked AT_RISK
- Client requesting major scope changes

**Offer:** Revision Pack (upsell) + Scope Cut Plan (down-sell)

**Banner:**
```
🔄 Additional Revision Needed

What: Add 1 more revision round to perfect the final cut
Why: Your package includes 2 rounds — we're on round 3
When: Can deliver revised version in 48 hours

Cost: 2,000 PLN

[Add Revision Round] [Cut Scope Instead (Free)]
```

---

### 4. Project → Outcome Plan

**Trigger:** No KPIs or distribution channels
**Detect:**
- Outcome plan empty
- No distribution channels selected
- No success metrics defined

**Offer:** Outcome Sprint 90 min

**Banner:**
```
📊 Set Up for Measurable Success

What: 90-minute sprint to define KPIs, channels, CTAs, and tracking
Why: Films without clear goals rarely deliver ROI — let's fix that
When: Available this week

[Schedule Outcome Sprint] [Learn More]
```

---

### 5. Payments & Costs

**Trigger:** Pending payment or change order
**Detect:**
- Payment overdue
- Change order awaiting approval
- Invoice pending

**Offer:** Pay Now + Split Payment (down-sell)

**Banner:**
```
💳 Keep Your Project Moving

What: Approve payment to unlock next production phase
Why: Team is ready to start — just waiting on payment confirmation
When: Immediate

[Pay Now] [Request 14-Day Invoice]
```

---

## Offer Lifecycle

### State Flow

```
SUGGESTED
  ↓ (User sees banner)
VIEWED
  ↓ (User clicks CTA)
CLICKED
  ↓ (User selects time slot)
SCHEDULED
  ↓ (Payment completed)
PAID
  ↓ (Service delivered)
FULFILLED

Or:

SUGGESTED
  ↓ (User clicks "Not now")
DISMISSED
  ↓ (Suppressed for 14 days)
```

### Schedule Flow

**Step 1: Choose Duration** (if not paid)
```
Brand Consultation

○ 30 min — 300 PLN
  Quick brand audit

● 60 min — 500 PLN (Recommended, save 20%)
  Full brand strategy

○ 120 min — 900 PLN (Save 25%)
  Comprehensive workshop

[Continue]
```

**Step 2: Choose Time Slot**
```
Available This Week:

Monday, Feb 17
  [10:00 AM] [2:00 PM] [4:00 PM]

Tuesday, Feb 18
  [11:00 AM] [3:00 PM]

Wednesday, Feb 19
  [10:00 AM] [1:00 PM] [5:00 PM]

Selected: Monday, Feb 17 at 2:00 PM

[Back] [Continue]
```

**Step 3: Confirm**
```
Review Your Booking

Service: Brand Consultation
Duration: 60 minutes
Date: Monday, February 17, 2025
Time: 2:00 PM (UTC+1)
With: Sarah (Your PM)

Price: 500 PLN

Includes:
  ✓ Brand strategy review
  ✓ Production guidelines
  ✓ Actionable recommendations
  ✓ 7-day follow-up email

[Back] [Proceed to Payment]
```

**Step 4: Payment** (overlay)
```
Complete Payment

Total: 500 PLN

Payment Method:
  ○ Credit Card
  ○ Bank Transfer
  ○ Invoice (14 days)

[Pay Now]
```

**Step 5: Success**
```
✓ Consultation Scheduled!

Monday, February 17 at 2:00 PM

What's next:
  1. You'll receive calendar invite
  2. Sarah will send pre-call questionnaire
  3. Join via link in confirmation email

[Add to Calendar] [View Project]
```

---

## Paid Reschedule (Critical Feature)

**Scenario:** Client paid for 60-min consultation, needs to change time.

**Modal:**
```
Reschedule Consultation

✓ Already Paid
This consultation is already paid (60 min / 500 PLN).
Simply choose a new time — no additional payment required.

🔒 60 min Locked

Current Schedule:
📅 Monday, Feb 17, 2025 at 2:00 PM

Choose New Time:

Tuesday, Feb 18
  [10:00 AM] [2:00 PM] [4:00 PM]

Wednesday, Feb 19
  [11:00 AM] [3:00 PM]

Reason for rescheduling (optional):
[Textarea]

[Cancel] [Confirm New Time]
```

**Key:**
- Duration options grayed out (locked)
- "Already Paid" badge (green)
- No payment step
- Calendar updated automatically

---

## No-Show Recovery

### Client No-Show

**Auto-triggered:** 15 minutes after scheduled time, no join.

**Recovery Card:**
```
⚠️ Missed Consultation

We didn't see you on the call today (Feb 17, 2:00 PM).

✓ Already Paid: 60 min (500 PLN)
No additional payment required.

Priority Slots Available:
  📅 Tomorrow, Feb 18 at 10:00 AM (Next available)
  📅 Tomorrow, Feb 18 at 2:00 PM

How would you like to proceed?

[Reschedule (No Charge)] [Contact Support]

We understand schedules change. Choose a new time that works for you.
```

**PM Task:** "Follow-up: Client no-show on Feb 17"

---

### Talent No-Show

**Auto-triggered:** Talent doesn't join 5 minutes after start.

**Recovery Card:**
```
🚨 Consultation Issue

We sincerely apologize — your consultant was unavailable for today's call.

✓ Already Paid: 60 min (500 PLN)

Priority Recovery Options:

● Urgent Callback (Recommended)
  Next available PM calls you within 30 minutes

○ Reschedule with Different Specialist
  Choose from priority slots tomorrow

○ Full Refund
  500 PLN credited to your account

[Select Option]

We're committed to making this right with priority service.
```

**System actions:**
- Mark incident in talent reliability score
- PM gets "Incident review" task
- Client gets priority slot
- If consultation paid: Option for immediate callback

---

## Offer Score Algorithm

**Formula:**
```
OfferScore = 
  (ImpactOnDelivery × 0.4) + 
  (ClientPainMatch × 0.3) + 
  (TimeCriticality × 0.2) + 
  (RevenuePotential × 0.1)
```

**Components (0-100):**

**ImpactOnDelivery:**
- Will this unblock production? (+40)
- Will this improve quality? (+20)
- Will this save time? (+20)

**ClientPainMatch:**
- Brief empty → Brief Refinement = 90
- Too many revisions → Revision Pack = 80
- No KPIs → Outcome Sprint = 85

**TimeCriticality:**
- Project AT_RISK = 100
- Deadline < 7 days = 70
- Payment overdue = 90
- No blockers = 20

**RevenuePotential:**
- High-value service (>1000 PLN) = 80
- Mid-value (500-1000 PLN) = 50
- Low/free = 20

**Example:**
```
Offer: Brief Refinement Call
Context: Brief empty, project starts in 3 days

ImpactOnDelivery: 80 (unblocks production)
ClientPainMatch: 90 (brief empty = perfect match)
TimeCriticality: 70 (deadline soon)
RevenuePotential: 50 (500 PLN)

TotalScore = (80×0.4) + (90×0.3) + (70×0.2) + (50×0.1)
           = 32 + 27 + 14 + 5
           = 78/100

Reasoning: "Brief is blocking production start. Client needs clear creative direction before team begins work. Time-sensitive (3 days)."
```

**Top-scoring offer wins** (max 1 banner per screen).

---

## Talent Participation Confirmation

**Before talent confirms consultation:**

```
Confirm Your Participation

Consultation: Brand Strategy Session
Client: ACME Corporation
Date: Monday, Feb 17, 2025
Time: 2:00 PM (60 minutes)

⚠️ Important:
  • This time slot will be reserved for the client
  • Cancellation after confirmation may affect your reliability score
  • If unavailable, we'll find a replacement (no penalty)

☑️ I confirm I will be available at this time and commit to delivering this consultation

[Cancel] [Confirm Participation]
```

**If talent clicks "Cannot Participate":**
- System triggers "Find Replacement" flow
- No penalty to talent (proactive communication)
- Client not notified (seamless swap)

---

## Integration Points

### Client Mission Control
- Active offers in "Next Steps"
- Scheduled consultations in timeline
- No-show recovery in alerts

### Payments & Costs
- Offer purchases tracked
- Change orders from upsells
- Invoice for services

### Timeline/Schedule
- Consultations added as milestones
- Reschedules update calendar
- Blocks production time

### Activity Feed
- Offer suggested → Event
- Consultation scheduled → Event
- Payment completed → Event
- Service fulfilled → Event
- No-show → Event + recovery

---

## Best Practices

### For PM

**1. Don't Over-Suggest**
- Max 1 banner at a time
- Only show if score > 60

**2. Respect Dismissals**
- 14-day suppression honored
- Only override for critical (AT_RISK)

**3. Personalize Copy**
- Use client's project name
- Reference specific pain point
- Show actual next available slot

**4. Follow Up on No-Shows**
- Client no-show: Gentle reminder
- Talent no-show: Immediate fix + apology

### For System

**1. Calculate Scores Fresh**
- Recalculate every page load
- Don't cache (context changes)

**2. Auto-Suppress Intelligently**
- Scheduled → Hide banner
- Paid → Only show follow-up
- Dismissed → 14 days

**3. Track Everything**
- Audit all events
- Measure conversion rates
- Optimize scoring weights

---

## Future Enhancements

1. **AI-Personalized Copy** — Generate unique copy per client
2. **A/B Testing** — Test different headlines/CTAs
3. **Seasonal Offers** — Holiday packages, Q4 rush
4. **Bundled Services** — Consultation + Workshop (save 15%)
5. **Referral Credits** — Invite colleague, get 10% off

---

*HITRO Growth Engine — Right offer, right time, right tone.* ✨🎯
