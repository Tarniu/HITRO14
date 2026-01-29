/**
 * useNotificationScheduler Hook
 * 
 * React hook for managing automatic notification scheduling
 */

import { useEffect, useRef } from 'react';
import { User } from '../App';
import { useI18n } from '../contexts/I18nContext';
import {
  setupNotificationScheduler,
  setupDailyDigestScheduler,
  runScheduledNotifications,
} from '../services/notificationScheduler';

interface UseNotificationSchedulerOptions {
  enabled: boolean; // Enable/disable scheduler
  interval?: number; // Check interval in milliseconds (default: 1 hour)
  runOnMount?: boolean; // Run immediately on mount
}

export function useNotificationScheduler(
  getUsersCallback: () => User[],
  options: UseNotificationSchedulerOptions = { enabled: true }
) {
  const { language } = useI18n();
  const cleanupRef = useRef<(() => void) | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const { enabled = true, interval = 60 * 60 * 1000, runOnMount = true } = options;

  useEffect(() => {
    if (!enabled) {
      console.log('⏰ Notification scheduler disabled');
      return;
    }

    console.log('⏰ Setting up notification scheduler...');

    // Run immediately on mount if requested
    if (runOnMount) {
      console.log('🔔 Running initial notification check...');
      runScheduledNotifications(getUsersCallback(), language);
    }

    // Setup recurring scheduler
    intervalRef.current = setInterval(() => {
      console.log('🔔 Running scheduled notification check...');
      runScheduledNotifications(getUsersCallback(), language);
    }, interval);

    // Cleanup function
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        console.log('⏰ Notification scheduler stopped');
      }
    };
  }, [enabled, interval, runOnMount, language]);

  // Manual trigger function
  const triggerNow = async () => {
    console.log('🔔 Manually triggering notification check...');
    return await runScheduledNotifications(getUsersCallback(), language);
  };

  return {
    triggerNow,
    isActive: enabled && intervalRef.current !== null,
  };
}

// Hook for daily digest only
export function useDailyDigestScheduler(
  getUsersCallback: () => User[],
  enabled: boolean = true
) {
  const { language } = useI18n();
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!enabled) {
      console.log('📊 Daily digest scheduler disabled');
      return;
    }

    console.log('📊 Setting up daily digest scheduler...');

    // Setup daily digest scheduler
    cleanupRef.current = setupDailyDigestScheduler(getUsersCallback, language);

    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
      }
    };
  }, [enabled, language]);

  return {
    isActive: enabled && cleanupRef.current !== null,
  };
}

export default useNotificationScheduler;
