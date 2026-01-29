import { User, Order } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  Clock,
  User as UserIcon,
  CheckCircle,
  AlertTriangle,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  Notification,
  getPriorityColor,
  NOTIFICATION_CONFIGS,
  NotificationPriority,
} from '../types/notifications';
import { getNotificationsByProject } from '../services/notificationService';
import { format } from 'date-fns';
import { pl, enUS } from 'date-fns/locale';
import { motion } from 'motion/react';
import { useState } from 'react';

type ProjectNotificationTimelineProps = {
  order: Order;
  user: User;
  language?: 'pl' | 'en';
};

export function ProjectNotificationTimeline({
  order,
  user,
  language = 'pl',
}: ProjectNotificationTimelineProps) {
  const [filterPriority, setFilterPriority] = useState<NotificationPriority | 'ALL'>('ALL');
  const [showReadNotifications, setShowReadNotifications] = useState(false);

  const allNotifications = getNotificationsByProject(user.id, order.id);

  // Filter notifications
  const filteredNotifications = allNotifications
    .filter((n) => {
      if (filterPriority !== 'ALL' && n.priority !== filterPriority) return false;
      if (!showReadNotifications && n.readAt) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Group by date
  const groupedByDate: Record<string, Notification[]> = {};
  filteredNotifications.forEach((notification) => {
    const dateKey = format(new Date(notification.createdAt), 'yyyy-MM-dd');
    if (!groupedByDate[dateKey]) {
      groupedByDate[dateKey] = [];
    }
    groupedByDate[dateKey].push(notification);
  });

  const formatDate = (dateKey: string) => {
    try {
      const date = new Date(dateKey);
      return format(date, 'EEEE, d MMMM yyyy', {
        locale: language === 'pl' ? pl : enUS,
      });
    } catch {
      return dateKey;
    }
  };

  const formatTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      return format(date, 'HH:mm');
    } catch {
      return timestamp;
    }
  };

  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      title: { pl: 'Historia powiadomień', en: 'Notification History' },
      noNotifications: { pl: 'Brak powiadomień', en: 'No notifications' },
      showRead: { pl: 'Pokaż przeczytane', en: 'Show read' },
      hideRead: { pl: 'Ukryj przeczytane', en: 'Hide read' },
      read: { pl: 'Przeczytane', en: 'Read' },
      unread: { pl: 'Nieprzeczytane', en: 'Unread' },
    };
    return translations[key]?.[language] || key;
  };

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-600" />
          {t('title')}
        </h3>
        <div className="flex items-center gap-2">
          {/* Priority Filter */}
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value as NotificationPriority | 'ALL')}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
          >
            <option value="ALL">
              {language === 'pl' ? 'Wszystkie' : 'All'}
            </option>
            <option value="CRITICAL">
              {language === 'pl' ? 'Krytyczne' : 'Critical'}
            </option>
            <option value="IMPORTANT">
              {language === 'pl' ? 'Ważne' : 'Important'}
            </option>
            <option value="INFO">Info</option>
          </select>

          {/* Show/Hide Read */}
          <Button
            onClick={() => setShowReadNotifications(!showReadNotifications)}
            variant="outline"
            size="sm"
          >
            {showReadNotifications ? (
              <>
                <EyeOff className="w-4 h-4 mr-1" />
                {t('hideRead')}
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 mr-1" />
                {t('showRead')}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Timeline */}
      {filteredNotifications.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">{t('noNotifications')}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedByDate).map(([dateKey, notifications]) => (
            <div key={dateKey}>
              {/* Date Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px bg-gray-200 flex-1" />
                <p className="text-sm font-semibold text-gray-600">{formatDate(dateKey)}</p>
                <div className="h-px bg-gray-200 flex-1" />
              </div>

              {/* Notifications for this date */}
              <div className="relative border-l-2 border-gray-200 ml-4 space-y-4">
                {notifications.map((notification, index) => {
                  const config = NOTIFICATION_CONFIGS[notification.type];
                  const colors = getPriorityColor(notification.priority);

                  return (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="relative pl-6 pb-4"
                    >
                      {/* Timeline dot */}
                      <div
                        className={`absolute left-0 top-1 -ml-[9px] w-4 h-4 rounded-full border-2 border-white ${
                          notification.priority === 'CRITICAL'
                            ? 'bg-red-500'
                            : notification.priority === 'IMPORTANT'
                            ? 'bg-yellow-500'
                            : 'bg-blue-500'
                        }`}
                      />

                      {/* Notification Card */}
                      <div
                        className={`p-4 rounded-lg border-2 ${colors.bg} ${colors.border} ${
                          notification.readAt ? 'opacity-60' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {/* Icon */}
                          <div className="text-xl flex-shrink-0">{config.icon}</div>

                          {/* Content */}
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <p className={`font-bold text-sm ${colors.text}`}>
                                  {notification.title}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {config.label[language]} • {formatTime(notification.createdAt)}
                                </p>
                              </div>
                              <Badge
                                className={`flex-shrink-0 ${
                                  notification.priority === 'CRITICAL'
                                    ? 'bg-red-600'
                                    : notification.priority === 'IMPORTANT'
                                    ? 'bg-yellow-600'
                                    : 'bg-blue-600'
                                } text-white`}
                              >
                                {notification.priority === 'CRITICAL'
                                  ? language === 'pl'
                                    ? 'PILNE'
                                    : 'URGENT'
                                  : notification.priority === 'IMPORTANT'
                                  ? language === 'pl'
                                    ? 'WAŻNE'
                                    : 'IMPORTANT'
                                  : 'INFO'}
                              </Badge>
                            </div>

                            <p className="text-sm text-gray-700 mb-2">{notification.message}</p>

                            {/* Metadata */}
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              {notification.readAt ? (
                                <div className="flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3 text-green-600" />
                                  {t('read')} {formatTime(notification.readAt)}
                                </div>
                              ) : (
                                <div className="flex items-center gap-1 text-indigo-600 font-semibold">
                                  <AlertTriangle className="w-3 h-3" />
                                  {t('unread')}
                                </div>
                              )}

                              {notification.metadata?.fromUser && (
                                <div className="flex items-center gap-1">
                                  <UserIcon className="w-3 h-3" />
                                  {notification.metadata.fromUser}
                                </div>
                              )}
                            </div>

                            {/* Action Link */}
                            {notification.actionUrl && notification.actionLabel && (
                              <a
                                href={notification.actionUrl}
                                className={`inline-block mt-2 text-xs font-semibold ${colors.icon} hover:underline`}
                              >
                                {notification.actionLabel} →
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
