import React from 'react';
import { AlertTriangle, Clock, DollarSign, Lock, Play } from 'lucide-react';
import { PriorityQueueItem } from '../../types/talent-reliability';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface PriorityQueueViewProps {
  queue: PriorityQueueItem[];
  onStartTask?: (taskId: string) => void;
  onViewDetails?: (taskId: string) => void;
}

export function PriorityQueueView({
  queue,
  onStartTask,
  onViewDetails
}: PriorityQueueViewProps) {
  const getPriorityConfig = (priority: PriorityQueueItem['priority']) => {
    switch (priority) {
      case 'CRITICAL':
        return {
          bg: 'bg-red-50',
          border: 'border-red-300',
          badge: 'bg-red-600 text-white',
          icon: '🔥'
        };
      case 'HIGH':
        return {
          bg: 'bg-orange-50',
          border: 'border-orange-300',
          badge: 'bg-orange-600 text-white',
          icon: '⚡'
        };
      case 'MEDIUM':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-300',
          badge: 'bg-yellow-600 text-white',
          icon: '📌'
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-300',
          badge: 'bg-gray-600 text-white',
          icon: '•'
        };
    }
  };

  const getStatusConfig = (status: PriorityQueueItem['status']) => {
    switch (status) {
      case 'READY':
        return { bg: 'bg-green-100', text: 'text-green-800', label: 'Ready to Start' };
      case 'BLOCKED':
        return { bg: 'bg-red-100', text: 'text-red-800', label: 'Blocked' };
      case 'IN_PROGRESS':
        return { bg: 'bg-blue-100', text: 'text-blue-800', label: 'In Progress' };
      case 'REVIEW':
        return { bg: 'bg-purple-100', text: 'text-purple-800', label: 'In Review' };
    }
  };

  if (queue.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
        <p className="text-sm text-gray-600">
          No tasks in queue
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {queue.map((item, index) => {
        const priorityConfig = getPriorityConfig(item.priority);
        const statusConfig = getStatusConfig(item.status);

        return (
          <Card
            key={item.taskId}
            className={`p-4 border-2 ${priorityConfig.border} ${priorityConfig.bg} transition-all hover:shadow-md`}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start gap-3 flex-1">
                {/* Priority number */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  index === 0 ? 'bg-blue-600 text-white' : 'bg-white border-2 border-gray-300 text-gray-700'
                }`}>
                  <span className="text-sm font-bold">{index + 1}</span>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-medium text-gray-900">
                      {item.taskName}
                    </h4>
                    <Badge className={`${priorityConfig.badge} text-xs`}>
                      {priorityConfig.icon} {item.priority}
                    </Badge>
                    {index === 0 && (
                      <Badge className="bg-blue-600 text-white text-xs">
                        Next Up
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-gray-600">
                    {item.projectName}
                  </p>
                </div>
              </div>

              <Badge className={`${statusConfig.bg} ${statusConfig.text} text-xs ml-2`}>
                {statusConfig.label}
              </Badge>
            </div>

            {/* Priority reason */}
            <div className="mb-3 p-2 bg-white border border-gray-200 rounded">
              <p className="text-xs text-gray-700">
                <strong>Why priority:</strong> {item.priorityReason}
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              {/* Due date */}
              <div className={`p-2 bg-white rounded border ${
                item.isOverdue 
                  ? 'border-red-300' 
                  : item.daysUntilDue <= 1
                  ? 'border-orange-300'
                  : 'border-gray-200'
              }`}>
                <div className="flex items-center gap-1 mb-1">
                  <Clock className={`w-3 h-3 ${
                    item.isOverdue 
                      ? 'text-red-500' 
                      : item.daysUntilDue <= 1
                      ? 'text-orange-500'
                      : 'text-gray-500'
                  }`} />
                  <p className="text-xs text-gray-600">Due</p>
                </div>
                <p className={`text-xs font-medium ${
                  item.isOverdue 
                    ? 'text-red-900' 
                    : item.daysUntilDue <= 1
                    ? 'text-orange-900'
                    : 'text-gray-900'
                }`}>
                  {item.isOverdue 
                    ? 'Overdue!' 
                    : item.daysUntilDue === 0
                    ? 'Today'
                    : item.daysUntilDue === 1
                    ? 'Tomorrow'
                    : `${item.daysUntilDue}d`
                  }
                </p>
              </div>

              {/* Estimated pay */}
              <div className="p-2 bg-white rounded border border-gray-200">
                <div className="flex items-center gap-1 mb-1">
                  <DollarSign className="w-3 h-3 text-gray-500" />
                  <p className="text-xs text-gray-600">Pay</p>
                </div>
                <p className="text-xs font-medium text-gray-900">
                  {item.estimatedPay} PLN
                </p>
              </div>

              {/* Bonus */}
              <div className="p-2 bg-green-50 rounded border border-green-200">
                <div className="flex items-center gap-1 mb-1">
                  <span className="text-xs">🎁</span>
                  <p className="text-xs text-green-700">Bonus</p>
                </div>
                <p className="text-xs font-medium text-green-900">
                  +{item.potentialBonus}
                </p>
              </div>
            </div>

            {/* Blocked reason */}
            {item.status === 'BLOCKED' && item.blockReason && (
              <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded">
                <div className="flex items-start gap-2">
                  <Lock className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-red-900 mb-1">
                      Cannot Start Yet
                    </p>
                    <p className="text-xs text-red-800">
                      {item.blockReason}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              {item.canStart && item.status === 'READY' && onStartTask && (
                <Button
                  onClick={() => onStartTask(item.taskId)}
                  className={`flex-1 text-white ${
                    index === 0
                      ? 'bg-blue-600 hover:bg-blue-700'
                      : 'bg-gray-600 hover:bg-gray-700'
                  }`}
                >
                  <Play className="w-4 h-4 mr-2" />
                  {item.nextAction}
                </Button>
              )}

              {!item.canStart && (
                <div className="flex-1 text-center py-2 px-4 bg-gray-100 rounded text-xs text-gray-600">
                  {item.nextAction}
                </div>
              )}

              {onViewDetails && (
                <Button
                  onClick={() => onViewDetails(item.taskId)}
                  variant="outline"
                  className="text-xs px-3"
                >
                  Details
                </Button>
              )}
            </div>

            {/* Overdue warning */}
            {item.isOverdue && (
              <div className="mt-3 p-2 bg-red-100 border border-red-300 rounded">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-red-900">
                    <strong>This task is overdue.</strong> Please complete as soon as possible or contact your PM if you need support.
                  </p>
                </div>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
