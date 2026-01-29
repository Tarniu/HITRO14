# HITRO Contracts & Legal Automation

## Philosophy: Protection, Clarity, Automation

The HITRO Legal system provides complete document and compliance management:
- **Visibility control** — right information to right people
- **Missing documents detection** — proactive compliance
- **Licensing automation** — 2-day auto-accept, upfront payment
- **Production gating** — legal requirements block work appropriately
- **Premium communication** — protective, not scary

---

## Visibility Matrix

### Who Sees What

| Role | View | What They See |
|------|------|---------------|
| **Client** | Concierge Legal | Published docs, licensing fees (total), required actions |
| **Talent** | My Contracts | Own releases, work-for-hire, NDAs |
| **PM/Admin** | Legal Ops | Everything + checklist + risks + controls |

### Document Visibility Levels

| Level | Who Can Access |
|-------|----------------|
| **PRIVATE** | PM/Admin only |
| **CLIENT_VISIBLE** | Client + PM/Admin |
| **TALENT_VISIBLE** | Specific talent + PM/Admin |
| **PUBLIC** | All parties |

---

## Document Types

### Core Agreements

- **Master Service Agreement (MSA)** — Main contract
- **Statement of Work (SOW)** — Scope definition
- **Change Order Agreement** — Scope changes
- **Brief Approval** — Client sign-off on brief

### Legal Protection

- **NDA** — Confidentiality
- **DPA/GDPR** — Data processing
- **Consent GDPR** — Personal data consent

### Talent & Rights

- **Talent Release** — General release
- **Model Release** — Image rights
- **Voice-Over License** — Voice usage rights
- **Work for Hire** — Copyright assignment

### Assets & Locations

- **Music License** — Music usage rights
- **Location Release** — Filming location permission
- **Property Release** — Property appearance rights
- **Image Rights** — Stock/existing image usage

---

## Document Status Flow

```
DRAFT
  ↓ (PM prepares)
PENDING_PUBLISH
  ↓ (PM publishes with confirmation)
PUBLISHED
  ↓ (If signature required)
SIGNATURE_REQUESTED
  ↓ (All parties sign)
SIGNED
  ↓ (If replaced by new version)
REPLACED
```

**Or:**

```
PUBLISHED
  ↓ (Time passes without signing)
EXPIRED
```

---

## Publishing Documents to Client

### The Publish Flow

**Step 1: PM Clicks "Publish"**

Modal appears:
```
📄 Publish Document to Client?

Fashion Editorial NDA v1.0

What will happen:
The document will become visible in Client's panel 
and can be downloaded.

Please note:
⚠️ Document becomes part of project's permanent record
⚠️ If this is a draft, consider publishing after approval

Options:
☐ Mark as Final Version
☑ Send Notification

[Cancel] [Publish Document]
```

**Step 2: Confirmation**

- Document `visibility` → `CLIENT_VISIBLE`
- Document `status` → `PUBLISHED`
- `publishedAt` timestamp saved
- `publishedBy` = PM ID
- Audit trail created

**Step 3: Client Notification (if enabled)**

```
📧 New Document Available

A new document is ready for your review:
→ Fashion Editorial NDA v1.0

[View Document]
```

### Best Practices

✅ **Do:**
- Mark as final before publishing
- Add explanatory message
- Publish MSA/SOW first, supporting docs later

❌ **Don't:**
- Publish drafts with tracked changes
- Publish before internal legal review
- Unpublish after client has reviewed

---

## Licensing Fees System

### Philosophy

**Talent licensing fees** (image/voice usage rights) are:
- Required upfront (paid before production)
- Auto-accept after 2 days (no response = accepted)
- Transparent scope (fields of exploitation)
- Fair compensation (talent controls their rights)

### Performer Roles

- **Actor** — On-camera performance
- **Voice Talent** — Voice-over, narration
- **Model** — Image/likeness for advertising
- **Extra** — Background performer (statysta)
- **Narrator** — Documentary narration
- **Presenter** — On-screen presenter

### Fields of Exploitation (Pola Eksploatacji)

**Media Channels:**
- TV, Radio, Cinema
- Online, Social media
- Print, Outdoor
- Events, Internal use, Point of sale

**Usage Types:**
- Organic (owned media)
- Paid advertising
- Sponsorship
- Broadcast

**Territory:**
- Local (city/region)
- National (country)
- European (EU)
- Worldwide
- Specific countries

