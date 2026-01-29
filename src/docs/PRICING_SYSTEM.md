# HITRO Pricing System V1 - Complete Documentation

## 🎯 Overview

The HITRO Pricing System is a comprehensive numerical engine for calculating client prices, internal costs, margins, talent compensation, and bonuses. It provides transparent, predictable pricing while maintaining healthy margins and motivating talents through performance-based bonuses.

**Status**: ✅ **COMPLETE** - Production ready

---

## 📊 Core Principles

### 1. Client-Facing Simplicity
- Clients see **one package price** + approved add-ons
- No visibility into internal cost structure or talent rates
- Change Orders require explicit approval
- Refunds processed transparently

### 2. Admin Cost Transparency
- Full breakdown: labor, travel, gear, licenses
- Overhead, contingency, learning budget visible
- Margin tracking (target vs actual)
- Rush multipliers and warnings

### 3. Talent Motivation
- **Bonus-only policy** (no financial penalties)
- On-time bonus: 5-8% (capped)
- Quality bonus: 5% (capped)
- Rescue bonus: 12% (capped)
- Reputation scoring affects future opportunities

---

## 💰 Pricing Formula

### Labor Cost Calculation

```
laborCost = (durationMinutes / 60) 
            × roleBaseHourlyCost 
            × levelMultiplier 
            × complexityMultiplier 
            × timeMultiplier 
            × rushMultiplier
```

**Minimum billable**: 30 minutes (rounded up)

### Default Base Hourly Costs (PLN)

| Role | Base Cost | Junior (0.85×) | Mid (1.00×) | Senior (1.25×) | Elite (1.55×) |
|------|-----------|----------------|-------------|----------------|---------------|
| PRODUCER | 140 | 119 | 140 | 175 | 217 |
| DIRECTOR | 180 | 153 | 180 | 225 | 279 |
| CAMERA_OP | 160 | 136 | 160 | 200 | 248 |
| EDITOR | 170 | 145 | 170 | 213 | 264 |
| COLORIST | 190 | 162 | 190 | 238 | 295 |
| SOUND | 160 | 136 | 160 | 200 | 248 |
| MOTION | 190 | 162 | 190 | 238 | 295 |
| SCRIPT | 150 | 128 | 150 | 188 | 233 |
| ASSISTANT | 110 | 94 | 110 | 138 | 171 |

### Complexity Multipliers

| Tier | Multiplier | Use Case |
|------|-----------|----------|
| XS | 0.80 | Simple, repetitive tasks |
| S | 1.00 | Standard tasks |
| M | 1.25 | Moderate complexity |
| L | 1.55 | High complexity |
| XL | 1.90 | Extremely complex |

### Time Multipliers (take highest, don't stack)

| Condition | Multiplier |
|-----------|-----------|
| Night (22:00-06:00) | 1.20 |
| Weekend (Sat-Sun) | 1.35 |
| Holiday | 1.50 |

### Rush Multipliers

| Level | Days Before Required Start | Multiplier | Action Required |
|-------|---------------------------|------------|-----------------|
| 0 | ≥ 0 (no rush) | 1.00 | None |
| 1 | -1 to -2 | 1.25 | Standard |
| 2 | -3 to -7 | 1.50 | PM verification |
| 3 | ≤ -8 | 2.00 | PM verification + client communication |

**Required Start Date** = Calculated from task dependencies and durations

---

## 📦 Package Pricing

### Total Internal Cost

```
directCosts = laborCost + travelCost + gearCost + licensesCost

overheadBase = laborCost + travelCost + gearCost

overheadAmount = overheadBase × 0.12
contingencyAmount = overheadBase × 0.08
learningBudgetAmount = laborCost × 0.07

totalInternalCost = directCosts + overheadAmount + contingencyAmount + learningBudgetAmount
```

### Client Price

```
clientPrice = totalInternalCost / (1 - targetGrossMarginPct)

clientPriceRounded = round(clientPrice / 50) × 50  // Round to nearest 50 PLN
```

### Target Margins by Package Tier

| Tier | Target Margin | Minimum Margin |
|------|---------------|----------------|
| Simple/Starter | 40% | 30% |
| Standard/Pro | 35% | 25% |
| Advanced/Studio | 30% | 22% |
| Enterprise/Custom | 28% | 20% |

**Validation**: If calculated margin < minimum → Block publication + require admin override

---

## 🚗 Travel Costs

### Formula

