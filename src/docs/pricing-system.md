# HITRO Talent Rates & Dynamic Pricing Engine

## Philosophy: Fair, Transparent, Motivating

The HITRO Pricing Engine is an Uber-like dynamic pricing system that:
- **Maintains high quality** through fair talent compensation
- **Ensures profitability** with transparent margin structure
- **Motivates excellence** with bonuses instead of penalties
- **Operates automatically** with full PM/Admin control
- **Provides transparency** appropriate to each stakeholder role

---

## Core Principles

### 1. Dual Pricing Model

**Talent Pay (What talent earns)**
- Base rate × experience level
- Dynamic multipliers (difficulty, urgency, confidence, reliability)
- Bonuses for excellence
- Holdback for quality assurance

**Client Price (What client pays)**
- Aggregate talent costs
- PM/coordination overhead
- HITRO margin (Standard 35% / Premium 55%)
- Risk buffer (transparent contingency)

### 2. Fair Motivation

**We bonus, we don't punish:**
- ✅ +5% for on-time delivery
- ✅ +7% for quality (≤1 revision)
- ✅ +3% for overdelivery
- ✅ +10% mentor bonus
- ❌ No penalties for honest AT RISK reporting
- ❌ No punishment for skill gaps (offer mentoring)

### 3. Reliability Drives Rate

**Not phrased as punishment:**
- "Your rate grows with reliability and quality"
- 90-100 score: +5% multiplier
- 75-89 score: Base rate
- 60-74 score: -3% (opportunity to improve)
- <60 score: -7% + preferenced as backup, not primary

### 4. Transparent, Controlled Disclosure

**Client sees:**
- Total price
- Breakdown by category (Production, PM, Contingency)
- Role names (Editor, Colorist, etc.)
- Team names (optional)

**Client doesn't see:**
- Individual talent rates
- HITRO margin percentage (shown as "Service Fee")
- Talent reliability scores
- Internal cost structure

**Talent sees:**
- Own rate + breakdown
- Own bonuses
- Holdback status
- How to increase rate

**PM/Admin sees:**
- Everything (full transparency)

---

## Rate Card Structure

### Base Hourly Rates (PLN/h)

Default rates per role (configurable in Admin Settings):

| Role | Base Rate | Mentor Rate |
|------|-----------|-------------|
| **Editor (Video Editing)** | 180 PLN/h | 270 PLN/h |
| **Colorist** | 240 PLN/h | 360 PLN/h |
| **Sound Designer** | 200 PLN/h | 300 PLN/h |
| **Camera Operator** | 220 PLN/h | 330 PLN/h |
| **Motion Designer / 3D** | 260 PLN/h | 390 PLN/h |
| **Producer / PM** | 220 PLN/h | 330 PLN/h |

**Mentor Rate Rule:**
- Mentor rate = Base rate × 1.5
- Minimum session: 30 minutes
- Paid even if session is shorter

### Experience Level Multipliers

Applied to base rate:

| Level | Description | Multiplier | Example (Editor @ 180 PLN/h) |
|-------|-------------|------------|------------------------------|
| **L1** | Junior | 0.80 | 144 PLN/h |
| **L2** | Mid-Junior | 0.90 | 162 PLN/h |
| **L3** | Mid | 1.00 | 180 PLN/h |
| **L4** | Senior | 1.20 | 216 PLN/h |
| **L5** | Expert | 1.45 | 261 PLN/h |

**Talent Base Rate = Base Rate × Level Multiplier**

Example: L4 Editor = 180 × 1.20 = **216 PLN/h**

---

## Dynamic Multipliers

### 1. Difficulty Multiplier (Task Complexity)

Based on task difficulty rating (1-5):

| Difficulty | Multiplier | Description |
|------------|------------|-------------|
| **D1** | 0.95 | Simple, routine task |
| **D2** | 1.00 | Standard complexity |
| **D3** | 1.10 | Moderate challenge |
| **D4** | 1.25 | Complex, requires expertise |
| **D5** | 1.45 | Expert-level, high complexity |

