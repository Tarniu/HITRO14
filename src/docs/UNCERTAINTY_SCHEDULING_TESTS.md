# Uncertainty-Aware Scheduling - Test Cases

## Test Case Categories

1. Risk Detection
2. Progress Tracking
3. Forecasting
4. Blocking/Unblocking
5. Time Logging
6. Checkpoints
7. Recovery Options
8. UI Components

---

## 1. Risk Detection Tests

### Test 1.1: AT_RISK - Low Progress for Time Elapsed (60% threshold)

**Setup:**
```typescript
const task = {
  id: 'task1',
  status: 'IN_PROGRESS',
  startedAt: '2025-12-10T09:00:00Z',  // Started Monday 9am
  scheduledEnd: '2025-12-12T17:00:00Z', // Due Wednesday 5pm (2.33 days = 56h)
  progressPercent: 20,
  estimatedLikelyHours: 12,
};

// Current time: Tuesday 5pm (32 hours later = 57% of time)
const now = new Date('2025-12-11T17:00:00Z');
```

**Expected:**
- Risk status: `AT_RISK`
- Reason: 60% time elapsed but only 20% progress (should be ~30%)

**Verification:**
```typescript
const riskStatus = detectTaskRiskStatus(task);
expect(riskStatus).toBe('AT_RISK');
```

### Test 1.2: AT_RISK - Missed Checkpoint

**Setup:**
```typescript
const task = {
  id: 'task2',
  status: 'IN_PROGRESS',
  progressPercent: 25,
  checkpoints: [
    {
      id: 'cp1',
      name: 'Rough Cut',
      targetPercent: 30,
      dueAt: '2025-12-10T17:00:00Z',
      reachedAt: null, // Not reached
    },
  ],
};

// Current time: Dec 11 (past checkpoint deadline)
const now = new Date('2025-12-11T10:00:00Z');
```

**Expected:**
- Risk status: `AT_RISK`
- Reason: Checkpoint overdue

### Test 1.3: ON_TRACK - Good Progress

**Setup:**
```typescript
const task = {
  id: 'task3',
  status: 'IN_PROGRESS',
  startedAt: '2025-12-10T09:00:00Z',
  scheduledEnd: '2025-12-12T17:00:00Z',
  progressPercent: 50,
  lastProgressAt: '2025-12-11T16:00:00Z', // Recent activity
};

// Current time: Dec 11 5pm (50% time, 50% progress)
const now = new Date('2025-12-11T17:00:00Z');
```

**Expected:**
- Risk status: `ON_TRACK`
- Reason: Progress matches time elapsed

### Test 1.4: BLOCKED - With Reason

**Setup:**
```typescript
const task = {
  id: 'task4',
  status: 'BLOCKED',
  blockedReason: 'AWAITING_CLIENT_FEEDBACK',
  blockedAt: '2025-12-10T14:00:00Z',
  progressPercent: 40,
};
```

**Expected:**
- Risk status: `BLOCKED`
- Has active blocker: `true`

### Test 1.5: DELAYED - Past Deadline

**Setup:**
```typescript
const task = {
  id: 'task5',
  status: 'IN_PROGRESS',
  scheduledEnd: '2025-12-10T17:00:00Z',
  progressPercent: 80,
};

// Current time: Dec 12 (past deadline)
const now = new Date('2025-12-12T10:00:00Z');
```

**Expected:**
- Risk status: `DELAYED`
- Reason: Past scheduledEnd date

### Test 1.6: No Activity Detection

**Setup:**
```typescript
const task = {
  id: 'task6',
  status: 'IN_PROGRESS',
  lastProgressAt: '2025-12-10T09:00:00Z',
  progressPercent: 30,
};

// Current time: Dec 11 3pm (30 hours later, weekday)
const now = new Date('2025-12-11T15:00:00Z');
```

**Expected:**
- Risk status: `AT_RISK`
- Reason: No activity for >24 hours on weekday

---

## 2. Progress Tracking Tests

### Test 2.1: Start Time Log

**Action:**
```typescript
const timeLog = startTimeLog('task1', 'talent1', 'John Doe');
```

**Expected:**
```typescript
expect(timeLog).toMatchObject({
  userId: 'talent1',
  userName: 'John Doe',
  startTime: expect.any(String), // ISO timestamp
  endTime: undefined,
  durationMinutes: undefined,
});
```

### Test 2.2: Stop Time Log

**Setup:**
```typescript
const activeLog = {
  id: 'log1',
  userId: 'talent1',
  userName: 'John Doe',
  startTime: '2025-12-10T09:00:00Z',
  createdAt: '2025-12-10T09:00:00Z',
};

// Stop 2 hours later
const now = new Date('2025-12-10T11:00:00Z');
const stoppedLog = stopTimeLog(activeLog);
```