```
kmCost = distanceKm × 2.50 PLN

travelHours = travelTimeMinutes / 60
timeCost = travelHours × roleBaseRate × levelMultiplier × 0.50

perDiem = (distanceKm > 80 OR isOvernight) ? 120 PLN : 0

totalTravelCost = kmCost + timeCost + perDiem
```

### Examples

**Short trip (30 km, 40 min, Editor Mid)**:
- KM: 30 × 2.50 = 75 PLN
- Time: 0.67h × 170 × 0.50 = 57 PLN
- Per diem: 0 PLN
- **Total: 132 PLN**

**Long trip (120 km, 90 min, Director Senior, overnight)**:
- KM: 120 × 2.50 = 300 PLN
- Time: 1.5h × 180 × 1.25 × 0.50 = 169 PLN
- Per diem: 120 PLN
- **Total: 589 PLN**

---

## 🏆 Bonus System

### On-Time Bonus

| Condition | Bonus | Cap |
|-----------|-------|-----|
| Completed ≥24h early | 8% of labor cost | 220 PLN |
| Completed on time | 5% of labor cost | 150 PLN |
| Late | 0 PLN | - |

### Quality Bonus

| Condition | Bonus | Cap |
|-----------|-------|-----|
| ≤1 revision | 5% of labor cost | 200 PLN |
| >1 revision | 0 PLN | - |

### Special Bonuses

| Type | Calculation | Cap |
|------|-------------|-----|
| Overdelivery (no client charge) | Fixed | 120 PLN |
| Overdelivery (with Change Order) | 10% of margin | 400 PLN |
| Rescue (emergency takeover) | 12% of labor | 600 PLN |

### Example Calculation

**Task**: Editor Mid, 10 hours work, completed 30h early, 0 revisions

```
laborCost = 10h × 170 × 1.00 = 1,700 PLN

onTimeBonus = min(1,700 × 0.08, 220) = 136 PLN
qualityBonus = min(1,700 × 0.05, 200) = 85 PLN

totalBonus = 136 + 85 = 221 PLN

totalPayout = 1,700 + 221 = 1,921 PLN
```

**Earned badges**: "Early Delivery", "First Time Right"

---

## 📈 Reputation Scoring

### Score Updates (0-100 scale)

| Action | Delta | Cap |
|--------|-------|-----|
| Task completed on time | +2 | +10/week max |
| Task completed early | +2 | +10/week max |
| Quality bonus earned | +2 | +10/week max |
| Late 1-24h | -3 | - |
| Late 24-72h | -3 | - |
| Late >72h | -6 | - |
| Rework required | -1 | - |

### Client-Facing Status

| Reliability Score | Status Badge |
|-------------------|--------------|
| 95-100 | "Top Rated" |
| 90-94 | "On-time 90%+" |
| 85-89 | "Verified" |
| <85 | (No badge) |

---

## 🛠️ Skill Fit System

### Checking

```typescript
skillGap = requiredLevel - talentLevel
```

| Gap | Fit | Confidence | Recommendation |
|-----|-----|------------|----------------|
| ≤0 | EXCELLENT | 100% | Perfect match or overqualified |
| 1 | ACCEPTABLE | 50% | Consider mentoring |
| ≥2 | SWAP_REQUIRED | 20% | Swap required or mentor mandatory |

### Auto-Assignment Logic

1. **First**: Check talent has required role skill
2. **Second**: Calculate skill fit
3. **Third**: If SWAP_REQUIRED → search for better match
4. **Fourth**: If ACCEPTABLE + high confidence task → allow with mentoring suggestion
5. **Fifth**: If no qualified talent → show admin clear error (not "No talent found")

---

## 💡 Mentoring Costs

### Billing

```
mentoringCost = (durationMinutes / 60) × 220 PLN

Minimum billable: 30 minutes
```

### Example

**45-minute mentoring session**:
- Billable: 45 min
- Cost: 0.75h × 220 = **165 PLN**

### Coverage

Mentoring cost is:
1. **First**: Covered from learning budget (if available)
2. **Second**: Covered from contingency (if learning budget exhausted)
3. **Third**: Proposed as Change Order to client (if both exhausted)

---

## 🎛️ Pass-Through Fees

### Licensing (actors, voice, music)

```
handlingFee = baseCost × 0.05
```

**Example**: Actor fee 5,000 PLN → handling 250 PLN → total 5,250 PLN

