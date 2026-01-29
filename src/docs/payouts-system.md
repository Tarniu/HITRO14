# HITRO Payroll & Payouts System

## Philosophy: Security, Fairness, Automation

The HITRO Payouts system provides complete financial management without chaos or manual bookkeeping:
- **Escrow protection** for both clients and talents
- **Holdback for quality** without punishment
- **Automated payroll** with configurable schedules
- **Invoice management** supporting multiple formats
- **Dispute resolution** with transparent timelines
- **No-show policies** that maintain professional standards

---

## Financial Status Hierarchy

### Client Payment Status (Project Level)

| Status | Meaning | When Applied |
|--------|---------|--------------|
| **DRAFT** | Quote not sent yet | Initial state |
| **PENDING_PAYMENT** | Waiting for client payment | Quote approved |
| **PAID** | Client paid in full | Payment received |
| **PARTIALLY_PAID** | Client paid partially | Partial payment or change order |
| **REFUND_PENDING** | Refund requested | Dispute/cancellation |
| **REFUNDED** | Money returned to client | Refund processed |
| **OVERDUE** | Payment past due | Invoice overdue |

### Payout Status (Talent Level)

| Status | Meaning | When Applied |
|--------|---------|--------------|
| **NOT_ELIGIBLE** | Task not done/approved | Initial state |
| **IN_ESCROW** | Client paid, task pending | Payment received |
| **ELIGIBLE** | Ready for payout | Task approved |
| **SCHEDULED** | In next payroll run | Payroll preview |
| **PAID** | Successfully paid | Payment processed |
| **FAILED** | Payment failed | Bank error, retry needed |
| **ON_HOLD** | Manual hold by PM/Admin | Special circumstances |
| **DISPUTED** | Dispute active | Quality issue opened |

### Task-Level Gates

**Payment Gate:**
- **LOCKED** — Client hasn't paid, task can't start
- **UNLOCKED** — Client paid, funds in escrow

**Payout Gate:**
- **BLOCKED** — Task not done/approved
- **RELEASE_READY** — Done and approved, can release
- **RELEASED** — Funds eligible for talent payout

---

## Escrow System

### How It Works

1. **Client Pays Project**
   - Total amount enters **Project Escrow**
   - Money held securely until work delivered

2. **Escrow Allocation**
   - System allocates escrow to tasks proportionally
   - Based on task pricing from quote
   - Each task gets its "slice" of escrow

3. **Task Unlocking**
   - Task can only start if payment gate = UNLOCKED
   - Prevents work without payment guarantee

4. **Release to Talent**
   - When task approved → escrow released
   - Becomes eligible for talent payout
   - Moves through payroll system

### Example Flow

```
Project Total: 17,258.88 PLN (client paid)
  ↓
Project Escrow: 17,258.88 PLN
  ↓
Task Allocations:
  - Task 1 (Edit): 3,201.80 PLN [UNLOCKED]
  - Task 2 (Color): 4,060.80 PLN [UNLOCKED]
  - Task 3 (Sound): 2,283.75 PLN [UNLOCKED]
  - PM Overhead + Margin: 7,712.53 PLN [HITRO]
  ↓
Task 1 completed & approved
  ↓
Release: 3,201.80 PLN → Talent eligible
  ↓
Escrow Remaining: 14,057.08 PLN
```

### Escrow Events

All escrow movements logged:
- **FUNDS_RECEIVED** — Client payment in
- **ALLOCATED_TO_TASK** — Assigned to task
- **RELEASED_TO_TALENT** — Task approved, released
- **REFUNDED** — Money returned to client

---

## Holdback Policy

### What Is Holdback?

**10% of talent earnings held temporarily** for quality assurance.

**NOT a penalty** — it's project insurance that:
- Protects HITRO if last-minute issues arise
- Protects client quality standards
- Protects talent (fair dispute resolution)

### Release Conditions

Holdback releases when:

| Condition | When | Timeline |
|-----------|------|----------|
| **Client Approved** | Client explicitly approves deliverable | Immediate |
| **Auto-Approve 7 Days** | 7 days after delivery, no issues raised | Automatic |
| **Manual Release** | PM manually releases (exception cases) | On PM action |

