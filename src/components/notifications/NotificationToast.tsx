/**
 * NOTIFICATION TOAST
 * 
 * In-app toast notifications (compact/normal, info/warning/success/critical)
 * Premium concierge style
 */

import React from 'react';
import { X, Clock } from 'lucide-react';
import { Button } from '../ui/button';
import { Notification, getPriorityColor } from '../../types/notifications';
import { useI18n } from '../../contexts/I18nContext';

type ToastSize = 'compact' | 'normal';
type ToastType = 'info' | 'warning' | 'success' | 'critical';

interface NotificationToastProps {
  notification: Notification;
  size?: ToastSize;
  onAction?: () => void;
  onDismiss?: () => void;
  onSnooze?: (minutes: number) => void;
}

export function NotificationToast({
  notification,
  size = 'normal',
  onAction,
  onDismiss,
  onSnooze,
}: NotificationToastProps) {
  const { language } = useI18n();

  const priorityColors = getPriorityColor(notification.priority);
  const config = NOTIFICATION_CONFIGS[notification.type];

  const getToastType = (): ToastType => {
    switch (notification.priority) {
      case 'P0':
        return 'critical';
      case 'P1':
        return 'warning';
      case 'P2':
        return 'info';
      default:
        return 'info';
    }
  };

  const type = getToastType();

  const typeStyles = {
    info: 'bg-blue-50 border-blue-200 text-blue-900',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-900',
    success: 'bg-green-50 border-green-200 text-green-900',
    critical: 'bg-red-50 border-red-200 text-red-900',
  };

  const iconStyles = {
    info: 'text-blue-600',
    warning: 'text-yellow-600',
    success: 'text-green-600',
    critical: 'text-red-600',
  };

  return (
    <div
      className={`
        rounded-lg border shadow-lg p-4 
        ${typeStyles[type]}
        ${size === 'compact' ? 'max-w-sm' : 'max-w-md'}
        animate-in slide-in-from-top-5 duration-300
      `}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <span className={`text-lg ${iconStyles[type]}`}>
            {config.icon}
          </span>

          {/* Title */}
          <div className="flex-1">
            <h4 className="font-medium text-sm">{notification.title}</h4>
            {size === 'normal' && notification.message && (
              <p className="text-sm opacity-80 mt-1 line-clamp-2">
                {notification.message}
              </p>
            )}
          </div>
        </div>

        {/* Dismiss */}
        <button
          onClick={onDismiss}
          className="opacity-60 hover:opacity-100 transition-opacity"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Metadata */}
      {size === 'normal' && notification.estimatedDuration && (
        <p className="text-xs opacity-60 ml-9 mb-3">
          {notification.estimatedDuration}
        </p>
      )}

      {/* Actions */}
      {size === 'normal' && (
        <div className="flex items-center gap-2 ml-9">
          {notification.actionLabel && onAction && (
            <Button
              onClick={onAction}
              size="sm"
              className={type === 'critical' ? 'bg-red-600 hover:bg-red-700' : ''}
            >
              {notification.actionLabel}
            </Button>
          )}

          {onSnooze && notification.priority !== 'P0' && (
            <Button
              onClick={() => onSnooze(60)}
              variant="ghost"
              size="sm"
              className="text-xs"
            >
              <Clock className="size-3 mr-1" />
              {language === 'pl' ? 'Za 1h' : 'In 1h'}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// TOAST QUEUE MANAGER
// ============================================================================

import { NOTIFICATION_CONFIGS } from '../../types/notifications';

interface ToastQueueProps {
  notifications: Notification[];
  maxVisible?: number;
  onAction?: (notification: Notification) => void;
  onDismiss?: (notificationId: string) => void;
  onSnooze?: (notificationId: string, minutes: number) => void;
}

export function ToastQueue({
  notifications,
  maxVisible = 1,
  onAction,
  onDismiss,
  onSnooze,
}: ToastQueueProps) {
  // Show only the most recent (or highest priority) toast
  const visibleToasts = notifications
    .sort((a, b) => {
      // Sort by priority first (P0 > P1 > P2)
      const priorityOrder = { P0: 0, P1: 1, P2: 2 };
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDiff !== 0) return priorityDiff;

      // Then by time (newest first)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .slice(0, maxVisible);

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {visibleToasts.map(notification => (
        <NotificationToast
          key={notification.id}
          notification={notification}
          onAction={() => onAction?.(notification)}
          onDismiss={() => onDismiss?.(notification.id)}
          onSnooze={minutes => onSnooze?.(notification.id, minutes)}
        />
      ))}

      {/* Queue indicator */}
      {notifications.length > maxVisible && (
        <div className="text-center">
          <p className="text-xs text-neutral-500">
            +{notifications.length - maxVisible} more
          </p>
        </div>
      )}
    </div>
  );
}