**Why D1 is lower:**
Simple tasks take less mental energy and can be done faster, so slightly reduced rate is fair.

### 2. Urgency Multiplier (Timeline Pressure)

| Urgency | Multiplier | When Applied |
|---------|------------|--------------|
| **NORMAL** | 1.00 | Standard timeline |
| **RUSH** | 1.35 | Tight deadline, requires priority |
| **SUPER_RUSH** | 1.60 | Extremely urgent, drop everything |

**Rush compensation:**
- Requires talent to deprioritize other work
- May require overtime or weekend work
- Higher stress = higher pay

### 3. Confidence/Risk Multiplier

Based on initial confidence level:

| Confidence | Multiplier | Reason |
|------------|------------|--------|
| **90%** | 1.00 | High confidence, clear path |
| **70%** | 1.08 | Moderate uncertainty |
| **50%** | 1.18 | High uncertainty, exploration needed |

**Why this exists:**
- Lower confidence = higher risk of rework
- Talent takes on uncertainty risk
- Fair compensation for ambiguity

**Soft Gate:**
If Confidence = 50% AND Difficulty ≥ 4:
- System automatically suggests **Exploration Spike** (2-4h timebox) first
- Or **Mentor pairing** before full production commitment

### 4. Reliability Adjustment (Motivational)

Based on talent's **Reliability Score (0-100)**:

| Score Range | Tier | Multiplier | Message to Talent |
|-------------|------|------------|-------------------|
| **90-100** | Excellent | 1.05 | "Your reliability unlocks +5% rate bonus!" |
| **75-89** | Good | 1.00 | "Maintain reliability to unlock bonuses" |
| **60-74** | Fair | 0.97 | "Improve reliability to increase your rate" |
| **<60** | Concerning | 0.93 | "Focus on reliability to unlock full rate" |

**NOT communicated as punishment:**
- Framed as: "Your rate grows with reliability"
- System preferences high-reliability talents for primary roles
- Lower-reliability talents get backup/secondary roles first

**Talent Pay Rate Calculation:**

```
Talent Pay Rate = 
  Talent Base Rate 
  × Difficulty Multiplier 
  × Urgency Multiplier 
  × Confidence Multiplier 
  × Reliability Multiplier
```

**Example:**

```
L4 Editor (216 PLN/h base)
Task: Difficulty 3, Normal urgency, 90% confidence, 96% reliability

Rate = 216 × 1.10 × 1.00 × 1.00 × 1.05
     = 216 × 1.155
     = 249.48 PLN/h
```

---

## Talent Pay Calculation

### For PRODUCTION Tasks

**Formula:**
```
Talent Pay = Talent Pay Rate × Estimated Hours
           + Fixed Task Bonus (optional)
```

**Fixed Task Bonus:**
- Applied for specific deliverables (e.g., "Final Export")
- Typical range: 100-300 PLN
- Recognizes deliverable responsibility beyond hours

**Example:**
```
Primary Video Edit
- Rate: 249.48 PLN/h
- Hours: 12h
- Fixed bonus: 200 PLN

Total Pay = (249.48 × 12) + 200
          = 2,993.76 + 200
          = 3,193.76 PLN
```

### For EXPLORATION Tasks (R&D)

**Formula:**
```
Talent Pay = Talent Pay Rate × Timebox Hours
```

**Timebox:**
- Fixed duration: 2h / 4h / 8h
- Deliverable required: Recommendation + decision + checklist
- Cannot exceed timebox (scope limited upfront)

**Example:**
```
Exploration Spike: "Can we achieve look X in DaVinci?"
- Rate: 249.48 PLN/h
- Timebox: 4h

Total Pay = 249.48 × 4
          = 997.92 PLN
```

---

## Client Price Calculation

### Components

**1. Talent Costs (Aggregate)**
- Sum of all talent pay for project tasks

