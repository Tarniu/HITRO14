# HITRO Versioning & Collaboration System

## Part 1: Version Lock & Release Notes

### Philosophy: Know What's Truth

**Problem:** Version chaos — "which file is final?", endless revisions, unclear changes.

**Solution:** Version locking + AI-generated release notes + revision limits.

---

### Version States

```
DRAFT
  → Work in progress, internal only
  
SUBMITTED
  → Sent to client for review
  
IN_REVIEW
  → Client actively reviewing
  
APPROVED ✅
  → Client approved
  → Auto-locks version
  → Becomes "Source of Truth"
  
CHANGES_REQUESTED
  → Client wants changes
  → Create V2
  
LOCKED 🔒
  → Frozen, read-only
  → No more edits or comments
  
SUPERSEDED
  → Replaced by newer version
  → Show banner: "Open latest"
```

---

### Version Locking

**When Lock Happens:**
1. Client clicks "Approve"
2. PM manually locks after submission
3. Auto-lock on final delivery

**What Lock Does:**
- ✅ Freezes file (snapshot created)
- ✅ Disables commenting
- ✅ Archives all comments
- ✅ Sets as "Current Approved Version"
- ✅ Creates release notes snapshot

**Lock Confirmation (PM):**
```
⚠️ Lock Version V3?

After locking:
  • No edits or comments allowed
  • Version becomes read-only
  • Creates permanent snapshot

Open items: 2 comments
Unresolved: 1 issue

☑️ I understand this cannot be undone

[Cancel] [Lock Version]
```

---

### Release Notes (AI-Generated)

**Every version sent to client has release notes.**

**Auto-Generated from:**
1. Resolved comments
2. Timeline changes (cuts, audio, color)
3. Copy/CTA changes
4. Technical changes (format, duration)

**Format:**
```
V3 — Release Notes
🤖 AI-Generated • Manually Edited

Key Improvements:
  ✓ Faster pacing (reduced 15 seconds)
  ✓ Updated brand logo (2024 version)
  ✓ Improved audio mix

What's Changed:
  1. Company name corrected to "ACME Corporation"
  2. Background music volume lowered in intro
  3. New CTA button animation
  4. Color grading adjusted for consistency
  5. Removed placeholder text in outro

Notable Changes:
  • Changed voice-over artist
  • New background music track

Not Included in This Version:
  ○ Spanish translation (scheduled for V4)
  ○ 16:9 aspect ratio (next sprint)

👉 What We Need from You:
Review and approve by Wednesday, 6:00 PM
to keep project on schedule

[Request Changes] [Approve Version]
```

**AI Draft (30 seconds):**
- PM/Talent can click "Generate Release Notes"
- AI analyzes changes
- PM can edit before sending

---

### Revision Counter & Billing

**Package includes X revisions (e.g., 2).**

**UI Shows:**
```
Revision: 2/2 included
```

**After limit:**
```
⚠️ Additional Revision Required

Your package includes: 2 revisions
Current revision: 3

Additional cost: 2,000 PLN per revision
Total additional: 2,000 PLN

[Cancel] [Approve & Continue]
```

**Auto Change Order:**
- System detects overflow
- Creates draft change order
- PM approves → Sent to client
- Client approves → Production continues

---

### Version Comparison

**Compare V2 to V3:**
```
Changes:
  Added:
    • New intro scene (5 seconds)
    • Updated logo
  
  Removed:
    • Old CTA animation
  
  Modified:
    • Background music (new track)
    • Color grading (warmer tones)

Comments:
  Resolved: 8
  New: 2
  Still open: 1

Technical:
  Duration: +5 seconds (now 3:05)
  Format: No change
  Aspect ratio: No change
```

---

### Superseded Banner

**When viewing old version:**
```
⚠️ You're Viewing an Older Version

This is Version 2. A newer version (V3 - Approved) is available.

Latest version: V3 — Client Approved
(locked on Feb 15, 2025)

💡 Recommendation: Switch to latest approved version
to see current state of project.

[→ Open Latest Version]
```

---

### Submission Readiness Check

**Before "Submit to Client":**
```
Ready to Submit: 3/4 ✓

✅ Release Notes
   AI-generated, ready to send

✅ Export Format
   MP4, 1080p, H.264

⚠️ Distribution Channels
   Outcome Plan requires social formats
   → Add 9:16 export (30 sec)

✅ Rights Vault
   All licenses OK for organic publishing

[Fix Missing Items] [Submit Anyway]
```

**Never blocks — just warns.**

---

## Part 2: Stakeholder Invite System

### Philosophy: Universal Access Control

**One invite system for:**
- Projects
- Reviews/Feedback
- Brands (My Brands)
- Consultations
- Billing

---

### Access Roles

| Role | Can Do | Use Case |
|------|--------|----------|
| **VIEWER** | View only | External stakeholder |
| **COMMENTER** | View + comment | Team member feedback |
| **APPROVER** | View + comment + approve | Decision maker |
| **EDITOR** | View + comment + edit | Collaborator |
| **BILLING** | View + billing/payments | Finance team |
| **ADMIN** | Full access | Project manager |

---

### Role Presets (Quick Select)

**1. View Only**
- Role: VIEWER
- Can: View content
- Example: "Client's client who just needs to see"

**2. Review & Comment**
- Role: COMMENTER
- Can: View + leave feedback
- Example: "Marketing team member"

**3. Final Approver**
- Role: APPROVER
- Can: View + comment + approve
- Example: "Client decision maker"

