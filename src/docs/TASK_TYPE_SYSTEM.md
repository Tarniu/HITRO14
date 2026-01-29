# HITRO Task Type System Documentation

## Overview

The Task Type System is a comprehensive framework for managing production and exploration work in HITRO. It provides competency-based task assignment, risk escalation, mentoring, and learning budget management.

---

## 1. Task Types: Production vs Exploration

### Production Tasks
**Purpose**: Delivery work with clear outcomes and deadlines.

**Characteristics**:
- Must have `doneDefinition` (Definition of Done)
- Estimated using min/likely/max hours + confidence score
- Progress tracked through checkpoints (0-100%)
- System calculates PERT estimates and risk windows
- Measured: cycle time, on-time delivery, rework rate

**When to use**:
- Standard deliverables (editing, color grading, exports)
- Repeatable workflows with known processes
- Clear client requirements

**Required fields**:
- `taskType: 'PRODUCTION'`
- `doneDefinition: string`
- `estimatedMinHours, estimatedLikelyHours, estimatedMaxHours`
- `confidenceScore: 0-100`
- `checkpoints: [{ name, targetPercent, dueAt }]`

**Example**:
```typescript
{
  taskType: 'PRODUCTION',
  title: 'Edit main video',
  doneDefinition: 'Video edited with approved transitions, color-graded, audio mixed, and exported in 4K H.264',
  estimatedMinHours: 8,
  estimatedLikelyHours: 12,
  estimatedMaxHours: 20,
  confidenceScore: 85,
  checkpoints: [
    { name: 'Rough cut', targetPercent: 30, dueAt: '2024-01-15' },
    { name: 'Color grade', targetPercent: 70, dueAt: '2024-01-17' },
    { name: 'Final export', targetPercent: 100, dueAt: '2024-01-19' }
  ]
}
```

---

### Exploration Tasks
**Purpose**: R&D, learning, spike, or decision-making work.

**Characteristics**:
- Uses **timebox** approach (e.g., 2h, 8h, 16h)
- Has `researchQuestion` instead of deliverable
- Must produce outcome: DECISION | RECOMMENDATION | POC | OPEN_QUESTIONS
- Does NOT count against "productivity" metrics
- After timebox: must force outcome or escalate

**When to use**:
- New techniques/tools (first time using Unreal Engine)
- Unclear requirements ("should we shoot in 8K or 6K?")
- Technical spikes ("can we stabilize drone footage in post?")
- Creative exploration ("test 3 different color palettes")

**Required fields**:
- `taskType: 'EXPLORATION'`
- `timeboxHours: number`
- `researchQuestion: string`
- `explorationOutcome: 'DECISION' | 'RECOMMENDATION' | 'POC' | 'OPEN_QUESTIONS'`

**Example**:
```typescript
{
  taskType: 'EXPLORATION',
  title: 'Test AI upscaling for 4K delivery',
  researchQuestion: 'Can we reliably upscale 1080p footage to 4K without visible artifacts?',
  timeboxHours: 8,
  explorationOutcome: 'DECISION', // Must be filled after timebox
  // After completion:
  decision: 'Use Topaz Video AI with "High Fidelity" preset. Works well for talking heads, not for fast motion.'
}
```

**Important**: If timebox expires without outcome → signal for RISK escalation or mentor/scope change, NOT talent fault.

---

## 2. Competency Gating & Mismatch Flow

### Purpose
Ensure tasks are matched to talent skill levels to prevent failure and burnout.

### How it works

1. **Task defines required skills**:
```typescript
task.requiredSkills = [
  { skillKey: 'colorGrading', requiredLevel: 4, weight: 0.8 },
  { skillKey: 'davinci', requiredLevel: 3, weight: 0.6 }
]
```

2. **Talent has skill levels**:
```typescript
talent.skillsExtended = new Map([
  ['colorGrading', 3],
  ['davinci', 2]
])
```