**Expected:**
```typescript
expect(stoppedLog).toMatchObject({
  endTime: expect.any(String),
  durationMinutes: 120,
});
```

### Test 2.3: Calculate Total Time Logged

**Setup:**
```typescript
const task = {
  timeLogs: [
    { durationMinutes: 120 }, // 2h
    { durationMinutes: 90 },  // 1.5h
    { durationMinutes: 60 },  // 1h
  ],
};

const total = calculateTotalTimeLogged(task);
```

**Expected:**
```typescript
expect(total).toBe(270); // 4.5 hours = 270 minutes
```

### Test 2.4: Update Progress

**Action:**
```typescript
const task = { progressPercent: 30 };
const updated = updateTaskProgress(task, 45);
```

**Expected:**
```typescript
expect(updated.progressPercent).toBe(45);
expect(updated.lastProgressAt).toBeDefined();
```

### Test 2.5: Velocity Calculation

**Setup:**
```typescript
const task = {
  startedAt: '2025-12-10T09:00:00Z',
  progressPercent: 40,
};

// Current time: 4 hours later
const now = new Date('2025-12-10T13:00:00Z');
const velocity = calculateVelocity(task);
```

**Expected:**
```typescript
expect(velocity).toBe(10); // 40% / 4h = 10% per hour
```

---

## 3. Forecasting Tests

### Test 3.1: PERT Calculation

**Input:**
```typescript
const min = 6;
const likely = 8;
const max = 12;
const expected = calculateExpectedDuration(min, likely, max);
```

**Expected:**
```typescript
// (6 + 4×8 + 12) / 6 = (6 + 32 + 12) / 6 = 50/6 = 8.33
expect(expected).toBeCloseTo(8.33, 2);
```

### Test 3.2: P80 Calculation

**Input:**
```typescript
const min = 6;
const likely = 8;
const max = 12;
const confidence = 80; // 80% confidence

const p80 = calculateP80Duration(min, likely, max, confidence);
```

**Expected:**
```typescript
// Expected = 8.33
// P80 = 8.33 + (12 - 8.33) × (1 - 0.8) = 8.33 + 3.67 × 0.2 = 9.06
expect(p80).toBeCloseTo(9.06, 2);
```

### Test 3.3: Reforecast Task End

**Setup:**
```typescript
const task = {
  startedAt: '2025-12-10T09:00:00Z',
  progressPercent: 40,
  scheduledEnd: '2025-12-12T17:00:00Z',
};

// Current time: 4 hours later (velocity = 10% per hour)
const now = new Date('2025-12-10T13:00:00Z');
const forecastedEnd = reforecastTaskEnd(task);
```

**Expected:**
```typescript
// Remaining: 60%, Velocity: 10%/h → Need 6 more hours
// Forecasted: Now + 6h = Dec 10, 7pm
expect(new Date(forecastedEnd).getHours()).toBe(19);
```

### Test 3.4: Order Delivery Forecast

**Setup:**
```typescript
const tasks = [
  { 
    scheduledEnd: '2025-12-15T17:00:00Z',
    status: 'DONE',
  },
  { 
    scheduledEnd: '2025-12-18T17:00:00Z',
    status: 'IN_PROGRESS',
    riskStatus: 'AT_RISK',
    forecastedEndAt: '2025-12-19T17:00:00Z',
  },
  { 
    scheduledEnd: '2025-12-20T17:00:00Z',
    status: 'PLANNED',
  },
];

const forecast = reforecastOrderDelivery(tasks);
```

**Expected:**
```typescript
expect(forecast.expectedDelivery).toBe('2025-12-20T17:00:00Z');
expect(forecast.confidenceLevel).toBeLessThan(80); // Reduced due to at-risk task
```

---

## 4. Blocking/Unblocking Tests

### Test 4.1: Block Task

**Action:**
```typescript
const task = { status: 'IN_PROGRESS' };
const blocked = blockTask(task, 'AWAITING_CLIENT_FEEDBACK');
```

**Expected:**
```typescript
expect(blocked).toMatchObject({
  status: 'BLOCKED',
  blockedReason: 'AWAITING_CLIENT_FEEDBACK',
  blockedAt: expect.any(String),
});
```

### Test 4.2: Unblock Task

**Setup:**
```typescript
const task = {
  status: 'BLOCKED',
  blockedReason: 'AWAITING_ASSETS',
  blockedAt: '2025-12-10T14:00:00Z',
};

const unblocked = unblockTask(task);
```