### Rental (equipment from 3rd parties)

```
handlingFee = baseCost × 0.07
```

**Example**: Camera rental 2,000 PLN → handling 140 PLN → total 2,140 PLN

**Client view**: Sees "Licensing & Rights" or "Equipment Rental" line items (no breakdown unless admin enables transparent mode)

---

## 🧮 Calculation Examples

### Example 1: Simple Package (No Rush)

**Scenario**:
- 3 tasks: Shoot (4h), Edit (8h), Color (2h)
- All Mid level
- No travel, no gear rental, no licenses

**Calculation**:

```
Labor:
- Shoot: 4h × 160 × 1.00 × 1.00 × 1.00 × 1.00 = 640 PLN
- Edit: 8h × 170 × 1.00 × 1.00 × 1.00 × 1.00 = 1,360 PLN
- Color: 2h × 190 × 1.00 × 1.00 × 1.00 × 1.00 = 380 PLN
Total labor: 2,380 PLN

Direct costs: 2,380 PLN

Overhead (12%): 2,380 × 0.12 = 286 PLN
Contingency (8%): 2,380 × 0.08 = 190 PLN
Learning (7%): 2,380 × 0.07 = 167 PLN

Total internal: 2,380 + 286 + 190 + 167 = 3,023 PLN

Target margin: 40%
Client price: 3,023 / (1 - 0.40) = 5,038 PLN
Rounded: 5,050 PLN

Actual margin: (5,050 - 3,023) / 5,050 = 40.1%
```

**Result**: Client pays **5,050 PLN**, margin **40.1%** ✅

---

### Example 2: Rush Level 2 + Weekend

**Scenario**:
- 2 tasks: Shoot (6h weekend), Edit (10h)
- Director Senior, Editor Mid
- Rush Level 2 (×1.50)
- Travel 50 km, 45 min (Director)

**Calculation**:

```
Labor:
- Shoot: 6h × 180 × 1.25 × 1.00 × 1.35 (weekend) × 1.50 (rush) = 2,734 PLN
- Edit: 10h × 170 × 1.00 × 1.00 × 1.00 × 1.50 (rush) = 2,550 PLN
Total labor: 5,284 PLN

Travel:
- KM: 50 × 2.50 = 125 PLN
- Time: 0.75h × 180 × 1.25 × 0.50 = 84 PLN
Total travel: 209 PLN

Direct costs: 5,284 + 209 = 5,493 PLN

Overhead (12%): (5,284 + 209) × 0.12 = 659 PLN
Contingency (8%): (5,284 + 209) × 0.08 = 439 PLN
Learning (7%): 5,284 × 0.07 = 370 PLN

Total internal: 5,493 + 659 + 439 + 370 = 6,961 PLN

Target margin: 35%
Client price: 6,961 / (1 - 0.35) = 10,709 PLN
Rounded: 10,700 PLN

Actual margin: (10,700 - 6,961) / 10,700 = 34.9%
```

**Result**: Client pays **10,700 PLN**, margin **34.9%** ✅  
**Warning**: Rush Level 2 requires PM verification ⚠️

---

## 🔄 Change Orders

### When Required

1. **Scope increase** beyond original package
2. **Rush upgrade** (client requests faster delivery)
3. **Additional talents** not in original plan
4. **Licensing costs** exceeding estimate
5. **Mentoring** exceeding learning budget

### Workflow

