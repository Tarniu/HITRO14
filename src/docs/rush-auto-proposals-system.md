# HITRO Rush Auto-Proposals System

## Philosophy: "System proponuje terminy zamiast straszyć"

**Problem:** Zbyt krótki deadline → system straszy ("Uwaga! Niemożliwe!") → klient zgubiony → chaos klikania.

**Solution:** System automatycznie **proponuje 2-3 realne rozwiązania** z konkretnymi datami, kosztami i harmonogramem. Klient wybiera w 1-2 kliknięcia.

**Zasady:**
- **Zero straszenia** — spokojny, rozwiązujący ton
- **Konkretne daty** — nie "około", tylko "15 stycznia 2026"
- **Jedna decyzja** — wybierz opcję, reszta dzieje się automatycznie
- **Przycisk "Dalej" disabled** — dopóki nie wybierzesz opcji

---

## 1. Rush Severity Levels (3 stany)

### GREEN — OK, Realistic

```
Timeline: Realistic
Confidence: > 90%

No action needed.
Continue normally.
```

---

### AMBER — Tight but Possible

```
Timeline: Tight but doable
Confidence: 70-90%

Rush detected.
System shows proposals:
  • Standard (extended deadline)
  • Express (rush fee +15%)
  • Phased (v1 fast, v2 later)
```

---

### RED — Unrealistic

```
Timeline: Not realistic
Confidence: < 70%

Rush detected (severe).
System shows proposals:
  • Standard (significantly extended)
  • Express (rush fee +30%, weekend work)
  • Phased (best option)

Continue button: DISABLED until selection
```

---

## 2. Severity Assessment Algorithm

```
Input:
  • Requested deadline
  • Requested start date (optional)
  • Package type (Mini/Standard/Advanced)
  • Current date

Calculation:

Step 1: Calculate Days Needed (Realistic Minimum)

  briefing:        1-2 days
  preProduction:   2-3 days
  shooting:        1 day
  editing:         3-5 days (depends on package)
  feedback:        2 days × rounds (1-2 rounds)
  buffer:          2 days

  Total Minimum: 11-17 days (Standard package)

Step 2: Calculate Days Available

  daysAvailable = requestedDeadline - today

Step 3: Calculate Gap

  gap = daysAvailable - daysNeeded

  If gap >= 2 days:  GREEN
  If gap 0-2 days:   AMBER
  If gap < 0 days:   RED

Step 4: Check Blockers

  • Past deadline? → RED
  • Weekend/Holiday required? → Increase severity
  • No talent available? → RED
  • Missing gates (payment/brief)? → Add blocker

Result: RushSeverity + blockers + riskFactors
```

---

## 3. Auto-Generated Proposals (2-3 Options)

### Proposal 1: STANDARD_REALISTIC

**Title:** "Najbliższy realny termin (Standard)"

**Example:**
```
┌───────────────────────────────────────────────┐
│ 📅 Standard — Realistic Timeline              │
├───────────────────────────────────────────────┤
│                                               │
│ Delivery: January 22, 2026                    │
│ Start: January 8, 2026                        │
│                                               │
│ Why: Allows time for briefing, shooting,     │
│      editing, and 1 feedback round.           │
│                                               │
│ What changes:                                 │
│   • Delivery moved from Jan 15 to Jan 22     │
│   • Start date: Jan 8 (confirmed)             │
│                                               │
│ Requirements:                                 │
│   • Assets uploaded by Jan 7                  │
│                                               │
│ Cost: $3,000 (no rush fee)                    │
│                                               │
│ [Choose Standard]  [See Schedule →]           │
│                                               │
└───────────────────────────────────────────────┘

Badge: "Most Realistic" (recommended)
```