3. **System calculates match score**:
```typescript
matchScore = Σ(weight × clamp(talentLevel / requiredLevel, 0..1)) / Σ(weight)
// Example: (0.8 × 0.75) + (0.6 × 0.67) / 1.4 = 71%
```

4. **Threshold check**:
- Default threshold: **75%**
- If matchScore < 75% OR any skill gap ≥ 2 levels → **Competency Mismatch Flow**

---

### Competency Mismatch Flow

When mismatch detected, system blocks task start and offers:

#### A) SWAP (critical gap: 2+ levels)
- System suggests better-matched talents
- Shows alternative match scores
- PM can reassign immediately

#### B) MENTOR (moderate gap: 1 level, score 50-75%)
- System suggests senior talent as mentor
- Mentor gets paid internal consulting rate
- 30-60 min pairing session
- Creates Knowledge Card from outcome

#### C) CONVERT TO EXPLORATION (significant gap, new area)
- Convert task to timebox spike
- Talent explores with mentor support
- Decision made after spike: proceed or swap

#### D) ADMIN APPROVAL (edge case: 75-85%)
- PM can override and accept risk
- Must document risk acceptance plan
- Task flagged for closer monitoring

---

### UI Flow

**Admin/PM Dashboard**:
```
┌─────────────────────────────────────┐
│ Task: Color Grade Documentary       │
│                                     │
│ ⚠️  Skill Fit: 62% (Below threshold)│
│                                     │
│ Skill Gaps:                         │
│ • Color Grading: Req 4 | Talent 2   │
│   (Gap: 2 levels - CRITICAL)        │
│                                     │
│ Recommended Actions:                │
│ [Swap Talent] [Add Mentor]          │
└─────────────────────────────────────┘
```

**Client View** (simplified):
```
┌─────────────────────────────────────┐
│ ✅ We're matching the best team to  │
│    ensure quality delivery.         │
└─────────────────────────────────────┘
```

---

## 3. Risk Escalation (Instead of Penalties)

### Principle
Problems are signals, not failures. Escalate early, recover systematically.

### Risk Triggers

1. **70% Time Rule**: Task uses 70%+ of estimated time but progress < 80%
2. **Timebox Exceeded**: Exploration task exceeds timebox without outcome
3. **Blocked Status**: Task marked BLOCKED (awaiting assets, decision, etc.)
4. **Help Requested**: Talent flags `helpNeeded = true`
5. **Low Confidence**: Task has confidenceScore < 50%

### At Risk Form

When risk detected, talent/PM fills:
- What's blocking? (`blockedReason`)
- Need mentor? (yes/no)
- Root cause (brief/assets/tools/bug/decision)
- Proposed recovery action

System automatically:
- Reforecasts task and order
- Generates **Recovery Options** (see Section 4)
- Logs decision in audit trail
- Notifies PM

---

## 4. Recovery Playbook: 4 Levers

### 1. TIMEBOX + Decision
- Set hard deadline (e.g., "decide in 2 hours")
- Forces outcome: go/no-go, choose option A/B
- Best for: exploration spirals, analysis paralysis

### 2. SWAP / Parallelization
- Assign task to different talent (better skills)
- OR split task: 2 talents work in parallel
- Best for: critical skill gap, urgent deadline

### 3. MENTOR / Pairing
- Senior talent provides 30-60 min consulting
- Mentor gets paid (internal rate, visible to admin only)
- Must produce: notes + checklist + template
- Outcome → Knowledge Card
- Best for: moderate gap, first-time work

### 4. SCOPE CUT
- Remove low-value elements
- E.g., "skip motion graphics intro, use static title"
- Requires client approval (or PM if minor)
- Best for: tight deadline, blocked dependencies

**Worst pattern**: Silent struggle without escalation
- System detects via: no progress + no checkpoints + no logs → auto-flag

---

## 5. Talent Metrics (Fair System)

### 3 Categories

#### A) Speed (Delivery)
- `cycleTime`: Hours from start to done
- `onTimeRate`: % tasks completed by deadline
- `throughputPerWeek`: Tasks completed per week

