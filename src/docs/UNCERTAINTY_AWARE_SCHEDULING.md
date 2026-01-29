# Uncertainty-Aware Scheduling System

## Overview

HITRO's Uncertainty-Aware Scheduling system provides realistic project timeline forecasting by acknowledging and managing uncertainty in task estimates. Instead of pretending every estimate is certain, the system tracks confidence levels, monitors progress actively, and adjusts forecasts based on real-time data.

## Key Principles

### 1. **Embrace Uncertainty**
- Accept that not all tasks can be estimated with the same confidence
- Use ranges (min/likely/max) instead of single-point estimates
- Track confidence scores to quantify uncertainty

### 2. **Active Monitoring**
- Track actual progress, not just status updates
- Detect risk early through automated checks
- Update forecasts continuously based on real data

### 3. **Transparent Communication**
- Show clients realistic delivery windows
- Explain what's causing delays or uncertainty
- Provide actionable recovery options when issues arise

## Core Components

### Task Estimation Model

Every task can have uncertainty-aware estimates:

```typescript
{
  estimatedMinHours: 8,       // Optimistic scenario
  estimatedLikelyHours: 12,   // Most likely scenario
  estimatedMaxHours: 20,      // Pessimistic scenario
  confidenceScore: 70,        // 0-100, how confident we are
  complexityTags: ['high-creative', 'client-dependent'],
  skillRequirementLevel: 4    // 1-5, required skill level
}
```

**PERT Calculation:**
```
Expected Duration = (Min + 4×Likely + Max) / 6
P80 Duration = Expected + (Max - Expected) × (1 - Confidence)
Risk Window = P80 - Expected
```

### Risk Detection

Tasks are automatically classified into risk statuses:

| Status | Condition | Meaning |
|--------|-----------|---------|
| `ON_TRACK` | Normal progress | Everything going as planned |
| `AT_RISK` | Low progress for time elapsed | Behind schedule but not blocked |
| `BLOCKED` | Explicitly marked blocked | Cannot proceed due to dependency |
| `DELAYED` | Past deadline | Already overdue |

**Automatic AT_RISK Detection:**
- 60% time elapsed but <30% progress
- 80% time elapsed but <50% progress
- Missed checkpoint deadline
- No activity for 24+ hours on weekday

### Progress Tracking

Multiple ways to track progress:

1. **Manual Progress Updates**
   - Talent updates percentage (0-100%)
   - System records timestamp for velocity calculation

2. **Checkpoints**
   - Predefined milestones within task
   - Example: "Rough Cut" (30%), "Fine Cut" (70%), "Export" (90%)
   - Can auto-update progress when reached

3. **Time Logging**
   - Start/stop timer for actual work time
   - Multiple sessions tracked
   - Used for estimate accuracy learning

### Blocked Reasons

When a task is blocked, talent must specify why:

- `AWAITING_CLIENT_FEEDBACK` - Waiting for client to provide feedback
- `AWAITING_ASSETS` - Missing required files/materials
- `AWAITING_DECISION` - Need client/admin decision
- `AWAITING_LICENSING` - Permission/license issues
- `TECHNICAL_ISSUES` - Technical problems
- `DEPENDENCY_BLOCKED` - Previous task not done
- `OTHER` - Other reason (with notes)

This creates clear accountability and helps identify bottlenecks.

### Forecasting & Reforecasting

**Initial Forecast:**
- Based on task estimates and dependencies
- Generates "Expected" and "P80" delivery dates
- P80 = 80% confidence delivery (includes risk buffer)

**Continuous Reforecast:**
- Updates when progress changes
- Calculates velocity (progress per hour)
- Projects new completion time: `RemainingPercent / Velocity`
- Propagates delays through dependency chain

**Confidence Level:**
- Starts with task confidence scores
- Decreases for each at-risk task (-5%)
- Decreases for each blocked task (-10%)
- Increases as tasks complete

### Risk Drivers

System identifies what's causing uncertainty:

- **CLIENT_DELAY** - Client not responding/providing inputs
- **ASSET_MISSING** - Missing files, materials, approvals
- **TALENT_UNCERTAINTY** - Low confidence in estimate
- **SCOPE_INCREASE** - Scope creep detected
- **TECHNICAL_CHALLENGE** - High complexity work

These appear in forecasts to explain timeline risks.

### Recovery Options

When tasks go at-risk, system suggests solutions:

**For Talent/Admin:**
- `REDUCE_SCOPE` - Simplify requirements
- `ADD_MENTOR` - Senior support/mentoring
- `ADD_TALENT` - Additional team member
- `EXTEND_DEADLINE` - Push deadline

**For Client:**
- `WAIT` - No cost, accept delay
- `UPGRADE_RUSH` - Pay extra for rush mode

Each option shows:
- Estimated cost (if any)
- Time saved
- Feasibility (HIGH/MEDIUM/LOW)

## UI Views

### 1. Task Detail View (Talent)

