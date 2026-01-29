# Task Type System - Quick Start Guide

## For Admins / Production Managers

### 1. Creating Tasks

When creating a new task, choose the appropriate type:

**Production Task** (for delivery work):
```typescript
{
  taskType: 'PRODUCTION',
  title: 'Edit main video',
  doneDefinition: 'Video edited, color-graded, and exported in 4K',
  estimatedMinHours: 8,
  estimatedLikelyHours: 12,
  estimatedMaxHours: 20,
  confidenceScore: 85,
  difficultyLevel: 3,
  requiredSkills: [
    { skillKey: 'editing', requiredLevel: 4, weight: 0.8 },
    { skillKey: 'premiere', requiredLevel: 3, weight: 0.6 }
  ],
  checkpoints: [
    { name: 'Rough cut', targetPercent: 30, dueAt: '2024-01-15' },
    { name: 'Color grade', targetPercent: 70, dueAt: '2024-01-17' },
    { name: 'Final export', targetPercent: 100, dueAt: '2024-01-19' }
  ]
}
```

**Exploration Task** (for R&D):
```typescript
{
  taskType: 'EXPLORATION',
  title: 'Test AI upscaling for 4K delivery',
  researchQuestion: 'Can we upscale 1080p to 4K without artifacts?',
  timeboxHours: 8,
  difficultyLevel: 4,
  requiredSkills: [
    { skillKey: 'postProduction', requiredLevel: 3, weight: 0.7 }
  ]
}
```

### 2. Assigning Tasks

When assigning a task, the system will:
1. Calculate competency match score
2. Show skill gaps (if any)
3. Recommend actions if mismatch detected

**If match score < 75%:**
- SWAP → Find better-matched talent
- MENTOR → Add senior support
- EXPLORATION → Convert to spike first
- OVERRIDE → Accept risk with documented plan

### 3. Monitoring Risk

Check the "At Risk" tab daily:
- Tasks using 70%+ time with <80% progress
- Exploration tasks exceeding timebox
- Tasks marked as BLOCKED

**For each at-risk task:**
1. Review the risk assessment
2. Choose recovery action:
   - TIMEBOX (force decision)
   - SWAP (reassign)
   - MENTOR (add support)
   - SCOPE_CUT (reduce work)
3. Document the plan
4. Follow up within 24h

### 4. Learning Budget Management

Set learning budget at project start:
- Conservative projects: 5-10%
- Experimental projects: 15-20%
- Standard projects: 10-15%

**If budget exceeded:**
1. Review exploration outcomes
2. Present options to client:
   - Scope cut (stick to known approaches)
   - Add mentor (speed up learning)
   - Extend deadline
   - Adjust cost

### 5. Knowledge Base Maintenance

**After each exploration task or mentoring session:**
1. Create Knowledge Card
2. Document decision made
3. Add checklist of steps
4. Link templates/resources
5. Tag with relevant skills

This builds institutional knowledge for future projects.

---

## For Talents

### 1. Understanding Task Types

**Production Tasks:**
- Clear deliverable
- Fixed deadline
- Progress tracked through checkpoints
- Measured on cycle time and quality

**Exploration Tasks:**
- Fixed timebox (not "until done")
- Research question to answer
- Must produce outcome at end
- Not measured as productivity

### 2. Working on Production Tasks

**Best practices:**
- Update progress regularly (at each checkpoint)
- Flag AT_RISK early (at 50-60% time if uncertain)
- Document blockers immediately
- Request help before panic

**Progress tracking:**
- Hit checkpoints on time
- Update progressPercent honestly
- Log lastProgressAt regularly

### 3. Working on Exploration Tasks