#### B) Quality (More Important)
- `reworkRate`: % tasks needing rework ("done wrong")
- `averageRevisions`: Average revision cycles
- `defectRate`: Critical issues per task (audio sync, wrong export, etc.)

#### C) Autonomy (Communication)
- `helpRequestsCount`: How often help is requested
- `averageTimeToEscalate`: Hours before flagging AT_RISK
- `riskPredictionAccuracy`: % of accurate risk flags

---

### Visibility by Role

**Admin/PM**: Full metrics dashboard
- All 3 categories with detailed breakdown
- Historical trends
- Comparison to team averages

**Client**: Simplified view
- Reliability score (0-100)
- Quality score (0-100)
- Overall rating (1-5 stars)
- Client reviews/testimonials

**Talent**: Own metrics only
- Can see own performance
- Benchmarked anonymously ("top 25% in quality")

---

## 6. Estimation: Range + Confidence

### PERT Method
All PRODUCTION tasks use 3-point estimates:

```typescript
estimatedMinHours: 8    // Optimistic (everything goes perfect)
estimatedLikelyHours: 12 // Realistic (normal conditions)
estimatedMaxHours: 20    // Pessimistic (Murphy's Law)
```

System calculates:
```
Expected Duration = (min + 4×likely + max) / 6
Standard Deviation = (max - min) / 6
P80 Duration = Expected + 0.84×StdDev  // 80% confidence
```

### Confidence Score (0-100)
- 90-100: Done this exact task before, no surprises
- 70-89: Similar tasks, familiar tools
- 50-69: Some unknowns, new client/style
- 30-49: First time, experimental
- 0-29: Highly uncertain, recommend EXPLORATION spike first

**System behavior**:
- Confidence < 50 → suggest mentor
- Confidence < 30 → suggest exploration spike
- For repeatable tasks → system learns from history (median time)

---

## 7. Learning Budget

### Policy
Every order has **Learning Budget**:
- `learningBudgetPercent`: Default 5-15% (configurable)
- `learningBudgetHours`: Calculated from total planned hours
- `learningSpentHours`: Sum of timeLogs with `taskType=EXPLORATION`

### Tracking
```
Learning Budget: 12h (10% of 120h project)
Spent: 8h
Remaining: 4h
Status: 67% used ✅
```

### When Budget Exceeded
System does NOT penalize talent. Instead:
1. **Change Decision Flow**:
   - Scope change (cut exploration)
   - Add mentor (speed up learning)
   - Renegotiate deadline/cost
   - Upgrade to consulting/support tier

2. **Client Messaging** (honest):
   > "Creative projects include a discovery phase. If we exceed the allocated budget, we'll show you options: adjust scope, add senior support, or extend timeline."

### Example
- Project: 100h total → 10h learning budget
- Used 8h exploring new color grading workflow → OK ✅
- Need another 6h for complex VFX experiment → 14h total
- System: "Learning budget exceeded. Options: 1) Skip VFX, 2) Add senior VFX mentor ($X), 3) Extend deadline by 1 day."

---

## 8. Mentoring / Pairing (Paid Consulting)

### When Triggered
- Competency mismatch (moderate gap)
- Task confidence < 50%
- Risk escalation with "need help"
- Talent requests explicitly

### Mentor Selection
System suggests:
- `availableForMentoring = true`
- Has `mentoringTopics` matching task skills
- `skillLevel ≥ requiredLevel + 1`
- Sorted by: availability, proximity, past success rate

### Mentor Compensation
- `mentoringRateInternal`: Visible to admin/PM only
- Billed as internal cost (not passed to client by default)
- Example: $50/hour internal rate for 1h session = $50 cost

### Mentoring Session Flow

1. **Brief**: PM/system provides context
   - Task description
   - What's blocked
   - Expected outcome

2. **Session** (30-60 min):
   - Mentor reviews work
   - Provides guidance, shortcuts, templates
   - "Reduce uncertainty, shorten path"

