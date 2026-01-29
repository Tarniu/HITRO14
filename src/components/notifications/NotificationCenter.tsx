/**
 * NOTIFICATION CENTER
 * 
 * In-app notification display with bell icon
 */

import React, { useState, useEffect } from 'react';
import { Bell, Check, X, ExternalLink, Trash2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card } from '../ui/card';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../ui/popover';
import { ScrollArea } from '../ui/scroll-area';
import { useI18n } from '../../contexts/I18nContext';
import { Notification, NotificationStatus } from '../../types/notification';

interface NotificationCenterProps {
  userId: string;
}

export function NotificationCenter({ userId }: NotificationCenterProps) {
  const { locale } = useI18n();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadNotifications();
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, [userId]);

  async function loadNotifications() {
    setLoading(true);
    try {
      // In production: fetch from Supabase
      const mockNotifications: Notification[] = [
        {
          id: 'notif-1',
          recipientId: userId,
          recipientType: 'CLIENT',
          type: 'CHANGE_ORDER_CREATED',
          channel: 'IN_APP',
          priority: 'HIGH',
          subject: 'Change Order wymaga zatwierdzenia',
          subjectEn: 'Change Order requires approval',
          message: 'PM utworzył Change Order na kwotę $540 dla zamówienia #12345',
          messageEn: 'PM created a Change Order for $540 for order #12345',
          actionUrl: '/change-orders/CO-12345',
          actionLabel: 'Zobacz szczegóły',
          actionLabelEn: 'View Details',
          relatedEntityType: 'CHANGE_ORDER',
          relatedEntityId: 'CO-12345',
          status: 'DELIVERED',
          retryCount: 0,
          maxRetries: 3,
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          createdBy: 'SYSTEM',
          updatedAt: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: 'notif-2',
          recipientId: userId,
          recipientType: 'CLIENT',
          type: 'ALTERNATIVE_DATE_AVAILABLE',
          channel: 'IN_APP',
          priority: 'NORMAL',
          subject: 'Możesz zaoszczędzić $1,250!',
          subjectEn: 'You can save $1,250!',
          message: 'Przesuwając sesję z soboty na piątek zaoszczędzisz $1,250 na dopłacie weekendowej',
          messageEn: 'Moving your shoot from Saturday to Friday saves $1,250 on weekend surcharge',
          actionUrl: '/orders/ORD-678/alternative-dates',
          actionLabel: 'Zobacz alternatywy',
          actionLabelEn: 'View Alternatives',
          relatedEntityType: 'ORDER',
          relatedEntityId: 'ORD-678',
          status: 'READ',
          readAt: new Date(Date.now() - 1800000).toISOString(),
          retryCount: 0,
          maxRetries: 3,
          createdAt: new Date(Date.now() - 7200000).toISOString(),
          createdBy: 'SYSTEM',
          updatedAt: new Date(Date.now() - 1800000).toISOString(),
        },
        {
          id: 'notif-3',
          recipientId: userId,
          recipientType: 'CLIENT',
          type: 'ORDER_COMPLETED',
          channel: 'IN_APP',
          priority: 'NORMAL',
          subject: 'Zamówienie ukończone',
          subjectEn: 'Order Completed',
          message: 'Zamówienie #12340 zostało ukończone. Materiały są dostępne do pobrania.',
          messageEn: 'Order #12340 has been completed. Materials are ready for download.',
          actionUrl: '/orders/ORD-12340',
          actionLabel: 'Pobierz materiały',
          actionLabelEn: 'Download Materials',
          relatedEntityType: 'ORDER',
          relatedEntityId: 'ORD-12340',
          status: 'READ',
          readAt: new Date(Date.now() - 86400000).toISOString(),
          retryCount: 0,
          maxRetries: 3,
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          createdBy: 'SYSTEM',
          updatedAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ];

      setNotifications(mockNotifications);
      setUnreadCount(mockNotifications.filter(n => n.status !== 'READ').length);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setLoading(false);
    }
  }

  async function markAsRead(notificationId: string) {
    try {
      // In production: update in Supabase
      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId
            ? { ...n, status: 'READ' as NotificationStatus, readAt: new Date().toISOString() }
            : n
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  }

  async function markAllAsRead() {
    try {
      // In production: bulk update in Supabase
      setNotifications(prev =>
        prev.map(n => ({
          ...n,
          status: 'READ' as NotificationStatus,
          readAt: new Date().toISOString(),
        }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  }

  async function deleteNotification(notificationId: string) {
    try {
      // In production: delete from Supabase
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      const wasUnread = notifications.find(n => n.id === notificationId)?.status !== 'READ';
      if (wasUnread) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-600 text-white text-xs"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-96 p-0" align="end">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold text-gray-900">
            {locale === 'pl' ? 'Powiadomienia' : 'Notifications'}
          </h3>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
              <Check className="h-4 w-4 mr-1" />
              {locale === 'pl' ? 'Oznacz wszystkie' : 'Mark all read'}
            </Button>
          )}
        </div>

        {/* Notifications List */}
        <ScrollArea className="h-[400px]">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4">
              <Bell className="h-12 w-12 text-gray-300 mb-3" />
              <p className="text-sm text-gray-600 text-center">
                {locale === 'pl'
                  ? 'Brak powiadomień'
                  : 'No notifications'}
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  locale={locale}
                  onMarkAsRead={() => markAsRead(notification.id)}
                  onDelete={() => deleteNotification(notification.id)}
                  onClick={() => {
                    markAsRead(notification.id);
                    if (notification.actionUrl) {
                      window.location.href = notification.actionUrl;
                    }
                    setOpen(false);
                  }}
                />
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="p-3 border-t">
            <Button
              variant="ghost"
              className="w-full text-sm"
              onClick={() => {
                window.location.href = '/notifications';
                setOpen(false);
              }}
            >
              {locale === 'pl' ? 'Zobacz wszystkie powiadomienia' : 'View all notifications'}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

// ============================================================================
// NOTIFICATION ITEM
// ============================================================================

interface NotificationItemProps {
  notification: Notification;
  locale: string;
  onMarkAsRead: () => void;
  onDelete: () => void;
  onClick: () => void;
}

function NotificationItem({
  notification,
  locale,
  onMarkAsRead,
  onDelete,
  onClick,
}: NotificationItemProps) {
  const isUnread = notification.status !== 'READ';

  const getPriorityColor = () => {
    switch (notification.priority) {
      case 'CRITICAL': return 'bg-red-100 border-red-400';
      case 'URGENT': return 'bg-orange-100 border-orange-400';
      case 'HIGH': return 'bg-yellow-100 border-yellow-400';
      default: return '';
    }
  };

  return (
    <div
      className={`p-4 cursor-pointer transition-colors hover:bg-gray-50 ${
        isUnread ? 'bg-blue-50' : ''
      } ${getPriorityColor()}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {/* Subject */}
          <div className="flex items-center gap-2 mb-1">
            {isUnread && (
              <div className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />
            )}
            <h4 className="text-sm font-semibold text-gray-900 truncate">
              {locale === 'pl' ? notification.subject : notification.subjectEn}
            </h4>
          </div>

          {/* Message */}
          <p className="text-sm text-gray-700 line-clamp-2 mb-2">
            {locale === 'pl' ? notification.message : notification.messageEn}
          </p>

          {/* Action Button */}
          {notification.actionUrl && (
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={(e) => {
                e.stopPropagation();
                onClick();
              }}
            >
              {locale === 'pl' ? notification.actionLabel : notification.actionLabelEn}
              <ExternalLink className="h-3 w-3 ml-1" />
            </Button>
          )}

          {/* Time */}
          <p className="text-xs text-gray-500 mt-2">
            {formatTimeAgo(notification.createdAt, locale)}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-1">
          {isUnread && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={(e) => {
                e.stopPropagation();
                onMarkAsRead();
              }}
            >
              <Check className="h-4 w-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function formatTimeAgo(timestamp: string, locale: string): string {
  const now = new Date();
  const then = new Date(timestamp);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) {
    return locale === 'pl' ? 'Teraz' : 'Now';
  } else if (diffMins < 60) {
    return locale === 'pl'
      ? `${diffMins} min temu`
      : `${diffMins} min ago`;
  } else if (diffHours < 24) {
    return locale === 'pl'
      ? `${diffHours} godz. temu`
      : `${diffHours} hr ago`;
  } else if (diffDays === 1) {
    return locale === 'pl' ? 'Wczoraj' : 'Yesterday';
  } else if (diffDays < 7) {
    return locale === 'pl'
      ? `${diffDays} dni temu`
      : `${diffDays} days ago`;
  } else {
    return then.toLocaleDateString(locale === 'pl' ? 'pl-PL' : 'en-US', {
      month: 'short',
      day: 'numeric',
    });
  }
}