**Duration:**
- Days, Months, Years
- Perpetual (unlimited)
- Specific end date

**Special Rights:**
- Derivatives (edits, remixes)
- Archive (long-term storage)
- Promotional (BTS, trailers)

### Example Scope

```
Model: Anna Nowak
Role: Lead Model

Scope:
  Media: Online + Social + Print
  Usage: Organic + Paid Advertising
  Territory: Poland (national)
  Duration: 2 years
  Special: Archive + Promotional

Amount: 8,000 PLN
```

### 2-Day Auto-Accept Rule

**How It Works:**

1. **PM Creates Licensing Fee**
   - Status: `PROPOSED`
   - Not visible to client yet

2. **PM Sends to Client**
   - Status: `AWAITING_CLIENT_DECISION`
   - `decisionDeadline` = now + 48 hours
   - Client notification sent

3. **Client Has 2 Days**
   - Option A: **Approve** → Status: `ACCEPTED`
   - Option B: **Decline** → Status: `DECLINED` (PM must discuss)
   - Option C: **No response** → Status: `AUTO_ACCEPTED`

4. **Auto-Accept Happens**
   - After 48h, system auto-accepts
   - Client notified: "Per agreement terms, licensing fees auto-accepted"
   - Status: `AUTO_ACCEPTED`

5. **Payment Required**
   - Invoice sent
   - Status: `INVOICED`
   - After payment: Status: `PAID`

**Why 2 Days?**
- Keeps production timelines on track
- Prevents indefinite delays
- Fair warning period
- Industry-standard practice

### Client Communication (Premium Tone)

✅ **Good:**
```
Licensing Fees Ready for Review

We've prepared talent licensing fees for your approval.
These cover image and voice usage rights as discussed.

Total: 20,000 PLN (2 performers)

Decision window: 2 days
If we don't hear from you by [date], fees will be 
automatically accepted per our agreement terms.

This ensures we can keep your project on schedule.

[Review & Approve]
```

❌ **Bad:**
```
⚠️ URGENT: Approve or we auto-charge you!
```

---

## Production Gating

### What Is Gating?

**Gating** = Legal requirement blocks production tasks until met.

### Gating Rules

**Can't start task if:**

| Missing | Blocks |
|---------|--------|
| **MSA not signed** | All production |
| **NDA not signed** | Access to brand materials |
| **Model release not signed** | Shoot with that model |
| **Licensing fee not paid** | Tasks with that performer |
| **Location release missing** | Filming at that location |
| **Music license missing** | Using that music track |

### Example

```
Task: "Shoot Day - Main Model"
Status: 🔒 BLOCKED

Blocking Requirements:
❌ Model release (Anna Nowak) - Not signed
❌ Licensing fee (Anna Nowak) - Not paid

Next Actions:
1. Client: Approve licensing fee (8,000 PLN)
2. PM: Obtain signed model release
3. Client: Payment of licensing fee

Once complete, task will automatically unblock.
```

### Communication

**To Client:**
```
📅 Shoot Day Schedule Update

To keep your project on track, we need:

✅ Approve licensing fees (2 talents) — 20,000 PLN
   Decision deadline: Feb 14, 12:00 PM

Without approval, we cannot proceed with scheduled shoot.
We're here to help expedite this.

[Approve Now] [Discuss with PM]
```

**To PM:**
```
⚠️ Production Gate Active

Task: Shoot Day
Blocked by: 2 requirements

1. Licensing fee (Anna Nowak) - AWAITING_CLIENT_DECISION
   Auto-accept in 28h
   
2. Model release (Anna Nowak) - DRAFT
   Action: Upload signed release

[View Details] [Notify Client]
```

---

## Legal Checklist Engine

### Standard Packs by Project Type

System recommends documents based on project type:

**Advertisement:**
- ✅ MSA/SOW
- ✅ NDA
- ✅ DPA/GDPR
- ✅ Model Release (if models)
- ✅ Music License (if music)
- ✅ Location Release (if external location)
- ⚠️ Talent Licensing Fees

**Documentary:**
- ✅ MSA/SOW
- ✅ Consent Forms (interview subjects)
- ✅ Location Releases
- ✅ Music License
- ⚠️ Archival Rights

**Explainer:**
- ✅ MSA/SOW
- ✅ Voice-Over License
- ✅ Music License
- ⚠️ Stock Image Rights

