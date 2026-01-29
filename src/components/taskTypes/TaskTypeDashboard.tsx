import { useState } from 'react';
import { Order, Task, Talent } from '../../App';
import { LearningBudgetTracker } from './LearningBudgetTracker';
import { RiskEscalationPanel } from './RiskEscalationPanel';
import { TalentMetricsPanel } from './TalentMetricsPanel';
import { KnowledgeBase } from './KnowledgeBase';
import { TaskTypeDocumentation } from './TaskTypeDocumentation';
import { assessTaskRisk } from '../../utils/taskTypeSystem';
import { AlertTriangle, Lightbulb, BookOpen, TrendingUp, HelpCircle, Target, Code } from 'lucide-react';

type TaskTypeDashboardProps = {
  order?: Order;
  tasks: Task[];
  talents: Talent[];
  userRole: 'client' | 'talent' | 'admin';
  onTaskClick?: (task: Task) => void;
};

export function TaskTypeDashboard({
  order,
  tasks,
  talents,
  userRole,
  onTaskClick,
}: TaskTypeDashboardProps) {
  const [showDocumentation, setShowDocumentation] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'risks' | 'learning' | 'knowledge' | 'metrics'>('overview');

  // Calculate stats
  const atRiskTasks = tasks.filter(t => {
    const risk = assessTaskRisk(t);
    return risk.shouldEscalate;
  });

  const explorationTasks = tasks.filter(t => t.taskType === 'EXPLORATION');
  const productionTasks = tasks.filter(t => t.taskType === 'PRODUCTION');

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Target, count: tasks.length },
    { id: 'risks', label: 'At Risk', icon: AlertTriangle, count: atRiskTasks.length },
    { id: 'learning', label: 'Learning', icon: Lightbulb, count: explorationTasks.length },
    { id: 'knowledge', label: 'Knowledge', icon: BookOpen },
    { id: 'metrics', label: 'Metrics', icon: TrendingUp },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-gray-900">Task Type System</h2>
          <p className="text-sm text-gray-600 mt-1">
            Production, exploration, and risk management
          </p>
        </div>
        <button
          onClick={() => setShowDocumentation(true)}
          className="flex items-center gap-2 px-4 py-2 text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
        >
          <HelpCircle className="w-5 h-5" />
          Documentation
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <Code className="w-5 h-5 text-blue-600" />
            <span className="text-sm text-gray-700">Production</span>
          </div>
          <div className="text-2xl text-gray-900">{productionTasks.length}</div>
          <div className="text-xs text-gray-500">Delivery tasks</div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="w-5 h-5 text-purple-600" />
            <span className="text-sm text-gray-700">Exploration</span>
          </div>
          <div className="text-2xl text-gray-900">{explorationTasks.length}</div>
          <div className="text-xs text-gray-500">R&D tasks</div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className={`w-5 h-5 ${atRiskTasks.length > 0 ? 'text-orange-600' : 'text-gray-400'}`} />
            <span className="text-sm text-gray-700">At Risk</span>
          </div>
          <div className={`text-2xl ${atRiskTasks.length > 0 ? 'text-orange-600' : 'text-gray-900'}`}>
            {atRiskTasks.length}
          </div>
          <div className="text-xs text-gray-500">Need attention</div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-5 h-5 text-green-600" />
            <span className="text-sm text-gray-700">On Track</span>
          </div>
          <div className="text-2xl text-green-600">
            {tasks.length - atRiskTasks.length}
          </div>
          <div className="text-xs text-gray-500">Going well</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-1">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-4 py-3 border-b-2 transition-colors
                  ${activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm">{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={`
                    px-2 py-0.5 rounded-full text-xs
                    ${activeTab === tab.id
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-gray-100 text-gray-700'
                    }
                  `}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && (
          <OverviewTab
            tasks={tasks}
            order={order}
            userRole={userRole}
            onTaskClick={onTaskClick}
          />
        )}

        {activeTab === 'risks' && (
          <RisksTab
            tasks={atRiskTasks}
            onTaskClick={onTaskClick}
          />
        )}

        {activeTab === 'learning' && order && (
          <LearningTab
            order={order}
            explorationTasks={explorationTasks}
            onTaskClick={onTaskClick}
          />
        )}

        {activeTab === 'knowledge' && (
          <KnowledgeTab userRole={userRole} />
        )}

        {activeTab === 'metrics' && (
          <MetricsTab
            talents={talents}
            tasks={tasks}
            userRole={userRole}
          />
        )}
      </div>

      {/* Documentation Modal */}
      {showDocumentation && (
        <TaskTypeDocumentation onClose={() => setShowDocumentation(false)} />
      )}
    </div>
  );
}

function OverviewTab({
  tasks,
  order,
  userRole,
  onTaskClick,
}: {
  tasks: Task[];
  order?: Order;
  userRole: 'client' | 'talent' | 'admin';
  onTaskClick?: (task: Task) => void;
}) {
  return (
    <div className="space-y-6">
      {/* Learning Budget */}
      {order && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <LearningBudgetTracker order={order} showDetails />
        </div>
      )}

      {/* Task List */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-sm text-gray-900">All Tasks</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {tasks.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No tasks yet
            </div>
          ) : (
            tasks.map(task => (
              <div
                key={task.id}
                onClick={() => onTaskClick?.(task)}
                className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {task.taskType === 'EXPLORATION' ? (
                        <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs">
                          Exploration
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">
                          Production
                        </span>
                      )}
                      {task.riskStatus === 'AT_RISK' && (
                        <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded text-xs">
                          At Risk
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm text-gray-900 mb-1">{task.title}</h4>
                    {task.progressPercent !== undefined && (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden max-w-xs">
                          <div
                            className="h-full bg-blue-500"
                            style={{ width: `${task.progressPercent}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-600">{task.progressPercent}%</span>
                      </div>
                    )}
                  </div>
                  <div className="text-right text-xs text-gray-500">
                    {task.dueDate && new Date(task.dueDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function RisksTab({
  tasks,
  onTaskClick,
}: {
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
}) {
  return (
    <div className="space-y-4">
      {tasks.length === 0 ? (
        <div className="bg-white p-12 rounded-lg border border-gray-200 text-center">
          <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No tasks at risk</p>
          <p className="text-sm text-gray-500 mt-1">All tasks are on track! 🎉</p>
        </div>
      ) : (
        tasks.map(task => (
          <div key={task.id} className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="mb-4">
              <h4 className="text-sm text-gray-900 mb-1">{task.title}</h4>
              <p className="text-xs text-gray-600">Status: {task.status}</p>
            </div>
            <RiskEscalationPanel
              task={task}
              onEscalate={(action, reason) => {
                console.log('Escalate:', task.id, action, reason);
                // Handle escalation
              }}
            />
          </div>
        ))
      )}
    </div>
  );
}

function LearningTab({
  order,
  explorationTasks,
  onTaskClick,
}: {
  order: Order;
  explorationTasks: Task[];
  onTaskClick?: (task: Task) => void;
}) {
  return (
    <div className="space-y-6">
      {/* Budget Tracker */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <LearningBudgetTracker order={order} showDetails />
      </div>

      {/* Exploration Tasks */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-sm text-gray-900">Exploration Tasks</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {explorationTasks.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No exploration tasks
            </div>
          ) : (
            explorationTasks.map(task => (
              <div
                key={task.id}
                onClick={() => onTaskClick?.(task)}
                className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <h4 className="text-sm text-gray-900 mb-1">{task.title}</h4>
                {task.researchQuestion && (
                  <p className="text-xs text-gray-600 mb-2">
                    <strong>Question:</strong> {task.researchQuestion}
                  </p>
                )}
                {task.timeboxHours && (
                  <div className="text-xs text-purple-700">
                    Timebox: {task.timeboxHours}h
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function KnowledgeTab({ userRole }: { userRole: 'client' | 'talent' | 'admin' }) {
  // Mock knowledge cards
  const mockCards = [
    {
      id: '1',
      title: 'Color Grading Workflow for Documentary',
      summary: 'Step-by-step process for consistent documentary color grading',
      relatedTaskType: 'PRODUCTION' as const,
      relatedSkillKeys: ['colorGrading', 'davinci'],
      decision: 'Use primary color wheels first, then HSL for fine-tuning',
      checklist: ['Import LUT', 'Set white balance', 'Primary correction', 'Secondary (skin tones)', 'Export'],
      createdBy: 'Senior Editor',
      createdAt: '2024-01-15T10:00:00Z',
      tags: ['colorGrading', 'documentary', 'workflow'],
    },
  ];

  return (
    <KnowledgeBase
      cards={mockCards}
      onCardClick={(card) => console.log('Card clicked:', card)}
      onCreateNew={() => console.log('Create new card')}
      userRole={userRole}
    />
  );
}

function MetricsTab({
  talents,
  tasks,
  userRole,
}: {
  talents: Talent[];
  tasks: Task[];
  userRole: 'client' | 'talent' | 'admin';
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {talents.map(talent => (
        <div key={talent.id} className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <img
              src={talent.avatar}
              alt={talent.name}
              className="w-12 h-12 rounded-full"
            />
            <div>
              <h4 className="text-sm text-gray-900">{talent.name}</h4>
              <p className="text-xs text-gray-600">{talent.role}</p>
            </div>
          </div>
          <TalentMetricsPanel
            talent={talent}
            tasksHistory={tasks.filter(t => t.assignedTo === talent.id)}
            userRole={userRole}
            compact
          />
        </div>
      ))}
      {talents.length === 0 && (
        <div className="col-span-full text-center p-12 text-gray-500">
          No talents to show metrics for
        </div>
      )}
    </div>
  );
}
