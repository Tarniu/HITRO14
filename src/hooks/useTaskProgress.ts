import { useState, useCallback, useMemo } from 'react';
import { OrderTask, TaskTimeLog, TaskCheckpoint } from '../App';
import {
  startTimeLog,
  stopTimeLog,
  findActiveTimeLog,
  calculateTotalTimeLogged,
  calculateTimeLoggedByUser,
  updateTaskProgress,
  reachCheckpoint,
  blockTask,
  unblockTask,
  formatDuration,
} from '../services/progressTrackingService';

/**
 * Hook for task progress tracking
 * Provides time logging, progress updates, and checkpoint management
 */
export function useTaskProgress(
  task: OrderTask | null,
  userId: string,
  userName: string,
  onTaskUpdate: (updatedTask: OrderTask) => void
) {
  const [isTimerRunning, setIsTimerRunning] = useState(() => {
    if (!task) return false;
    return !!findActiveTimeLog(task, userId);
  });

  // Calculate metrics
  const totalTimeLogged = useMemo(() => {
    if (!task) return 0;
    return calculateTotalTimeLogged(task);
  }, [task]);

  const userTimeLogged = useMemo(() => {
    if (!task) return 0;
    return calculateTimeLoggedByUser(task, userId);
  }, [task, userId]);

  const activeTimeLog = useMemo(() => {
    if (!task) return null;
    return findActiveTimeLog(task, userId);
  }, [task, userId]);

  // Toggle timer (start/stop)
  const toggleTimer = useCallback(() => {
    if (!task) return;

    if (isTimerRunning) {
      // Stop timer
      const activeLog = findActiveTimeLog(task, userId);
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
      const newLog = startTimeLog(task.id, userId, userName);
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
  }, [task, userId, userName, isTimerRunning, onTaskUpdate]);

  // Update progress
  const updateProgress = useCallback((newProgress: number) => {
    if (!task) return;
    const updatedTask = updateTaskProgress(task, newProgress);
    onTaskUpdate(updatedTask);
  }, [task, onTaskUpdate]);

  // Reach checkpoint
  const markCheckpointReached = useCallback((checkpoint: TaskCheckpoint) => {
    if (!task) return;
    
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
  }, [task, onTaskUpdate]);

  // Block task
  const markAsBlocked = useCallback((reason: string) => {
    if (!task) return;
    const blockedTask = blockTask(task, reason);
    onTaskUpdate(blockedTask);
  }, [task, onTaskUpdate]);

  // Unblock task
  const markAsUnblocked = useCallback(() => {
    if (!task) return;
    const unblockedTask = unblockTask(task);
    onTaskUpdate(unblockedTask);
  }, [task, onTaskUpdate]);

  // Format time for display
  const formattedTotalTime = useMemo(() => {
    return formatDuration(totalTimeLogged);
  }, [totalTimeLogged]);

  const formattedUserTime = useMemo(() => {
    return formatDuration(userTimeLogged);
  }, [userTimeLogged]);

  return {
    // State
    isTimerRunning,
    activeTimeLog,
    
    // Metrics
    totalTimeLogged,
    userTimeLogged,
    formattedTotalTime,
    formattedUserTime,
    
    // Actions
    toggleTimer,
    updateProgress,
    markCheckpointReached,
    markAsBlocked,
    markAsUnblocked,
  };
}
