import React, { useState } from 'react';
import { Order, OrderTask, RecoveryOption } from '../../App';
import { AlertCircle, AlertTriangle, Clock, TrendingUp, Play } from 'lucide-react';
import { useTranslation } from '../../contexts/I18nContext';
import {
  detectTaskRiskStatus,
  generateRecoveryOptions,
  generateForecastSummary,
} from '../../services/riskManagementService';
import { formatDuration } from '../../services/progressTrackingService';

type RiskDashboardProps = {
  orders: Order[];
  allTasks: OrderTask[];
  onTaskAction?: (taskId: string, action: string) => void;
};

export function RiskDashboard({ orders, allTasks, onTaskAction }: RiskDashboardProps) {
  const { t } = useTranslation();
  const [selectedTask, setSelectedTask] = useState<OrderTask | null>(null);
  const [showRecoveryOptions, setShowRecoveryOptions] = useState(false);
  
  // Filter tasks by risk status
  const blockedTasks = allTasks.filter(t => 
    detectTaskRiskStatus(t) === 'BLOCKED' && t.status !== 'DONE'
  );
  
  const atRiskTasks = allTasks.filter(t => 
    detectTaskRiskStatus(t) === 'AT_RISK' && t.status !== 'DONE'
  );
  
  const delayedTasks = allTasks.filter(t => 
    detectTaskRiskStatus(t) === 'DELAYED' && t.status !== 'DONE'
  );
  
  // Combine all risk tasks
  const riskTasks = [...blockedTasks, ...atRiskTasks, ...delayedTasks];
  
  // Calculate summary stats
  const totalAtRisk = atRiskTasks.length;
  const totalBlocked = blockedTasks.length;
  const totalDelayed = delayedTasks.length;
  
  // Group tasks by order
  const tasksByOrder = riskTasks.reduce((acc, task) => {
    if (!acc[task.orderId]) {
      acc[task.orderId] = [];
    }
    acc[task.orderId].push(task);
    return acc;
  }, {} as Record<string, OrderTask[]>);
  
  const handleShowRecovery = (task: OrderTask) => {
    setSelectedTask(task);
    setShowRecoveryOptions(true);
  };
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold mb-2">Risk Dashboard</h2>
        <p className="text-gray-600">Monitor and resolve at-risk tasks across all projects</p>
      </div>
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard
          title="Blocked Tasks"
          count={totalBlocked}
          icon={<AlertCircle className="w-6 h-6" />}
          color="red"
        />
        <SummaryCard
          title="At Risk Tasks"
          count={totalAtRisk}
          icon={<AlertTriangle className="w-6 h-6" />}
          color="yellow"
        />
        <SummaryCard
          title="Delayed Tasks"
          count={totalDelayed}
          icon={<Clock className="w-6 h-6" />}
          color="orange"
        />
      </div>
      
      {/* Tasks Table */}
      {riskTasks.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold mb-2">All Tasks On Track</h3>
          <p className="text-gray-600">No tasks require immediate attention.</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Task
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Order
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Progress
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Risk Driver
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {riskTasks.map((task) => {
                  const riskStatus = detectTaskRiskStatus(task);
                  const order = orders.find(o => o.id === task.orderId);
                  
                  return (
                    <tr key={task.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="font-medium">{task.name}</div>
                        <div className="text-sm text-gray-600">
                          {task.ownerTalentName || 'Unassigned'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">{order?.clientName || 'Unknown'}</div>
                        <div className="text-xs text-gray-600">{order?.packageName}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold ${
                          riskStatus === 'BLOCKED' ? 'bg-red-100 text-red-800' :
                          riskStatus === 'DELAYED' ? 'bg-orange-100 text-orange-800' :
                          riskStatus === 'AT_RISK' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {riskStatus === 'BLOCKED' && <AlertCircle className="w-3 h-3" />}
                          {riskStatus === 'DELAYED' && <Clock className="w-3 h-3" />}
                          {riskStatus === 'AT_RISK' && <AlertTriangle className="w-3 h-3" />}
                          {riskStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${
                                riskStatus === 'BLOCKED' ? 'bg-red-500' :
                                riskStatus === 'DELAYED' ? 'bg-orange-500' :
                                'bg-yellow-500'
                              }`}
                              style={{ width: `${task.progressPercent || 0}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600 w-12 text-right">
                            {task.progressPercent || 0}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          {task.blockedReason ? (
                            <span className="text-red-700">
                              {task.blockedReason.replace(/_/g, ' ').toLowerCase()}
                            </span>
                          ) : task.complexityTags?.includes('high-creative') ? (
                            <span className="text-yellow-700">High complexity</span>
                          ) : (
                            <span className="text-gray-600">Behind schedule</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleShowRecovery(task)}
                            className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                          >
                            Options
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {/* Recovery Options Modal */}
      {showRecoveryOptions && selectedTask && (
        <RecoveryOptionsModal
          task={selectedTask}
          onClose={() => {
            setShowRecoveryOptions(false);
            setSelectedTask(null);
          }}
          onApply={(option) => {
            if (onTaskAction) {
              onTaskAction(selectedTask.id, option.type);
            }
            setShowRecoveryOptions(false);
            setSelectedTask(null);
          }}
        />
      )}
    </div>
  );
}

// Summary Card Component
function SummaryCard({
  title,
  count,
  icon,
  color,
}: {
  title: string;
  count: number;
  icon: React.ReactNode;
  color: 'red' | 'yellow' | 'orange' | 'green';
}) {
  const colorClasses = {
    red: 'bg-red-50 border-red-200 text-red-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    orange: 'bg-orange-50 border-orange-200 text-orange-700',
    green: 'bg-green-50 border-green-200 text-green-700',
  };
  
  return (
    <div className={`border rounded-lg p-6 ${colorClasses[color]}`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium mb-1">{title}</div>
          <div className="text-3xl font-bold">{count}</div>
        </div>
        <div className="opacity-60">
          {icon}
        </div>
      </div>
    </div>
  );
}

// Recovery Options Modal
function RecoveryOptionsModal({
  task,
  onClose,
  onApply,
}: {
  task: OrderTask;
  onClose: () => void;
  onApply: (option: RecoveryOption) => void;
}) {
  const options = generateRecoveryOptions(task);
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
          <h3 className="text-lg font-semibold">Recovery Options</h3>
          <p className="text-sm text-gray-600 mt-1">
            Suggested actions to get <strong>{task.name}</strong> back on track
          </p>
        </div>
        
        <div className="p-6 space-y-4">
          {options.map((option) => (
            <div
              key={option.id}
              className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-semibold">{option.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                  option.feasibility === 'HIGH' ? 'bg-green-100 text-green-800' :
                  option.feasibility === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {option.feasibility} feasibility
                </span>
              </div>
              
              <div className="flex items-center gap-4 mt-3 text-sm">
                {option.estimatedCost !== undefined && (
                  <div className="flex items-center gap-1 text-gray-600">
                    <span className="font-medium">Cost:</span>
                    <span>{option.estimatedCost > 0 ? `+${option.estimatedCost} PLN` : 'No additional cost'}</span>
                  </div>
                )}
                {option.estimatedTimeReduction !== undefined && (
                  <div className="flex items-center gap-1 text-gray-600">
                    <span className="font-medium">Time saved:</span>
                    <span>{option.estimatedTimeReduction}h</span>
                  </div>
                )}
              </div>
              
              <button
                onClick={() => onApply(option)}
                className="mt-3 w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm font-medium"
              >
                Apply This Option
              </button>
            </div>
          ))}
        </div>
        
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
