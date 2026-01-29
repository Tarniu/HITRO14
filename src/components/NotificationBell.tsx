import { useState, useEffect, useRef } from 'react';
import { User, Order, OrderTask } from '../App';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card } from './ui/card';
import {
  Bell,
  BellRing,
  Check,
  CheckCheck,
  Clock,
  AlertTriangle,
  Trash2,
  Settings,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatDistanceToNow } from 'date-fns';
import { pl, enUS } from 'date-fns/locale';
import { 
  loadNotifications as loadNotificationsFromSupabase,
  markAsRead as markAsReadInSupabase,
  markAllAsRead as markAllAsReadInSupabase,
  deleteNotification as deleteNotificationFromSupabase,
  getUnreadCount as getUnreadCountFromSupabase,
  subscribeToNotifications
} from '../services/supabase/notificationService';

export type InAppNotificationType =
  | 'TASK_OVERDUE'
  | 'TASK_APPROACHING'
  | 'TASK_COMPLETED'
  | 'ORDER_STATUS_CHANGE'
  | 'PAYMENT_REQUIRED'
  | 'MESSAGE_RECEIVED'
  | 'SYSTEM_ALERT'
  | 'OTHER';

export type InAppNotification = {
  id: string;
  type: InAppNotificationType;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  actionUrl?: string; // URL to navigate when clicked
  actionLabel?: string; // Label for action button
  metadata?: {
    orderId?: string;
    taskId?: string;
    userId?: string;
    priority?: 'low' | 'medium' | 'high' | 'critical';
  };
};

type NotificationBellProps = {
  user: User;
  notifications: InAppNotification[];
  onNotificationClick: (notification: InAppNotification) => void;
  onNotificationRead: (notificationId: string) => void;
  onNotificationDelete: (notificationId: string) => void;
  onMarkAllRead: () => void;
  onDeleteAll: () => void;
  language?: 'pl' | 'en';
};

