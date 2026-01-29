# HITRO Momentum Engine — Approval Escalation & Nudges System

## Philosophy: Premium Concierge, Not Spam

The Momentum Engine is HITRO's intelligent reminder and escalation system that:
- **Increases responsiveness** without being annoying
- **Provides gentle escalation** with clear next steps  
- **Maintains "concierge + autopilot" feel**
- **Zero spam**, maximum respect for user time
- **Fair and transparent** default decisions when needed

---

## Core Concepts

### 1. Nudge

A **Nudge** is a gentle reminder for a pending action. Unlike traditional notifications:
- **Context-aware**: Shows WHY it matters and WHAT happens if delayed
- **One-tap replies**: User can respond in ~30 seconds
- **Smart timing**: Respects quiet hours and frequency caps
- **Escalates gracefully**: Moves through stages without pressure

### 2. Escalation Ladder (Gentle Ladder)

Every nudge follows a time-based escalation ladder:

#### T+0 (Initial)
- **Channel**: In-app banner
- **Tone**: Informative, no pressure
- **Content**: "1 thing needs approval (30 sec)"
- **Action**: View details

#### T+6h (Soft Reminder)
- **Channel**: In-app + optional email
- **Tone**: Helpful context
- **Content**: "Want us to move forward with version A or B?"
- **Action**: Quick choice

#### T+24h (One-Tap Decision)
- **Channel**: In-app + email
- **Tone**: Action-oriented, respectful
- **Content**: One-tap buttons (Approve / Reject / Ask PM / Delegate)
- **Impact chips**: Shows cost/time/risk implications
- **Action**: 1-click resolution

#### T+48h (Soft Escalation)
- **Channel**: In-app + email + push (if enabled)
- **Tone**: Fair notice with transparency
- **Content**: "If no response by X, we'll proceed with [default]"
- **Shows**: Clear default decision (if applicable)
- **Action**: Override or confirm default

#### T+72h (Human Intervention)
- **Channel**: In-app + PM/admin action item
- **Tone**: Personal, supportive
- **Content**: PM calls or sends message with pre-written script
- **Action**: Human conversation

### 3. One-Tap Replies

Quick actions that let users respond in ~30 seconds:

- ✅ **Approve** — green, prominent
- ❌ **Reject** — red outline, requires reason
- ❓ **Ask PM** — opens message composer
- 👤 **Delegate** — assign to team member
- ⏳ **Snooze 12h/24h** — "working on it" pause

### 4. Impact Chips

Visual indicators of decision consequences (shown at T+24h+):

- **💵 Cost**: "+$500" / "$0 impact" / "-$200"
- **⏰ Time**: "-2 days" / "+4 hours" / "On schedule"
- **⚠️ Risk**: "High risk" / "Low risk" / "Safe choice"
- **✨ Quality**: "Better variety" / "Standard quality"

Colors:
- Green = positive
- Red = negative
- Gray = neutral

### 5. Frequency Caps (Zero Spam)

Hard limits to prevent annoyance:

- **Max 2 nudges/day/user/project**
- **Max 1 push/day** (if enabled)
- **Max 2 emails/week/project**
- **Quiet hours**: 20:00–08:00 local time (configurable)
- **Snooze pause**: 12h pause after "working on it"
- **Immediate stop**: Nudges stop when action taken

### 6. Momentum Score (Premium Metrics)

Professional performance indicators (NOT gamification):

**For Clients:**
- **Response Reliability**: 92% (percentage on-time)
- **Avg Response Time**: 3.5h
- **On-time Confirmations**: 23/25

**For Talents:**
- All of the above, PLUS:
- **Delivery Momentum**: 🟢 Green / 🟡 Yellow / 🔴 Red
- **On-time Deliveries**: 15
- **Late Deliveries**: 1
- **No-shows**: 0

**Visibility:**
- Client: Soft, positive encouragement only
- Talent: Full metrics + kudos + bonuses
- PM/Admin: Full analytics + trends + issues

### 7. Decision Defaults

When user doesn't respond, system can suggest/apply defaults:

**Rules:**
- Only for **non-critical** decisions
- Always shown **transparently** at T+48h
- User can **override anytime**
- PM sets default policy per client/project

**Examples:**
- Change Order: "Proceed with Lean version (cheaper)"
- Outcome Plan: "Use last approved version"
- Brief Confirmation: "Move forward with submitted brief"

**Critical Gates** (NEVER auto-accept):
- Payment approvals
- Legal documents
- Licensing agreements

---

## Nudge Sources

System generates nudges for:

### Approvals
- `APPROVAL_PAYMENT` — Payment milestones
- `APPROVAL_CHANGE_ORDER` — Scope changes
- `APPROVAL_LICENSING` — Rights and usage
- `APPROVAL_OUTCOME` — Outcome plan confirmation
- `APPROVAL_LEGAL` — Contracts and agreements

### Feedback
- `FEEDBACK_VIDEO_REVIEW` — Video review needed
- `FEEDBACK_BRIEF_CONFIRMATION` — Brief approval

### Talent Actions
- `TALENT_ACCEPTANCE` — Project acceptance
- `TALENT_TASK_ACCEPTANCE` — Task acceptance

### Missing Requirements
- `MISSING_AVAILABILITY` — Calendar not updated
- `MISSING_PHONE` — Phone number needed
- `MISSING_BRAND_DIRECTORY` — Brand info incomplete
- `MISSING_ASSETS` — Assets not uploaded

### No-shows
- `NO_SHOW_CONSULTATION` — Missed consultation
- `NO_SHOW_MEETING` — Missed meeting

### At Risk
- `AT_RISK_TASK` — 70% estimate used, no progress

---

## No-Show Logic

### Client No-Show (Consultation)

**Immediate (T+0):**
- Status → `NO_SHOW` (client)
- Open reschedule modal
- Show: "Paid: 60 min / 500 PLN"
- Other packages grayed out (no extra charge)

**T+24h:**
- Nudge: "Choose new time slot (30 sec)"
- Show available specialists

**T+72h:**
- Nudge + alternative: "Convert to async audit (video + notes)"
- Same price, delivered in 48h
- Format options: Video+Notes / Written Report

### Talent No-Show (Consultation)

**Immediate (T+0):**
- Status → `NO_SHOW` (talent)
- Alert PM: "Risk: talent unavailable"
- Suggest swap or backup (1 click)
- Record in reliability (admin-only)

**T+6h:**
- Nudge talent: "Confirm new time or mark unavailable"

**T+24h:**
- If 2x no-shows in 30 days → require manual admin approval for next assignments

---

## Kudos System (Reward Loop)

Premium recognition instead of punishment:

### Kudos Types

1. **⚡ Fast Response**
   - Trigger: Response within 2h
   - Message: "Lightning-fast approval!"
   - Impact: "Saved ~1 day on timeline"

2. **✅ Excellent Delivery**
   - Trigger: Delivery early + high quality
   - Message: "Outstanding work!"
   - Impact: "Client delighted"

3. **💬 Helpful Feedback**
   - Trigger: Clear, detailed feedback
   - Message: "Detailed feedback helped!"
   - Impact: "Accelerated edit by 1 day"

4. **🤝 Reliable Partner**
   - Trigger: 10+ on-time actions
   - Message: "Verified partner status!"
   - Impact: "Priority matching"

5. **🔥 Streak Milestone**
   - Trigger: 5, 10, 20 streak
   - Message: "12-action streak!"
   - Impact: "Momentum champion"

### Display

- **Toast**: Elegant slide-in (8 sec auto-hide)
- **Style**: Gradient header, icon, message, impact
- **Tone**: Premium, not childish
- **Frequency**: Max 3/day to avoid notification fatigue

---

## User Preferences

Users can control nudges via **Nudge Center**:

### Channels
- ☑️ In-app notifications
- ☑️ Email (max 2/week)
- ☐ Push notifications (max 1/day)
- ☐ SMS (critical only)

### Frequency
- Max nudges/day: **2** (range: 1-10)
- Max emails/week: **2** (range: 0-14)

### Quiet Hours
- ☑️ Enable quiet hours
- Start: **20:00**
- End: **08:00**
- Timezone: **Auto-detect**

### Vacation Mode
- Pause all nudges until: `[datetime picker]`
- Perfect for holidays or focused work

---

## Admin/PM Controls

### Escalation Policy (per project/client)

```typescript
{
  t6_enabled: true,
  t24_enabled: true,
  t48_enabled: true,
  t72_enabled: true,
  
  t6_channels: ['IN_APP'],
  t24_channels: ['IN_APP', 'EMAIL'],
  t48_channels: ['IN_APP', 'EMAIL', 'PUSH'],
  t72_channels: ['IN_APP', 'EMAIL'],
  
  autoAcceptEnabled: true,
  autoAcceptAfterHours: 72,
  autoAcceptScope: ['APPROVAL_OUTCOME', 'FEEDBACK_BRIEF_CONFIRMATION'],
  
  humanEscalationRole: 'PM',
  criticalGates: ['APPROVAL_PAYMENT', 'APPROVAL_LEGAL']
}
```

