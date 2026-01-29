import React from 'react';
import { OrderTask } from '../../App';
import { AlertCircle, AlertTriangle, Clock } from 'lucide-react';
import { useTaskRisk } from '../../hooks/useTaskRisk';
import { detectTaskRiskStatus } from '../../services/riskManagementService';

type TalentRiskTasksWidgetProps = {
  tasks: OrderTask[];
  onTaskClick: (task: OrderTask) => void;
};

export function TalentRiskTasksWidget({ tasks, onTaskClick }: TalentRiskTasksWidgetProps) {
  // Filter tasks by risk status
  const blockedTasks = tasks.filter(t => detectTaskRiskStatus(t) === 'BLOCKED' && t.status !== 'DONE');
  const atRiskTasks = tasks.filter(t => detectTaskRiskStatus(t) === 'AT_RISK' && t.status !== 'DONE');
  const delayedTasks = tasks.filter(t => detectTaskRiskStatus(t) === 'DELAYED' && t.status !== 'DONE');

  const totalRiskTasks = blockedTasks.length + atRiskTasks.length + delayedTasks.length;

  if (totalRiskTasks === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
            <span className="text-white text-lg">✓</span>
          </div>
          <div>
            <div className="font-semibold text-green-900">All Tasks On Track</div>
            <div className="text-sm text-green-700">Great work! No tasks need immediate attention.</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="font-semibold mb-3">⚠️ Tasks Needing Attention</h3>
      
      {/* Summary */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {blockedTasks.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded p-2 text-center">
            <div className="text-2xl font-bold text-red-700">{blockedTasks.length}</div>
            <div className="text-xs text-red-600">Blocked</div>
          </div>
        )}
        {atRiskTasks.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-2 text-center">
            <div className="text-2xl font-bold text-yellow-700">{atRiskTasks.length}</div>
            <div className="text-xs text-yellow-600">At Risk</div>
          </div>
        )}
        {delayedTasks.length > 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded p-2 text-center">
            <div className="text-2xl font-bold text-orange-700">{delayedTasks.length}</div>
            <div className="text-xs text-orange-600">Delayed</div>
          </div>
        )}
      </div>

      {/* Task list */}
      <div className="space-y-2">
        {blockedTasks.slice(0, 3).map(task => (
          <RiskTaskItem
            key={task.id}
            task={task}
            riskType="BLOCKED"
            onClick={() => onTaskClick(task)}
          />
        ))}
        {atRiskTasks.slice(0, 3).map(task => (
          <RiskTaskItem
            key={task.id}
            task={task}
            riskType="AT_RISK"
            onClick={() => onTaskClick(task)}
          />
        ))}
        {delayedTasks.slice(0, 3).map(task => (
          <RiskTaskItem
            key={task.id}
            task={task}
            riskType="DELAYED"
            onClick={() => onTaskClick(task)}
          />
        ))}
      </div>

      {totalRiskTasks > 3 && (
        <div className="mt-3 text-center text-sm text-gray-600">
          +{totalRiskTasks - 3} more task{totalRiskTasks - 3 !== 1 ? 's' : ''} need attention
        </div>
      )}
    </div>
  );
}

// Individual risk task item
function RiskTaskItem({
  task,
  riskType,
  onClick,
}: {
  task: OrderTask;
  riskType: 'BLOCKED' | 'AT_RISK' | 'DELAYED';
  onClick: () => void;
}) {
  const getIcon = () => {
    switch (riskType) {
      case 'BLOCKED':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      case 'AT_RISK':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'DELAYED':
        return <Clock className="w-4 h-4 text-orange-600" />;
    }
  };

  const getColor = () => {
    switch (riskType) {
      case 'BLOCKED':
        return 'border-red-200 bg-red-50 hover:bg-red-100';
      case 'AT_RISK':
        return 'border-yellow-200 bg-yellow-50 hover:bg-yellow-100';
      case 'DELAYED':
        return 'border-orange-200 bg-orange-50 hover:bg-orange-100';
    }
  };

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-3 border rounded-lg transition-colors ${getColor()}`}
    >
      <div className="flex items-start gap-2">
        <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm truncate">{task.name}</div>
          {task.blockedReason && (
            <div className="text-xs text-gray-600 mt-1">
              {task.blockedReason.replace(/_/g, ' ').toLowerCase()}
            </div>
          )}
          <div className="flex items-center gap-2 mt-1">
            <div className="text-xs text-gray-500">Progress: {task.progressPercent || 0}%</div>
            {task.scheduledEnd && (
              <div className="text-xs text-gray-500">
                Due: {new Date(task.scheduledEnd).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
