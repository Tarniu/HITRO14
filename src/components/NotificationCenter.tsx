import { useState, useEffect, useRef } from 'react';
import { User, Order } from '../App';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import {
  Bell,
  BellRing,
  Filter,
  X,
  CheckCheck,
  Trash2,
  AlertTriangle,
  AlertCircle,
  Info,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatDistanceToNow } from 'date-fns';
import { pl, enUS } from 'date-fns/locale';
import {
  Notification,
  NotificationPriority,
  NotificationType,
  getPriorityColor,
  getPriorityLabel,
  NOTIFICATION_CONFIGS,
  filterNotificationsForRole,
  getUnreadCountByPriority,
} from '../types/notifications';
import {
  getUserNotifications,
  getUnreadNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
  getNotificationsByProject,
} from '../services/notificationService';

type NotificationCenterProps = {
  user: User;
  orders: Order[];
  language?: 'pl' | 'en';
  onNotificationClick?: (notification: Notification) => void;
};

export function NotificationCenter({
  user,
  orders,
  language = 'pl',
  onNotificationClick,
}: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filterPriority, setFilterPriority] = useState<NotificationPriority | 'ALL'>('ALL');
  const [filterProject, setFilterProject] = useState<string>('ALL');
  const [filterRead, setFilterRead] = useState<'all' | 'unread'>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load notifications
  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, [user.id]);

  function loadNotifications() {
    const allNotifications = getUserNotifications(user.id);
    // Filter by role
    const roleFiltered = filterNotificationsForRole(allNotifications, user.type);
    setNotifications(roleFiltered);
  }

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

  // Get filtered notifications
  const filteredNotifications = notifications.filter((n) => {
    if (filterRead === 'unread' && n.readAt) return false;
    if (filterPriority !== 'ALL' && n.priority !== filterPriority) return false;
    if (filterProject !== 'ALL' && n.relatedProjectId !== filterProject) return false;
    return true;
  });

  const unreadCount = getUnreadNotifications(user.id).length;
  const unreadByPriority = getUnreadCountByPriority(notifications);

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.readAt) {
      markNotificationAsRead(notification.id, user.id);
      loadNotifications();
    }

    if (onNotificationClick) {
      onNotificationClick(notification);
    } else if (notification.actionUrl) {
      window.location.href = notification.actionUrl;
    }

    setIsOpen(false);
  };

  const handleMarkAllRead = () => {
    markAllNotificationsAsRead(user.id);
    loadNotifications();
  };

  const handleDeleteAll = () => {
    if (confirm(t('confirmDeleteAll'))) {
      deleteAllNotifications(user.id);
      loadNotifications();
    }
  };

  const handleDeleteNotification = (notificationId: string) => {
    deleteNotification(notificationId, user.id);
    loadNotifications();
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

  const getPriorityIcon = (priority: NotificationPriority) => {
    switch (priority) {
      case 'CRITICAL':
        return <AlertTriangle className="w-4 h-4" />;
      case 'IMPORTANT':
        return <AlertCircle className="w-4 h-4" />;
      case 'INFO':
        return <Info className="w-4 h-4" />;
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
      noMatching: { pl: 'Brak pasujących powiadomień', en: 'No matching notifications' },
      filters: { pl: 'Filtry', en: 'Filters' },
      priority: { pl: 'Priorytet', en: 'Priority' },
      project: { pl: 'Projekt', en: 'Project' },
      allProjects: { pl: 'Wszystkie projekty', en: 'All projects' },
      confirmDeleteAll: {
        pl: 'Czy na pewno chcesz usunąć wszystkie powiadomienia?',
        en: 'Are you sure you want to delete all notifications?',
      },
    };
    return translations[key]?.[language] || key;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Icon Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 rounded-lg transition-all ${
          unreadCount > 0
            ? 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
      >
        {unreadCount > 0 ? (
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
        {unreadCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </motion.div>
        )}

        {/* Critical indicator */}
        {unreadByPriority.CRITICAL > 0 && (
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute -bottom-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"
          />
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
            className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-[450px] max-w-[450px] bg-white rounded-lg shadow-2xl border border-gray-200 z-50 max-h-[80vh] sm:max-h-[700px] flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  {t('notifications')}
                  {unreadCount > 0 && (
                    <Badge className="bg-red-500 text-white">{unreadCount}</Badge>
                  )}
                </h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Priority Badges */}
              <div className="flex gap-2 mb-3">
                {(['CRITICAL', 'IMPORTANT', 'INFO'] as NotificationPriority[]).map(
                  (priority) => {
                    const count = unreadByPriority[priority];
                    const colors = getPriorityColor(priority);
                    return (
                      <div
                        key={priority}
                        className={`flex items-center gap-1 px-2 py-1 rounded ${colors.bg} ${colors.text} text-xs`}
                      >
                        {getPriorityIcon(priority)}
                        <span className="font-semibold">{count}</span>
                        <span>{getPriorityLabel(priority, language)}</span>
                      </div>
                    );
                  }
                )}
              </div>

              {/* Filters */}
              <div className="space-y-2">
                {/* Read/Unread Filter */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilterRead('all')}
                    className={`flex-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      filterRead === 'all'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {t('all')} ({notifications.length})
                  </button>
                  <button
                    onClick={() => setFilterRead('unread')}
                    className={`flex-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      filterRead === 'unread'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {t('unread')} ({unreadCount})
                  </button>
                </div>

                {/* Priority Filter */}
                <select
                  value={filterPriority}
                  onChange={(e) =>
                    setFilterPriority(e.target.value as NotificationPriority | 'ALL')
                  }
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="ALL">{t('priority')}: {t('all')}</option>
                  {(['CRITICAL', 'IMPORTANT', 'INFO'] as NotificationPriority[]).map((p) => (
                    <option key={p} value={p}>
                      {getPriorityLabel(p, language)}
                    </option>
                  ))}
                </select>

                {/* Project Filter */}
                <select
                  value={filterProject}
                  onChange={(e) => setFilterProject(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="ALL">{t('allProjects')}</option>
                  {orders.map((order) => (
                    <option key={order.id} value={order.id}>
                      {order.packageName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Notifications List */}
            <div className="flex-1 overflow-y-auto">
              {filteredNotifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                  <Bell className="w-16 h-16 mb-3 opacity-30" />
                  <p className="text-sm">
                    {notifications.length === 0 ? t('noNotifications') : t('noMatching')}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {filteredNotifications.map((notification) => {
                    const config = NOTIFICATION_CONFIGS[notification.type];
                    const colors = getPriorityColor(notification.priority);

                    return (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`p-4 cursor-pointer transition-all group ${
                          !notification.readAt
                            ? `${colors.bg} hover:opacity-80`
                            : 'hover:bg-gray-50'
                        } ${colors.border} border-l-4`}
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <div className="flex items-start gap-3">
                          {/* Icon */}
                          <div
                            className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${colors.bg} text-2xl`}
                          >
                            {config.icon}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <div className="flex-1">
                                <p
                                  className={`text-sm font-bold ${colors.text} line-clamp-1`}
                                >
                                  {notification.title}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {config.label[language]}
                                </p>
                              </div>
                              {!notification.readAt && (
                                <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full flex-shrink-0 mt-1" />
                              )}
                            </div>
                            <p className="text-sm text-gray-700 line-clamp-2 mb-2">
                              {notification.message}
                            </p>
                            <div className="flex items-center justify-between">
                              <p className="text-xs text-gray-400">
                                {formatTimestamp(notification.createdAt)}
                              </p>
                              {notification.actionLabel && (
                                <span className={`text-xs font-semibold ${colors.icon}`}>
                                  {notification.actionLabel} →
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Delete Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteNotification(notification.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-gray-200 rounded-lg transition-all"
                          >
                            <Trash2 className="w-4 h-4 text-gray-500" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer Actions */}
            {notifications.length > 0 && (
              <div className="p-3 border-t border-gray-200 flex gap-2">
                {unreadCount > 0 && (
                  <Button
                    onClick={handleMarkAllRead}
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs"
                  >
                    <CheckCheck className="w-4 h-4 mr-1" />
                    {t('markAllRead')}
                  </Button>
                )}
                <Button
                  onClick={handleDeleteAll}
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  {t('deleteAll')}
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
