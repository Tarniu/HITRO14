import { OrderTask, Order, User } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  XCircle,
  AlertOctagon,
  User as UserIcon
} from 'lucide-react';
import {
  calculateSLAMetrics,
  getSLAStatus,
  getSLAColor,
  getHoursOverSLA,
  getTimeUntilSLABreach,
  formatSLATimeRemaining,
  shouldEscalateTask,
  getEscalationSeverity,
  getTasksNeedingEscalation,
  getActiveEscalations,
} from '../../utils/slaTracking';

type Props = {
  order: Order;
  user: User;
  onEscalate?: (taskId: string) => void;
};

const SEVERITY_COLORS = {
  low: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  medium: 'bg-orange-100 text-orange-700 border-orange-300',
  high: 'bg-red-100 text-red-700 border-red-300',
  critical: 'bg-red-600 text-white border-red-700',
};

const SEVERITY_ICONS = {
  low: AlertTriangle,
  medium: AlertTriangle,
  high: AlertOctagon,
  critical: XCircle,
};

export function SLADashboard({ order, user, onEscalate }: Props) {
  const tasks = order.tasks || [];
  const isAdmin = user.type === 'admin';
  
  // Calculate metrics
  const slaMetrics = calculateSLAMetrics(tasks);
  const tasksNeedingEscalation = getTasksNeedingEscalation(tasks);
  const activeEscalations = getActiveEscalations(tasks);

  // Get tasks by SLA status
  const breachedTasks = tasks.filter(t => getSLAStatus(t) === 'breached');
  const atRiskTasks = tasks.filter(t => getSLAStatus(t) === 'at-risk');

  return (
    <div className="space-y-6">
      {/* SLA Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Tasks with SLA</span>
            <Clock className="w-4 h-4 text-gray-400" />
          </div>
          <p className="text-2xl text-gray-900">{slaMetrics.total}</p>
        </Card>

        <Card className="p-4 bg-green-50 border-green-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-green-700">On Track</span>
            <CheckCircle className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-2xl text-green-900">{slaMetrics.onTrack}</p>
        </Card>

        <Card className="p-4 bg-yellow-50 border-yellow-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-yellow-700">At Risk</span>
            <AlertTriangle className="w-4 h-4 text-yellow-600" />
          </div>
          <p className="text-2xl text-yellow-900">{slaMetrics.atRisk}</p>
        </Card>

        <Card className="p-4 bg-red-50 border-red-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-red-700">Breached</span>
            <XCircle className="w-4 h-4 text-red-600" />
          </div>
          <p className="text-2xl text-red-900">{slaMetrics.breached}</p>
        </Card>
      </div>

      {/* SLA Compliance Rate */}
      {slaMetrics.total > 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-900">SLA Compliance Rate</h3>
            <TrendingUp className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="mb-2">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl text-gray-900">{slaMetrics.complianceRate}%</span>
              <span className="text-sm text-gray-600">compliance</span>
            </div>
          </div>

          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all ${
                slaMetrics.complianceRate >= 90 ? 'bg-green-500' :
                slaMetrics.complianceRate >= 70 ? 'bg-yellow-500' :
                'bg-red-500'
              }`}
              style={{ width: `${slaMetrics.complianceRate}%` }}
            />
          </div>

          <p className="text-xs text-gray-500 mt-2">
            {slaMetrics.onTrack} of {slaMetrics.total} tasks delivered within SLA
          </p>
        </Card>
      )}

      {/* Breached SLA Tasks */}
      {breachedTasks.length > 0 && (
        <Card className="p-6 bg-red-50 border-red-200">
          <h3 className="text-red-900 mb-4">🚨 SLA Breached Tasks</h3>
          
          <div className="space-y-3">
            {breachedTasks.map(task => {
              const hoursOver = getHoursOverSLA(task);
              const severity = getEscalationSeverity(task);
              const SeverityIcon = SEVERITY_ICONS[severity];
              
              return (
                <div key={task.id} className="p-4 bg-white rounded-lg border border-red-300">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="text-gray-900 mb-1">{task.name}</h4>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>Over SLA by {hoursOver}h</span>
                        {task.ownerTalentName && (
                          <>
                            <span>•</span>
                            <UserIcon className="w-4 h-4" />
                            <span>{task.ownerTalentName}</span>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <Badge className={SEVERITY_COLORS[severity]}>
                      <SeverityIcon className="w-3 h-3 mr-1" />
                      {severity.toUpperCase()}
                    </Badge>
                  </div>

                  {isAdmin && !task.isEscalated && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2 border-red-300 text-red-700 hover:bg-red-50"
                      onClick={() => onEscalate && onEscalate(task.id)}
                    >
                      <AlertOctagon className="w-4 h-4 mr-2" />
                      Escalate Task
                    </Button>
                  )}

                  {task.isEscalated && (
                    <div className="mt-2 flex items-center gap-2 text-sm text-red-700">
                      <AlertOctagon className="w-4 h-4" />
                      <span>Task escalated</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* At Risk Tasks */}
      {atRiskTasks.length > 0 && (
        <Card className="p-6 bg-yellow-50 border-yellow-200">
          <h3 className="text-yellow-900 mb-4">⚠️ Tasks Approaching SLA Deadline</h3>
          
          <div className="space-y-3">
            {atRiskTasks.map(task => {
              const timeRemaining = getTimeUntilSLABreach(task);
              
              return (
                <div key={task.id} className="p-4 bg-white rounded-lg border border-yellow-300">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-gray-900 mb-1">{task.name}</h4>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{formatSLATimeRemaining(timeRemaining)}</span>
                        {task.ownerTalentName && (
                          <>
                            <span>•</span>
                            <UserIcon className="w-4 h-4" />
                            <span>{task.ownerTalentName}</span>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <Badge className="bg-yellow-100 text-yellow-700 border-yellow-300">
                      AT RISK
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Active Escalations */}
      {activeEscalations.length > 0 && (
        <Card className="p-6 border-2 border-purple-300">
          <h3 className="text-purple-900 mb-4">🔔 Active Escalations ({activeEscalations.length})</h3>
          
          <div className="space-y-3">
            {activeEscalations.map(escalation => {
              const task = tasks.find(t => t.id === escalation.taskId);
              if (!task) return null;
              
              const daysOpen = Math.floor(
                (new Date().getTime() - new Date(escalation.createdAt).getTime()) / 
                (1000 * 60 * 60 * 24)
              );
              
              return (
                <div key={escalation.id} className="p-4 bg-purple-50 rounded-lg border border-purple-300">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="text-gray-900 mb-1">{task.name}</h4>
                      <p className="text-sm text-gray-700 mb-2">{escalation.description}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Clock className="w-3 h-3" />
                        <span>Opened {daysOpen} days ago</span>
                        <span>•</span>
                        <span className="capitalize">{escalation.reason.toLowerCase().replace(/_/g, ' ')}</span>
                      </div>
                    </div>
                    
                    <Badge className="bg-purple-600 text-white">
                      ESCALATED
                    </Badge>
                  </div>

                  {isAdmin && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2 border-purple-300 text-purple-700 hover:bg-purple-100"
                    >
                      Resolve Escalation
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Tasks Needing Escalation (Admin only) */}
      {isAdmin && tasksNeedingEscalation.length > 0 && (
        <Card className="p-6 bg-orange-50 border-orange-300">
          <h3 className="text-orange-900 mb-4">
            📊 Tasks Recommended for Escalation ({tasksNeedingEscalation.length})
          </h3>
          
          <p className="text-sm text-orange-800 mb-4">
            These tasks meet escalation criteria (significant SLA breach or critical delays):
          </p>

          <div className="space-y-2">
            {tasksNeedingEscalation.map(task => {
              const severity = getEscalationSeverity(task);
              const SeverityIcon = SEVERITY_ICONS[severity];
              
              return (
                <div key={task.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-orange-300">
                  <div className="flex items-center gap-3">
                    <SeverityIcon className="w-4 h-4 text-orange-600" />
                    <span className="text-gray-900">{task.name}</span>
                    <Badge className={SEVERITY_COLORS[severity]} variant="outline">
                      {severity}
                    </Badge>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => onEscalate && onEscalate(task.id)}
                  >
                    Escalate
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* No SLA issues */}
      {slaMetrics.total > 0 && breachedTasks.length === 0 && atRiskTasks.length === 0 && activeEscalations.length === 0 && (
        <Card className="p-6 bg-green-50 border-green-200">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <h3 className="text-green-900">All Tasks On Track! 🎉</h3>
              <p className="text-sm text-green-700 mt-1">
                All tasks with SLA are being delivered on time. Great job!
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