**Calculation:**
- Use full lead times (no compression)
- Add realistic buffer
- Account for weekends (don't schedule over)

---

### Proposal 2: EXPRESS_RUSH

**Title:** "Ekspres (Rush) — dowozimy szybciej"

**Example:**
```
┌───────────────────────────────────────────────┐
│ ⚡ Express — Fast-Track Timeline              │
├───────────────────────────────────────────────┤
│                                               │
│ Delivery: January 18, 2026                    │
│ Start: January 10, 2026                       │
│                                               │
│ Rush fee: +$450 (15% rush + priority)         │
│ Total: $3,450                                 │
│                                               │
│ What's included:                              │
│   • Priority editing queue                    │
│   • Faster PM response (< 2h)                 │
│   • Compressed timeline (safe)                │
│                                               │
│ Requirements:                                 │
│   • PM confirmation within 2h                 │
│   • Assets complete by Jan 9                  │
│   • 1 feedback round only                     │
│                                               │
│ Confidence: 85% (high feasibility)            │
│                                               │
│ [Choose Express]  [See Schedule →]            │
│                                               │
└───────────────────────────────────────────────┘
```

**Rush Fee Calculation:**

```
AMBER (Tight but possible):
  Rush fee: +15% of base price
  
  basePrice = $3,000
  rushFee = $3,000 × 15% = $450
  
  If weekend needed: +10%
    weekendFee = $3,000 × 10% = $300
  
  Total: $3,750

RED (Very tight):
  Rush fee: +30% of base price
  
  basePrice = $3,000
  rushFee = $3,000 × 30% = $900
  
  If weekend + backup talent:
    weekendFee = $300
    backupTalentFee = $500 (fixed)
  
  Total: $4,700
```

**Display:**
```
Rush fee: $900 (Priority + weekend work + backup crew)

Breakdown (hidden by default, expandable):
  • Rush priority: +30% ($900)
  • Weekend work: +10% ($300)
  • Backup talent: $500
  
  Total additional: $1,700
```

---

### Proposal 3: PHASED_DELIVERY

**Title:** "Dzielimy na etapy: v1 szybko, v2 dopracowana"

**Example:**
```
┌───────────────────────────────────────────────┐
│ 🎬 Phased — Two Deliveries                    │
├───────────────────────────────────────────────┤
│                                               │
│ V1 — Quick Cut (Internal)                    │
│   Delivery: January 16, 2026                  │
│   Scope: 60s rough cut, basic color           │
│   Use: Internal review / social preview       │
│                                               │
│ V2 — Final Polish                             │
│   Delivery: January 25, 2026                  │
│   Scope: Final cut, pro color, sound design   │
│   Use: Public release                         │
│                                               │
│ Benefits:                                     │
│   ✓ V1 meets your deadline                   │
│   ✓ Minimizes risk                            │
│   ✓ No publication block                      │
│   ✓ Extra time for polish                     │
│                                               │
│ Cost: $3,200 (small coordination fee)         │
│                                               │
│ [Choose Phased]  [See Schedule →]             │
│                                               │
└───────────────────────────────────────────────┘
```

**V1/V2 Split Logic:**
```
Total timeline: 15 days

V1 (Quick):
  briefing:        1 day
  preProduction:   1 day (minimal)
  shooting:        1 day
  editing:         3 days (rough cut)
  feedback:        1 day (internal only)
  Total: 7 days → Delivery Jan 16

V2 (Polish):
  editing:         3 days (final cut)
  color:           2 days
  sound:           1 day
  feedback:        2 days (1 round)
  Total: 8 days → Delivery Jan 25
```

---

## 4. UI Components

### A) Rush Explanation Banner

```
┌───────────────────────────────────────────────┐
│ ℹ️ This deadline is ambitious — but we have  │
│    a plan.                                    │
├───────────────────────────────────────────────┤
│                                               │
│ Choose one option below, and we'll            │
│ automatically update the schedule.            │
│                                               │
└───────────────────────────────────────────────┘

Tone: CALM
Color: Blue (info), not red (warning)
No "Uwaga!" or "Niemożliwe!"
```

---

### B) Proposal Cards (3 Cards Side-by-Side)

```
┌───────────────┐ ┌───────────────┐ ┌───────────────┐
│ 📅 Standard   │ │ ⚡ Express     │ │ 🎬 Phased     │
│               │ │               │ │               │
│ Jan 22        │ │ Jan 18        │ │ V1: Jan 16    │
│ $3,000        │ │ $3,450        │ │ V2: Jan 25    │
│               │ │               │ │ $3,200        │
│ [Choose]      │ │ [Choose]      │ │ [Choose]      │
│ [Details →]   │ │ [Details →]   │ │ [Details →]   │
└───────────────┘ └───────────────┘ └───────────────┘

     ↑                  ↑                  ↑
  Green             Orange              Blue
  
"Most Realistic"  "Fastest"         "Best Balance"
```

---

### C) Schedule Impact Drawer (Slide-out Panel)

**Triggered by:** "See Schedule →" link in proposal card

```
┌───────────────────────────────────────────────┐
│ Schedule Impact: Express Timeline              │
├───────────────────────────────────────────────┤
│                                               │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                               │
│ Jan 10 ──────────────► Jan 18                │
│   8 days total                                │
│                                               │
│ ────────────────────────────────────────────── │
│                                               │
│ Jan 10-11  📝 Brief + Pre-prod (2d)           │
│ Jan 12     🎬 Shooting (1d) *CRITICAL*        │
│ Jan 13-15  ✂️ Editing (3d)                    │
│ Jan 16     💬 Feedback (1d) *CRITICAL*        │
│ Jan 17-18  ✅ Final + Delivery (2d)           │
│                                               │
│ ────────────────────────────────────────────── │
│                                               │
│ Critical Milestones:                          │
│   • Jan 9: Assets uploaded (GATE)             │
│   • Jan 12: Shoot day (FIXED)                 │
│   • Jan 16: Feedback due (< 24h)              │
│   • Jan 18: Final delivery                    │
│                                               │
│ ────────────────────────────────────────────── │
│                                               │
│ Comparison:                                   │
│   Original deadline: Jan 15                   │
│   New deadline: Jan 18                        │
│   Difference: +3 days                         │
│                                               │
│ [Close]                                       │
│                                               │
└───────────────────────────────────────────────┘
```

---

### D) Continue Blocker (Button Disabled State)

**Scenario:** RED severity, no proposal selected

```
┌───────────────────────────────────────────────┐
│ Order Wizard — Step 9: Delivery Date          │
├───────────────────────────────────────────────┤
│                                               │
│ [Proposals shown above]                       │
│                                               │
│ ────────────────────────────────────────────── │
│                                               │
│ [← Back]              [Continue →] (DISABLED) │
│                       └─ Tooltip:             │
│                          "Choose one option   │
│                           to continue"        │
│                                               │
└───────────────────────────────────────────────┘

Button state:
  disabled: true
  tooltip: "Choose one option to continue"
  cursor: not-allowed

After selection:
  disabled: false
  tooltip: null
  Toast: "Schedule updated. Continue to next step."
```

---

## 5. Three Buttons Bug Fix

### OLD (Buggy):

```
Step 9: Delivery Date

[Change Deadline]  [Submit as Rush]  [Continue →]
     Works             Works           BROKEN
                                       (allows skip)
```

**Problem:** "Continue" lets client skip without choosing

---

### NEW (Fixed):

```
Step 9: Delivery Date

Scenario 1: GREEN (no rush)
  [← Back]  [Continue →]
            ✓ Enabled

Scenario 2: AMBER/RED + Proposals shown
  [← Back]  [Continue →]
            ❌ DISABLED until proposal selected

Scenario 3: AMBER/RED + Proposal selected
  [← Back]  [Continue →]
            ✓ Enabled
            
After selection:
  Toast: "✅ Schedule updated"
  Button: Enabled
  
Rules:
  continueDisabled = (severity === AMBER || severity === RED) && !proposalSelected
  
  tooltipWhenDisabled = "Choose one option to continue"
```

---

## 6. Selection → Automatic Updates

### User clicks "Choose Express":

```
1. Save decision
   RushDecision {
     selectedProposalType: EXPRESS_RUSH
     oldDeadline: "2026-01-15"
     newDeadline: "2026-01-18"
     costImpact: {
       additionalCost: 450
       reason: "Rush fee (15%)"
     }
   }

2. Update wizard fields
   wizard.deliveryDate = "2026-01-18"
   wizard.startDate = "2026-01-10"
   wizard.rushType = "EXPRESS"

3. Update project schedule (if project created)
   tasks.forEach(task => {
     task.scheduledStart = newStart
     task.scheduledEnd = newEnd
   })

4. Create Change Order (if rush fee)
   changeOrder {
     type: RUSH_FEE
     amount: 450
     status: PENDING
     description: "Rush delivery (Jan 18) - Priority queue + compressed timeline"
   }

5. Add Activity Feed entry
   activity {
     event: "Rush Option Selected"
     description: "Client chose Express delivery (Jan 18) with $450 rush fee"
   }

6. Enable "Continue" button

7. Show toast
   Toast {
     type: success
     message: "Schedule updated to Express timeline"
     duration: 3000
   }
```

---

## 7. PM Confirmation (Soft Gate)

### When Required:

- Express (AMBER/RED)
- Phased delivery
- Any rush with additional cost > $500

### PM Sees:

```
┌───────────────────────────────────────────────┐
│ ⚡ P0: Confirm Rush Feasibility                │
├───────────────────────────────────────────────┤
│                                               │
│ Project: Brand Video Q1                       │
│ Client: John Doe                              │
│                                               │
│ Rush Request:                                 │
│   Type: Express                               │
│   Deadline: Jan 18 (was Jan 15)               │
│   Rush fee: $450                              │
│                                               │
│ Requirements:                                 │
│   • Weekend work: No                          │
│   • Backup talent: No                         │
│   • Compressed timeline: Yes (safe)           │
│                                               │
│ ────────────────────────────────────────────── │
│                                               │
│ Feasibility Check:                            │
│   ✅ Talents available: Yes                   │
│      • Editor Mike: Available Jan 13-15       │
│      • Colorist Sarah: Available Jan 17       │
│                                               │
│   ✅ Locations available: Yes                 │
│      • Studio A: Available Jan 12             │
│                                               │
│   ⚠️ Gates: 1 missing                         │
│      • Client assets: Not uploaded yet        │
│                                               │
│   Confidence: 85% (High)                      │
│                                               │
│ ────────────────────────────────────────────── │
│                                               │
│ Decision:                                     │
│                                               │
│ [Confirm] [Reject] [Request Info]             │
│                                               │
│ Notes (optional):                             │
│ [textarea]                                    │
│                                               │
│ Deadline: Respond within 2h                   │
│                                               │
└───────────────────────────────────────────────┘
```

---

### Client Sees (While Waiting):

```
┌───────────────────────────────────────────────┐
│ ⏳ Awaiting PM Confirmation                   │
├───────────────────────────────────────────────┤
│                                               │
│ Your Express timeline selection is pending   │
│ confirmation from our Production Manager.     │
│                                               │
│ Expected response: < 2h on weekdays           │
│                                               │
│ We'll notify you as soon as it's confirmed.   │
│                                               │
│ Status: Pending                               │
│ Requested: 15 min ago                         │
│                                               │
└───────────────────────────────────────────────┘

Chip in wizard:
  🟡 Pending PM Confirmation
```

---

### PM Confirms:

```
Toast (Client):
  ✅ Express timeline confirmed!
  Your project will be delivered Jan 18.

Activity Feed:
  "PM Anna confirmed Express timeline (Jan 18)"

Status update:
  pmConfirmation.status = CONFIRMED
  continueBlocked = false
```

---

### PM Rejects:

```
Toast (Client):
  ⚠️ Express timeline not feasible.
  We've prepared an alternative.

Fallback Proposal (Auto-generated):
  ┌────────────────────────────────────────┐
  │ 📅 Alternative: Standard Timeline      │
  ├────────────────────────────────────────┤
  │                                        │
  │ Delivery: January 22, 2026             │
  │ Cost: $3,000 (no rush fee)             │
  │                                        │
  │ Reason: Editor unavailable on weekends │
  │                                        │
  │ [Accept Alternative] [Contact PM]      │
  │                                        │
  └────────────────────────────────────────┘

PM rejection message visible to client:
  "Confirmed that editor unavailable on weekends.
   Standard timeline (Jan 22) is most realistic."
```

---

## 8. Talent Availability Integration

### Problem (Current):

```
Overview shows:
  "Rush Project — No talents assigned"

But TalentsCrew tab shows:
  3 talents assigned
```

**Confusion:** Are talents assigned or not?

---

### Solution:

Distinguish:
- **Assigned** (roboczo) vs **Confirmed** (accepted by talent)

```
RushSeverity checks:

  foreach (task in criticalPath):
    if (task.assignments.length > 0):
      // Talents assigned
      
      foreach (assignment in task.assignments):
        if (assignment.status !== CONFIRMED):
          // Not confirmed yet
          
          blockers.push({
            type: NO_TALENT_CONFIRMED
            description: "Waiting for talent confirmation"
            impactDays: 1
          })
          
          requiredActions.push({
            action: CONFIRM_TALENT
            targetTalentId: assignment.talentId
            description: "Request confirmation from Mike"
            oneClick: true
          })
```

---

### UI Update:

```
┌───────────────────────────────────────────────┐
│ Rush Proposal: Express                         │
├───────────────────────────────────────────────┤
│                                               │
│ Requirements:                                 │
│   • PM confirmation: Within 2h                │
│   • Assets uploaded: By Jan 9                 │
│   ⚠️ Talent confirmation: Pending             │
│      • Editor Mike: Needs to confirm          │
│      [Request Confirmation (1-click)]         │
│                                               │
└───────────────────────────────────────────────┘
```

---

## 9. Error & Empty States

### Error 1: Cannot Calculate

```
┌───────────────────────────────────────────────┐
│ ℹ️ We need more data to calculate timeline    │
├───────────────────────────────────────────────┤
│                                               │
│ We don't have enough information yet to       │
│ generate timeline proposals.                  │
│                                               │
│ A Production Manager will prepare a custom    │
│ timeline for you within 2h.                   │
│                                               │
│ [Request PM Proposal]                         │
│                                               │
└───────────────────────────────────────────────┘
```

---

### Error 2: Past Deadline

```
┌───────────────────────────────────────────────┐
│ ⚠️ Deadline Already Passed                    │
├───────────────────────────────────────────────┤
│                                               │
│ The requested deadline (Jan 10) has already   │
│ passed.                                       │
│                                               │
│ Please choose a future date:                  │
│                                               │
│ [Change Deadline]                             │
│                                               │
│ Or contact PM for urgent rush options:        │
│                                               │
│ [Contact PM]                                  │
│                                               │
└───────────────────────────────────────────────┘
```

---

### Error 3: Impossible Timeline

```
┌───────────────────────────────────────────────┐
│ 🚫 Timeline Not Feasible                      │
├───────────────────────────────────────────────┤
│                                               │
│ Even with rush options, we cannot meet this   │
│ deadline due to:                              │
│                                               │
│   • Minimum production time: 11 days          │
│   • Your deadline: 3 days away                │
│                                               │
│ Options:                                      │
│   1. Extend deadline to Jan 22 (realistic)    │
│   2. Change to Mini package (faster)          │
│   3. Contact PM for custom solution           │
│                                               │
│ [Change Deadline] [Change Package] [Contact PM]│
│                                               │
└───────────────────────────────────────────────┘
```

---

## 10. PM Override (Admin Power)

### Scenario: PM Wants to Approve RED Anyway

```
┌───────────────────────────────────────────────┐
│ PM Override: Approve Red Timeline              │
├───────────────────────────────────────────────┤
│                                               │
│ ⚠️ System Assessment: RED (Not realistic)     │
│                                               │
│ Client requested: Jan 15                      │
│ System recommended: Jan 22                    │
│                                               │
│ Override Options:                             │
│                                               │
│ ○ Approve client deadline (Jan 15)            │
│   ⚠️ High risk, requires custom plan          │
│                                               │
│ ○ Propose custom timeline                     │
│   [Input custom date]                         │
│                                               │
│ Reason (required):                            │
│ [textarea: "Special client relationship..."]  │
│                                               │
│ ☑️ I understand the risks                     │
│                                               │
│ [Cancel] [Override & Approve]                 │
│                                               │
└───────────────────────────────────────────────┘

After override:
  • Client sees custom timeline
  • Activity log: "PM override: Approved custom deadline"
  • Audit trail: Visible to admin only
```

---

## 11. Wizard Integration (Step 9 Flow)

```
Step 9: Delivery Date & Timeline

┌───────────────────────────────────────────────┐
│ When do you need the final video?             │
├───────────────────────────────────────────────┤
│                                               │
│ Delivery Date: *                              │
│ [Date Picker: Jan 15, 2026]                   │
│                                               │
│ (System calculates in background...)          │
│                                               │
│ ────────────────────────────────────────────── │
│                                               │
│ ⚠️ AMBER: Tight timeline detected             │
│                                               │
│ ℹ️ This deadline is ambitious — but we have  │
│    a plan. Choose one option:                 │
│                                               │
│ [3 Proposal Cards]                            │
│                                               │
│ ────────────────────────────────────────────── │
│                                               │
│ [← Back]              [Continue →] (DISABLED) │
│                                               │
└───────────────────────────────────────────────┘

Flow:
1. User enters date
2. System calculates severity (300ms)
3. If AMBER/RED:
   a. Show banner
   b. Show proposals
   c. Disable continue
4. User selects proposal
5. System updates schedule
6. Enable continue
7. Show toast
8. If PM confirm needed:
   a. Show pending status
   b. Continue allowed (will wait later)
```

---

## 12. Activity Feed Integration

### Events:

**1. Rush Detected**
```
⚠️ Rush timeline detected

System identified tight deadline (Jan 15).
Proposals generated.

[View Proposals]
```

**2. Proposal Selected**
```
✅ Express timeline selected

Client chose Express delivery (Jan 18) with
$450 rush fee. Schedule updated.

[View Schedule]
```

**3. PM Confirmed**
```
✅ PM confirmed Express timeline

Production Manager Anna confirmed feasibility.
Project ready to proceed.
```

**4. PM Rejected**
```
⚠️ PM adjusted timeline

PM could not confirm Express. Alternative
Standard timeline (Jan 22) proposed.

[View Alternative]
```

---

## 13. Change Order Integration

### When Rush Fee Applies:

```
Payments & Costs → Change Orders

┌───────────────────────────────────────────────┐
│ Change Order #CO-016                           │
├───────────────────────────────────────────────┤
│                                               │
│ Type: Rush Fee                                │
│ Status: Pending Client Approval               │
│                                               │
│ Description:                                  │
│ Rush delivery timeline (Jan 18 instead of     │
│ Jan 22). Includes priority editing queue and  │
│ compressed schedule.                          │
│                                               │
│ Cost Impact:                                  │
│   Base price: $3,000                          │
│   Rush fee (15%): +$450                       │
│                                               │
│   New total: $3,450                           │
│                                               │
│ Created: Jan 5, 2026                          │
│ By: System (Rush selection)                   │
│                                               │
│ [Approve] [Reject] [Discuss with PM]          │
│                                               │
└───────────────────────────────────────────────┘
```

---

## 14. Best Practices

### For Clients:

**1. Be Realistic**
- Standard packages need 10-15 days minimum
- Buffer = quality, not waste
- Rush doesn't always mean better

**2. Choose Early**
- Earlier start = more flexibility
- Don't wait until last minute
- Brief ready = faster start

**3. Trust Proposals**
- System calculates based on real data
- Standard timeline = highest quality
- Phased = best compromise

**4. Communicate**
- If deadline is hard (event/launch), tell PM
- If flexible, choose Standard
- Share context, we'll adapt

---

### For PMs:

**1. Review Feasibility**
- Check talent availability (confirmed, not just assigned)
- Check location conflicts
- Check gate status (payment/brief)

**2. Confirm Fast (< 2h)**
- Client is waiting
- Don't block unnecessarily
- Reject with clear reason + alternative

**3. Use Override Sparingly**
- Only for special cases
- Document reason
- Accept responsibility

**4. Propose Alternatives**
- If rejecting, suggest realistic option
- Not just "no", but "yes, if..."
- Client wants solutions, not blockers

---

### For System (Rules):

**1. Never Show RED Without Solutions**
- Always show at least 2 proposals
- Even if both extend deadline
- Never dead end

**2. Calculate Conservatively**
- Better to over-estimate than under
- Include realistic buffers
- Account for weekends/holidays

**3. Update Immediately**
- Schedule changes instant
- Activity feed real-time
- No lag between selection and update

**4. Clear Communication**
- Konkretne daty, nie "około"
- Konkretne koszty, nie "może być"
- Konkretne wymagania, nie "coś trzeba"

---

## 15. Analytics & Monitoring

### Track Events:

```
rushDetected {
  severity: AMBER/RED
  originalDeadline: date
  daysShort: number
}

proposalSelected {
  type: STANDARD/EXPRESS/PHASED
  additionalCost: number
  timeToDecision: seconds
}

pmConfirmed {
  responseTime: seconds
  feasibilityScore: 0-100
}

pmRejected {
  reason: string
  fallbackAccepted: boolean
}

overrideUsed {
  by: PM/ADMIN
  reason: string
}
```

### Metrics to Monitor:

- **Rush Rate** — % of projects that trigger rush
- **Selection Distribution** — Which proposal type clients choose most
- **PM Confirmation Time** — Avg time to confirm (target: < 1h)
- **Rejection Rate** — % of rush proposals rejected by PM
- **Override Rate** — % using PM override (should be < 5%)

---

## 16. Future Enhancements

1. **AI-Powered Suggestions** — Learn from past projects, improve accuracy
2. **Dynamic Pricing** — Adjust rush fee based on demand
3. **Talent Bidding** — Let talents bid on rush slots
4. **Client Risk Profile** — Reliable clients → more flexibility
5. **Real-Time Feasibility** — Check availability live, not cached
6. **Smart Phasing** — AI suggests best V1/V2 split
7. **Deadline Negotiation** — AI mediates between client deadline and realistic timeline

---

*HITRO Rush Auto-Proposals — Clear solutions, zero stress.* ⚡✨
