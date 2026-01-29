# Task Type System - Integration Examples

## 1. Adding to Admin Dashboard

```tsx
// AdminDashboard.tsx
import { TaskTypeDashboard } from './components/taskTypes';
import { useState } from 'react';

function AdminDashboard() {
  const [showTaskTypeSystem, setShowTaskTypeSystem] = useState(false);
  
  return (
    <div>
      {/* Existing admin tabs */}
      <Tabs>
        <Tab label="Orders">...</Tab>
        <Tab label="Talents">...</Tab>
        <Tab label="Analytics">...</Tab>
        <Tab 
          label="Task Management" 
          onClick={() => setShowTaskTypeSystem(true)}
        />
      </Tabs>

      {/* Task Type System Dashboard */}
      {showTaskTypeSystem && (
        <TaskTypeDashboard
          order={currentOrder}
          tasks={allTasks}
          talents={allTalents}
          userRole="admin"
          onTaskClick={(task) => {
            console.log('Open task detail:', task.id);
            // Navigate to task detail view
          }}
        />
      )}
    </div>
  );
}
```

## 2. Task Detail Modal with Competency Check

```tsx
// TaskDetailModal.tsx
import { CompetencyMatchPanel } from './components/taskTypes';
import { TaskTypeSelector } from './components/taskTypes';

function TaskDetailModal({ task, assignedTalent, onUpdate, onClose }) {
  const [editedTask, setEditedTask] = useState(task);
  
  return (
    <Modal onClose={onClose}>
      <h2>Task: {task.title}</h2>
      
      {/* Task Type Selector */}
      <TaskTypeSelector
        task={editedTask}
        onChange={(taskType) => {
          setEditedTask({ ...editedTask, taskType });
        }}
        disabled={task.status !== 'todo'}
      />

      {/* Competency Match Check */}
      {assignedTalent && (
        <CompetencyMatchPanel
          task={editedTask}
          talent={assignedTalent}
          onSwap={() => {
            // Open talent picker with better matches
            openTalentPicker(task);
          }}
          onMentor={() => {
            // Open mentor selection
            openMentorSelection(task);
          }}
          onConvertToExploration={() => {
            // Convert task
            setEditedTask({
              ...editedTask,
              taskType: 'EXPLORATION',
              timeboxHours: 8,
              researchQuestion: 'What approach should we use?'
            });
          }}
          onAdminApprove={() => {
            // Override mismatch
            confirmOverride(task, assignedTalent);
          }}
          userRole="admin"
        />
      )}
      
      {/* Save button */}
      <button onClick={() => onUpdate(editedTask)}>
        Save Changes
      </button>
    </Modal>
  );
}
```

## 3. Order Timeline with Learning Budget

```tsx
// OrderTimeline.tsx
import { LearningBudgetTracker } from './components/taskTypes';

function OrderTimeline({ order }) {
  return (
    <div>
      <h2>Project Timeline</h2>
      
      {/* Timeline gantt chart */}
      <GanttChart tasks={order.tasks} />
      
      {/* Learning Budget Widget */}
      <div className="mt-6">
        <LearningBudgetTracker
          order={order}
          showDetails={true}
        />
      </div>
      
      {/* Milestones */}
      <Milestones order={order} />
    </div>
  );
}
```

## 4. Risk Alert Widget in Dashboard

```tsx
// DashboardWidgets.tsx
import { RiskEscalationPanel } from './components/taskTypes';
import { assessTaskRisk } from './utils/taskTypeSystem';

function RiskAlertsWidget({ tasks }) {
  const atRiskTasks = tasks.filter(task => {
    const risk = assessTaskRisk(task);
    return risk.shouldEscalate;
  });

  if (atRiskTasks.length === 0) {
    return (
      <div className="widget">
        <h3>Risk Alerts</h3>
        <p className="text-green-600">All tasks on track! ✅</p>
      </div>
    );
  }

  return (
    <div className="widget">
      <h3>Risk Alerts ({atRiskTasks.length})</h3>
      <div className="space-y-4">
        {atRiskTasks.map(task => (
          <RiskEscalationPanel
            key={task.id}
            task={task}
            onEscalate={(action, reason) => {
              handleRiskEscalation(task, action, reason);
            }}
            onDismiss={() => {
              dismissRiskAlert(task.id);
            }}
          />
        ))}
      </div>
    </div>
  );
}

function handleRiskEscalation(
  task: Task, 
  action: 'TIMEBOX' | 'SWAP' | 'MENTOR' | 'SCOPE_CUT',
  reason: string
) {
  switch (action) {
    case 'TIMEBOX':
      // Set hard deadline
      updateTask({
        ...task,
        timeboxHours: 2,
        explorationOutcome: 'DECISION'
      });
      notifyTalent(task.assignedTo, 'Timebox set: decide in 2 hours');
      break;
      
    case 'SWAP':
      // Open talent reassignment
      openTalentReassignment(task);
      break;
      
    case 'MENTOR':
      // Create mentoring session
      createMentoringSession(task);
      break;
      
    case 'SCOPE_CUT':
      // Open scope reduction dialog
      openScopeReductionDialog(task);
      break;
  }
  
  // Log to audit trail
  logAuditEvent({
    type: 'RISK_ESCALATION',
    taskId: task.id,
    action,
    reason,
    timestamp: new Date().toISOString()
  });
}
```