**4. Finance Access**
- Role: BILLING
- Can: View + billing + invoices
- Example: "Accounting department"

**5. Full Collaborator**
- Role: EDITOR
- Can: Everything except billing
- Example: "Design team lead"

---

### External Guests (Magic Links)

**Problem:** Client wants their boss/client to review, but don't want them in system.

**Solution:** Magic links — no account needed.

**How It Works:**
```
1. Client invites: boss@client.com
2. Checks "External Guest"
3. System generates: 
   https://hitro.app/review/magic/abc123xyz
4. Link expires in 7 days
5. Guest clicks → Reviews → Comments (if enabled)
6. No login, no account, no hassle
```

**Settings:**
- Expires: 1/3/7/14/30 days
- Max uses: Optional limit
- Can comment: Yes/No
- Can download: Yes/No

**Security:**
- Link expires automatically
- PM/Client can revoke anytime
- One-time use option
- No access to other projects

---

### Invite Modal (Universal)

**Fields:**
```
Invite to [Project Name]

Email: *
Name: (optional)

Access Level:
  ○ View Only
  ○ Review & Comment
  ○ Final Approver
  ○ Finance Access
  ○ Full Collaborator

☑️ External Guest (No Account Required)
  ☑️ Generate magic link
  Link expires in: [7 days ▾]
  ☑️ Can leave comments

Personal Message: (optional)
[Add note...]

[Cancel] [📧 Send Invitation]
```

**30 seconds to invite.**

---

### Collaborators Table

**Shows:**
- Name, email, role
- Status (Active/Pending/Expired)
- Guest badge (if magic link)
- Last activity
- Actions (Resend/Revoke)

**Stats:**
```
Total: 8
Active: 6
Pending: 2
Guests: 3
```

**Actions:**
- Invite new member
- Resend invitation (if pending)
- Revoke access (instant)
- View audit log

---

### Access Scopes

**Project Team:**
- View project
- Comment on deliverables
- Access timeline
- View billing (if role = BILLING)

**Review Feedback:**
- View specific version
- Comment with timecode
- Approve/request changes

**Brand Collaborators:**
- View brand assets
- Access brand directory
- Edit brand (if EDITOR)

**Consultation Attendees:**
- View consultation details
- Join meeting
- Access agenda

---

### Audit Trail

**Every action logged:**
```
Activity Log:

Feb 15, 14:23 — john@client.com (Guest) viewed version V3
Feb 15, 14:20 — sarah@company.com invited john@client.com
Feb 15, 12:15 — jane@client.com approved version V3
Feb 15, 10:05 — tom@client.com commented at 01:23
Feb 14, 16:30 — PM uploaded version V3
```

**Visibility:**
- Client: Limited (their team only)
- PM/Admin: Full access

**Events Tracked:**
- INVITED
- OPENED (clicked link)
- VIEWED (watched video)
- COMMENTED
- APPROVED
- DOWNLOADED
- PAYMENT_VIEWED
- REVOKED

---

### Integration: Billing Access

**If role = BILLING:**
- View Payments & Costs
- See invoices
- View payment status
- Cannot approve payments (only client)
- Can "Request Payment" (reminder)

**Audit:**
```
Feb 15, 14:00 — finance@client.com viewed invoice #123
Feb 15, 14:01 — finance@client.com downloaded invoice PDF
```

---

### Revocation

**Instant revoke:**
```
Revoke Access: john@client.com

Reason:
  ○ User request
  ○ Security
  ○ Project ended
  ○ Expired
  ○ Other

Note: (optional)

This will:
  • Invalidate magic link immediately
  • Remove from project team
  • Revoke all permissions

☑️ I confirm revocation

[Cancel] [Revoke Access]
```

**What happens:**
- Access removed instantly
- Magic link becomes invalid
- Next login attempt: "Access revoked"
- Audit event logged

---

### Guest Link Card

**Shows:**
```
🔗 Guest Link

https://hitro.app/review/magic/abc123xyz
[Copy Link]

Status: Active
Expires: Feb 22, 2025 (7 days)
Uses: 3/unlimited

Permissions:
  • Can view
  • Can comment
  • Cannot download

[Revoke Link] [Extend Expiry]
```

---

## Best Practices

### Versioning

**1. Lock on Approval**
- Always lock when client approves
- Creates clean "Source of Truth"

**2. Generate Release Notes**
- Use AI draft (saves 5 min)
- Edit for clarity
- Send to client with version

**3. Track Revisions**
- Monitor included vs. used
- Warn client before overflow

**4. Compare Versions**
- Before V3, compare to V2
- Show client what changed

### Invites

**1. Use Presets**
- Faster than custom roles
- Clear permissions

**2. External Guests for 1-Time Reviews**
- Don't create accounts for client's clients
- Magic links expire automatically

**3. Revoke Proactively**
- After project ends
- After consultation completes

**4. Check Audit Log**
- If someone hasn't viewed yet → Resend
- Track engagement

---

## Future Enhancements

**Versioning:**
1. **Auto-generate release notes** from video diff (AI)
2. **Side-by-side comparison** player
3. **Version branching** (alternate edits)
4. **Approval templates** (checklists)

**Invites:**
1. **Bulk invite** (CSV upload)
2. **Team templates** (preset groups)
3. **Auto-expiry reminders** (7 days before)
4. **SSO integration** (enterprise)

---

*HITRO Versioning & Collaboration — Know what's truth, control who sees it.* 🔒✨