**Sections:**
- **Estimation** - Shows min/likely/max, expected duration, risk window
- **Timer** - Start/stop work timer, shows total time logged
- **Progress** - Slider + percentage, velocity indicator
- **Checkpoints** - Milestone tracking with due dates
- **Blocking** - Mark/unmark blocked with reason

**Features:**
- Real-time velocity calculation
- Estimated completion time projection
- "Request Help" button for mentoring

### 2. Order Timeline View (Client)

**Sections:**
- **Forecast Summary** - Expected vs P80 delivery, confidence level
- **Status Alerts** - Clear CTAs when action needed
- **Timeline Phases** - Prepro/Production/Post/Delivery with progress
- **Risk Drivers** - What's affecting timeline

**Client-Friendly Messaging:**
- ✅ "On track - delivery expected Dec 20"
- ⚠️ "At risk - we're working to stay on schedule"
- 🔴 "Your input needed - please review by Dec 15"

### 3. Risk Dashboard (Admin/PM)

**Features:**
- Summary cards (blocked/at-risk/delayed counts)
- Sortable table of risk tasks
- Quick actions per task
- Recovery options modal

**Quick Actions:**
- View task details
- Show recovery options
- Reassign talent
- Adjust scope
- Extend deadline

## Workflow Examples

### Example 1: Editing Task Going At-Risk

**Initial State:**
```
Task: "Edit v1"
Estimate: 8-12-16h (70% confidence)
Started: Monday 9am
Progress: 15%
Time elapsed: 8 hours (by Tuesday 5pm)
```

**Detection:**
- 60% of expected time (12h) = 7.2h elapsed ✓
- Progress only 15% (should be ~50%)
- **→ AUTO-FLAGGED AT_RISK**

**System Actions:**
1. Updates task `riskStatus = AT_RISK`
2. Generates risk driver: "Low progress for time spent"
3. Reforecasts completion: Expected +4 hours delay
4. Shows in Admin dashboard

**Admin Options:**
- Add mentor (Cost: 500 PLN, Time saved: 4h)
- Extend deadline (No cost, +8h deadline)
- Reduce scope (No cost, -6h work)

### Example 2: Client Blocking Post-Production

**Initial State:**
```
Task: "Edit v1 - Client Review"
Status: IN_PROGRESS
Owner: CLIENT
Due: Dec 18
```

**Event:** No client action for 48 hours

**System Actions:**
1. Talent marks task as BLOCKED
2. Reason: `AWAITING_CLIENT_FEEDBACK`
3. System logs `blockedAt` timestamp
4. Creates risk driver (type: CLIENT_DELAY, impact: HIGH)
5. Reforecasts all dependent tasks (+2 days)

**Client View:**
- Big alert: "Your Input Needed"
- CTA button: "Review Edit v1"
- Shows: "Blocking 3 downstream tasks"

**Resolution:**
- Client provides feedback
- Talent unblocks task
- System logs `unblockedAt`
- Forecast updates to remove delay

### Example 3: Learning from Completed Tasks

**Completion Data:**
```
Task: "Color Grading"
Estimated: 6-8-12h (80% confidence)
Actual: 10h (from time logs)
```

**Calculate Accuracy:**
```
Expected = (6 + 4×8 + 12) / 6 = 8.33h
Actual = 10h
Difference = 1.67h (20% over)
Accuracy = 80%
```

**Learning:**
- Store `estimateAccuracy = 80%`
- Next similar task: suggest adjustment factor 1.2×
- Recommend confidence: 75% (slightly lower due to variance)

## Implementation Guide

### Adding Uncertainty to Existing Task

```typescript
import { calculateRiskWindow } from './services/riskManagementService';

const task = {
  // ... existing fields
  estimatedMinHours: 6,
  estimatedLikelyHours: 8,
  estimatedMaxHours: 12,
  confidenceScore: 75,
  complexityTags: ['client-dependent'],
  skillRequirementLevel: 3,
};

const { expected, p80, riskWindow } = calculateRiskWindow(
  task.estimatedMinHours,
  task.estimatedLikelyHours,
  task.estimatedMaxHours,
  task.confidenceScore
);

console.log(`Expected: ${expected}h, P80: ${p80}h, Risk: +${riskWindow}h`);
```

### Detecting Risk Status

```typescript
import { detectTaskRiskStatus } from './services/riskManagementService';

const riskStatus = detectTaskRiskStatus(task);

if (riskStatus === 'AT_RISK') {
  // Show warning to PM
  // Generate recovery options
}
```

### Tracking Progress

```typescript
import { 
  startTimeLog, 
  stopTimeLog,
  updateTaskProgress 
} from './services/progressTrackingService';

// Start work
const newLog = startTimeLog(task.id, user.id, user.name);
const updatedTask = {
  ...task,
  timeLogs: [...task.timeLogs, newLog],
  status: 'IN_PROGRESS',
  startedAt: task.startedAt || new Date().toISOString(),
};

// Update progress
const taskWithProgress = updateTaskProgress(updatedTask, 45); // 45%

// Stop work
const activeLog = findActiveTimeLog(updatedTask, user.id);
const stoppedLog = stopTimeLog(activeLog);
```

