# HITRO Pricing System - Quick Start Guide

## For Admins

### Initial Setup (One-Time)

1. **Configure Pricing Policy**
   ```
   Admin Dashboard → Settings → Pricing & Policies
   ```
   - Review default rates (PRODUCER: 140 PLN/h, EDITOR: 170 PLN/h, etc.)
   - Adjust margins if needed (default: 35% target, 25% minimum)
   - Set rush multipliers (default: Level 0-3 = 1.00-2.00×)
   - Save policy

2. **Create Package Templates**
   ```
   Admin Dashboard → Package Manager → New Package
   ```
   - Add tasks (role, duration, complexity)
   - Set dependencies (if any)
   - System auto-calculates internal cost
   - Review margin (must be above minimum)
   - Publish package

### Daily Operations

**Reviewing Orders**:
```
Orders → [Order] → Financials Tab
```
- Check margin: Green ✅ = healthy, Red ⚠️ = below target
- Monitor actual vs estimated costs
- Review talent payouts (base + bonuses)

**Approving Change Orders**:
```
Orders → [Order] → Financials → Change Orders
```
- Review reason and amount
- Approve or create alternative proposal
- System updates client total

**Managing Rush Projects**:
```
Orders → [Order] → Rush Level Indicator
```
- Level 0-1: Standard processing
- Level 2-3: Requires your verification
- Communicate with client about timeline/cost

---

## For Clients

### Understanding Your Quote

**Package Price** = Everything included:
- All planned work
- Travel (if applicable)
- Standard equipment
- Project management
- Quality assurance

**Additional Costs** = Only with your approval:
- Scope additions (new tasks)
- Rush fees (faster delivery)
- Extra revisions (beyond included)
- Special licensing

### Change Orders

**When you'll see them**:
- "Add drone footage" → +1,850 PLN
- "Need it 3 days earlier" → +2,500 PLN (rush)
- "Extra 2 revisions" → +800 PLN

**How to respond**:
- **Approve** → Work proceeds immediately
- **Reject** → Original scope maintained
- **Negotiate** → Discuss alternatives

### Payment Status

```
Financials Tab → Payment Summary
```
- **Base Package**: Original quote
- **Additional Services**: Approved add-ons
- **Refunds**: Any credits applied
- **Total Due**: What you pay

---

## For Talents

### Understanding Your Pay

**Base Pay** = Hours worked × Your rate

Your rate depends on:
- Role (Editor, Colorist, etc.)
- Level (Junior, Mid, Senior, Elite)
- Task complexity (XS to XL)
- Time of work (night/weekend/holiday)
- Project urgency (rush Level 0-3)

**Example**: Editor Mid, 10h, Standard complexity, No rush
```
10h × 170 PLN × 1.00 (Mid) × 1.00 (S) × 1.00 (no rush) = 1,700 PLN
```

### Earning Bonuses

**On-Time Bonus** (up to 220 PLN):
- Complete ≥24h early: **8%** of base pay
- Complete on time: **5%** of base pay
- Late: **0 PLN**

**Quality Bonus** (up to 200 PLN):
- 0-1 revisions: **5%** of base pay
- 2+ revisions: **0 PLN**

**Example**: Same 10h task, completed 30h early, 0 revisions
```
Base: 1,700 PLN
On-time: min(1,700 × 0.08, 220) = 136 PLN
Quality: min(1,700 × 0.05, 200) = 85 PLN

Total: 1,700 + 136 + 85 = 1,921 PLN + badges!
```

### Special Bonuses

**Overdelivery** (120-400 PLN):
- You suggest improvement (approved by PM)
- If no extra client cost: Fixed 120 PLN
- If client pays: 10% of the margin (up to 400 PLN)

**Rescue** (up to 600 PLN):
- Emergency takeover of delayed task
- 12% of labor cost

**Mentoring** (220 PLN/hour):
- Help junior talent (min 30 min)
- Paid separately from task base pay

### Reputation Score

**How it works**:
- Start at 80 points
- +2 for on-time delivery (max +10/week)
- +2 for quality bonus
- -3 for late 1-24h
- -6 for late 72h+
- -1 for rework

**What it means**:
- 95-100: "Top Rated" badge 🏆
- 90-94: "On-time 90%+" badge
- 85-89: "Verified" badge
- <85: No badge (but you can rebuild!)

**Impact**:
- Higher score = better task matching
- Top Rated = priority for high-value projects
- Low score = more mentoring offered (not punishment!)

---

## Common Scenarios

### Scenario 1: Client Wants Faster Delivery