**Rules:**
- Respect the timebox (don't exceed without approval)
- At end of timebox, MUST provide outcome:
  - DECISION (go/no-go, which option)
  - RECOMMENDATION (what we learned, what to try)
  - POC (proof of concept, demo)
  - OPEN_QUESTIONS (what's still unknown, needs more time)

**Example outcome:**
```
Decision: Use Topaz Video AI for upscaling
Rationale: Works well for talking heads, less effective for fast motion
Recommendation: Limit to static/medium shots only
Open Questions: Need to test with high-contrast scenes
```

### 4. Escalating Issues

**When to escalate:**
- 50-60% of time used, not confident about finishing
- Blocked waiting for assets/decisions >24h
- New complexity discovered
- Unsure about approach

**How to escalate:**
1. Mark task as AT_RISK
2. Fill out blockedReason
3. Request mentor if needed
4. Propose recovery action

**Early escalation is GOOD:**
- Shows communication
- Improves autonomy score
- Prevents last-minute chaos

### 5. Requesting Mentors

**When to request:**
- First time doing this type of work
- Stuck for >2 hours
- Low confidence (<50%)
- Want to learn faster

**What happens:**
- 30-60 min session with senior
- You get guidance, shortcuts, templates
- Session creates Knowledge Card
- You benefit, team benefits

---

## For Clients

### 1. Understanding Task Types

Your project includes two types of work:

**Production Tasks:**
- The actual deliverables (editing, color grading, etc.)
- Fixed scope with clear "done" definition
- Progress tracked through checkpoints

**Exploration Tasks:**
- Research and learning (testing new techniques, solving unknowns)
- Allocated from "Learning Budget" (typically 10% of project)
- Fixed timebox, not open-ended

### 2. Learning Budget

Every project has a Learning Budget (usually 10-15%):
- Allows for discovery and problem-solving
- Normal part of creative work
- If exceeded, we'll show you options

**Example:**
- 100h project → 10h learning budget
- Used 8h for color tests → OK
- Need 6h more for VFX → 14h total (exceeds)
- **Options:** Skip VFX, add senior support, or extend 1 day

### 3. Risk Alerts

If you see "Task At Risk" notification:
- **Don't panic** - early detection is good
- We've identified the issue proactively
- Recovery options are already prepared
- You'll be part of the decision

### 4. Approvals & Blockers

**Help us stay on track:**
- Review deliverables within 24-48h
- Provide assets/briefs early
- Make decisions quickly when asked
- Communicate changes as soon as possible

**Delays in approvals affect:**
- Project timeline
- Team scheduling
- Final delivery date

### 5. Trust the Process

The system:
- Matches best-skilled talent to each task
- Monitors risk continuously
- Escalates issues early (not last-minute)
- Builds knowledge for future projects
- Rewards quality over just speed

---

## Integration Examples

### Example 1: Admin Dashboard Integration

```tsx
import { TaskTypeDashboard } from './components/taskTypes';

function AdminDashboard() {
  return (
    <div>
      {/* Existing admin content */}
      
      <TaskTypeDashboard
        order={currentOrder}
        tasks={allTasks}
        talents={allTalents}
        userRole="admin"
        onTaskClick={handleTaskClick}
      />
    </div>
  );
}
```

### Example 2: Task Detail with Competency Check

```tsx
import { CompetencyMatchPanel } from './components/taskTypes';

function TaskDetailModal({ task, assignedTalent }) {
  return (
    <div>
      {/* Task info */}
      
      <CompetencyMatchPanel
        task={task}
        talent={assignedTalent}
        onSwap={handleSwap}
        onMentor={handleRequestMentor}
        onConvertToExploration={handleConvert}
        onAdminApprove={handleOverride}
        userRole="admin"
      />
    </div>
  );
}
```

### Example 3: Learning Budget Widget

```tsx
import { LearningBudgetTracker } from './components/taskTypes';

function OrderTimeline({ order }) {
  return (
    <div>
      {/* Timeline content */}
      
      <LearningBudgetTracker
        order={order}
        showDetails={true}
      />
    </div>
  );
}
```

### Example 4: Risk Panel

```tsx
import { RiskEscalationPanel } from './components/taskTypes';
import { assessTaskRisk } from './utils/taskTypeSystem';

function TaskCard({ task }) {
  const risk = assessTaskRisk(task);
  
  return (
    <div>
      {/* Task card content */}
      
      {risk.shouldEscalate && (
        <RiskEscalationPanel
          task={task}
          onEscalate={handleEscalation}
          onDismiss={handleDismiss}
        />
      )}
    </div>
  );
}
```

---

## Testing Checklist

### Competency Gating
- [ ] Create task with high skill requirements
- [ ] Assign to talent with lower skills
- [ ] Verify mismatch flow triggers
- [ ] Test SWAP option (shows alternatives)
- [ ] Test MENTOR option (suggests seniors)
- [ ] Test OVERRIDE (admin approval)

### Exploration Tasks
- [ ] Create exploration task with timebox
- [ ] Start task, let timebox expire
- [ ] Verify outcome form is required
- [ ] Submit outcome (DECISION/RECOMMENDATION/POC)
- [ ] Verify Knowledge Card created
- [ ] Check learning budget updated

### Risk Escalation
- [ ] Create production task with estimates
- [ ] Progress to 70% time, 50% progress
- [ ] Verify AT_RISK auto-flag
- [ ] Open recovery form
- [ ] Select action (TIMEBOX/SWAP/MENTOR/SCOPE_CUT)
- [ ] Submit with reason
- [ ] Verify audit log entry

### Learning Budget
- [ ] Set order with 10% learning budget
- [ ] Add exploration tasks
- [ ] Track hours (mock time logs)
- [ ] Exceed budget
- [ ] Verify warning shown
- [ ] Test decision flow options

### Talent Metrics
- [ ] Complete several tasks (on-time, late, rework)
- [ ] View metrics dashboard (admin)
- [ ] Verify speed metrics (cycle time, on-time rate)
- [ ] Verify quality metrics (rework rate)
- [ ] Verify autonomy metrics (help requests, escalation time)
- [ ] Check client simplified view

---

## Troubleshooting

### "Mismatch flow not triggering"
- Check task has `requiredSkills` defined
- Check talent has `skillsExtended` map populated
- Verify threshold (default 75%)
- Check for critical gaps (2+ levels)

### "Risk not escalating"
- Verify task has `startedAt` timestamp
- Check `estimatedLikelyHours` is set
- Ensure `progressPercent` is updated
- Review `riskStatus` field

### "Learning budget not calculating"
- Check order has `learningBudgetPercent` set
- Verify tasks have `estimatedLikelyHours`
- Ensure exploration tasks have `taskType='EXPLORATION'`
- Check `learningSpentHours` is being summed

### "Knowledge cards not showing"
- Verify cards have required fields (title, summary, createdAt)
- Check search/filter logic
- Ensure tags are strings array
- Verify relatedSkillKeys matches talent skills

---

## Support

For technical questions:
- Check `/docs/TASK_TYPE_SYSTEM.md` for full documentation
- Review component source code in `/components/taskTypes/`
- Test utility functions in `/utils/taskTypeSystem.ts`

For feature requests or bugs:
- Document the use case
- Provide example data
- Include expected vs actual behavior