## 5. Talent Profile with Metrics

```tsx
// TalentProfile.tsx
import { TalentMetricsPanel } from './components/taskTypes';

function TalentProfile({ talent, userRole }) {
  const [tasksHistory, setTasksHistory] = useState([]);
  
  useEffect(() => {
    // Fetch task history
    fetchTalentTaskHistory(talent.id).then(setTasksHistory);
  }, [talent.id]);

  return (
    <div>
      {/* Basic info */}
      <div className="profile-header">
        <img src={talent.avatar} alt={talent.name} />
        <h2>{talent.name}</h2>
        <p>{talent.role}</p>
      </div>
      
      {/* Performance Metrics */}
      <div className="metrics-section">
        <h3>Performance Metrics</h3>
        <TalentMetricsPanel
          talent={talent}
          tasksHistory={tasksHistory}
          userRole={userRole}
          compact={false}
        />
      </div>
      
      {/* Skills, portfolio, etc. */}
    </div>
  );
}
```

## 6. Knowledge Base Search

```tsx
// KnowledgeBaseSearch.tsx
import { KnowledgeBase } from './components/taskTypes';
import { useState } from 'react';

function KnowledgeBaseSearch({ userRole }) {
  const [cards, setCards] = useState([]);
  
  useEffect(() => {
    // Fetch knowledge cards
    fetchKnowledgeCards().then(setCards);
  }, []);

  return (
    <div className="page">
      <h1>Knowledge Base</h1>
      
      <KnowledgeBase
        cards={cards}
        onCardClick={(card) => {
          // Open card detail modal
          openKnowledgeCardDetail(card);
        }}
        onCreateNew={() => {
          // Open create card form
          openCreateKnowledgeCard();
        }}
        userRole={userRole}
      />
    </div>
  );
}

function openKnowledgeCardDetail(card: KnowledgeCard) {
  // Show modal with full card content
  showModal(
    <div>
      <h2>{card.title}</h2>
      <p>{card.summary}</p>
      
      {card.decision && (
        <div className="decision-box">
          <h4>Decision</h4>
          <p>{card.decision}</p>
        </div>
      )}
      
      {card.checklist && (
        <div className="checklist">
          <h4>Checklist</h4>
          <ul>
            {card.checklist.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      
      {card.templatesLinks && (
        <div className="templates">
          <h4>Templates & Resources</h4>
          <ul>
            {card.templatesLinks.map((link, idx) => (
              <li key={idx}>
                <a href={link} target="_blank" rel="noopener">
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
```

## 7. Production Manager Action Center Integration

