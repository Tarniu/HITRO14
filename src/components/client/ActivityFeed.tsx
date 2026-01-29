/**
 * ACTIVITY FEED - Oś czasu z grupami: Dzisiaj, Wczoraj, W tym tygodniu
 * 
 * Pokazuje aktywność projektu z grupowaniem chronologicznym
 * DEPRECATED: Use ActivityFeedEnhanced instead for full feature set
 */

import { ActivityFeedItem } from './ActivityFeedItem';
import { ArrowRight } from 'lucide-react';

type Activity = {
  id: string;
  actor: {
    type: 'system' | 'pm' | 'talent' | 'client';
    name: string;
    avatar?: string;
  };
  action: string;
  timestamp: string;
  nextStep?: string;
  hasAction?: boolean;
  actionLabel?: string;
  onActionClick?: () => void;
};

type ActivityFeedProps = {
  activities: Activity[];
  onViewFullHistory?: () => void;
};

/**
 * @deprecated Use ActivityFeedEnhanced for full feature set with filters, anti-spam, and 75+ event types
 */
export function ActivityFeed({ activities, onViewFullHistory }: ActivityFeedProps) {
  const groupedActivities = groupActivitiesByTime(activities);

  return (
    <div className="bg-white border border-gray-200 rounded-xl">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Aktywność projektu</h3>
        <p className="text-sm text-gray-600 mt-1">
          Co się dzieje w Twoim projekcie
        </p>
      </div>

      <div className="divide-y divide-gray-100">
        {/* Today */}
        {groupedActivities.today.length > 0 && (
          <div className="px-6 py-4">
            <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">Dzisiaj</h4>
            <div className="space-y-2">
              {groupedActivities.today.map((activity) => (
                <ActivityFeedItem key={activity.id} {...activity} />
              ))}
            </div>
          </div>
        )}

        {/* Yesterday */}
        {groupedActivities.yesterday.length > 0 && (
          <div className="px-6 py-4">
            <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">Wczoraj</h4>
            <div className="space-y-2">
              {groupedActivities.yesterday.map((activity) => (
                <ActivityFeedItem key={activity.id} {...activity} />
              ))}
            </div>
          </div>
        )}

        {/* This Week */}
        {groupedActivities.thisWeek.length > 0 && (
          <div className="px-6 py-4">
            <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">W tym tygodniu</h4>
            <div className="space-y-2">
              {groupedActivities.thisWeek.map((activity) => (
                <ActivityFeedItem key={activity.id} {...activity} />
              ))}
            </div>
          </div>
        )}

        {/* Older */}
        {groupedActivities.older.length > 0 && (
          <div className="px-6 py-4">
            <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">Wcześniej</h4>
            <div className="space-y-2">
              {groupedActivities.older.slice(0, 3).map((activity) => (
                <ActivityFeedItem key={activity.id} {...activity} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* View Full History */}
      {onViewFullHistory && (
        <div className="px-6 py-4 border-t border-gray-200">
          <button
            onClick={onViewFullHistory}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
          >
            Zobacz pełną historię
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Empty State */}
      {activities.length === 0 && (
        <div className="px-6 py-12 text-center">
          <p className="text-sm text-gray-500">Brak aktywności w projekcie</p>
        </div>
      )}
    </div>
  );
}

function groupActivitiesByTime(activities: Activity[]) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 7);

  const grouped = {
    today: [] as Activity[],
    yesterday: [] as Activity[],
    thisWeek: [] as Activity[],
    older: [] as Activity[],
  };

  activities.forEach((activity) => {
    const timestamp = new Date(activity.timestamp);

    if (timestamp >= todayStart) {
      grouped.today.push(activity);
    } else if (timestamp >= yesterdayStart) {
      grouped.yesterday.push(activity);
    } else if (timestamp >= weekStart) {
      grouped.thisWeek.push(activity);
    } else {
      grouped.older.push(activity);
    }
  });

  return grouped;
}