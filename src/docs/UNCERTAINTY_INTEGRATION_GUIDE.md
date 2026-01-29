# Uncertainty-Aware Scheduling - Integration Guide

## Quick Start

This guide shows how to integrate uncertainty-aware scheduling components into existing HITRO dashboards.

## Components Overview

### For Talent

1. **TaskDetailView** - Full task detail with timer, progress, checkpoints
2. **TalentRiskTasksWidget** - Summary of tasks needing attention
3. **TaskQuickActions** - Quick timer/progress controls

### For Client

1. **OrderTimelineView** - Full timeline with forecast
2. **OrderTimelineWidget** - Compact timeline widget
3. **ForecastSummaryCard** - Delivery forecast card

### For Admin/PM

1. **RiskDashboard** - Full risk management dashboard
2. **AdminRiskOverview** - Summary widget
3. **RecoveryOptionsModal** - Solutions for at-risk tasks

## Integration Examples

### 1. TalentDashboard Integration

Add risk widget to talent dashboard:

```typescript
import { TalentRiskTasksWidget } from './components/talent/TalentRiskTasksWidget';
import { TaskDetailView } from './components/task-detail/TaskDetailView';

function TalentDashboard({ user }: { user: User }) {
  const [selectedTask, setSelectedTask] = useState<OrderTask | null>(null);
  const myTasks = getAllTasksForTalent(user.id);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Risk Widget */}
      <div className="md:col-span-1">
        <TalentRiskTasksWidget
          tasks={myTasks}
          onTaskClick={setSelectedTask}
        />
      </div>

      {/* Other widgets... */}
      
      {/* Task Detail Modal */}
      {selectedTask && (
        <Modal onClose={() => setSelectedTask(null)}>
          <TaskDetailView
            task={selectedTask}
            user={user}
            onTaskUpdate={(updated) => {
              // Update task in state
              updateTask(updated);
            }}
          />
        </Modal>
      )}
    </div>
  );
}
```

### 2. ClientDashboard Integration

Add timeline widget to client order view:

```typescript
import { OrderTimelineWidget } from './components/client/OrderTimelineWidget';
import { OrderTimelineView } from './components/order-timeline/OrderTimelineView';

function ClientOrderView({ order, tasks }: { order: Order; tasks: OrderTask[] }) {
  const [showFullTimeline, setShowFullTimeline] = useState(false);

  return (
    <div>
      {/* Compact widget in sidebar */}
      <div className="md:w-80">
        <OrderTimelineWidget
          order={order}
          tasks={tasks}
          onViewDetails={() => setShowFullTimeline(true)}
        />
      </div>

      {/* Full timeline modal */}
      {showFullTimeline && (
        <Modal onClose={() => setShowFullTimeline(false)}>
          <OrderTimelineView
            order={order}
            tasks={tasks}
          />
        </Modal>
      )}
    </div>
  );
}
```

### 3. AdminDashboard Integration

Add risk overview to admin dashboard:

```typescript
import { AdminRiskOverview } from './components/admin/AdminRiskOverview';
import { RiskDashboard } from './components/risk-dashboard/RiskDashboard';

function AdminDashboard() {
  const [showRiskDashboard, setShowRiskDashboard] = useState(false);
  const { orders, getAllTasks } = useOrders();
  const allTasks = getAllTasks();

  if (showRiskDashboard) {
    return (
      <RiskDashboard
        orders={orders}
        allTasks={allTasks}
        onTaskAction={(taskId, action) => {
          // Handle recovery action
          handleRecoveryAction(taskId, action);
        }}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Risk Overview Widget */}
      <AdminRiskOverview
        allOrders={orders}
        allTasks={allTasks}
        onViewRiskDashboard={() => setShowRiskDashboard(true)}
      />
      
      {/* Other admin widgets... */}
    </div>
  );
}
```

## Using Custom Hooks

### useTaskRisk Hook

Get risk analysis for a task:

```typescript
import { useTaskRisk } from '../hooks/useTaskRisk';

function MyTaskComponent({ task }: { task: OrderTask }) {
  const {
    riskStatus,
    needsAttention,
    riskDrivers,
    recoveryOptions,
    velocity,
    estimatedCompletion,
  } = useTaskRisk(task);

  return (
    <div>
      {needsAttention && (
        <Alert type={riskStatus === 'BLOCKED' ? 'error' : 'warning'}>
          Task needs attention: {riskStatus}
        </Alert>
      )}
      
      {velocity && (
        <div>Current velocity: {velocity.toFixed(1)}% per hour</div>
      )}
      
      {recoveryOptions.length > 0 && (
        <div>
          <h4>Suggested actions:</h4>
          <ul>
            {recoveryOptions.map(option => (
              <li key={option.id}>{option.title}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
```

