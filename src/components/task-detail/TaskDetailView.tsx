import React, { useState } from 'react';
import { OrderTask, User, TaskCheckpoint, TaskBlockedReason } from '../../App';
import { Play, Pause, AlertCircle, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { useTranslation } from '../../contexts/I18nContext';
import {
  startTimeLog,
  stopTimeLog,
  findActiveTimeLog,
  calculateTotalTimeLogged,
  formatDuration,
  updateTaskProgress,
  reachCheckpoint,
  getNextCheckpoint,
  blockTask,
  unblockTask,
  calculateVelocity,
  estimateCompletionTime,
} from '../../services/progressTrackingService';
import {
  calculateRiskWindow,
  detectTaskRiskStatus,
  generateRecoveryOptions,
} from '../../services/riskManagementService';

type TaskDetailViewProps = {
  task: OrderTask;
  user: User;
  onTaskUpdate: (updatedTask: OrderTask) => void;
  onRequestHelp?: () => void;
};

export function TaskDetailView({ task, user, onTaskUpdate, onRequestHelp }: TaskDetailViewProps) {
  const { t } = useTranslation();
  const [progressInput, setProgressInput] = useState(task.progressPercent || 0);
  const [isTimerRunning, setIsTimerRunning] = useState(!!findActiveTimeLog(task, user.id));
  const [showBlockModal, setShowBlockModal] = useState(false);

  // Calculate metrics
  const totalTimeLogged = calculateTotalTimeLogged(task);
  const riskStatus = detectTaskRiskStatus(task);
  const velocity = calculateVelocity(task);
  const estimatedCompletion = estimateCompletionTime(task);
  const nextCheckpoint = getNextCheckpoint(task);

  // Handle timer
  const handleToggleTimer = () => {
    if (isTimerRunning) {
      // Stop timer
      const activeLog = findActiveTimeLog(task, user.id);
      if (activeLog) {
        const stoppedLog = stopTimeLog(activeLog);
        const updatedTimeLogs = [
          ...(task.timeLogs || []).filter(log => log.id !== activeLog.id),
          stoppedLog,
        ];
        
        onTaskUpdate({
          ...task,
          timeLogs: updatedTimeLogs,
          lastProgressAt: new Date().toISOString(),
        });
      }
      setIsTimerRunning(false);
    } else {
      // Start timer
      const newLog = startTimeLog(task.id, user.id, user.name);
      const updatedTimeLogs = [...(task.timeLogs || []), newLog];
      
      onTaskUpdate({
        ...task,
        timeLogs: updatedTimeLogs,
        status: task.status === 'PLANNED' ? 'IN_PROGRESS' : task.status,
        startedAt: task.startedAt || new Date().toISOString(),
        lastProgressAt: new Date().toISOString(),
      });
      setIsTimerRunning(true);
    }
  };

  // Handle progress update
  const handleProgressUpdate = () => {
    const updatedTask = updateTaskProgress(task, progressInput);
    onTaskUpdate(updatedTask);
  };

  // Handle checkpoint reached
  const handleCheckpointReached = (checkpoint: TaskCheckpoint) => {
    const reachedCheckpoint = reachCheckpoint(checkpoint);
    const updatedCheckpoints = task.checkpoints?.map(cp =>
      cp.id === checkpoint.id ? reachedCheckpoint : cp
    );
    
    onTaskUpdate({
      ...task,
      checkpoints: updatedCheckpoints,
      progressPercent: Math.max(task.progressPercent || 0, checkpoint.targetPercent),
      lastProgressAt: new Date().toISOString(),
    });
  };

  // Handle block/unblock
  const handleBlockTask = (reason: TaskBlockedReason) => {
    const blockedTask = blockTask(task, reason);
    onTaskUpdate(blockedTask);
    setShowBlockModal(false);
  };

  const handleUnblockTask = () => {
    const unblockedTask = unblockTask(task);
    onTaskUpdate(unblockedTask);
  };

  // Calculate risk window if estimates exist
  let riskWindow = null;
  if (task.estimatedMinHours && task.estimatedLikelyHours && task.estimatedMaxHours && task.confidenceScore) {
    riskWindow = calculateRiskWindow(
      task.estimatedMinHours,
      task.estimatedLikelyHours,
      task.estimatedMaxHours,
      task.confidenceScore
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">{task.name}</h2>
        <div className="flex items-center gap-2 mt-2">
          <span className={`px-2 py-1 rounded text-sm ${
            riskStatus === 'ON_TRACK' ? 'bg-green-100 text-green-800' :
            riskStatus === 'AT_RISK' ? 'bg-yellow-100 text-yellow-800' :
            riskStatus === 'BLOCKED' ? 'bg-red-100 text-red-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {riskStatus}
          </span>
          <span className="text-sm text-gray-600">
            {formatDuration(totalTimeLogged)} logged
          </span>
        </div>
      </div>

      {/* Estimation Section */}
      {riskWindow && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold mb-2">Time Estimate</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Minimum:</span>
              <span className="font-medium">{task.estimatedMinHours}h</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Most Likely:</span>
              <span className="font-medium">{task.estimatedLikelyHours}h</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Maximum:</span>
              <span className="font-medium">{task.estimatedMaxHours}h</span>
            </div>
            <div className="mt-3 pt-3 border-t border-blue-200">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Expected Duration:</span>
                <span className="font-semibold">{riskWindow.expected.toFixed(1)}h</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">With Risk Buffer:</span>
                <span className="font-semibold">{riskWindow.p80.toFixed(1)}h</span>
              </div>
              <div className="mt-2">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Confidence: {task.confidenceScore}%</span>
                  <span>Risk window: +{riskWindow.riskWindow.toFixed(1)}h</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Timer Section */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold mb-3">Time Tracker</h3>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-3xl font-mono font-bold">
              {formatDuration(totalTimeLogged)}
            </div>
            <div className="text-sm text-gray-600 mt-1">
              Total time logged
            </div>
          </div>
          <button
            onClick={handleToggleTimer}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
              isTimerRunning
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {isTimerRunning ? (
              <>
                <Pause className="w-5 h-5" />
                Stop
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                Start
              </>
            )}
          </button>
        </div>

        {/* Velocity indicator */}
        {velocity !== null && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                <span className="text-gray-600">Current velocity:</span>
              </div>
              <span className="font-medium">{velocity.toFixed(1)}% per hour</span>
            </div>
            {estimatedCompletion && (
              <div className="flex items-center justify-between text-sm mt-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">Estimated completion:</span>
                </div>
                <span className="font-medium">
                  {new Date(estimatedCompletion).toLocaleDateString()} {new Date(estimatedCompletion).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Progress Section */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold mb-3">Progress</h3>
        
        {/* Progress slider */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Current progress</span>
            <span className="font-semibold text-lg">{progressInput}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={progressInput}
            onChange={(e) => setProgressInput(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <button
            onClick={handleProgressUpdate}
            className="mt-2 w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Update Progress
          </button>
        </div>

        {/* Progress bar */}
        <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              riskStatus === 'ON_TRACK' ? 'bg-green-500' :
              riskStatus === 'AT_RISK' ? 'bg-yellow-500' :
              'bg-red-500'
            }`}
            style={{ width: `${task.progressPercent || 0}%` }}
          />
        </div>
      </div>

      {/* Checkpoints Section */}
      {task.checkpoints && task.checkpoints.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold mb-3">Checkpoints</h3>
          <div className="space-y-3">
            {task.checkpoints.map((checkpoint) => (
              <div
                key={checkpoint.id}
                className={`flex items-start gap-3 p-3 rounded-lg border ${
                  checkpoint.reachedAt
                    ? 'bg-green-50 border-green-200'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {checkpoint.reachedAt ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{checkpoint.name}</span>
                    <span className="text-sm text-gray-600">{checkpoint.targetPercent}%</span>
                  </div>
                  {checkpoint.notes && (
                    <p className="text-sm text-gray-600 mt-1">{checkpoint.notes}</p>
                  )}
                  {checkpoint.reachedAt && (
                    <p className="text-xs text-green-600 mt-1">
                      ✓ Reached {new Date(checkpoint.reachedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
                {!checkpoint.reachedAt && (task.progressPercent || 0) >= checkpoint.targetPercent && (
                  <button
                    onClick={() => handleCheckpointReached(checkpoint)}
                    className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600"
                  >
                    Mark Reached
                  </button>
                )}
              </div>
            ))}
          </div>
          
          {nextCheckpoint && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 text-sm">
                <AlertCircle className="w-4 h-4 text-blue-600" />
                <span className="font-medium">Next milestone:</span>
                <span>{nextCheckpoint.name} ({nextCheckpoint.targetPercent}%)</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Blocking Section */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold mb-3">Task Status</h3>
        
        {task.blockedReason ? (
          <div className="space-y-3">
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="font-medium text-red-900">Task is blocked</div>
                <div className="text-sm text-red-700 mt-1">
                  {task.blockedReason.replace(/_/g, ' ')}
                </div>
                {task.blockedAt && (
                  <div className="text-xs text-red-600 mt-1">
                    Since {new Date(task.blockedAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={handleUnblockTask}
              className="w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
            >
              Unblock Task
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowBlockModal(true)}
            className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            Mark as Blocked
          </button>
        )}
      </div>

      {/* Request Help Section */}
      {onRequestHelp && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold mb-2">Need Help?</h3>
          <p className="text-sm text-gray-600 mb-3">
            If you're stuck or need guidance, request assistance from a senior team member.
          </p>
          <button
            onClick={onRequestHelp}
            className="w-full px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
          >
            Request Mentoring Support
          </button>
        </div>
      )}

      {/* Block Modal */}
      {showBlockModal && (
        <BlockReasonModal
          onSelect={handleBlockTask}
          onCancel={() => setShowBlockModal(false)}
        />
      )}
    </div>
  );
}

// Block Reason Modal Component
function BlockReasonModal({
  onSelect,
  onCancel,
}: {
  onSelect: (reason: TaskBlockedReason) => void;
  onCancel: () => void;
}) {
  const reasons: { value: TaskBlockedReason; label: string }[] = [
    { value: 'AWAITING_CLIENT_FEEDBACK', label: 'Waiting for client feedback' },
    { value: 'AWAITING_ASSETS', label: 'Waiting for assets or materials' },
    { value: 'AWAITING_DECISION', label: 'Waiting for decision (client/admin)' },
    { value: 'AWAITING_LICENSING', label: 'Waiting for license or permission' },
    { value: 'TECHNICAL_ISSUES', label: 'Technical problems' },
    { value: 'DEPENDENCY_BLOCKED', label: 'Dependent task is blocked' },
    { value: 'OTHER', label: 'Other reason' },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-lg font-semibold mb-4">Why is this task blocked?</h3>
        <div className="space-y-2">
          {reasons.map((reason) => (
            <button
              key={reason.value}
              onClick={() => onSelect(reason.value)}
              className="w-full text-left px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {reason.label}
            </button>
          ))}
        </div>
        <button
          onClick={onCancel}
          className="w-full mt-4 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
