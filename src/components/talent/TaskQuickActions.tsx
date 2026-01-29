import React, { useState } from 'react';
import { OrderTask } from '../../App';
import { Play, Pause, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useTaskProgress } from '../../hooks/useTaskProgress';
import { useTaskRisk } from '../../hooks/useTaskRisk';

type TaskQuickActionsProps = {
  task: OrderTask;
  userId: string;
  userName: string;
  onTaskUpdate: (updatedTask: OrderTask) => void;
  onOpenDetails?: () => void;
};

export function TaskQuickActions({
  task,
  userId,
  userName,
  onTaskUpdate,
  onOpenDetails,
}: TaskQuickActionsProps) {
  const {
    isTimerRunning,
    formattedTotalTime,
    toggleTimer,
  } = useTaskProgress(task, userId, userName, onTaskUpdate);

  const {
    riskStatus,
    velocity,
    nextCheckpoint,
  } = useTaskRisk(task);

  return (
    <div className="flex items-center gap-2">
      {/* Timer Button */}
      <button
        onClick={toggleTimer}
        className={`flex items-center gap-1 px-3 py-1.5 rounded text-sm font-medium transition-colors ${
          isTimerRunning
            ? 'bg-red-500 hover:bg-red-600 text-white'
            : 'bg-green-500 hover:bg-green-600 text-white'
        }`}
        title={isTimerRunning ? 'Stop timer' : 'Start timer'}
      >
        {isTimerRunning ? (
          <>
            <Pause className="w-3 h-3" />
            <span>{formattedTotalTime}</span>
          </>
        ) : (
          <>
            <Play className="w-3 h-3" />
            <span>Start</span>
          </>
        )}
      </button>

      {/* Risk Status Badge */}
      {riskStatus && riskStatus !== 'ON_TRACK' && (
        <div
          className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold ${
            riskStatus === 'BLOCKED' ? 'bg-red-100 text-red-800' :
            riskStatus === 'DELAYED' ? 'bg-orange-100 text-orange-800' :
            riskStatus === 'AT_RISK' ? 'bg-yellow-100 text-yellow-800' :
            'bg-gray-100 text-gray-800'
          }`}
        >
          <AlertCircle className="w-3 h-3" />
          <span>{riskStatus}</span>
        </div>
      )}

      {/* Velocity Indicator */}
      {velocity !== null && velocity > 0 && (
        <div className="flex items-center gap-1 text-xs text-gray-600">
          <TrendingUp className="w-3 h-3" />
          <span>{velocity.toFixed(1)}%/h</span>
        </div>
      )}

      {/* Next Checkpoint */}
      {nextCheckpoint && (
        <div className="flex items-center gap-1 text-xs text-blue-600">
          <CheckCircle2 className="w-3 h-3" />
          <span>Next: {nextCheckpoint.name}</span>
        </div>
      )}

      {/* Details Button */}
      {onOpenDetails && (
        <button
          onClick={onOpenDetails}
          className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded text-sm font-medium"
        >
          Details
        </button>
      )}
    </div>
  );
}