**2. PM/Coordination Overhead**
- **Formula:** `PM Overhead = Talent Costs × 8%` (minimum 300 PLN)
- Covers project management, coordination, quality assurance
- Shown to client as "Project Management"

**3. HITRO Margin**

| Tier | Margin | When Applied |
|------|--------|--------------|
| **Standard** | 35% | Regular service |
| **Premium** | 55% | SLA <2h + concierge service |

- Applied to: `(Talent Costs + PM Overhead)`
- Shown to client as "HITRO Service Fee" (percentage optional)

**4. Risk Buffer (Transparent Contingency)**

Applied when risk factors present:

| Risk Factor | Buffer % | Trigger |
|-------------|----------|---------|
| **Rush** | +8% | Urgency = RUSH |
| **Super Rush** | +15% | Urgency = SUPER_RUSH |
| **Low Confidence** | +6% | Any task with 50% confidence |
| **Multi-Role** | +5% | Project has 5+ different roles |

- Buffers stack (e.g., Rush + Low Confidence = 14%)
- Applied to: `(Subtotal + Margin)`
- Shown to client as "Contingency Buffer" with reasons

### Full Formula

```
Subtotal = Talent Costs + PM Overhead

Margin Amount = Subtotal × Margin %

Subtotal with Margin = Subtotal + Margin Amount

Risk Buffer Amount = Subtotal with Margin × Total Risk Buffer %

Client Price = Subtotal + Margin Amount + Risk Buffer Amount
```

### Example Calculation

**Project:** Fashion Editorial Video

**Talent Costs:**
- Editor: 3,201.80 PLN
- Colorist: 4,060.80 PLN
- Sound: 2,283.75 PLN
- **Total:** 9,546.35 PLN

**PM Overhead:**
- 9,546.35 × 8% = 763.71 PLN

**Subtotal:**
- 9,546.35 + 763.71 = **10,310.06 PLN**

**Margin (Premium 55%):**
- 10,310.06 × 0.55 = **5,670.53 PLN**

**Risk Buffer (Rush 8%):**
- (10,310.06 + 5,670.53) × 0.08 = **1,278.29 PLN**

**Client Price:**
- 10,310.06 + 5,670.53 + 1,278.29 = **17,258.88 PLN**

**Breakdown shown to client:**
```
Production Team        9,546.35 PLN
Project Management       763.71 PLN (+8%)
HITRO Service Fee      5,670.53 PLN (+55%)
Contingency Buffer     1,278.29 PLN (+8% - Rush deadline)
───────────────────────────────
Total Investment      17,258.88 PLN
```

---

## Bonus System

### 1. On-Time Bonus (+5%)

**Criteria:**
- Delivered before deadline
- No AT RISK flags during task
- First submission (no "almost done, one more day")

**Calculation:**
```
Bonus = Talent Pay × 0.05
```

**Example:**
- Task pay: 3,201.80 PLN
- Bonus: 3,201.80 × 0.05 = **160.09 PLN**

### 2. Quality Bonus (+7%)

**Criteria:**
- Revision count ≤ 1
- Client approved quickly
- No major rework needed

**Calculation:**
```
Bonus = Talent Pay × 0.07
```

**Example:**
- Task pay: 3,201.80 PLN
- Bonus: 3,201.80 × 0.07 = **224.13 PLN**

### 3. Early Delivery Bonus (+2%)

**Criteria:**
- Delivered 2+ days before deadline
- Quality maintained (not rushed)

**Calculation:**
```
Bonus = Talent Pay × 0.02
```

### 4. Overdelivery Bonus

**Process:**
1. Talent submits "Overdelivery Proposal"
   - What additional value was provided
   - Why it wasn't in original scope
   - Requested bonus amount
2. PM reviews and approves/denies
3. If approved, bonus paid

**Amounts:**
- **Small (S):** 150 PLN (minor improvement)
- **Medium (M):** 300 PLN (significant added value)
- **Large (L):** 600 PLN (game-changing addition)
- **Percentage:** +3% of task value (alternative)