**Testimonial:**
- ✅ MSA/SOW
- ✅ Talent Release
- ✅ GDPR Consent
- ⚠️ Usage Rights

### Missing Documents Detection

System automatically detects:

**Critical (Blocks Production):**
- MSA not signed before project start
- NDA not signed when accessing brand materials
- Model release missing before shoot
- GDPR DPA missing when processing personal data

**High Priority (Strong recommendation):**
- Music license for commercial music
- Location release for non-owned locations
- Voice license for broadcast usage

**Medium Priority:**
- Brief approval documentation
- Change order agreements (for scope changes)

**Low Priority:**
- Internal documentation
- Optional protective agreements

### Checklist Display

```
Legal Compliance: 33% Complete

Status:
❌ All Critical Items Complete
❌ Not Ready for Production
❌ Delivery Blocked

Required Documents:
✅ Master Service Agreement — Completed
❌ NDA — Signature required
❌ Model Release — Not uploaded
❌ GDPR DPA — Missing

Required Licenses:
❌ Anna Nowak (Model) — Fee pending approval
✅ Piotr Kowalski (Voice) — Paid

Critical Missing Items:
⚠️ GDPR DPA
   Blocks: All production
   Action: Upload signed GDPR agreement before shoot
   
⚠️ Model Licensing Fee
   Blocks: Shoot Day
   Action: Client approve 8,000 PLN within 36h
```

---

## Legal Risk Alerts

### Risk Types

| Risk | Severity | Impact |
|------|----------|--------|
| **NO_NDA** | HIGH | Brand confidentiality exposed |
| **NO_TALENT_RELEASE** | CRITICAL | Can't use footage legally |
| **PAID_ADS_NO_LICENSE** | CRITICAL | Legal liability for client |
| **LOCATION_NO_RELEASE** | HIGH | Can't use location footage |
| **MUSIC_NO_LICENSE** | HIGH | Copyright infringement |
| **GDPR_NO_CONSENT** | CRITICAL | GDPR violation |
| **EXPIRED_DOC** | MEDIUM | Agreement no longer valid |
| **UNSIGNED_AGREEMENT** | HIGH | No legal protection |
| **SCOPE_EXCEEDS_LICENSE** | CRITICAL | Using beyond licensed rights |

### Risk Alert Example

```
🚨 Critical Risk: Missing Model Release

Project: Fashion Editorial
Severity: CRITICAL

Description:
Model Anna Nowak does not have a signed release form.

Impact:
Cannot legally use model images in advertisements without 
proper release and licensing.

Production Blocked: Yes
Delivery Blocked: No

Suggested Actions:
1. [PM] Obtain signed model release before shoot — URGENT
2. [CLIENT] Approve licensing fee (8,000 PLN) — URGENT
3. [PM] If declined, find alternative model

[Resolve Now]
```

---

## Client View: Concierge Legal

### What Client Sees

**1. Documents Shared With You**
- Cards for each published document
- Download PDF button
- Signature status
- "Why this matters" explanation

**2. What's Required From You**
- Next action (only 1 thing)
- Deadline (if urgent)
- Why it's needed
- Easy CTA

**3. Licensing & Usage Rights**
- Total licensing cost
- Performers covered
- Usage scope (simplified)
- Approval status

**Example Client Dashboard:**

```
📄 Legal & Agreements

Documents (2 available)

✅ Master Service Agreement
   Signed by you on Feb 5
   [Download PDF]

⏳ Non-Disclosure Agreement
   ⚠️ Your signature required
   [Review & Sign]

──────────────────────────

What We Need From You:

1️⃣ Sign Non-Disclosure Agreement
   Protects your brand strategy and materials
   Takes 2 minutes
   
   [Sign Now]

──────────────────────────

Licensing & Usage Rights

Total Investment: 20,000 PLN
✅ Paid: 12,000 PLN
⏳ Awaiting Approval: 8,000 PLN

Talent licensing ensures legal usage rights for:
• Model image in advertisements
• Voice-over in broadcast media

Decision deadline: Feb 14, 12:00 PM
(No response = automatic approval per agreement)

[Review & Approve]
```

### Tone Guidelines

✅ **Use:**
- "To protect your brand..."
- "Ensures legal compliance..."
- "Industry-standard practice..."
- "We've prepared this for you..."