### Generating Forecast

```typescript
import { generateForecastSummary } from './services/riskManagementService';

const forecast = generateForecastSummary(orderTasks);

console.log({
  expected: forecast.expectedDelivery,
  p80: forecast.p80Delivery,
  confidence: forecast.confidenceLevel,
  risks: forecast.riskDrivers.length,
});
```

## Testing Checklist

### AT_RISK Detection
- [ ] Task with 60% time, 20% progress → AT_RISK
- [ ] Task with 80% time, 40% progress → AT_RISK
- [ ] Task with missed checkpoint → AT_RISK
- [ ] Task with 24h no activity on weekday → AT_RISK
- [ ] Task with good progress → ON_TRACK

### BLOCKED Detection
- [ ] Task marked with blockedReason → BLOCKED
- [ ] Blocked task can be unblocked
- [ ] Blocked duration calculated correctly
- [ ] Blocked tasks trigger risk drivers

### DELAYED Detection
- [ ] Task past scheduledEnd → DELAYED
- [ ] Delayed task shows in risk dashboard
- [ ] Completed delayed task no longer shows

### Progress Tracking
- [ ] Start timer creates time log
- [ ] Stop timer calculates duration
- [ ] Multiple sessions accumulate correctly
- [ ] Progress update triggers lastProgressAt
- [ ] Velocity calculated from progress

### Checkpoints
- [ ] Reaching checkpoint updates progress
- [ ] Overdue checkpoint triggers AT_RISK
- [ ] Next checkpoint identified correctly
- [ ] Default checkpoints created for task types

### Forecasting
- [ ] PERT calculation correct (min/likely/max)
- [ ] P80 includes confidence adjustment
- [ ] Completed tasks increase confidence
- [ ] At-risk tasks decrease confidence
- [ ] Reforecast updates dependent tasks

### Recovery Options
- [ ] Blocked tasks generate relevant options
- [ ] High complexity tasks suggest mentoring
- [ ] Options show cost/time/feasibility
- [ ] Client options simplified (wait/rush)

### UI Components
- [ ] TaskDetailView shows estimates
- [ ] Timer works (start/stop)
- [ ] Progress slider updates
- [ ] Checkpoints can be marked
- [ ] Block modal has all reasons
- [ ] OrderTimelineView shows phases
- [ ] Client alerts have clear CTAs
- [ ] RiskDashboard filters correctly
- [ ] ForecastSummaryCard shows P80

## Best Practices

### For Estimating

**DO:**
- Use ranges for uncertain tasks
- Lower confidence for new/complex work
- Add complexity tags for context
- Review past similar tasks

**DON'T:**
- Use single-point estimates for complex work
- Claim 100% confidence unless trivial
- Ignore dependencies in estimates

### For Tracking

**DO:**
- Update progress regularly (daily)
- Log actual work time
- Mark checkpoints when reached
- Block immediately when stuck

**DON'T:**
- Let tasks sit without updates >24h
- Wait days to report blockers
- Fake progress to look good
- Ignore velocity warnings

### For Communication

**TO CLIENTS:**
- Show expected + buffered delivery
- Explain risks simply
- Give clear CTAs when blocked
- Celebrate when back on track

**TO TEAM:**
- Share full risk details
- Discuss recovery options
- Learn from estimate misses
- Adjust future estimates

## Configuration

### Risk Detection Thresholds

```typescript
// In riskManagementService.ts
const AT_RISK_THRESHOLDS = {
  timeElapsed60ProgressMin: 30,  // 60% time → need 30% progress
  timeElapsed80ProgressMin: 50,  // 80% time → need 50% progress
  inactivityHoursWeekday: 24,    // 24h no activity → at risk
};
```

### Default Checkpoints

Edit `createDefaultCheckpoints()` in `progressTrackingService.ts`:

```typescript
edit: [
  { name: 'Rough Cut', targetPercent: 30 },
  { name: 'Fine Cut', targetPercent: 70 },
  { name: 'Export Ready', targetPercent: 90 },
],
```

## Migration Guide

### Adding to Existing Orders

1. **Add estimates to task templates** in `/data/packageTasks.ts`
2. **Set confidence scores** based on task complexity
3. **Initialize risk status** to `ON_TRACK`
4. **Add checkpoints** for edit/color/sound tasks
5. **Enable time logging** in task detail views

### Backward Compatibility

Old tasks without uncertainty fields:
- Default to `durationEstimate` as `estimatedLikelyHours`
- Set confidence to 50% (medium uncertainty)
- Calculate min = 80% of likely, max = 150% of likely

## Future Enhancements

- **Machine learning** for estimate suggestions
- **Historical velocity** per talent
- **Seasonal patterns** (holidays, summer)
- **Client reliability scoring**
- **Automated risk alerts** (Slack, email)
- **Burndown charts** per task
- **Monte Carlo simulation** for complex projects

---

**Last Updated:** December 2025  
**Version:** 1.0  
**Maintainer:** HITRO Platform Team