**Examples:**
- Created custom transitions library (reusable)
- Shot additional B-roll that enhanced story
- Developed process template for future projects

### 5. Mentor Bonus (+10%)

**Criteria:**
- Mentor session resolved AT RISK status
- Mentee successfully completed task
- Knowledge Card created and useful

**Calculation:**
```
Bonus = Mentor Session Pay × 0.10
```

**Example:**
- Mentor session: 1h @ 360 PLN/h = 360 PLN
- Bonus: 360 × 0.10 = **36 PLN**
- **Total:** 396 PLN

**Plus:** "Verified Mentor" badge after 10+ sessions with 4.5+ avg rating

---

## Holdback Policy

### Why Holdback?

**Protects:**
- HITRO from premature payment if issues arise
- Client quality standards
- Talent (not framed as punishment)

**Instead of penalties:**
- 10% held until quality confirmed
- Released automatically or on client approval
- Fair to all parties

### How It Works

**1. Calculation**
```
Holdback = (Total Earnings + Bonuses) × 10%
```

**Example:**
- Base pay: 3,201.80 PLN
- Bonuses: 384.22 PLN
- Total earnings: 3,586.02 PLN
- **Holdback:** 358.60 PLN (10%)
- **Available immediately:** 3,227.42 PLN

**2. Release Conditions**

| Condition | When Released |
|-----------|---------------|
| **Client Approved** | Immediately upon client approval |
| **Auto-Approve 7 Days** | 7 days after delivery if no issues |
| **Manual Release** | PM manually releases (exception cases) |

**3. Talent Communication**

**Shown in earnings:**
```
Total Earnings:        3,586.02 PLN
Holdback (10%):         -358.60 PLN
Available Now:         3,227.42 PLN

Release Condition: Auto-approve 7 days after delivery
Expected Release: Feb 20, 2025
```

**Why holdback message:**
> "This protects both you and HITRO by ensuring quality standards are met. 
> It's released automatically or when the client confirms satisfaction."

**NOT framed as:**
- ❌ "Penalty for potential issues"
- ❌ "Insurance against your mistakes"
- ❌ "We don't trust you"

**When NOT to use holdback:**
- Projects under 10,000 PLN (too small)
- Trusted talents with 95%+ reliability
- Exploration spikes (deliverable is decision, not product)

---

## Change Orders & Pricing

### What Triggers Change Order?

- Scope expansion (more tasks)
- Timeline compression (urgency increase)
- Role additions
- Client-requested revisions beyond agreement

### Change Order Pricing

**Calculation:**
1. **Additional Talent Costs**
   - New tasks priced with current rates + multipliers
2. **Additional PM Overhead**
   - 8% of new talent costs
3. **Margin Applied**
   - Same tier as original (Standard/Premium)
4. **Risk Buffer (if applicable)**
   - If change is urgent or risky

**Formula:**
```
Change Order Total = 
  (Additional Talent Pay + Additional PM Overhead) 
  × (1 + Margin %) 
  × (1 + Risk Buffer %)
```

**Example:**

Original project: 17,258.88 PLN

Change request: Add motion graphics (5h @ 260 PLN/h base, L3, D4, Rush)

```
Motion Designer Rate:
  260 (base) × 1.00 (L3) × 1.25 (D4) × 1.35 (Rush) × 1.05 (reliability 92%)
  = 260 × 1.64
  = 426.65 PLN/h

Talent Cost: 426.65 × 5h = 2,133.25 PLN
PM Overhead: 2,133.25 × 0.08 = 170.66 PLN
Subtotal: 2,303.91 PLN

Margin (55%): 2,303.91 × 0.55 = 1,267.15 PLN
Risk Buffer (Rush 8%): 3,571.06 × 0.08 = 285.68 PLN

Change Order Total = 2,303.91 + 1,267.15 + 285.68
                   = 3,856.74 PLN

New Project Total = 17,258.88 + 3,856.74
                  = 21,115.62 PLN
```

### Client Approval

