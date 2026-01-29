import { User } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { AlertTriangle, Clock, ChevronRight, CheckCircle } from 'lucide-react';
import {
  Notification,
  getPriorityColor,
  NOTIFICATION_CONFIGS,
} from '../types/notifications';
import {
  getUserNotifications,
  markNotificationAsRead,
} from '../services/notificationService';
import { formatDistanceToNow } from 'date-fns';
import { pl, enUS } from 'date-fns/locale';
import { motion } from 'motion/react';

type CriticalNotificationsWidgetProps = {
  user: User;
  language?: 'pl' | 'en';
  maxItems?: number;
  onNotificationClick?: (notification: Notification) => void;
  onViewAll?: () => void;
};

export function CriticalNotificationsWidget({
  user,
  language = 'pl',
  maxItems = 5,
  onNotificationClick,
  onViewAll,
}: CriticalNotificationsWidgetProps) {
  const allNotifications = getUserNotifications(user.id);

  // Get top priority unread notifications
  const criticalNotifications = allNotifications
    .filter((n) => !n.readAt)
    .sort((a, b) => {
      // Sort by priority first (CRITICAL > IMPORTANT > INFO)
      const priorityOrder = { CRITICAL: 3, IMPORTANT: 2, INFO: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;

      // Then by date (newest first)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .slice(0, maxItems);

  const handleClick = (notification: Notification) => {
    markNotificationAsRead(notification.id, user.id);
    
    if (onNotificationClick) {
      onNotificationClick(notification);
    } else if (notification.actionUrl) {
      window.location.href = notification.actionUrl;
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
      title: { pl: 'Najważniejsze teraz', en: 'Most Important Now' },
      noCritical: { pl: 'Brak krytycznych powiadomień', en: 'No critical notifications' },
      allClear: { pl: 'Wszystko pod kontrolą! ✨', en: 'All clear! ✨' },
      viewAll: { pl: 'Zobacz wszystkie', en: 'View all' },
    };
    return translations[key]?.[language] || key;
  };

  if (criticalNotifications.length === 0) {
    return (
      <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-lg text-green-900">{t('title')}</h3>
          <CheckCircle className="w-6 h-6 text-green-600" />
        </div>
        <div className="text-center py-8">
          <p className="text-green-800 font-semibold">{t('allClear')}</p>
          <p className="text-sm text-green-600 mt-1">{t('noCritical')}</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-600" />
          {t('title')}
        </h3>
        <Badge className="bg-red-500 text-white">{criticalNotifications.length}</Badge>
      </div>

      <div className="space-y-3">
        {criticalNotifications.map((notification, index) => {
          const config = NOTIFICATION_CONFIGS[notification.type];
          const colors = getPriorityColor(notification.priority);

          return (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => handleClick(notification)}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${colors.bg} ${colors.border}`}
            >
              <div className="flex items-start gap-3">
                {/* Icon */}
                <div className="text-2xl flex-shrink-0">{config.icon}</div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className={`font-bold text-sm ${colors.text} line-clamp-1`}>
                      {notification.title}
                    </p>
                    <Badge
                      className={`text-xs flex-shrink-0 ${
                        notification.priority === 'CRITICAL'
                          ? 'bg-red-600 text-white'
                          : notification.priority === 'IMPORTANT'
                          ? 'bg-yellow-600 text-white'
                          : 'bg-blue-600 text-white'
                      }`}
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

                  <p className="text-sm text-gray-700 line-clamp-2 mb-2">
                    {notification.message}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      {formatTimestamp(notification.createdAt)}
                    </div>
                    {notification.actionLabel && (
                      <span className={`text-xs font-semibold ${colors.icon} flex items-center gap-1`}>
                        {notification.actionLabel}
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* View All Button */}
      {onViewAll && (
        <Button
          onClick={onViewAll}
          variant="outline"
          className="w-full mt-4"
        >
          {t('viewAll')}
          <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      )}
    </Card>
  );
}