3. **Outcome** (REQUIRED):
   - Written notes/summary
   - Checklist (step-by-step)
   - Templates/links (reusable assets)

4. **Knowledge Card**:
   - Outcome → Knowledge Base
   - Tagged with skills, task type
   - Linked to original task
   - Searchable by team

---

### Example Mentoring Session

**Task**: First-time Unreal Engine virtual production

**Mentor**: Senior VFX artist with UE5 experience

**Session**:
- 45 min: Set up camera tracking, import 3D assets, lighting
- Mentor shows shortcuts, shares template project file

**Outcome** (Knowledge Card):
```
Title: "Unreal Engine 5 - Virtual Production Setup"
Skills: [unrealEngine, virtualProduction, 3D]
Checklist:
✓ Install UE5 Metahuman plugin
✓ Import camera tracking data (FBX)
✓ Set HDRI lighting (use "Studio" preset)
✓ Enable ray tracing (Project Settings > Rendering)
✓ Export as ProRes 4444 for compositing
Templates:
- UE5 starter project: [link]
- Camera rig blueprint: [link]
Decision:
"Use UE5 Nanite for high-poly models. Performance is 2x better than UE4. Export camera path as Alembic for DaVinci integration."
```

---

## 9. Knowledge Base

### Purpose
Build institutional knowledge from every project. Reduce rework, speed up onboarding.

### When Cards Created
- After EXPLORATION tasks (required outcome)
- After MENTORING sessions (required)
- Admin/PM manually (best practices)
- After major decisions (tooling changes, workflow updates)

### Card Structure
```typescript
{
  id: string
  title: string
  relatedTaskType: 'PRODUCTION' | 'EXPLORATION'
  relatedSkillKeys: string[] // e.g., ['colorGrading', 'davinci']
  createdFromTaskId: string
  summary: string // Brief overview
  decision?: string // Key decision made
  checklist?: string[] // Step-by-step guide
  templatesLinks?: string[] // Reusable assets
  createdBy: string
  createdAt: string
  tags: string[] // e.g., ['drone', 'stabilization', 'postProduction']
}
```

### Search & Discovery
- Full-text search (title, summary, decision)
- Filter by tags
- Filter by task type (PRODUCTION / EXPLORATION)
- Filter by skill keys

### Example Use Cases

**Onboarding**: New talent searches "color grading workflow" → finds 5 cards with checklists

**Problem-solving**: "drone footage shaky" → finds card: "DaVinci Stabilizer vs Warp Stabilizer: when to use each"

**Decision-making**: "Should we shoot log or Rec709?" → finds card with decision rationale

---

## 10. QA Checklist

### Competency Gating
- [ ] Task with requiredSkills + talent with low match → triggers mismatch flow
- [ ] SWAP option shows alternative talents with higher match scores
- [ ] MENTOR option suggests senior talent with matching skills
- [ ] CONVERT TO EXPLORATION creates timebox spike with research question
- [ ] ADMIN APPROVAL logs risk acceptance in audit trail

### Exploration Tasks
- [ ] EXPLORATION task timebox ends without outcome → forces outcome form
- [ ] Outcome form requires: DECISION | RECOMMENDATION | POC | OPEN_QUESTIONS
- [ ] Exploration hours count toward learningSpentHours
- [ ] Exploration outcome creates Knowledge Card (required)

### Risk Escalation
- [ ] Task at 70% time + <80% progress → auto-flags AT_RISK
- [ ] AT_RISK triggers recovery options: TIMEBOX | SWAP | MENTOR | SCOPE_CUT
- [ ] Blocked task shows blockedReason (AWAITING_CLIENT, AWAITING_ASSETS, etc.)
- [ ] Help request (helpNeeded=true) adds task to PM action center

### Learning Budget
- [ ] Order shows learningBudgetPercent (default 10%)
- [ ] learningBudgetHours calculated from total planned hours
- [ ] learningSpentHours sums exploration task time
- [ ] Budget exceeded → triggers decision flow (scope/mentor/renegotiate)
- [ ] Client sees friendly message (not technical error)