**Auto-Approve Timer:**
- Change orders <2,000 PLN: 48h auto-approve
- Change orders 2,000-5,000 PLN: 72h auto-approve
- Change orders >5,000 PLN: No auto-approve (explicit approval required)

**Communication:**
```
Change Order Request
Reason: Add motion graphics package
Impact: +3,856.74 PLN (+22%)
Timeline: No change
Benefit: Professional animated logo reveals

[Approve] [Discuss with PM]

⏱ Auto-approves in 48 hours if no response
```

---

## Automatic Pricing Rules

### Rule 1: Client Price Over Budget

**Trigger:**
- Client provided budget
- Calculated quote exceeds budget

**Action:**
- Alert PM
- Show "Down-Sell Options" automatically

**Down-Sell Suggestions:**

| Type | Description | Impact |
|------|-------------|--------|
| **Reduce Variants** | Cut from 5 to 3 deliverables | High savings, moderate quality impact |
| **Reduce Scope** | Remove optional features | High savings, clear trade-off |
| **Reduce Roles** | Combine roles (1 talent does 2 jobs) | Moderate savings, longer timeline |
| **Reduce Quality** | Lower difficulty tier | Lower savings, noticeable quality drop |

**Example:**

Budget: 15,000 PLN
Quote: 18,500 PLN
Over by: 3,500 PLN (23%)

**Suggestions:**
1. ✅ **Reduce variants (5→3):** Save 2,000 PLN — *Recommended*
2. ✅ **Remove motion graphics:** Save 3,000 PLN
3. ⚠️ **Combine editing + grading:** Save 1,500 PLN (longer timeline)

### Rule 2: Talent Shortage

**Trigger:**
- No available talent with required skill match ≥70%
- Or all suitable talents are at capacity

**Action:**
1. **Increase urgency multiplier** → Makes role more attractive (higher pay)
2. **Search external talent pool** → Invite new talents
3. **Suggest timeline adjustment** → Give more time to find talent

**Example:**
```
⚠ Warning: No 3D designer available with Cinema 4D at required level

Recommendations:
1. Increase urgency to RUSH (+35% pay) to attract external talent
2. Extend timeline by 3 days to access currently-booked talents
3. Reduce difficulty (D5→D4) to expand talent pool
```

### Rule 3: Low Confidence + High Difficulty

**Trigger:**
- Task has Confidence ≤ 50%
- AND Difficulty ≥ 4

**Action:**
- **Suggest Exploration Spike** before full production
- Timebox: 2-4h
- Deliverable: Feasibility decision + approach recommendation

**Example:**
```
ℹ️ Recommendation: Exploration Spike

Task: Advanced 3D product visualization
Confidence: 50% | Difficulty: 5/5

Before committing to full production (12h @ 4,800 PLN), consider:

Exploration Spike (4h @ 1,600 PLN):
- Validate technical feasibility
- Test rendering approach
- Confirm asset compatibility
- Deliver go/no-go decision + approach doc

Benefits:
- De-risk production phase
- Accurate time estimate
- Clear technical path
- Total cost protection

[Schedule Exploration] [Skip, Proceed to Production]
```

### Rule 4: Multi AT-RISK Detection

**Trigger:**
- 3+ tasks in same project flagged AT RISK within 7 days

**Action:**
- **Alert PM + Admin**
- **Suggest project pause** for review
- **Analyze root cause:**
  - Scope unclear?
  - Skills mismatched?
  - Timeline unrealistic?
  - Client blockers?

---

## Transparency Rules

### What Client Sees

#### Quote Breakdown
```
✅ Total price
✅ Breakdown by category:
   - Production Team: 9,546.35 PLN
   - Project Management: 763.71 PLN
   - HITRO Service Fee: 5,670.53 PLN
   - Contingency Buffer: 1,278.29 PLN
✅ Role names (Editor, Colorist, Sound Designer)
✅ Talent names (optional, default: ON)
✅ Number of hours per role (optional)

❌ Individual hourly rates (hidden)
❌ HITRO margin % (shown as "Service Fee" lump sum)
❌ Talent reliability scores
❌ Internal cost structure
```