### Example

```
Task Payment: 3,201.80 PLN
Holdback (10%): 320.18 PLN
Available Immediately: 2,881.62 PLN

After 7 days (auto-approve):
  Holdback Released: +320.18 PLN
  Total Paid: 3,201.80 PLN
```

### When NOT to Use Holdback

- Projects under 10,000 PLN (too small)
- Talents with 95%+ reliability (trusted)
- Exploration spikes (deliverable is decision)
- Pre-paid retainers

### Communication (Premium Tone)

✅ **Say this:**
> "This protects both you and HITRO by ensuring quality standards are met. It's released automatically or when the client confirms satisfaction."

❌ **Don't say:**
> "We're holding your money in case you mess up"

---

## Talent Eligibility Logic

### PRODUCTION Tasks

Talent payout becomes **ELIGIBLE** when ALL of:

1. ✅ Task status = **DONE** (talent marked complete)
2. ✅ PM/QA = **APPROVED** (or auto-approve after X days)
3. ✅ Client paid **Base Scope / Change Order** containing task
4. ✅ No **DISPUTED** status on deliverable

**Flow:**
```
Task Done → PM Approves → Client Paid → No Dispute
  ↓
Payout Status: ELIGIBLE
  ↓
Meets threshold? → SCHEDULED in next payroll run
```

### EXPLORATION Tasks

Eligible when:

1. ✅ Deliverable submitted (Decision + Recommendation + Checklist)
2. ✅ PM approved outcome
3. ✅ Client paid exploration spike

**Note:** Client approval not required (PM decides if exploration met goals)

---

## Payout Configuration

### Talent Settings

Each talent configures:

**Payment Method:**
- Bank Transfer (default)
- Card payment
- Wallet (optional)

**Schedule:**
- **Frequency:** Weekly / Biweekly / Monthly
- **Minimum Threshold:** 200 / 500 / 1,000 PLN
- **Auto-Payout:** ON/OFF

**Example:**
```
Talent: Alex Rivers
Method: Bank Transfer
Frequency: Weekly
Threshold: 500 PLN
Auto-Payout: ON

Behavior:
- Every Friday at 12:00 PM
- IF eligible balance ≥ 500 PLN
- THEN auto-schedule payout
```

### System-Wide Payroll Settings

**Default Schedule:**
- **Payroll Run Day:** Friday
- **Payroll Run Time:** 12:00 PM
- **Processing Time:** 2-3 business days

**Defaults:**
- Minimum threshold: 500 PLN
- Frequency: Weekly
- Notifications: 24h before payout

---

## Billing Profiles & Invoices

### Billing Profile

Each talent maintains:

**Entity Type:**
- Individual (person)
- Company

**Tax Information:**
- Country
- VAT/NIP number (if applicable)
- Tax ID

**Invoice Requirements:**
- Requires invoice: YES/NO
- Generation method:
  - Upload PDF (manual)
  - System-generated (future)
  - Not required

**Address:**
- Street, City, Postal Code, Country

**KSeF (Polish e-Invoicing):**
- KSeF Ready: YES/NO
- KSeF Enabled: YES/NO

### Invoice Workflow

**If `requiresInvoice = true`:**

1. **Talent Uploads Invoice**
   - PDF format
   - Must match payout amount
   - Includes VAT (if applicable)

2. **PM/Admin Reviews**
   - Status: PENDING_REVIEW
   - Checks: Amount, VAT, details correct
   - Approve or Reject with notes

3. **If Approved**
   - Invoice status: APPROVED
   - Payout can proceed

4. **If Rejected**
   - Talent notified with correction notes
   - Must upload corrected invoice

**Payout Blocking Rule:**
```
IF talent.requiresInvoice = TRUE
AND invoice.status ≠ APPROVED
THEN payout.status = ON_HOLD
```

**PM Override:**
- PM can bypass invoice requirement
- Must provide reason
- Logged in audit trail

### Invoice Template Requirements

Invoice must include:

- **Seller:** Talent name/company, VAT/NIP, address
- **Buyer:** HITRO company details
- **Items:** Task descriptions, quantities, unit prices
- **Amounts:** Net, VAT, Gross
- **Dates:** Issue date, due date
- **Invoice number:** Unique identifier

### KSeF Integration (Poland)

**KSeF Ready = TRUE:**
- Talent can upload e-invoices from KSeF system
- System accepts KSeF invoice numbers
- Status synced if API available

**Display:**
```
🟢 KSeF e-Invoice supported
Status: ACCEPTED
Number: KSeF/2025/02/12345678
```

---

## Payroll Runs (Admin)

### What Is a Payroll Run?

**Batch processing** of all eligible payouts on schedule.

**Process:**

1. **Create Payroll Run**
   - Scheduled date (e.g., Friday Feb 14)
   - System collects all ELIGIBLE payouts
   - Status: DRAFT

2. **Preview**
   - Shows all payouts to be processed
   - Highlights exceptions/blocks
   - PM reviews
   - Status: PREVIEW

3. **Execute**
   - PM clicks "Execute Payroll Run"
   - System processes all payments
   - Status: PROCESSING → COMPLETED
   - Individual payouts: SCHEDULED → PAID

4. **Export**
   - Generate CSV/XLSX
   - Send to accounting system
   - Status: COMPLETED + EXPORTED

### Payroll Run Summary

Shows:
- **Total Talents:** Count of unique talents
- **Total Amount:** Sum of all payouts
- **Success Count:** Paid successfully
- **Failure Count:** Failed (retry needed)
- **Blocked Count:** Can't process (exceptions)

### Exceptions

Payouts blocked from processing:

| Type | Reason | Severity | Action |
|------|--------|----------|--------|
| **MISSING_INVOICE** | Invoice not uploaded/approved | ERROR | Request upload |
| **DISPUTE_ACTIVE** | Quality dispute on deliverable | ERROR | Resolve dispute |
| **HOLDBACK_NOT_RELEASED** | Holdback period not complete | INFO | Wait or override |
| **CLIENT_NOT_PAID** | Client hasn't paid project | ERROR | Chase payment |
| **BANK_DETAILS_MISSING** | No bank account on file | ERROR | Request details |
| **PAYMENT_FAILED** | Previous payment failed | WARNING | Retry or contact |

**Can Override:**
- Some exceptions allow PM override
- Must provide reason
- Logged in audit trail

### Export Formats

**CSV Export:**
```csv
Talent Name, Amount, Bank Account, Reference, Invoice Number, Status
Alex Rivers, 3227.42, PL12..., PAY-2025-02-14-001, FV/2025/02/001, PAID
Jordan Smith, 3654.72, PL34..., PAY-2025-02-14-002, FV/2025/02/002, FAILED
```

**Accounting System:**
- JSON/XML format
- Mapped to accounting software fields
- Automated import

---

## No-Show Policies

### Meeting Types

Policies apply to:
- Brand Consultations
- Brief Consultations
- Mentor Sessions
- Client Review Calls

### Attendance SLA

**Grace Period:** 15 minutes late = still OK

**Escalation:**

| Event | Penalty | Block Duration | Notes |
|-------|---------|----------------|-------|
| **1st No-Show** | -5 reliability points | 7 days | Warning |
| **2nd No-Show** | -10 reliability points | 14 days | Serious warning |
| **3rd No-Show** | -15 reliability points | 30 days + admin review | May affect future assignments |

### Talent No-Show Flow

**When Talent Misses Consultation:**

1. **Detection**
   - System marks: `NO_SHOW_TALENT`
   - 15 min grace period elapsed

2. **Immediate Actions**
   - Reliability penalty applied
   - New assignments blocked (7-30 days)
   - PM notified immediately

3. **Client Communication** (Premium Concierge)
   ```
   We sincerely apologize for the inconvenience.
   
   We're immediately taking action:
   ✓ Priority reschedule within 24h
   ✓ Alternative specialist if preferred
   ✓ No additional charge
   
   [Reschedule Now] [Choose Different Specialist]
   ```