### useTaskProgress Hook

Manage task progress and time logging:

```typescript
import { useTaskProgress } from '../hooks/useTaskProgress';

function TaskProgressControl({ task, user, onUpdate }: Props) {
  const {
    isTimerRunning,
    formattedTotalTime,
    toggleTimer,
    updateProgress,
    markCheckpointReached,
  } = useTaskProgress(task, user.id, user.name, onUpdate);

  return (
    <div>
      {/* Timer */}
      <button onClick={toggleTimer}>
        {isTimerRunning ? `Stop (${formattedTotalTime})` : 'Start Timer'}
      </button>

      {/* Progress slider */}
      <input
        type="range"
        min="0"
        max="100"
        value={task.progressPercent || 0}
        onChange={(e) => updateProgress(Number(e.target.value))}
      />

      {/* Checkpoints */}
      {task.checkpoints?.map(cp => (
        <button
          key={cp.id}
          onClick={() => markCheckpointReached(cp)}
          disabled={!!cp.reachedAt}
        >
          {cp.name} - {cp.targetPercent}%
        </button>
      ))}
    </div>
  );
}
```

### useOrderForecast Hook

Get order-level forecast and metrics:

```typescript
import { useOrderForecast } from '../hooks/useOrderForecast';

function OrderForecastWidget({ order, tasks }: Props) {
  const {
    forecastSummary,
    timelinePhases,
    healthStatus,
    overallProgress,
    needsClientAction,
    daysUntilDelivery,
  } = useOrderForecast(order, tasks);

  if (!forecastSummary) return <div>Loading...</div>;

  return (
    <div>
      <h3>Delivery Forecast</h3>
      
      {/* Expected delivery */}
      <div>
        Expected: {new Date(forecastSummary.expectedDelivery).toLocaleDateString()}
        {daysUntilDelivery && ` (in ${daysUntilDelivery} days)`}
      </div>

      {/* Overall progress */}
      <ProgressBar value={overallProgress} status={healthStatus} />

      {/* Client action alert */}
      {needsClientAction && (
        <Alert type="info">
          Your input is needed on some tasks
        </Alert>
      )}

      {/* Timeline phases */}
      <div>
        {timelinePhases.map(phase => (
          <PhaseCard key={phase.name} phase={phase} />
        ))}
      </div>
    </div>
  );
}
```

## Automatic Risk Notifications

Enable automatic notifications for at-risk tasks:

```typescript
import { checkTasksForRiskNotifications } from '../services/riskNotificationService';
import { useEffect } from 'react';

function TalentDashboard({ user }: { user: User }) {
  const myTasks = getAllTasksForTalent(user.id);

  // Check for risk notifications every minute
  useEffect(() => {
    const interval = setInterval(() => {
      checkTasksForRiskNotifications(myTasks, user);
    }, 60000); // Every 60 seconds

    return () => clearInterval(interval);
  }, [myTasks, user]);

  // ... rest of component
}
```

## Adding Uncertainty to New Tasks

When creating new tasks, add uncertainty estimates:

```typescript
import { estimateTaskUncertainty } from '../data/uncertaintyTaskExamples';

function createNewTask(taskType: string): OrderTask {
  const baseTask = {
    id: generateId(),
    name: 'New Task',
    type: taskType,
    // ... other required fields
  };

  // Add uncertainty estimates
  const uncertainty = estimateTaskUncertainty(taskType);

  return {
    ...baseTask,
    ...uncertainty,
    progressPercent: 0,
    riskStatus: 'ON_TRACK',
  };
}
```

Or use predefined templates:

```typescript
import { 
  addUncertaintyToTask,
  exampleEditV1,
} from '../data/uncertaintyTaskExamples';

const editTask = {
  id: 'task1',
  name: 'Edit v1',
  type: 'edit',
  // ... other fields
};

// Add uncertainty from template
const taskWithUncertainty = addUncertaintyToTask(editTask, 'editV1');

// Or merge directly
const taskWithUncertainty2 = {
  ...editTask,
  ...exampleEditV1,
};
```

## Handling Recovery Actions

When user selects a recovery option:

```typescript
function handleRecoveryAction(
  taskId: string,
  actionType: RecoveryOption['type']
) {
  const task = getTaskById(taskId);
  
  switch (actionType) {
    case 'REDUCE_SCOPE':
      // Update task to reduce complexity
      updateTask({
        ...task,
        complexityTags: task.complexityTags?.filter(t => t !== 'high-creative'),
        estimatedMaxHours: task.estimatedMaxHours ? task.estimatedMaxHours * 0.8 : undefined,
      });
      toast.success('Scope reduced - estimate updated');
      break;

    case 'ADD_MENTOR':
      // Assign mentor to task
      assignMentor(taskId);
      toast.success('Senior support requested');
      break;

    case 'EXTEND_DEADLINE':
      // Push deadline by 2 days
      const newDeadline = new Date(task.scheduledEnd);
      newDeadline.setDate(newDeadline.getDate() + 2);
      updateTask({
        ...task,
        scheduledEnd: newDeadline.toISOString(),
      });
      toast.success('Deadline extended by 2 days');
      break;

    case 'UPGRADE_RUSH':
      // Add rush fee and resources
      addRushMode(taskId);
      toast.success('Rush mode activated');
      break;
  }
}
```

## Reforecasting After Changes

Trigger reforecast when tasks are updated:

```typescript
import { generateForecastSummary } from '../services/riskManagementService';

function updateTaskAndReforecast(
  orderId: string,
  updatedTask: OrderTask
) {
  // Update task
  updateTask(updatedTask);

  // Get all tasks for order
  const orderTasks = getTasksByOrderId(orderId);

  // Regenerate forecast
  const newForecast = generateForecastSummary(orderTasks);

  // Update order with new forecast
  updateOrder(orderId, {
    forecastSummary: newForecast,
  });

  // Notify if delivery date changed significantly
  const order = getOrderById(orderId);
  if (order.expectedDeliveryDate !== newForecast.expectedDelivery) {
    const daysDiff = Math.abs(
      (new Date(newForecast.expectedDelivery).getTime() - 
       new Date(order.expectedDeliveryDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysDiff >= 1) {
      toast.warning(`Delivery forecast updated: ${daysDiff} day shift`);
    }
  }
}
```

## Best Practices

### 1. Update Progress Regularly

Encourage talents to update progress at least daily:

```typescript
// Add reminder if no progress update in 24h
useEffect(() => {
  const task = getCurrentTask();
  if (!task.lastProgressAt) return;
  
  const hoursSinceUpdate = 
    (Date.now() - new Date(task.lastProgressAt).getTime()) / (1000 * 60 * 60);
  
  if (hoursSinceUpdate > 24) {
    toast.info('Reminder: Update your task progress');
  }
}, []);
```

### 2. Validate Estimates

Before saving, validate that min < likely < max:

```typescript
function validateTaskEstimates(task: OrderTask): boolean {
  if (!task.estimatedMinHours || !task.estimatedLikelyHours || !task.estimatedMaxHours) {
    return true; // Optional fields
  }

  if (task.estimatedMinHours >= task.estimatedLikelyHours) {
    toast.error('Minimum estimate must be less than likely estimate');
    return false;
  }

  if (task.estimatedLikelyHours >= task.estimatedMaxHours) {
    toast.error('Likely estimate must be less than maximum estimate');
    return false;
  }

  return true;
}
```

### 3. Learn from Completed Tasks

When task completes, calculate accuracy:

```typescript
import { calculateEstimateAccuracy } from '../services/riskManagementService';

function completeTask(task: OrderTask) {
  const accuracy = calculateEstimateAccuracy(task);
  
  const completedTask = {
    ...task,
    status: 'DONE',
    completedAt: new Date().toISOString(),
    estimateAccuracy: accuracy,
  };

  updateTask(completedTask);

  // Show feedback to talent
  if (accuracy && accuracy >= 80) {
    toast.success(`Great estimation! ${accuracy.toFixed(0)}% accurate`);
  } else if (accuracy && accuracy < 60) {
    toast.info(`Consider adjusting estimates for similar tasks (${accuracy.toFixed(0)}% accurate)`);
  }
}
```

## Troubleshooting

### Q: Risk status not updating

**A:** Make sure you're calling `detectTaskRiskStatus()` after any task update. The status is calculated, not stored.

```typescript
// ❌ Don't store risk status directly
task.riskStatus = 'AT_RISK';

// ✓ Calculate on demand
const riskStatus = detectTaskRiskStatus(task);
```

### Q: Forecast not changing

**A:** Ensure you're regenerating forecast after task updates:

```typescript
// After updating task
const newForecast = generateForecastSummary(orderTasks);
```

### Q: Timer not persisting

**A:** Make sure time logs are saved to task state:

```typescript
onTaskUpdate({
  ...task,
  timeLogs: [...task.timeLogs, newLog],
});
```

---

**Last Updated:** December 2025  
**Version:** 1.0