#### Why This Price?
```
Premium concierge explanation:

✓ Carefully selected specialists matched to your project's needs
✓ Full project management ensuring on-time, on-budget delivery
✓ Quality assurance at every stage
✓ <2h response time (Premium tier)
✓ Contingency buffer protects against scope changes
```

### What Talent Sees

#### Earnings Panel
```
✅ Own total earnings
✅ Base pay breakdown per task
✅ All bonuses earned
✅ Holdback status + release date
✅ Payment status (paid / pending)
✅ "How to increase your rate" suggestions

❌ Project total cost (hidden)
❌ Client price (hidden)
❌ HITRO margin (hidden)
❌ Other talents' rates (hidden)
```

#### Rate Increase Suggestions
```
💡 How to Increase Your Rate

1. Improve Reliability
   Current: 96% | Target: 98%
   Potential: +9 PLN/h
   Path: Maintain 98%+ for next 2 projects

2. Level Up
   Current: L4 | Target: L5
   Potential: +45 PLN/h (45% multiplier)
   Path: Complete advanced training certification

3. Quality Streak
   Current: 8 zero-rework projects | Target: 10
   Potential: Unlock +7% quality bonus permanently
```

### What PM Sees

#### Full Transparency
```
✅ All talent rates + breakdowns
✅ All multipliers applied
✅ HITRO margin amount
✅ PM overhead
✅ Risk buffers
✅ Profitability per project
✅ Talent reliability scores
✅ Cost vs budget tracking
✅ Down-sell options
✅ Swap cost impacts
```

### What Admin Sees

Same as PM, plus:
```
✅ System-wide margin settings
✅ Rate card configuration
✅ Multiplier settings
✅ Profitability trends
✅ Talent rate history
✅ Client price elasticity
```

---

## Rate Increase Pathways (Talent Motivation)

### 1. Reliability Path

**Current:** 78% reliability
**Target:** 90% reliability
**Increase:** +5% multiplier = +10-15 PLN/h

**Steps:**
1. Complete next 5 projects on-time
2. Zero AT RISK flags for 30 days
3. Maintain <10% rework rate
4. System auto-upgrades multiplier when threshold reached

**Timeline:** 2-3 months (typical)

### 2. Level-Up Path

**Current:** L3 (Mid)
**Target:** L4 (Senior)
**Increase:** 1.00 → 1.20 multiplier = +20% base rate

**Steps:**
1. Complete advanced skill training
2. Pass practical assessment
3. Lead 3+ complex projects (D4-D5)
4. Mentor 2+ junior talents
5. Admin reviews and approves level-up

**Timeline:** 6-12 months

### 3. Quality Streak Path

**Current:** 60% zero-rework rate
**Target:** 85% zero-rework rate (10-project streak)
**Unlock:** Permanent +7% quality bonus on all future projects

**Steps:**
1. Deliver 10 consecutive projects with ≤1 revision
2. Maintain client satisfaction ≥4.5/5.0
3. Zero major rework requests
4. Badge unlocked: "Quality Excellence"

**Timeline:** 3-6 months

### 4. Specialization Path

**Become specialist in high-demand area:**
- Cinema 4D expert
- Advanced color grading
- Specific industry (fashion / automotive / tech)

**Increase:** +15-25% specialist premium

**Steps:**
1. Complete certification
2. Build portfolio (5+ specialist projects)
3. Mentor others in specialty
4. Get client requests by name

**Timeline:** 6-12 months

---

## PM Quote Builder Workflow

### Step 1: Create Project

- Enter project name
- Client budget (optional but recommended)
- Select margin tier (Standard / Premium)

### Step 2: Add Tasks

For each task:
- Task name
- Task type (PRODUCTION / EXPLORATION)
- Difficulty (1-5)
- Urgency (NORMAL / RUSH / SUPER_RUSH)
- Confidence (50 / 70 / 90)
- Estimated hours (or timebox)