```tsx
// PMActionCenter.tsx
import { assessTaskRisk, calculateCompetencyMatch } from './utils/taskTypeSystem';
import { RiskEscalationPanel } from './components/taskTypes';

function PMActionCenter({ orders, tasks, talents }) {
  // Calculate items needing attention
  const actionItems = [];
  
  // 1. Competency mismatches
  tasks.forEach(task => {
    if (!task.assignedTo) return;
    
    const talent = talents.find(t => t.id === task.assignedTo);
    if (!talent) return;
    
    const match = calculateCompetencyMatch(task, talent);
    if (!match.isAboveThreshold) {
      actionItems.push({
        type: 'COMPETENCY_MISMATCH',
        priority: match.mismatchedSkills.some(s => s.gap >= 2) ? 'CRITICAL' : 'HIGH',
        task,
        talent,
        action: match.recommendedAction,
        reason: match.reason
      });
    }
  });
  
  // 2. Risk escalations
  tasks.forEach(task => {
    const risk = assessTaskRisk(task);
    if (risk.shouldEscalate) {
      actionItems.push({
        type: 'AT_RISK',
        priority: risk.riskLevel === 'CRITICAL' ? 'CRITICAL' : 'HIGH',
        task,
        risk,
        suggestedActions: risk.suggestedActions
      });
    }
  });
  
  // 3. Learning budget alerts
  orders.forEach(order => {
    const budget = calculateLearningBudget(order);
    if (budget.isOverBudget) {
      actionItems.push({
        type: 'LEARNING_BUDGET_EXCEEDED',
        priority: 'MEDIUM',
        order,
        budget
      });
    }
  });
  
  // Sort by priority
  actionItems.sort((a, b) => {
    const priorityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  return (
    <div>
      <h2>Production Manager Action Center</h2>
      <p>{actionItems.length} items need your attention</p>
      
      <div className="space-y-4">
        {actionItems.map((item, idx) => (
          <ActionItemCard key={idx} item={item} />
        ))}
      </div>
    </div>
  );
}

function ActionItemCard({ item }) {
  switch (item.type) {
    case 'COMPETENCY_MISMATCH':
      return (
        <div className="card border-orange-500">
          <h4>Skill Mismatch: {item.task.title}</h4>
          <p>{item.reason}</p>
          <div className="actions">
            <button onClick={() => handleSwap(item.task, item.talent)}>
              Swap Talent
            </button>
            <button onClick={() => handleMentor(item.task, item.talent)}>
              Add Mentor
            </button>
          </div>
        </div>
      );
      
    case 'AT_RISK':
      return (
        <RiskEscalationPanel
          task={item.task}
          onEscalate={(action, reason) => {
            handleRiskEscalation(item.task, action, reason);
          }}
        />
      );
      
    case 'LEARNING_BUDGET_EXCEEDED':
      return (
        <div className="card border-red-500">
          <h4>Learning Budget Exceeded: {item.order.packageName}</h4>
          <p>
            {item.budget.spentHours.toFixed(1)}h spent vs {item.budget.budgetHours.toFixed(1)}h budgeted
          </p>
          <div className="actions">
            <button onClick={() => handleScopeCut(item.order)}>
              Cut Scope
            </button>
            <button onClick={() => handleExtendBudget(item.order)}>
              Extend Budget
            </button>
          </div>
        </div>
      );
      
    default:
      return null;
  }
}
```

## 8. Client-Facing View

```tsx
// ClientOrderView.tsx
import { LearningBudgetTracker } from './components/taskTypes';
import { TalentMetricsPanel } from './components/taskTypes';

function ClientOrderView({ order, assignedTalents }) {
  return (
    <div>
      <h1>Your Project: {order.packageName}</h1>
      
      {/* Timeline */}
      <section>
        <h2>Timeline</h2>
        <Timeline order={order} />
      </section>
      
      {/* Learning Budget (simplified) */}
      <section>
        <h2>Project Discovery</h2>
        <p className="text-gray-600">
          Creative projects include time for exploration and problem-solving.
        </p>
        <LearningBudgetTracker
          order={order}
          showDetails={false}
        />
      </section>
      
      {/* Team */}
      <section>
        <h2>Your Team</h2>
        <div className="grid grid-cols-3 gap-4">
          {assignedTalents.map(talent => (
            <div key={talent.id} className="card">
              <img src={talent.avatar} alt={talent.name} />
              <h3>{talent.name}</h3>
              <p>{talent.role}</p>
              
              {/* Simplified metrics for client */}
              <TalentMetricsPanel
                talent={talent}
                tasksHistory={[]}
                userRole="client"
                compact={true}
              />
            </div>
          ))}
        </div>
      </section>
      
      {/* Deliverables */}
      <section>
        <h2>Deliverables</h2>
        <DeliverablesList order={order} />
      </section>
    </div>
  );
}
```

## 9. Automated Monitoring Service