4. **Resolution Options**
   - **Reschedule:** Same talent, new time (preferred)
   - **Swap Specialist:** Different talent
   - **Async Alternative:** Written consultation

5. **Talent Communication** (Fair, Not Punitive)
   ```
   We noticed you missed the Brand Consultation scheduled for [time].
   
   Impact:
   - Reliability score adjusted (-5 points)
   - New consultations paused for 7 days
   - Client has been offered reschedule options
   
   If this was an emergency, please let us know.
   
   Next steps:
   1. Confirm availability for reschedule
   2. Review your calendar settings
   3. Enable reminders
   
   [Contact Support] [Update Availability]
   ```

### Client No-Show Flow

**When Client Misses Paid Consultation:**

1. **Detection**
   - System marks: `NO_SHOW_CLIENT`
   - Consultation was pre-paid

2. **Automatic Reschedule Offer**
   ```
   We missed you at today's consultation!
   
   No worries — you can reschedule at no additional charge.
   
   [Pick New Time]
   
   Your consultation is already paid for:
   - Duration: 60 minutes
   - Specialist: Alex Rivers
   ```

3. **2nd No-Show**
   - Final reschedule warning:
   ```
   This is the last complimentary reschedule for this consultation.
   After this, we'll need to convert to an async consultation.
   
   [Confirm New Time]
   ```

4. **3rd No-Show** (Convert to Async)
   ```
   We understand schedules can be unpredictable.
   
   To ensure you get value, we're converting this to:
   → Async Consultation (written format)
   
   1. Submit your questions via form
   2. Receive detailed recommendations (48h)
   3. Follow-up Q&A via messages
   
   [Submit Questions] [Request Refund]
   ```

### Talent Compensation

**If Client No-Show:**
- Talent paid full consultation fee
- Time was reserved
- Same as if consultation happened

**If Talent No-Show:**
- Talent NOT paid
- Rescheduled consultation goes to replacement
- Original talent misses earning opportunity

---

## Dispute System

### Who Can Open Disputes?

- **PM/Admin:** Always
- **Client:** On deliverables/scope (NOT on talent rates)
- **Talent:** On scope creep, payment issues

### Dispute Types

| Type | Description | Typical Opener |
|------|-------------|----------------|
| **QUALITY_ISSUE** | Deliverable doesn't meet standards | Client |
| **MISSING_ASSETS** | Client didn't provide required files | Talent |
| **CLIENT_BLOCKED** | Client feedback delayed, blocking progress | Talent |
| **SCOPE_CREEP** | Work expanded beyond agreement | Talent |
| **DEADLINE_RISK** | Timeline jeopardized by changes | Talent |
| **RUSH_CHANGE** | Last-minute urgency without compensation | Talent |
| **PAYMENT_ISSUE** | Payout delayed/incorrect | Talent |

### Dispute Workflow

**1. Open Dispute**
```
Title: Color grading doesn't match brand guidelines
Type: QUALITY_ISSUE
Description: [Detailed explanation]
Attachments: [Comparison images]
Priority: HIGH
```

**2. Immediate Impact**
- Payout status → `DISPUTED`
- Blocked amount: Shows how much on hold
- Resolution timer starts (48h default)

**3. Communication Thread**
- Client, Talent, PM can message
- Attachments supported
- Timeline preserved

**4. Resolution Timer**
- Default: 48 hours
- Urgent: 24 hours
- Low priority: 72 hours

**Display:**
```
⏱ Resolution Timer: 36h remaining
Status: UNDER_REVIEW
Priority: HIGH
```

**5. PM Resolution Options**

| Resolution Type | What Happens | Payout Impact |
|----------------|--------------|---------------|
| **ACCEPT_DELIVERABLE** | Client accepts as-is | Full payout released |
| **PARTIAL_PAYOUT** | Work partially acceptable | Partial amount (50-90%) |
| **REWORK_REQUIRED** | Talent must fix | Payout held until fixed |
| **SWAP_TALENT** | Replace talent | Payout denied, swap paid |
| **REFUND_PARTIAL** | Client gets money back | Partial payout to talent |
| **REFUND_FULL** | Complete project failure | No payout, client refunded |