### Step 3: Assign Talents

For each task:
- System shows **top 5 talent matches**:
  - Skill match score
  - Availability
  - Reliability
  - Estimated cost
- PM selects talent
- System calculates talent pay with all multipliers

**Warnings shown:**
- ⚠️ Skill mismatch (<70% match) → "Consider swap or mentor"
- ⚠️ Low confidence + high difficulty → "Suggest exploration spike"
- 🚨 No talent available → "Search external or adjust scope"
- 🚨 Over budget → "View down-sell options"

### Step 4: Review Quote

PM sees:
- **Total talent costs**
- **PM overhead** (auto-calculated)
- **HITRO margin** (based on tier)
- **Risk buffers** (auto-applied based on flags)
- **Client price**
- **Budget status** (under / on-target / over)

If over budget:
- **Down-sell options** shown automatically
- PM can apply suggestions
- Quote recalculates

### Step 5: Lock Quote

- Quote status → `LOCKED`
- Prices frozen
- No further changes without creating Change Order
- Timestamp + PM signature

### Step 6: Send to Client

- Client receives professional quote breakdown
- Approval options: Approve / Discuss with PM
- Auto-approve timer starts (if enabled)
- Client can't see internal rates/margins

---

## Best Practices

### For PM

**1. Set realistic confidence levels**
- Don't over-promise (90%) when you're uncertain
- Use 70% or 50% when appropriate
- Better to buffer upfront than scramble later

**2. Use exploration spikes liberally**
- When confidence ≤50%, seriously consider 2-4h spike first
- Costs less than failed production
- Gives talent clarity, client confidence

**3. Communicate value, not just price**
- "This expert colorist ensures cinema-grade results"
- "Rush buffer ensures we can pivot if needed"
- "Premium tier means you're never waiting"

**4. Monitor budget proactively**
- Check budget status before locking
- Use down-sell options when needed
- Be transparent with client about trade-offs

### For Talent

**1. Report confidence honestly**
- Don't say 90% when you're uncertain
- 70% or 50% isn't bad — it adjusts rate fairly
- Honesty prevents AT RISK later

**2. Focus on reliability**
- Biggest lever for rate increase
- +5% multiplier = permanent raise
- Compounds over time

**3. Pursue bonuses**
- On-time: +5% (easy to earn)
- Quality: +7% (deliver clean work)
- Overdelivery: Propose value-adds

**4. Use mentor sessions**
- Close skill gaps
- Learn new tools
- Earn mentor bonus later

### For Admin

**1. Review margins quarterly**
- Are we profitable?
- Are we competitive?
- Adjust Standard/Premium as needed

**2. Calibrate multipliers**
- Are difficulty ratings accurate?
- Are urgency multipliers motivating talents?
- Are reliability tiers fair?

**3. Monitor rate card**
- Market rates changing?
- New roles emerging?
- Update base rates annually

**4. Analyze profitability**
- Which project types are most profitable?
- Which talents/roles have best margins?
- Where are we losing money?

---

## Example Scenarios

### Scenario 1: Standard Project (On Budget)

**Client:** Product launch video
**Budget:** 12,000 PLN
**Tier:** Standard (35% margin)

**Tasks:**
- Video editing: 10h, D3, Normal, 90% conf
- Color grading: 6h, D4, Normal, 90% conf
- Sound design: 4h, D3, Normal, 90% conf

**Talent Costs:**
- Editor (L4): 2,494.80 PLN
- Colorist (L3): 1,800.00 PLN
- Sound (L5): 1,522.50 PLN
- **Total:** 5,817.30 PLN

**PM Overhead:** 465.38 PLN (8%)
**Subtotal:** 6,282.68 PLN
**Margin:** 2,198.94 PLN (35%)
**Risk Buffer:** 0 PLN (no rush, high confidence)

**Client Price:** 8,481.62 PLN

