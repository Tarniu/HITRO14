/**
 * ACTIVITY FEED ENHANCED
 * 
 * Kompletny system Activity Feed z:
 * - Filtry (All / Important / Payments / etc.)
 * - Grupowanie chronologiczne
 * - Anti-spam rules
 * - Empty states
 * - Error states
 * - Heartbeat updates
 */

import { useState, useEffect } from 'react';
import { ActivityEvent, FeedFilter } from '../../types/activityFeed';
import { ActivityFeedItemEnhanced } from './ActivityFeedItemEnhanced';
import { ActivityGroupHeader } from './ActivityGroupHeader';
import { FeedFilterTabs } from './FeedFilterTabs';
import { FeedEmptyState } from './FeedEmptyState';
import { FeedErrorState } from './FeedErrorState';
import { HeartbeatUpdateCard } from './HeartbeatUpdateCard';
import { processActivityFeed, DEFAULT_FEED_CONFIG } from '../../services/activityFeedService';
import { ArrowRight } from 'lucide-react';

type ActivityFeedEnhancedProps = {
  events: ActivityEvent[];
  userRole?: 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN';
  language?: 'pl' | 'en';
  projectName?: string;
  currentMilestone?: string;
  nextMilestone?: string;
  nextUpdateAt?: string;
  error?: string;
  onActionClick?: (event: ActivityEvent) => void;
  onMarkAsRead?: (eventId: string) => void;
  onViewFullHistory?: () => void;
  onRetry?: () => void;
  onCreateProject?: () => void;
  onContact?: () => void;
};