```tsx
// services/taskMonitoring.ts
import { assessTaskRisk, calculateCompetencyMatch } from '../utils/taskTypeSystem';

export class TaskMonitoringService {
  // Run every 15 minutes
  async monitorAllTasks() {
    const activeTasks = await fetchActiveTasks();
    const talents = await fetchTalents();
    
    for (const task of activeTasks) {
      await this.monitorTask(task, talents);
    }
  }
  
  async monitorTask(task: Task, talents: Talent[]) {
    // Check risk status
    const risk = assessTaskRisk(task);
    if (risk.shouldEscalate && task.riskStatus !== 'AT_RISK') {
      // Auto-flag as AT_RISK
      await updateTask({
        ...task,
        riskStatus: 'AT_RISK'
      });
      
      // Notify PM
      await notifyPM({
        type: 'TASK_AT_RISK',
        taskId: task.id,
        taskTitle: task.title,
        riskLevel: risk.riskLevel,
        reasons: risk.reasons,
        suggestedActions: risk.suggestedActions
      });
      
      // Notify talent
      await notifyTalent(task.assignedTo, {
        type: 'TASK_FLAGGED',
        message: 'Your task has been flagged. Please provide update or request help.'
      });
    }
    
    // Check exploration timebox
    if (task.taskType === 'EXPLORATION' && task.timeboxHours && task.startedAt) {
      const hoursElapsed = (Date.now() - new Date(task.startedAt).getTime()) / (1000 * 60 * 60);
      
      if (hoursElapsed >= task.timeboxHours && !task.explorationOutcome) {
        // Timebox exceeded without outcome
        await notifyTalent(task.assignedTo, {
          type: 'TIMEBOX_EXCEEDED',
          message: 'Exploration timebox ended. Please provide outcome (decision/recommendation/POC).'
        });
        
        await notifyPM({
          type: 'EXPLORATION_TIMEBOX_EXCEEDED',
          taskId: task.id,
          taskTitle: task.title
        });
      }
    }
    
    // Check competency match (for newly assigned tasks)
    if (task.status === 'todo' && task.assignedTo && !task.startedAt) {
      const talent = talents.find(t => t.id === task.assignedTo);
      if (talent) {
        const match = calculateCompetencyMatch(task, talent);
        if (!match.isAboveThreshold) {
          await notifyPM({
            type: 'COMPETENCY_MISMATCH',
            taskId: task.id,
            taskTitle: task.title,
            talentId: talent.id,
            talentName: talent.name,
            matchScore: match.matchScore,
            recommendedAction: match.recommendedAction,
            reason: match.reason
          });
        }
      }
    }
  }
}

// Usage:
const monitoring = new TaskMonitoringService();
setInterval(() => {
  monitoring.monitorAllTasks();
}, 15 * 60 * 1000); // Every 15 minutes
```

---

## Best Practices

1. **Always check competency match before assigning tasks**
2. **Monitor risk dashboard daily** (PM should review all AT_RISK tasks)
3. **Encourage early escalation** (reward, don't penalize)
4. **Document all decisions** (create Knowledge Cards)
5. **Review learning budget weekly** (adjust as needed)
6. **Use metrics for coaching**, not punishment
7. **Client communication should be simplified** (hide technical details)

---

## Testing Integration

```tsx
// __tests__/taskTypeIntegration.test.ts

describe('Task Type System Integration', () => {
  it('should flag competency mismatch on task assignment', () => {
    const task = createMockTask({
      requiredSkills: [
        { skillKey: 'colorGrading', requiredLevel: 5, weight: 1.0 }
      ]
    });
    
    const talent = createMockTalent({
      skillsExtended: new Map([['colorGrading', 2]])
    });
    
    const match = calculateCompetencyMatch(task, talent);
    
    expect(match.isAboveThreshold).toBe(false);
    expect(match.recommendedAction).toBe('SWAP');
  });
  
  it('should escalate task at 70% time with low progress', () => {
    const task = createMockTask({
      startedAt: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(), // 7h ago
      estimatedLikelyHours: 10,
      progressPercent: 50
    });
    
    const risk = assessTaskRisk(task);
    
    expect(risk.shouldEscalate).toBe(true);
    expect(risk.riskLevel).toBe('HIGH');
  });
  
  it('should calculate learning budget correctly', () => {
    const order = createMockOrder({
      learningBudgetPercent: 10,
      tasks: [
        { estimatedLikelyHours: 10 },
        { estimatedLikelyHours: 20 },
        { estimatedLikelyHours: 30 }
      ]
    });
    
    const budget = calculateLearningBudget(order);
    
    expect(budget.budgetHours).toBe(6); // 10% of 60h
    expect(budget.percentUsed).toBe(0);
  });
});
```