**Result:** ✅ Under budget by 3,518.38 PLN (29%)

### Scenario 2: Rush Project (Over Budget)

**Client:** Fashion shoot edit
**Budget:** 15,000 PLN
**Tier:** Premium (55% margin)

**Tasks:**
- Editing: 12h, D4, RUSH, 70% conf
- Color: 8h, D5, SUPER_RUSH, 70% conf
- Motion: 10h, D4, RUSH, 50% conf

**Talent Costs:**
- Editor (L4, 96% rel): 4,568.40 PLN
- Colorist (L3, 78% rel): 4,060.80 PLN
- Motion (L5, 90% rel): 5,720.00 PLN
- **Total:** 14,349.20 PLN

**PM Overhead:** 1,147.94 PLN
**Subtotal:** 15,497.14 PLN
**Margin:** 8,523.43 PLN (55%)
**Risk Buffer:** 4,321.72 PLN (SUPER_RUSH 15%, LOW_CONF 6% = 21%)

**Client Price:** 28,342.29 PLN

**Result:** 🚨 Over budget by 13,342.29 PLN (89%)

**PM Actions:**
1. Review down-sell options:
   - Remove motion graphics: -8,900 PLN → **19,442 PLN**
   - Reduce color from D5 to D4: -800 PLN
   - Change SUPER_RUSH to RUSH: -1,200 PLN
2. Suggest exploration spike for motion (4h) instead of full production
3. Discuss timeline with client (reduce urgency)

### Scenario 3: Exploration Spike

**Client:** "Can we achieve this 3D look?"
**Budget:** Unknown (exploration phase)

**Task:**
- 3D exploration: 4h timebox, D5, Normal, 50% conf

**Talent:**
- 3D Designer (L5): 260 PLN/h base
- Multipliers: 1.45 (L5) × 1.45 (D5) × 1.00 (Normal) × 1.18 (50% conf) × 1.05 (rel 92%)
- **Rate:** 528.50 PLN/h

**Talent Cost:** 2,114.00 PLN
**PM Overhead:** 300 PLN (minimum)
**Margin (Standard 35%):** 844.90 PLN
**Risk Buffer:** 0 PLN

**Client Price:** 3,258.90 PLN

**Deliverable:**
- Feasibility assessment
- Technical approach recommendation
- Rough time/cost estimate if feasible
- Go / No-Go decision

---

## Integration Points

### 1. Commitment System
- Accepted commitment triggers pricing calculation
- Reliability score feeds into rate multiplier
- AT RISK impacts future confidence ratings

### 2. Approval System
- Change orders require client approval
- Quote approval triggers project start
- Bonus approvals flow through PM

### 3. Activity Feed
- Quote locked → event
- Quote sent to client → event
- Client approved quote → event
- Bonus earned → event
- Holdback released → event

### 4. Notifications
- Quote ready for review (PM)
- Quote sent to you (Client)
- Quote approved (PM + Talents)
- Over budget warning (PM)
- Bonus earned (Talent)

### 5. Payments
- Talent earnings calculated → payment queue
- Holdback tracking → auto-release trigger
- Bonus approval → payment addition
- Client invoice generation

---

## Future Enhancements

### 1. AI Rate Optimization
- Learn optimal rates from closed projects
- Predict client budget from brief
- Suggest rate adjustments per talent

### 2. Dynamic Margin Adjustment
- Lower margin for high-volume clients
- Higher margin for complex/risky projects
- Auto-negotiate within bounds

### 3. Talent Rate Bidding
- Talents can "bid" on urgent projects
- System picks best value (not just lowest)
- Transparent to PM, hidden from client

### 4. Client Budget Forecasting
- "Projects like this typically cost X-Y"
- Based on historical data
- Help client set realistic budget

### 5. Profitability Dashboard
- Real-time margin tracking
- Talent profitability scores
- Client lifetime value
- Project type ROI

---

*HITRO Pricing Engine — Fair rates, transparent pricing, motivated talents.* 💰