### Analytics Dashboard

PM/Admin see:
- Active nudges by stage
- Response time trends
- Escalation frequency
- Default decision usage
- User momentum scores
- No-show patterns

---

## UI Components

### 1. NudgeCard
- Shows nudge with context
- One-tap reply buttons
- Impact chips (if applicable)
- Snooze/default info
- Escalation indicator

### 2. NudgeCenter
- Tab: Active Nudges
- Tab: Settings
- Stats: Active / Resolved / Streak
- Filters: Urgent / Regular
- Momentum widget

### 3. EscalationTimeline
- Visual timeline of stages
- Channel badges (in-app/email/push)
- User actions recorded
- System actions shown
- Stats: Nudges sent, time elapsed

### 4. MomentumWidget
- Response reliability %
- Avg response time
- On-time confirmations
- Streak indicator
- Recent kudos
- Encouragement message

### 5. NoShowRescheduleModal
- Original consultation info
- Available time slots
- Alternative: Async audit (72h)
- Confirmation step
- Fair, transparent pricing

### 6. KudosToast
- Gradient header (type-based color)
- Icon + message
- Impact chip
- Auto-hide progress bar
- Elegant animation

---

## Tone & Messaging

### DO ✅
- "To keep timeline, we need quick decision"
- "We can move forward if you give green light"
- "Fair notice: if no response by X, we'll..."
- "Thanks — this saved ~1 day!"
- "Every quick response helps momentum"

### DON'T ❌
- "You're behind schedule"
- "URGENT ACTION REQUIRED"
- "Final warning"
- "Penalty applied"
- "You earned 50 points!"

---

## Integration Points

### 1. Approval Inbox
- Shows active nudges
- One-tap replies inline
- Impact visible

### 2. Activity Feed
- Nudge sent → event
- User response → event
- Default applied → event

### 3. Client Mission Control
- NextAction cards from nudges
- Priority sorted by stage
- Quick actions

### 4. Notifications System
- Nudges generate notifications
- Respects channel prefs
- Caps enforced

### 5. PM/Admin Dashboard
- Escalation timeline
- Human intervention queue
- Analytics

---

## Technical Implementation

### State Machine

```
IDLE → PENDING → [user action] → RESOLVED
         ↓
    ESCALATED → [PM action] → RESOLVED
         ↓
    SNOOZED → [timer] → PENDING
         ↓
    EXPIRED → AUTO_RESOLVED (if default policy)
```

### Data Flow

1. **Event occurs** (approval created, deadline approaching)
2. **Nudge created** with source + context
3. **Scheduler checks** caps + quiet hours
4. **Send nudge** via appropriate channels
5. **User responds** → update status + record action
6. **Escalate** if timer expires
7. **Resolve** when action taken or default applied

### Cron Jobs

- **Every 1h**: Check for nudges to escalate
- **Every 6h**: Send T+6h reminders
- **Every 24h**: Reset daily caps
- **Every week**: Reset weekly caps

---

## Best Practices

### For Clients
- Enable in-app + email for important reminders
- Set realistic quiet hours
- Use snooze if you need time (not dismiss)
- Delegate to team when appropriate

### For Talents
- Keep availability calendar updated
- Respond to project matches within 24h
- Use "Ask Questions" if unclear
- Build streak for priority matching

### For PM/Admin
- Set default policies thoughtfully
- Monitor no-show patterns
- Intervene at T+72h with empathy
- Use analytics to optimize timing

---

## Future Enhancements

1. **Smart timing**: Learn user response patterns, send at optimal times
2. **Predictive nudges**: "Based on project, you'll likely need to approve X"
3. **Bulk actions**: "Approve all 3 pending items"
4. **Voice nudges**: Optional voice message from PM at T+72h
5. **Slack integration**: Nudges via Slack DM
6. **AI summaries**: "3 approvals needed, estimated 2 min total"

---

## Metrics to Track

- **Response time** by nudge source
- **Escalation frequency** (should be <20%)
- **Default decision usage** (should be <10%)
- **User satisfaction** with nudges (survey)
- **No-show reduction** after implementation
- **Momentum score trends**

---

## Success Criteria

- ✅ **95%** of nudges resolved before T+48h
- ✅ **<5%** escalate to T+72h human intervention
- ✅ **<1%** complaints about spam
- ✅ **+30%** faster average response time
- ✅ **+20%** on-time project completions
- ✅ **90%+** user satisfaction with nudge system

---

*Momentum Engine — Because respect for time builds better partnerships.* 🚀