### Mentoring
- [ ] Mentor session creates task with type MENTORING
- [ ] Mentor gets paid mentoringRateInternal (visible to admin only)
- [ ] Session outcome (notes + checklist + template) required
- [ ] Outcome auto-creates Knowledge Card
- [ ] Knowledge Card linked to original task

### Talent Metrics
- [ ] Admin sees full metrics: speed, quality, autonomy
- [ ] Client sees simplified scores: reliability, quality, rating
- [ ] Talent sees own metrics + anonymous benchmark
- [ ] Metrics updated after each task completion
- [ ] Metrics visible in talent profile and task assignment

### Knowledge Base
- [ ] Cards searchable by title, summary, decision
- [ ] Cards filterable by tags
- [ ] Cards filterable by task type (PRODUCTION/EXPLORATION)
- [ ] Cards show: checklist count, template count, created date
- [ ] Card detail shows full content + links to related tasks

---

## 11. Best Practices

### For Admins / PMs

**DO**:
- Set realistic learning budgets (10-15% for new workflows)
- Monitor competency matches early (during task assignment)
- Escalate risks proactively (don't wait for crisis)
- Create Knowledge Cards from every major decision
- Use mentoring to upskill team (not just firefighting)

**DON'T**:
- Don't assign tasks with critical skill gaps without plan
- Don't penalize talents for exploration overruns (signal for decision)
- Don't ignore AT_RISK flags (address within 24h)
- Don't skip outcome documentation (future you will thank you)

### For Talents

**DO**:
- Mark tasks as AT_RISK early (when 50-60% time used)
- Request mentor when stuck >2 hours
- Document outcomes from exploration (decision + checklist)
- Use checkpoints to show progress (not just "done/not done")

**DON'T**:
- Don't silently struggle (system rewards early escalation)
- Don't skip exploration outcomes (required, helps team)
- Don't estimate with single number (use min/likely/max)

### For Clients

**UNDERSTAND**:
- Creative work includes discovery (learning budget is normal)
- Early risk flags are good (means proactive management)
- Mentor costs are investments (speeds up delivery, builds knowledge)
- Exploration tasks find problems before they're expensive

---

## 12. Integration Points

### With Existing HITRO Systems

#### Production Manager Action Center
- Shows tasks with competency mismatches
- Shows tasks AT_RISK with recovery options
- Shows exploration tasks nearing timebox
- Shows learning budget status per order

#### Uncertainty-Aware Scheduling
- PERT estimates feed into forecast
- Confidence scores affect risk buffer
- AT_RISK tasks trigger reforecast
- Exploration timeboxes block downstream tasks

#### Feedback & Approvals SLA
- Client delays trigger blockedReason=AWAITING_CLIENT
- Asset delays trigger blockedReason=AWAITING_ASSETS
- Overdue approvals count toward risk assessment

#### Project Health Dashboard
- Learning budget overrun affects health score
- AT_RISK tasks escalate health to yellow/red
- Competency mismatches show as warnings
- Recovery actions log to project timeline

---

## 13. Future Enhancements

### Planned Features
- [ ] Machine learning for skill level assessment (based on task outcomes)
- [ ] Automatic mentor matching based on past success rate
- [ ] Predictive risk scoring (flag tasks likely to go AT_RISK)
- [ ] Knowledge Card recommendations ("based on this task, you might need...")
- [ ] Talent skill progression tracking (level up notifications)
- [ ] Client learning budget preferences (conservative vs aggressive)

### Under Consideration
- [ ] External mentor marketplace (hire specialists)
- [ ] Peer review system (talents review each other's work)
- [ ] Skill verification tests (automated competency assessment)
- [ ] Learning paths (guided skill development)

---

## Support & Feedback

For questions or issues with the Task Type System:
- **Admin/PM**: Contact system administrator
- **Talent**: Use Help button in task detail
- **Client**: Contact your project manager

Documentation version: 1.0.0
Last updated: 2024-01-18