**6. Resolution Recorded**
```
Resolution: REWORK_REQUIRED
Decision: "Talent will adjust color grading to match 
          brand palette within 48h. Reference frames 
          provided."
Next Steps:
  1. Talent receives reference materials
  2. Revised version due Feb 16
  3. Client reviews within 24h
```

**7. Payout Unblocked**
- Once resolved, payout status updates
- If accepted: → ELIGIBLE
- If partial: → ELIGIBLE (adjusted amount)
- If denied: → Stays blocked, client refunded

### Dispute Best Practices

**For PM:**
- Respond within 2 hours
- Gather evidence from both sides
- Propose clear resolution path
- Document decision thoroughly

**For Client:**
- Provide specific feedback
- Attach visual references
- Be objective, not emotional
- Respond to talent explanations

**For Talent:**
- Acknowledge concern
- Explain reasoning
- Propose solution
- Don't get defensive

---

## Talent Balance (Real-Time View)

### Balance Components

**Available Balance:**
- Ready for payout immediately
- Meets threshold → auto-scheduled
- Below threshold → accumulates

**In Escrow:**
- Client paid, tasks in progress
- Will become available when tasks approved

**Holdback Amount:**
- 10% held for quality assurance
- Releases after 7 days or client approval

**Scheduled Payout:**
- Included in next payroll run
- Date and amount shown

### Example Display

```
💰 Your Balance: 3,227.42 PLN
   Available for payout

   ✅ Ready for payout!
   Your balance meets the minimum threshold of 500 PLN

Breakdown:
   🔒 In Escrow: 6,344.55 PLN
      Tasks in progress
   
   ⏱ Quality Holdback: 358.60 PLN
      Releasing soon
   
   📅 Scheduled Payout: 3,227.42 PLN
      Friday, February 14

Total Stats:
   Total Earned: 12,450.80 PLN
   Total Paid Out: 8,892.38 PLN
```

---

## Payout Timeline (Talent View)

Shows chronological history:

**Event Types:**
- **TASK_COMPLETED** — Task approved, earnings added
- **BONUS_EARNED** — Quality/on-time bonus
- **HOLDBACK_RELEASED** — Holdback period ended
- **PAYOUT_SCHEDULED** — Added to payroll run
- **PAYOUT_PAID** — Money transferred
- **DISPUTE_OPENED** — Issue raised (payout held)

**Example Timeline:**

```
📅 Payout Timeline

🟢 Feb 14 • Payout Scheduled
   Your payout of 3,227.42 PLN is scheduled
   Status: IN PROGRESS

🟢 Feb 11 • Quality Bonus Earned
   +224.13 PLN • Zero revisions
   Status: COMPLETED

🟢 Feb 9 • Task Completed
   +3,201.80 PLN • Primary Video Edit approved
   Status: COMPLETED

⏱ Feb 18 • Holdback Released (upcoming)
   +358.60 PLN • Quality assurance complete
   Status: UPCOMING
```

---

## Integration Points

### 1. Pricing System
- Talent pay calculations → Payout amounts
- Bonuses approved → Added to payout
- Holdback % → Applied from pricing config

### 2. Commitment System
- Task approved → Payout eligible
- AT RISK events → May delay approval
- No-show → Reliability penalty

### 3. Approval System
- Client approves deliverable → Holdback releases
- PM approves task → Payout eligible
- Change order approved → Additional payout

### 4. Activity Feed
- Payout scheduled → Event
- Payout paid → Event
- Dispute opened → Event
- Holdback released → Event

### 5. Notifications
- Payout scheduled (talent)
- Invoice required (talent)
- Payroll run ready (PM)
- Dispute needs resolution (all parties)
- Holdback releasing soon (talent)

---

## UI/UX Guidelines

### Talent View: Earnings & Payouts

**Sections:**

1. **Balance Card**
   - Large, prominent balance
   - Threshold progress bar
   - Next payout info