❌ **Avoid:**
- "Warning!"
- "You must..."
- "Legal requirement!"
- "Failure to comply..."

---

## Admin/PM View: Legal Ops

### Dashboard Sections

**1. All Documents**
- Full list with visibility status
- Publish/unpublish controls
- Signature tracking
- Version history

**2. Legal Checklist**
- Progress: X/Y complete
- Missing items highlighted
- Add document CTAs
- Template library access

**3. Licensing Fees**
- All performers
- Status tracking
- Send to client button
- Auto-accept timers

**4. Risk Alerts**
- Critical/High/Medium/Low
- Production blockers
- Suggested actions
- Dismiss/resolve options

**5. Production Gates**
- What's blocked
- Why it's blocked
- How to unblock
- Next actions for PM

**6. Audit Trail**
- Who published what
- When documents accessed
- Signature events
- Fee approvals

### PM Next Actions

System generates smart suggestions:

```
🎯 Next Actions (3 Critical)

1. Follow up: Client NDA signature
   Deadline: 18h remaining
   
   [Send Reminder] [Call Client]

2. Upload: GDPR DPA for client review
   Blocks: All production
   
   [Upload Document]

3. Remind: Licensing fee auto-accept (30h)
   Amount: 8,000 PLN
   
   [Send Gentle Reminder]
```

---

## Signature Workflows

### Signature Providers

**DocuSign** — Full integration (future)
**HelloSign** — API integration (future)
**Manual Upload** — Client uploads signed PDF
**System Checkbox** — Simple acceptance (e.g., brief approval)

### Manual Upload Flow

```
1. PM publishes document
   Status: PUBLISHED
   
2. PM requests signature
   Status: SIGNATURE_REQUESTED
   Email to client with upload link
   
3. Client downloads, signs, uploads
   Signed PDF attached
   
4. PM reviews and confirms
   Status: SIGNED
   Signature metadata saved
```

### DocuSign Flow (Future)

```
1. PM creates signature request
   Document sent to DocuSign
   
2. Client receives email
   Signs electronically
   
3. Webhook confirms signature
   Status: SIGNED
   Certificate attached
```

---

## Best Practices

### For PM

**1. Publish Early**
- MSA/NDA within 24h of project start
- Supporting docs as needed

**2. Mark as Final**
- Always mark final version before publishing
- Avoid publishing drafts

**3. Explain Context**
- Add publish message explaining why
- Link to relevant milestones

**4. Track Deadlines**
- Monitor signature requests
- Send reminders 24h before deadline

**5. Licensing Proactive**
- Send fees early (7+ days before shoot)
- Explain scope clearly
- Highlight auto-accept

### For Client

**1. Review Promptly**
- Documents usually time-sensitive
- Signature delays block production

**2. Ask Questions**
- PM is there to clarify
- No such thing as dumb question

**3. Licensing Decisions**
- Review scope vs. needs
- Approve within 2 days
- Discuss if scope unclear

### For Admin

**1. Template Library**
- Maintain standard templates
- Update for legal changes
- Add to checklist engine

**2. Audit Compliance**
- Review projects quarterly
- Flag systematic gaps
- Train PMs on requirements

**3. Risk Management**
- Monitor critical alerts
- Escalate to legal counsel
- Document resolutions

---

## Integration Points

### 1. Project System
- Documents tied to projects
- Milestones blocked by legal
- Timeline affected by compliance

### 2. Payments System
- Licensing fees → invoices
- Payment tracking
- Holdback until signed

### 3. Commitment System
- Tasks blocked by missing docs
- Can't accept if legal incomplete

### 4. Activity Feed
- Document published → event
- Signature completed → event
- License approved → event

### 5. Notifications
- Signature requested
- Auto-accept approaching (24h warning)
- Production blocked alert

---

## Future Enhancements

### 1. E-Signature Integration
- Full DocuSign/HelloSign API
- One-click signing
- Auto-certificate attachment

### 2. Smart Templates
- AI-powered clause suggestions
- Auto-fill from project data
- Multi-language templates

### 3. Compliance Automation
- Auto-detect missing requirements
- Suggest standard packs
- One-click "Add All Required"

### 4. Legal AI Assistant
- Answer legal questions
- Explain clauses in plain language
- Suggest protective additions

### 5. License Marketplace
- Standard license templates
- Industry-standard rates
- Instant talent agreements

---

*HITRO Legal — Protection without complexity.* ⚖️