**Admin Action**:
1. Check required start date vs today
2. Calculate rush level (0-3)
3. Apply rush multiplier to ALL tasks
4. Create Change Order with new cost
5. Send to client for approval

**Example**:
- Original: 5,000 PLN (Level 0)
- Rush Level 2: 5,000 × 1.50 = 7,500 PLN
- Change Order: +2,500 PLN

**Client sees**: "Expedite delivery by 5 days: +2,500 PLN (Approve / Reject)"

---

### Scenario 2: Talent Requests Mentor

**Flow**:
1. Talent clicks "Need Help" on task
2. System finds senior talent with matching skill
3. PM approves 30-60 min session
4. Mentor gets paid 220 PLN/h (min 30 min)
5. Cost covered from learning budget

**If learning budget exhausted**:
- Covered from contingency (if available)
- Or proposed as Change Order to client

**Result**: Talent gets unstuck, knowledge is documented

---

### Scenario 3: Below Minimum Margin

**Warning**: "Margin 22% is below minimum 25%"

**Admin Options**:
1. **Increase price** (recommended)
   - Adjust to hit 25% margin
   - Client sees updated quote

2. **Reduce costs**
   - Use Junior instead of Senior
   - Cut optional tasks
   - Optimize travel

3. **Override** (requires reason)
   - "Strategic client relationship"
   - "Portfolio piece"
   - Logged in audit trail

**Never publish package below minimum without override!**

---

### Scenario 4: Task Running Late

**Talent Action**: Mark task as "AT_RISK" (early!)

**PM Review**:
1. Check skill fit (is talent qualified?)
2. Offer mentor (30-60 min guidance)
3. Or swap to different talent
4. Update client if deadline affected

**Result**: Problem caught early, fixed systematically

---

## Integration with Order Flow

### Order Creation (Client)
1. Client selects package
2. System checks rush level
3. If Level 2-3: Show warning + option to adjust timeline
4. Client confirms or modifies
5. Order created with calculated price

### Auto-Assignment (Admin)
1. System checks talent skill levels
2. If skill gap ≥2: Recommends swap or mentor
3. If gap =1: Allows with mentoring suggestion
4. Assigns best-fit talent
5. Calculates expected cost with actual talent levels

### Task Completion (Talent)
1. Talent marks task done
2. System calculates bonuses
3. PM reviews quality
4. Payout scheduled (base + bonuses)
5. Reputation score updated

### Final Invoice (Client)
1. Base package: [Original price]
2. Approved add-ons: [Sum of Change Orders]
3. Refunds: [If any]
4. **Total: [Final amount]**

---

## Tips & Best Practices

### For Admins
✅ Set realistic margins (don't be too aggressive)  
✅ Review financials weekly (spot trends early)  
✅ Use rush warnings (don't surprise clients)  
✅ Track mentor costs (budget learning properly)  
✅ Audit overrides (document all exceptions)  

### For Talents
✅ Flag issues early (at 50-60% time used)  
✅ Request mentor (it's free for you!)  
✅ Aim for 0-1 revisions (quality bonus)  
✅ Deliver early when possible (8% vs 5%)  
✅ Build reputation (unlocks better projects)  

### For Clients
✅ Approve change orders promptly (avoid delays)  
✅ Provide feedback quickly (affects talent bonuses)  
✅ Plan ahead (avoid rush fees)  
✅ Ask questions (we're transparent about costs)  

---

## Troubleshooting

### "Margin below minimum"
→ Increase price OR reduce costs OR override with reason

### "No qualified talent found"
→ Check skill requirements OR expand search radius OR hire external

### "Rush Level 3 warning"
→ Discuss timeline with client OR accept rush cost

### "Learning budget exceeded"
→ Review exploration tasks OR propose Change Order OR use contingency

### "Bonus not calculated"
→ Check if task marked as done AND within deadline

---

## Quick Reference

### Default Rates (PLN/h, Mid level)
PRODUCER: 140 | DIRECTOR: 180 | CAMERA: 160 | EDITOR: 170 | COLORIST: 190

### Multipliers
Complexity: XS(0.8) S(1.0) M(1.25) L(1.55) XL(1.9)  
Time: Night(1.2) Weekend(1.35) Holiday(1.5)  
Rush: L0(1.0) L1(1.25) L2(1.5) L3(2.0)  

### Bonuses (% of labor, capped)
On-time: 5% (150 PLN) | Early: 8% (220 PLN) | Quality: 5% (200 PLN)

### Margins (by tier)
Simple: 40%/30% | Standard: 35%/25% | Advanced: 30%/22% | Enterprise: 28%/20%

---

**Need Help?** Check `/docs/PRICING_SYSTEM.md` for complete documentation