1. Admin creates Change Order with:
   - Description (what's being added)
   - Reason (why it's needed)
   - Amount (cost to client)
   - Related tasks (if any)

2. Client sees notification: "New change order requires approval"

3. Client can:
   - **Approve** → Order updated, payment required
   - **Reject** → Scope reverts to original
   - **Negotiate** → Discussion thread opens

4. Upon approval:
   - Order financials updated
   - Audit trail logged
   - Tasks can proceed

### Example

**Original package**: 10,000 PLN (no drone footage)

**Client request**: Add drone footage

**Change Order**:
- Description: "Aerial drone shots (2 hours)"
- Reason: "Client requested aerial establishing shots"
- Calculation:
  - Labor: 2h × 160 (camera op) × 1.00 × 1.25 (M complexity) = 400 PLN
  - Gear: Drone rental = 600 PLN
  - Overhead: (400 + 600) × 0.12 = 120 PLN
  - Contingency: (400 + 600) × 0.08 = 80 PLN
  - Internal: 1,200 PLN
  - Margin 35%: 1,200 / 0.65 = 1,846 PLN
  - Rounded: **1,850 PLN**

**New total**: 10,000 + 1,850 = **11,850 PLN**

---

## 📋 UI Components

### 1. Admin → Settings → Pricing & Policies

**PricingPolicyEditor**
- Edit all numerical values
- Real-time preview
- Reset to defaults button
- Save with validation

### 2. Admin → Package Manager

**PackagePricingCalculator**
- Add tasks with roles and complexity
- Set talent levels (Junior/Mid/Senior/Elite)
- Input travel, gear, licenses
- Set rush level
- **Live calculation** of:
  - Direct costs breakdown
  - Overhead & buffers
  - Client price
  - Margin (with warnings if below minimum)

### 3. Order → Financials Tab

**OrderFinancialsViewer**
- **Client view**: Simplified (base price + approved add-ons)
- **Admin view**: Full breakdown (costs, margin, payouts, audit trail)
- Change Order approval UI (for clients)
- Payout planning (for admin)

### 4. Task Detail → Bonus Widget

**BonusCalculatorWidget**
- Shows earned bonuses (on-time, quality)
- Displays earned badges
- Breakdown of bonus calculation

---

## ✅ Implementation Checklist

### Data Models
- [x] RateCardRole (base costs for 9 roles)
- [x] TaskTemplate (with complexity and dependencies)
- [x] PricingPolicy (all multipliers and rules)
- [x] OrderFinancials (costs, margin, change orders, payouts)
- [x] TalentSkill (skill levels 1-5)
- [x] TalentPerformanceMetrics (reliability, badges, bonuses)

### Business Logic
- [x] calculateLaborCost() - Full formula with all multipliers
- [x] calculateRushLevel() - From required start date
- [x] calculateTravelCost() - KM + time + per diem
- [x] calculatePackagePricing() - Complete package calculation
- [x] calculateTaskBonus() - On-time + quality bonuses
- [x] calculateMentoringCost() - Mentor billing
- [x] updateReputationScore() - Point system
- [x] checkSkillFit() - Talent vs required skill

### UI Components
- [x] PricingPolicyEditor - Settings page
- [x] PackagePricingCalculator - Package manager
- [x] OrderFinancialsViewer - Client & admin views
- [x] BonusCalculatorWidget - Bonus display

### Documentation
- [x] Full pricing formulas
- [x] Calculation examples
- [x] Bonus system rules
- [x] Change order workflow
- [x] Integration guide

---

## 🧪 Testing Scenarios

### Test 1: Simple Package (No Modifiers)
- 3 tasks, Mid level, no rush, no travel
- **Expected**: Clean margin, no warnings

### Test 2: Rush Level 3
- Tasks require start 10 days ago
- **Expected**: ×2.00 multiplier, PM verification warning

### Test 3: Below Minimum Margin
- Low-complexity tasks, high target margin
- **Expected**: Warning shown, publication blocked

### Test 4: On-Time Bonus
- Task completed 30h early, 0 revisions
- **Expected**: 8% + 5% bonuses (capped), badges earned

### Test 5: Skill Gap
- Task requires level 5, talent has level 3
- **Expected**: SWAP_REQUIRED recommendation

### Test 6: Change Order
- Client approves +2,000 PLN add-on
- **Expected**: Financials updated, audit trail logged

### Test 7: Mentoring Cost
- 45min session on task with low learning budget
- **Expected**: Cost covered from contingency or proposed as Change Order

---

## 🚀 Future Enhancements (V2)

### Planned
- [ ] Historical cost learning (ML-based estimation)
- [ ] Dynamic margin optimization
- [ ] Multi-currency support (EUR, USD)
- [ ] Volume discounts for repeat clients
- [ ] Seasonal pricing (high/low demand periods)
- [ ] Talent negotiation system (counter-offers)
- [ ] Client budget limits (auto-scope-fitting)
- [ ] Payment plans (installments)

---

## 📞 Support

### For Questions
- **Pricing rules**: See this document
- **Calculation errors**: Check pricingEngine.ts source
- **UI issues**: See component source code
- **Business rules**: Contact product owner

### For Changes
- **Rate updates**: Admin → Settings → Pricing & Policies
- **Margin targets**: Per-package override available
- **Bonus rules**: Requires code update (contact dev team)

---

**Version**: 1.0.0  
**Last Updated**: 2024-01-18  
**Status**: ✅ Production Ready