export function NotificationBell({
  user,
  notifications,
  onNotificationClick,
  onNotificationRead,
  onNotificationDelete,
  onMarkAllRead,
  onDeleteAll,
  language = 'pl',
}: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const hasUnread = unreadCount > 0;

  const filteredNotifications =
    filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleNotificationClick = (notification: InAppNotification) => {
    onNotificationClick(notification);
    if (!notification.read) {
      onNotificationRead(notification.id);
    }
    setIsOpen(false);
  };

  const getNotificationIcon = (type: InAppNotificationType) => {
    switch (type) {
      case 'TASK_OVERDUE':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'TASK_APPROACHING':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'TASK_COMPLETED':
        return <Check className="w-5 h-5 text-green-600" />;
      case 'PAYMENT_REQUIRED':
        return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      case 'MESSAGE_RECEIVED':
        return <Bell className="w-5 h-5 text-blue-600" />;
      case 'SYSTEM_ALERT':
        return <BellRing className="w-5 h-5 text-purple-600" />;
      default:
        return <Bell className="w-5 h-5 text-gray-600" />;
    }
  };

  const getNotificationColor = (priority?: 'low' | 'medium' | 'high' | 'critical') => {
    switch (priority) {
      case 'critical':
        return 'bg-red-50 border-red-200';
      case 'high':
        return 'bg-orange-50 border-orange-200';
      case 'medium':
        return 'bg-yellow-50 border-yellow-200';
      case 'low':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      return formatDistanceToNow(date, {
        addSuffix: true,
        locale: language === 'pl' ? pl : enUS,
      });
    } catch {
      return timestamp;
    }
  };

  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      notifications: { pl: 'Powiadomienia', en: 'Notifications' },
      markAllRead: { pl: 'Oznacz wszystkie jako przeczytane', en: 'Mark all as read' },
      deleteAll: { pl: 'Usuń wszystkie', en: 'Delete all' },
      all: { pl: 'Wszystkie', en: 'All' },
      unread: { pl: 'Nieprzeczytane', en: 'Unread' },
      noNotifications: { pl: 'Brak powiadomień', en: 'No notifications' },
      noUnread: { pl: 'Brak nieprzeczytanych', en: 'No unread notifications' },
      settings: { pl: 'Ustawienia', en: 'Settings' },
    };
    return translations[key]?.[language] || key;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Icon Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 rounded-lg transition-all ${
          hasUnread
            ? 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
      >
        {hasUnread ? (
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500 }}
          >
            <BellRing className="w-6 h-6" />
          </motion.div>
        ) : (
          <Bell className="w-6 h-6" />
        )}

        {/* Unread Badge */}
        {hasUnread && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.div>
        )}
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-[600px] flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-lg">{t('notifications')}</h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Filter Tabs */}
              <div className="flex gap-2">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                    filter === 'all'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {t('all')} ({notifications.length})
                </button>
                <button
                  onClick={() => setFilter('unread')}
                  className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                    filter === 'unread'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {t('unread')} ({unreadCount})
                </button>
              </div>
            </div>

            {/* Notifications List */}
            <div className="flex-1 overflow-y-auto">
              {filteredNotifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                  <Bell className="w-12 h-12 mb-3 opacity-30" />
                  <p className="text-sm">
                    {filter === 'unread' ? t('noUnread') : t('noNotifications')}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {filteredNotifications.map((notification) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`p-4 cursor-pointer transition-all ${
                        !notification.read ? 'bg-indigo-50/50' : 'hover:bg-gray-50'
                      } ${getNotificationColor(notification.metadata?.priority)}`}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex items-start gap-3">
                        {/* Icon */}
                        <div className="flex-shrink-0 mt-1">
                          {getNotificationIcon(notification.type)}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <p
                              className={`text-sm ${
                                !notification.read ? 'font-bold' : 'font-semibold'
                              } line-clamp-1`}
                            >
                              {notification.title}
                            </p>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-indigo-600 rounded-full flex-shrink-0 mt-1" />
                            )}
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-gray-400">
                              {formatTimestamp(notification.createdAt)}
                            </p>
                            {notification.actionLabel && (
                              <span className="text-xs font-semibold text-indigo-600">
                                {notification.actionLabel} →
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Delete Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onNotificationDelete(notification.id);
                          }}
                          className="p-1 hover:bg-gray-200 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4 h-4 text-gray-500" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Actions */}
            {notifications.length > 0 && (
              <div className="p-3 border-t border-gray-200 flex gap-2">
                {hasUnread && (
                  <Button
                    onClick={onMarkAllRead}
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs"
                  >
                    <CheckCheck className="w-4 h-4 mr-1" />
                    {t('markAllRead')}
                  </Button>
                )}
                <Button
                  onClick={onDeleteAll}
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  {t('deleteAll')}
                </Button>
                <Button
                  onClick={() => {
                    setIsOpen(false);
                    // Navigate to settings
                    window.location.href = '/settings?tab=notifications';
                  }}
                  variant="outline"
                  size="sm"
                  className="px-3"
                >
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Helper hook for managing in-app notifications
export function useInAppNotifications(userId: string) {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);

  // Add notification
  const addNotification = (notification: Omit<InAppNotification, 'id' | 'createdAt' | 'read'>) => {
    const newNotification: InAppNotification = {
      ...notification,
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      read: false,
    };

    setNotifications((prev) => [newNotification, ...prev]);

    // Play notification sound
    playNotificationSound();

    // Show browser notification if permission granted
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/hitro-icon-192.png',
        badge: '/hitro-badge-72.png',
      });
    }

    return newNotification;
  };

  // Mark as read
  const markAsRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
    
    // Sync to Supabase
    markAsReadInSupabase(notificationId, userId).then(success => {
      if (success) {
        console.log('✅ NotificationBell: Marked as read in Supabase');
      }
    });
  };

  // Mark all as read
  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    
    // Sync to Supabase
    markAllAsReadInSupabase(userId).then(count => {
      console.log(`✅ NotificationBell: Marked ${count} notifications as read`);
    });
  };

  // Delete notification
  const deleteNotification = (notificationId: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    
    // Delete from Supabase
    deleteNotificationFromSupabase(notificationId, userId).then(success => {
      if (success) {
        console.log('✅ NotificationBell: Deleted from Supabase');
      }
    });
  };

  // Delete all
  const deleteAll = () => {
    setNotifications([]);
  };

  // Load notifications from Supabase on mount
  useEffect(() => {
    console.log('[NotificationBell] Loading notifications from Supabase');
    
    loadNotificationsFromSupabase(userId, { limit: 50 }).then(loaded => {
      if (loaded.length > 0) {
        // Transform Supabase notifications to InAppNotification format
        const transformed: InAppNotification[] = loaded.map(n => ({
          id: n.id,
          type: 'OTHER' as InAppNotificationType, // Map to local type
          title: n.subject,
          message: n.message,
          createdAt: n.created_at,
          read: !!n.read_at,
          actionUrl: n.action_url,
          priority: n.priority === 'URGENT' || n.priority === 'CRITICAL' ? 'high' : 'normal',
          relatedProjectId: n.related_order_id,
          relatedTaskId: n.related_task_id,
        }));
        
        setNotifications(transformed);
        console.log('✅ NotificationBell: Loaded', loaded.length, 'notifications');
      }
    });
    
    // Subscribe to real-time notifications
    const unsubscribe = subscribeToNotifications(userId, (newNotification) => {
      console.log('✅ NotificationBell: New notification received');
      
      const transformed: InAppNotification = {
        id: newNotification.id,
        type: 'OTHER' as InAppNotificationType,
        title: newNotification.subject,
        message: newNotification.message,
        createdAt: newNotification.created_at,
        read: false,
        actionUrl: newNotification.action_url,
        priority: newNotification.priority === 'URGENT' || newNotification.priority === 'CRITICAL' ? 'high' : 'normal',
        relatedProjectId: newNotification.related_order_id,
        relatedTaskId: newNotification.related_task_id,
      };
      
      setNotifications(prev => [transformed, ...prev]);
      
      // Play sound
      playNotificationSound();
      
      // Show browser notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(transformed.title, {
          body: transformed.message,
          icon: '/hitro-icon-192.png',
          badge: '/hitro-badge-72.png',
        });
      }
    });
    
    return () => {
      unsubscribe();
    };
  }, [userId]);

  return {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAll,
    unreadCount: notifications.filter((n) => !n.read).length,
  };
}

// Play notification sound
function playNotificationSound() {
  // Use Web Audio API for custom sound
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.value = 800;
  oscillator.type = 'sine';

  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.5);
}