**Expected:**
```typescript
expect(unblocked).toMatchObject({
  status: 'IN_PROGRESS',
  blockedReason: undefined,
  unblockedAt: expect.any(String),
});
```

### Test 4.3: Calculate Blocked Duration

**Setup:**
```typescript
const task = {
  blockedAt: '2025-12-10T09:00:00Z',
  unblockedAt: '2025-12-10T15:00:00Z', // 6 hours later
};

const duration = calculateBlockedDuration(task);
```

**Expected:**
```typescript
expect(duration).toBe(6); // 6 hours
```

---

## 5. Checkpoints Tests

### Test 5.1: Create Default Checkpoints (Edit)

**Action:**
```typescript
const checkpoints = createDefaultCheckpoints('edit');
```

**Expected:**
```typescript
expect(checkpoints).toHaveLength(3);
expect(checkpoints[0]).toMatchObject({
  name: 'Rough Cut',
  targetPercent: 30,
});
expect(checkpoints[1]).toMatchObject({
  name: 'Fine Cut',
  targetPercent: 70,
});
```

### Test 5.2: Reach Checkpoint

**Action:**
```typescript
const checkpoint = {
  id: 'cp1',
  name: 'Rough Cut',
  targetPercent: 30,
};

const reached = reachCheckpoint(checkpoint);
```

**Expected:**
```typescript
expect(reached.reachedAt).toBeDefined();
```

### Test 5.3: Check Overdue Checkpoint

**Setup:**
```typescript
const checkpoint = {
  dueAt: '2025-12-10T17:00:00Z',
  reachedAt: null,
};

// Current time: Dec 11
const now = new Date('2025-12-11T10:00:00Z');
const overdue = isCheckpointOverdue(checkpoint);
```

**Expected:**
```typescript
expect(overdue).toBe(true);
```

### Test 5.4: Get Next Checkpoint

**Setup:**
```typescript
const task = {
  checkpoints: [
    { targetPercent: 30, reachedAt: '2025-12-10' },
    { targetPercent: 70, reachedAt: null },
    { targetPercent: 90, reachedAt: null },
  ],
};

const next = getNextCheckpoint(task);
```

**Expected:**
```typescript
expect(next.targetPercent).toBe(70);
```

---

## 6. Recovery Options Tests

### Test 6.1: Generate Options for Complex Task

**Setup:**
```typescript
const task = {
  id: 'task1',
  complexityTags: ['high-creative'],
  skillRequirementLevel: 4,
  type: 'edit',
};

const options = generateRecoveryOptions(task);
```

**Expected:**
```typescript
expect(options).toContainEqual(
  expect.objectContaining({ type: 'REDUCE_SCOPE' })
);
expect(options).toContainEqual(
  expect.objectContaining({ type: 'ADD_MENTOR' })
);
expect(options).toContainEqual(
  expect.objectContaining({ type: 'ADD_TALENT' })
);
expect(options).toContainEqual(
  expect.objectContaining({ type: 'EXTEND_DEADLINE' })
);
```

### Test 6.2: Client Recovery Options (Simplified)

**Setup:**
```typescript
const task = {
  id: 'task2',
  riskStatus: 'AT_RISK',
};

const options = generateClientRecoveryOptions(task);
```

**Expected:**
```typescript
expect(options).toHaveLength(2);
expect(options[0].type).toBe('EXTEND_DEADLINE'); // Wait
expect(options[1].type).toBe('UPGRADE_RUSH'); // Rush mode
```

---

## 7. Risk Drivers Tests

### Test 7.1: Identify Client Delay Driver

**Setup:**
```typescript
const task = {
  id: 'task1',
  blockedReason: 'AWAITING_CLIENT_FEEDBACK',
  blockedAt: '2025-12-10T14:00:00Z',
};

const drivers = identifyRiskDrivers(task);
```

**Expected:**
```typescript
expect(drivers).toContainEqual(
  expect.objectContaining({
    type: 'CLIENT_DELAY',
    impact: 'HIGH',
  })
);
```

### Test 7.2: Identify Talent Uncertainty Driver

**Setup:**
```typescript
const task = {
  id: 'task2',
  confidenceScore: 40, // Low confidence
};

const drivers = identifyRiskDrivers(task);
```

**Expected:**
```typescript
expect(drivers).toContainEqual(
  expect.objectContaining({
    type: 'TALENT_UNCERTAINTY',
    impact: 'MEDIUM',
  })
);
```

### Test 7.3: Aggregate Risk Drivers

**Setup:**
```typescript
const tasks = [
  { blockedReason: 'AWAITING_ASSETS' },
  { blockedReason: 'AWAITING_ASSETS' }, // Duplicate
  { confidenceScore: 30 },
];

const drivers = aggregateRiskDrivers(tasks);
```

