/**
 * NOTIFICATION CENTER
 * 
 * Inbox z zakładkami, filtrami, premium UI
 * All / Action Required / Updates / Payments / Legal
 */

import React, { useState } from 'react';
import { Bell, Filter, Check, Clock, CreditCard, FileText, CheckCircle2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Notification, NotificationPriority, getPriorityColor } from '../../types/notifications';
import { useI18n } from '../../contexts/I18nContext';

interface NotificationCenterProps {
  notifications: Notification[];
  onMarkAsRead?: (notificationId: string) => void;
  onMarkAllAsRead?: () => void;
  onAction?: (notification: Notification) => void;
  onFilterChange?: (filters: NotificationFilters) => void;
}

interface NotificationFilters {
  project?: string;
  status?: 'unread' | 'read' | 'all';
  owner?: string;
  severity?: NotificationPriority;
}

type TabType = 'all' | 'action' | 'updates' | 'payments' | 'legal';

export function NotificationCenterEnhanced({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onAction,
  onFilterChange,
}: NotificationCenterProps) {
  const { language } = useI18n();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [filters, setFilters] = useState<NotificationFilters>({ status: 'all' });

  const tabs = {
    all: {
      label: language === 'pl' ? 'Wszystkie' : 'All',
      icon: Bell,
      filter: (n: Notification) => true,
    },
    action: {
      label: language === 'pl' ? 'Wymagają akcji' : 'Action Required',
      icon: CheckCircle2,
      filter: (n: Notification) =>
        ['PAYMENT_REQUIRED', 'BRIEF_REQUIRED', 'TASK_APPROVAL_REQUIRED', 'ADDITIONAL_COST_PROPOSED', 'RUSH_DETECTED'].includes(
          n.type
        ),
    },
    updates: {
      label: language === 'pl' ? 'Aktualizacje' : 'Updates',
      icon: Bell,
      filter: (n: Notification) => n.priority === 'P2',
    },
    payments: {
      label: language === 'pl' ? 'Płatności' : 'Payments',
      icon: CreditCard,
      filter: (n: Notification) =>
        ['PAYMENT_REQUIRED', 'PAYMENT_RECEIVED', 'RIGHTS_LICENSE_PAYMENT_REQUIRED', 'ADDITIONAL_COST_PROPOSED'].includes(
          n.type
        ),
    },
    legal: {
      label: language === 'pl' ? 'Legal' : 'Legal',
      icon: FileText,
      filter: (n: Notification) =>
        ['RIGHTS_LICENSE_PAYMENT_REQUIRED', 'ESCALATION_CREATED'].includes(n.type),
    },
  };

  const filteredNotifications = notifications.filter(notification => {
    // Tab filter
    if (!tabs[activeTab].filter(notification)) return false;

    // Status filter
    if (filters.status === 'unread' && notification.readAt) return false;
    if (filters.status === 'read' && !notification.readAt) return false;

    // Severity filter
    if (filters.severity && notification.priority !== filters.severity) return false;

    // Project filter
    if (filters.project && notification.relatedProjectId !== filters.project) return false;

    return true;
  });

  const unreadCount = notifications.filter(n => !n.readAt).length;
  const actionRequiredCount = notifications.filter(
    n => !n.readAt && tabs.action.filter(n)
  ).length;

  const handleFilterChange = (key: keyof NotificationFilters, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200">
      {/* Header */}
      <div className="p-6 border-b border-neutral-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Bell className="size-5 text-neutral-700" />
            <h2 className="text-lg">
              {language === 'pl' ? 'Powiadomienia' : 'Notifications'}
            </h2>
            {unreadCount > 0 && (
              <Badge variant="default" className="bg-red-600">
                {unreadCount}
              </Badge>
            )}
          </div>

          {unreadCount > 0 && (
            <Button onClick={onMarkAllAsRead} variant="ghost" size="sm">
              <Check className="size-4 mr-2" />
              {language === 'pl' ? 'Oznacz jako przeczytane' : 'Mark all as read'}
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <Select
            value={filters.status}
            onValueChange={value => handleFilterChange('status', value as any)}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {language === 'pl' ? 'Wszystkie' : 'All'}
              </SelectItem>
              <SelectItem value="unread">
                {language === 'pl' ? 'Nieprzeczytane' : 'Unread'}
              </SelectItem>
              <SelectItem value="read">
                {language === 'pl' ? 'Przeczytane' : 'Read'}
              </SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.severity || 'all'}
            onValueChange={value =>
              handleFilterChange('severity', value === 'all' ? undefined : (value as NotificationPriority))
            }
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {language === 'pl' ? 'Wszystkie priorytety' : 'All priorities'}
              </SelectItem>
              <SelectItem value="P0">
                {language === 'pl' ? 'Krytyczne' : 'Critical'}
              </SelectItem>
              <SelectItem value="P1">
                {language === 'pl' ? 'Ważne' : 'Important'}
              </SelectItem>
              <SelectItem value="P2">Info</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={value => setActiveTab(value as TabType)}>
        <TabsList className="w-full justify-start border-b rounded-none bg-neutral-50 p-0">
          {Object.entries(tabs).map(([key, tab]) => {
            const Icon = tab.icon;
            const count = notifications.filter(n => !n.readAt && tab.filter(n)).length;

            return (
              <TabsTrigger
                key={key}
                value={key}
                className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-neutral-900"
              >
                <Icon className="size-4 mr-2" />
                {tab.label}
                {count > 0 && (
                  <Badge variant="secondary" className="ml-2 bg-red-100 text-red-700">
                    {count}
                  </Badge>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value={activeTab} className="m-0">
          {filteredNotifications.length === 0 ? (
            <EmptyState language={language} />
          ) : (
            <div className="divide-y divide-neutral-100">
              {filteredNotifications.map(notification => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={onMarkAsRead}
                  onAction={onAction}
                  language={language}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ============================================================================
// NOTIFICATION ITEM
// ============================================================================

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead?: (notificationId: string) => void;
  onAction?: (notification: Notification) => void;
  language: 'pl' | 'en';
}

function NotificationItem({
  notification,
  onMarkAsRead,
  onAction,
  language,
}: NotificationItemProps) {
  const priorityColors = getPriorityColor(notification.priority);
  const isUnread = !notification.readAt;

  const timeAgo = formatTimeAgo(notification.createdAt, language);

  return (
    <div
      className={`
        p-4 hover:bg-neutral-50 transition-colors cursor-pointer
        ${isUnread ? 'bg-blue-50/30' : ''}
      `}
      onClick={() => onMarkAsRead?.(notification.id)}
    >
      <div className="flex items-start gap-4">
        {/* Unread indicator */}
        {isUnread && (
          <div className="size-2 rounded-full bg-blue-600 mt-2 flex-shrink-0" />
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <span className={priorityColors.icon}>{notification.type}</span>
              <h4 className="font-medium text-sm">{notification.title}</h4>
            </div>

            <div className="flex items-center gap-2 text-xs text-neutral-500">
              <Clock className="size-3" />
              {timeAgo}
            </div>
          </div>

          {/* Message */}
          {notification.message && (
            <p className="text-sm text-neutral-700 mb-2">{notification.message}</p>
          )}

          {/* Why it matters */}
          {notification.whyItMatters && (
            <div className="bg-neutral-100 rounded p-3 mb-3">
              <p className="text-xs font-medium text-neutral-600 mb-1">
                {language === 'pl' ? 'Dlaczego to ważne:' : 'Why it matters:'}
              </p>
              <p className="text-xs text-neutral-700">{notification.whyItMatters}</p>
            </div>
          )}

          {/* Actions */}
          {notification.actionLabel && (
            <div className="flex items-center gap-2">
              <Button
                onClick={e => {
                  e.stopPropagation();
                  onAction?.(notification);
                }}
                size="sm"
                className={notification.priority === 'P0' ? 'bg-red-600 hover:bg-red-700' : ''}
              >
                {notification.actionLabel}
              </Button>

              {notification.estimatedDuration && (
                <span className="text-xs text-neutral-500">
                  {notification.estimatedDuration}
                </span>
              )}
            </div>
          )}

          {/* Escalation indicator */}
          {notification.escalationLevel && notification.escalationLevel !== 'NUDGE' && (
            <div className="mt-2">
              <Badge
                variant="outline"
                className={
                  notification.escalationLevel === 'RESCUE'
                    ? 'border-red-500 text-red-700'
                    : 'border-yellow-500 text-yellow-700'
                }
              >
                {notification.escalationLevel}
              </Badge>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// EMPTY STATE
// ============================================================================

function EmptyState({ language }: { language: 'pl' | 'en' }) {
  return (
    <div className="py-12 text-center">
      <Bell className="size-12 text-neutral-300 mx-auto mb-4" />
      <h3 className="text-neutral-600 mb-2">
        {language === 'pl' ? 'Brak powiadomień' : 'No notifications'}
      </h3>
      <p className="text-sm text-neutral-500">
        {language === 'pl'
          ? 'Wszystko załatwione. Świetna robota!'
          : 'All caught up. Great work!'}
      </p>
    </div>
  );
}

// ============================================================================
// HELPERS
// ============================================================================

function formatTimeAgo(dateString: string, language: 'pl' | 'en'): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) {
    return language === 'pl' ? 'Przed chwilą' : 'Just now';
  } else if (diffMins < 60) {
    return language === 'pl' ? `${diffMins} min temu` : `${diffMins} min ago`;
  } else if (diffHours < 24) {
    return language === 'pl' ? `${diffHours}h temu` : `${diffHours}h ago`;
  } else if (diffDays < 7) {
    return language === 'pl' ? `${diffDays} dni temu` : `${diffDays} days ago`;
  } else {
    return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US');
  }
}