export function ActivityFeedEnhanced({
  events,
  userRole = 'CLIENT',
  language = 'pl',
  projectName,
  currentMilestone,
  nextMilestone,
  nextUpdateAt,
  error,
  onActionClick,
  onMarkAsRead,
  onViewFullHistory,
  onRetry,
  onCreateProject,
  onContact,
}: ActivityFeedEnhancedProps) {
  const [activeFilter, setActiveFilter] = useState<FeedFilter>('all');
  const [processedEvents, setProcessedEvents] = useState<ActivityEvent[]>([]);

  useEffect(() => {
    // Process events with anti-spam rules
    const processed = processActivityFeed(
      events,
      userRole,
      activeFilter,
      DEFAULT_FEED_CONFIG
    );
    setProcessedEvents(processed);
  }, [events, userRole, activeFilter]);

  // Group events by time
  const groupedEvents = groupEventsByTime(processedEvents);

  // Calculate filter counts
  const filterCounts = calculateFilterCounts(events, userRole);

  // Check if we should show heartbeat
  const heartbeatEvent = events.find((e) => e.eventType === 'HEARTBEAT_UPDATE');

  // Error state
  if (error && onRetry) {
    return <FeedErrorState error={error} onRetry={onRetry} />;
  }

  // Empty state
  if (processedEvents.length === 0) {
    const emptyType = activeFilter !== 'all' 
      ? 'no-results' 
      : events.length === 0 
        ? 'new-project' 
        : 'no-activity';

    return (
      <div className="bg-white border border-gray-200 rounded-xl">
        <FeedFilterTabs
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          counts={filterCounts}
        />
        <FeedEmptyState
          type={emptyType}
          nextUpdateAt={nextUpdateAt}
          onCreateProject={onCreateProject}
          onContact={onContact}
        />
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Aktywność projektu</h3>
        <p className="text-sm text-gray-600 mt-1">
          Co się dzieje w Twoim projekcie
        </p>
      </div>

      {/* Filters */}
      <FeedFilterTabs
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        counts={filterCounts}
      />

      {/* Heartbeat (if exists and no other activity today) */}
      {heartbeatEvent && groupedEvents.today.length === 1 && (
        <div className="p-4">
          <HeartbeatUpdateCard
            currentMilestone={currentMilestone || 'Pre-production'}
            nextMilestone={nextMilestone || 'Production'}
            projectName={projectName || 'Projekt'}
            timestamp={heartbeatEvent.timestamp}
            onViewProject={onViewFullHistory}
          />
        </div>
      )}

      {/* Events */}
      <div className="divide-y divide-gray-100">
        {/* Today */}
        {groupedEvents.today.length > 0 && (
          <div>
            <ActivityGroupHeader
              label="Dzisiaj"
              eventCount={groupedEvents.today.length}
              actionRequiredCount={countActionRequired(groupedEvents.today)}
            />
            <div className="p-4 space-y-3">
              {groupedEvents.today.map((event) => (
                <ActivityFeedItemEnhanced
                  key={event.id}
                  event={event}
                  language={language}
                  onActionClick={onActionClick}
                  onMarkAsRead={onMarkAsRead}
                />
              ))}
            </div>
          </div>
        )}

        {/* Yesterday */}
        {groupedEvents.yesterday.length > 0 && (
          <div>
            <ActivityGroupHeader
              label="Wczoraj"
              eventCount={groupedEvents.yesterday.length}
              actionRequiredCount={countActionRequired(groupedEvents.yesterday)}
            />
            <div className="p-4 space-y-3">
              {groupedEvents.yesterday.map((event) => (
                <ActivityFeedItemEnhanced
                  key={event.id}
                  event={event}
                  language={language}
                  onActionClick={onActionClick}
                  onMarkAsRead={onMarkAsRead}
                />
              ))}
            </div>
          </div>
        )}

        {/* This Week */}
        {groupedEvents.thisWeek.length > 0 && (
          <div>
            <ActivityGroupHeader
              label="W tym tygodniu"
              eventCount={groupedEvents.thisWeek.length}
              actionRequiredCount={countActionRequired(groupedEvents.thisWeek)}
            />
            <div className="p-4 space-y-3">
              {groupedEvents.thisWeek.map((event) => (
                <ActivityFeedItemEnhanced
                  key={event.id}
                  event={event}
                  language={language}
                  onActionClick={onActionClick}
                  onMarkAsRead={onMarkAsRead}
                />
              ))}
            </div>
          </div>
        )}

        {/* Older */}
        {groupedEvents.older.length > 0 && (
          <div>
            <ActivityGroupHeader
              label="Wcześniej"
              eventCount={groupedEvents.older.length}
              actionRequiredCount={countActionRequired(groupedEvents.older)}
            />
            <div className="p-4 space-y-3">
              {groupedEvents.older.slice(0, 5).map((event) => (
                <ActivityFeedItemEnhanced
                  key={event.id}
                  event={event}
                  language={language}
                  onActionClick={onActionClick}
                  onMarkAsRead={onMarkAsRead}
                />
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
    </div>
  );
}

// ============================================================================
// Helper Functions
// ============================================================================

function groupEventsByTime(events: ActivityEvent[]) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 7);

  const grouped = {
    today: [] as ActivityEvent[],
    yesterday: [] as ActivityEvent[],
    thisWeek: [] as ActivityEvent[],
    older: [] as ActivityEvent[],
  };

  events.forEach((event) => {
    const timestamp = new Date(event.timestamp);

    if (timestamp >= todayStart) {
      grouped.today.push(event);
    } else if (timestamp >= yesterdayStart) {
      grouped.yesterday.push(event);
    } else if (timestamp >= weekStart) {
      grouped.thisWeek.push(event);
    } else {
      grouped.older.push(event);
    }
  });

  return grouped;
}

function countActionRequired(events: ActivityEvent[]): number {
  return events.filter((e) => e.severity === 'ACTION_REQUIRED' || e.severity === 'RISK').length;
}

function calculateFilterCounts(
  events: ActivityEvent[],
  userRole: 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN'
): Partial<Record<FeedFilter, number>> {
  const visibleEvents = events.filter((e) => e.visibility.includes(userRole));

  return {
    all: visibleEvents.length,
    important: visibleEvents.filter(
      (e) => e.severity === 'ACTION_REQUIRED' || e.severity === 'RISK' || e.isPinned
    ).length,
    payments: visibleEvents.filter(
      (e) =>
        e.eventType.includes('PAYMENT') ||
        e.eventType.includes('INVOICE') ||
        e.eventType.includes('REFUND') ||
        e.eventType.includes('ADDITIONAL_COST')
    ).length,
    approvals: visibleEvents.filter(
      (e) =>
        e.eventType.includes('APPROVAL') ||
        e.eventType.includes('REVIEW') ||
        e.eventType.includes('CONFIRMATION') ||
        e.eventType === 'SCOPE_CUT_PROPOSED'
    ).length,
    files: visibleEvents.filter(
      (e) =>
        e.eventType.includes('ASSET') ||
        e.eventType.includes('FILE') ||
        e.eventType.includes('REVISION')
    ).length,
    crew: visibleEvents.filter(
      (e) =>
        e.eventType.includes('CREW') ||
        e.eventType.includes('TALENT') ||
        e.eventType.includes('GEAR') ||
        e.eventType.includes('RENTAL') ||
        e.eventType.includes('LOGISTICS')
    ).length,
    legal: visibleEvents.filter(
      (e) =>
        e.eventType.includes('LEGAL') ||
        e.eventType.includes('RIGHTS') ||
        e.eventType.includes('LICENSE')
    ).length,
  };
}