**Expected:**
```typescript
// Should deduplicate
expect(drivers.length).toBeLessThan(3);
```

---

## 8. Estimate Accuracy Tests

### Test 8.1: Calculate Accuracy (On Target)

**Setup:**
```typescript
const task = {
  estimatedLikelyHours: 8,
  actualDurationHours: 8,
};

const accuracy = calculateEstimateAccuracy(task);
```

**Expected:**
```typescript
expect(accuracy).toBe(100); // Perfect estimate
```

### Test 8.2: Calculate Accuracy (Over Estimate)

**Setup:**
```typescript
const task = {
  estimatedLikelyHours: 8,
  actualDurationHours: 12, // 50% over
};

const accuracy = calculateEstimateAccuracy(task);
```

**Expected:**
```typescript
expect(accuracy).toBe(50); // 50% accuracy
```

### Test 8.3: Learn from Completed Tasks

**Setup:**
```typescript
const completedTasks = [
  { 
    type: 'edit',
    estimatedLikelyHours: 8,
    actualDurationHours: 10,
    estimateAccuracy: 80,
  },
  { 
    type: 'edit',
    estimatedLikelyHours: 10,
    actualDurationHours: 12,
    estimateAccuracy: 83,
  },
];

const learning = learnFromCompletedTasks(completedTasks, 'edit');
```

**Expected:**
```typescript
expect(learning.averageAccuracy).toBeCloseTo(81.5, 1);
expect(learning.suggestedAdjustmentFactor).toBeGreaterThan(1.0); // Tasks tend to take longer
expect(learning.recommendedConfidence).toBeGreaterThan(0);
```

---

## Integration Test Scenarios

### Scenario 1: Complete Task Lifecycle with Risk

**Steps:**
1. Create task with estimates (8-12-16h, 70% confidence)
2. Start work (time log)
3. Update progress to 20% after 8 hours → Triggers AT_RISK
4. Admin reviews, adds mentor
5. Progress accelerates to 60%
6. Reach first checkpoint (30%)
7. Complete task, log final time (14h actual)
8. System calculates accuracy (14h vs 12h expected = 85% accuracy)

**Assertions:**
- Risk status changes: ON_TRACK → AT_RISK → ON_TRACK
- Time logged matches duration
- Checkpoints marked correctly
- Estimate accuracy calculated
- Forecast updated throughout

### Scenario 2: Client Blocking Cascade

**Steps:**
1. Task "Edit v1" needs client review
2. Client doesn't respond for 48h
3. Talent marks as BLOCKED (AWAITING_CLIENT_FEEDBACK)
4. System creates risk driver (CLIENT_DELAY, HIGH impact)
5. Dependent tasks reforecasted +2 days
6. Client sees alert: "Your input needed"
7. Client provides feedback
8. Talent unblocks task
9. Forecast updates, removes delay

**Assertions:**
- Block recorded with timestamp
- Risk driver created
- All dependent tasks delayed
- Client alert shown
- Unblock clears blocker
- Forecast returns to original (if no other delays)

---

## Manual Testing Guide

### Test in Browser

1. **Create Test Order** with uncertainty-enabled tasks
2. **Login as Talent** → Open task detail
3. **Verify Timer:**
   - Click "Start" → Timer runs
   - Click "Stop" → Duration calculated
   - Refresh page → Time persisted
4. **Verify Progress:**
   - Move slider to 40%
   - Click "Update Progress"
   - Check velocity calculation appears
5. **Verify Checkpoints:**
   - Mark "Rough Cut" as reached
   - Verify progress auto-updates to 30%
6. **Verify Blocking:**
   - Click "Mark as Blocked"
   - Select "Awaiting Client Feedback"
   - Verify task shows as blocked
7. **Login as Client** → Open order timeline
8. **Verify Alert:**
   - See "Your Input Needed" alert
   - CTA button present
9. **Login as Admin** → Open risk dashboard
10. **Verify Risk Table:**
    - Blocked task appears
    - Click "Options" → Recovery modal shows
11. **Apply Recovery:**
    - Select "Extend Deadline"
    - Verify forecast updates

---

## Performance Tests

### Test P1: Large Task List (1000+ tasks)

**Setup:** Generate 1000 tasks with mixed statuses

**Measure:**
- Time to calculate all risk statuses: <100ms
- Time to generate forecast: <200ms
- Time to render risk dashboard: <500ms

### Test P2: Frequent Progress Updates

**Setup:** Update progress every 10 seconds for 5 minutes

**Measure:**
- No memory leaks
- UI remains responsive
- Forecast recalculates efficiently

---

**Last Updated:** December 2025  
**Version:** 1.0