2. **Earnings Breakdown**
   - Per project (collapsible)
   - Per task (nested)
   - Bonuses highlighted

3. **Payout Timeline**
   - Chronological events
   - Status indicators
   - Clear next action

4. **Documents & Invoices**
   - Upload interface
   - Status badges
   - Instructions link

5. **Reliability & Rewards**
   - How to increase rate
   - Progress toward badges
   - Not cringe, professional

### Admin View: Payroll

**Sections:**

1. **Payroll Run Panel**
   - Preview button
   - Execute button
   - Summary stats

2. **Talent List**
   - Eligible amounts
   - Block reason chips
   - Quick actions

3. **Exceptions**
   - Grouped by type
   - Severity badges
   - Resolution CTAs

4. **Exports**
   - CSV download
   - Accounting integration
   - Historical runs

---

## Copywriting Tone

### Premium Concierge Examples

**✅ Good (What to Say):**

> "Your balance is ready for payout! We'll transfer 3,227.42 PLN on Friday."

> "To ensure quality and protect everyone, we hold 10% briefly. It releases automatically after 7 days."

> "We noticed you missed the consultation. No worries — let's reschedule at a time that works for you."

> "A quality concern was raised. We're reviewing it together with you and the client to find the best solution."

**❌ Bad (What NOT to Say):**

> "You're getting paid finally."

> "We're holding your money as insurance."

> "You missed the meeting. You're in trouble."

> "The client complained. Fix it or you don't get paid."

### Clarity Rules

**Always Include:**
- What happened
- Why it happened
- What happens next
- When it will happen

**Example:**
```
🔒 Holdback: 358.60 PLN

What: 10% quality assurance holdback
Why: Protects quality standards for all parties
Next: Automatic release when client approves
When: Expected Feb 18 (7 days from delivery)
```

---

## Best Practices

### For PM

**1. Run Payroll Consistently**
- Same day each week (Friday)
- Same time (12:00 PM)
- Predictability builds trust

**2. Review Exceptions Promptly**
- Don't leave payouts blocked unnecessarily
- Communicate blockers to talents
- Provide clear resolution paths

**3. Handle Disputes Fairly**
- Listen to both sides
- Document everything
- Resolve within timer

**4. Override Sparingly**
- Document why override needed
- Don't bypass invoice requirements without reason
- Log all manual holds

### For Talent

**1. Upload Invoices Promptly**
- Don't delay payouts
- Use correct amounts
- Include all required info

**2. Maintain Bank Details**
- Keep payment method current
- Test transfers work
- Update if changing banks

**3. Track Your Balance**
- Know when next payout
- Understand holdback timeline
- Don't panic if in escrow

**4. Report Issues Early**
- If payment seems wrong, ask
- Don't wait until it's urgent
- Communicate proactively

### For Admin

**1. Monitor Escrow Levels**
- Ensure client payments received
- Track allocation vs releases
- Flag stuck funds

**2. Review Invoice Approvals**
- Don't bottleneck payouts
- Train PM on what's acceptable
- Provide templates to talents

**3. Analyze Payout Patterns**
- Are talents meeting thresholds?
- Are failures frequent?
- Optimize schedule if needed

**4. Handle Disputes Systematically**
- Template resolutions
- Track resolution times
- Learn from patterns

---

## Future Enhancements

### 1. Instant Payouts
- Pay talent immediately on approval
- Premium feature (small fee)
- Skip weekly schedule

### 2. Multi-Currency
- Auto-convert PLN ↔ USD ↔ EUR
- Lock rates at approval
- Transparent FX fees

### 3. Crypto Payouts
- USDC/USDT option
- Lower fees, faster transfers
- Especially for international

### 4. Automated Invoice Generation
- System creates invoice from task data
- Talent just reviews and submits
- Reduces errors

### 5. Dispute AI Assistant
- Suggest resolutions based on history
- Auto-draft communication
- Flag similar past disputes

### 6. Payout Predictions
- "You'll earn approximately X this month"
- Based on active commitments
- Helps talent plan

---

*HITRO Payouts — Fair, secure, automated financial management.* 💸
