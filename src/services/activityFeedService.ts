/**
 * ACTIVITY FEED SERVICE
 * 
 * Anti-spam rules:
 * - Deduplikacja
 * - Batchowanie
 * - Limit dzienny
 * - Digest
 * - Quiet hours
 * - Heartbeat
 * - Priorytet w feedzie
 */

import { ActivityEvent, ActivityFeedConfig, FeedFilter } from '../types/activityFeed';
import { getEventTemplate, interpolateEventCopy } from '../data/activityEventCatalog';

export const DEFAULT_FEED_CONFIG: ActivityFeedConfig = {
  maxEventsPerDay: 12,
  deduplicationEnabled: true,
  batchingEnabled: true,
  quietHoursStart: 17, // 17:00
  quietHoursEnd: 9, // 09:00
  heartbeatIntervalHours: 24,
  maxNotificationsPerDay: 3,
};

// ============================================================================
// 1) DEDUPLIKACJA
// ============================================================================

export function deduplicateEvents(
  events: ActivityEvent[],
  config: ActivityFeedConfig = DEFAULT_FEED_CONFIG
): ActivityEvent[] {
  if (!config.deduplicationEnabled) return events;

  const deduped = new Map<string, ActivityEvent>();
  const now = Date.now();

  events.forEach((event) => {
    if (!event.groupingKey || !event.dedupeWindowMinutes) {
      // No deduplication for this event
      deduped.set(event.id, event);
      return;
    }

    const windowMs = event.dedupeWindowMinutes * 60 * 1000;
    const eventTime = new Date(event.timestamp).getTime();

    // Check if we already have a similar event within the window
    const existingKey = event.groupingKey;
    const existing = deduped.get(existingKey);

    if (existing) {
      const existingTime = new Date(existing.timestamp).getTime();
      const timeDiff = Math.abs(eventTime - existingTime);

      if (timeDiff <= windowMs) {
        // Merge events (increase batch count)
        existing.batchedEventsCount = (existing.batchedEventsCount || 1) + 1;
        // Keep the latest timestamp
        if (eventTime > existingTime) {
          existing.timestamp = event.timestamp;
        }
      } else {
        // Outside window, add as separate event
        deduped.set(event.id, event);
      }
    } else {
      // First event with this grouping key
      deduped.set(existingKey, { ...event, batchedEventsCount: 1 });
    }
  });

  return Array.from(deduped.values());
}

// ============================================================================
// 2) BATCHOWANIE
// ============================================================================

export function batchEvents(
  events: ActivityEvent[],
  batchWindowMinutes: number = 10
): ActivityEvent[] {
  const batched = new Map<string, ActivityEvent[]>();

  events.forEach((event) => {
    const batchKey = `${event.eventType}_${Math.floor(
      new Date(event.timestamp).getTime() / (batchWindowMinutes * 60 * 1000)
    )}`;

    if (!batched.has(batchKey)) {
      batched.set(batchKey, []);
    }
    batched.get(batchKey)!.push(event);
  });

  const result: ActivityEvent[] = [];

  batched.forEach((batchedEvents) => {
    if (batchedEvents.length === 1) {
      result.push(batchedEvents[0]);
    } else {
      // Create a summary event
      const first = batchedEvents[0];
      const summary: ActivityEvent = {
        ...first,
        id: `batch_${first.id}`,
        batchedEventsCount: batchedEvents.length,
        summaryPL: `${batchedEvents.length} × ${first.summaryPL}`,
        summaryEN: `${batchedEvents.length} × ${first.summaryEN}`,
      };
      result.push(summary);
    }
  });

  return result;
}

// ============================================================================
// 3) LIMIT DZIENNY
// ============================================================================

export function applyDailyLimit(
  events: ActivityEvent[],
  maxEventsPerDay: number = 12
): { visible: ActivityEvent[]; archived: ActivityEvent[] } {
  // Sort by timestamp (newest first)
  const sorted = [...events].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  // Group by day
  const today = new Date().toDateString();
  const todayEvents = sorted.filter(
    (e) => new Date(e.timestamp).toDateString() === today
  );
  const olderEvents = sorted.filter(
    (e) => new Date(e.timestamp).toDateString() !== today
  );

  if (todayEvents.length <= maxEventsPerDay) {
    return {
      visible: sorted,
      archived: [],
    };
  }

  // Keep most important events + newest
  const priorityEvents = todayEvents.filter(
    (e) => e.severity === 'ACTION_REQUIRED' || e.severity === 'RISK' || e.isPinned
  );
  const regularEvents = todayEvents.filter(
    (e) => e.severity !== 'ACTION_REQUIRED' && e.severity !== 'RISK' && !e.isPinned
  );

  const visibleToday = [
    ...priorityEvents,
    ...regularEvents.slice(0, maxEventsPerDay - priorityEvents.length),
  ];

  const archivedToday = regularEvents.slice(maxEventsPerDay - priorityEvents.length);

  return {
    visible: [...visibleToday, ...olderEvents],
    archived: archivedToday,
  };
}

// ============================================================================
// 4) QUIET HOURS
// ============================================================================

export function isQuietHours(
  config: ActivityFeedConfig = DEFAULT_FEED_CONFIG
): boolean {
  const now = new Date();
  const hour = now.getHours();

  const { quietHoursStart, quietHoursEnd } = config;

  if (quietHoursStart < quietHoursEnd) {
    // e.g., 22:00 - 06:00 (next day)
    return hour >= quietHoursStart || hour < quietHoursEnd;
  } else {
    // e.g., 17:00 - 09:00 (same day)
    return hour >= quietHoursStart || hour < quietHoursEnd;
  }
}

export function shouldSendNotification(
  event: ActivityEvent,
  config: ActivityFeedConfig = DEFAULT_FEED_CONFIG
): boolean {
  // Always send ACTION_REQUIRED and RISK
  if (event.severity === 'ACTION_REQUIRED' || event.severity === 'RISK') {
    return true;
  }

  // Don't send INFO during quiet hours
  if (event.severity === 'INFO' && isQuietHours(config)) {
    return false;
  }

  return true;
}

// ============================================================================
// 5) HEARTBEAT
// ============================================================================

export function shouldSendHeartbeat(
  lastActivityTimestamp: string,
  projectStatus: string,
  config: ActivityFeedConfig = DEFAULT_FEED_CONFIG
): boolean {
  if (projectStatus !== 'in-progress' && projectStatus !== 'confirmed') {
    return false;
  }

  const lastActivity = new Date(lastActivityTimestamp).getTime();
  const now = Date.now();
  const hoursSinceLastActivity = (now - lastActivity) / (1000 * 60 * 60);

  return hoursSinceLastActivity >= config.heartbeatIntervalHours;
}

export function createHeartbeatEvent(
  projectId: string,
  orderNumber: string,
  currentMilestone: string,
  nextMilestone: string
): ActivityEvent {
  const template = getEventTemplate('HEARTBEAT_UPDATE');

  return {
    id: `heartbeat_${projectId}_${Date.now()}`,
    eventType: 'HEARTBEAT_UPDATE',
    timestamp: new Date().toISOString(),
    projectId,
    orderNumber,
    actorType: 'SYSTEM',
    actorName: 'HITRO',
    severity: 'INFO',
    visibility: ['CLIENT', 'PM'],
    summaryPL: template?.summaryPL || 'Status: wszystko zgodnie z planem',
    summaryEN: template?.summaryEN || 'Status: on track',
    detailsPL: interpolateEventCopy(template?.detailsPL || '', { milestone: currentMilestone, nextMilestone }),
    detailsEN: interpolateEventCopy(template?.detailsEN || '', { milestone: currentMilestone, nextMilestone }),
    metadata: {
      currentMilestone,
      nextMilestone,
    },
    dedupeWindowMinutes: 1440, // 24h
  };
}

// ============================================================================
// 6) FILTRY
// ============================================================================

export function filterEvents(
  events: ActivityEvent[],
  filter: FeedFilter,
  userRole: 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN'
): ActivityEvent[] {
  let filtered = events.filter((e) => e.visibility.includes(userRole));

  switch (filter) {
    case 'important':
      filtered = filtered.filter(
        (e) => e.severity === 'ACTION_REQUIRED' || e.severity === 'RISK' || e.isPinned
      );
      break;

    case 'payments':
      filtered = filtered.filter((e) =>
        e.eventType.includes('PAYMENT') || 
        e.eventType.includes('INVOICE') || 
        e.eventType.includes('REFUND') ||
        e.eventType.includes('ADDITIONAL_COST')
      );
      break;

    case 'approvals':
      filtered = filtered.filter((e) =>
        e.eventType.includes('APPROVAL') ||
        e.eventType.includes('REVIEW') ||
        e.eventType.includes('CONFIRMATION') ||
        e.eventType === 'SCOPE_CUT_PROPOSED'
      );
      break;

    case 'files':
      filtered = filtered.filter((e) =>
        e.eventType.includes('ASSET') ||
        e.eventType.includes('FILE') ||
        e.eventType.includes('REVISION')
      );
      break;

    case 'crew':
      filtered = filtered.filter((e) =>
        e.eventType.includes('CREW') ||
        e.eventType.includes('TALENT') ||
        e.eventType.includes('GEAR') ||
        e.eventType.includes('RENTAL') ||
        e.eventType.includes('LOGISTICS')
      );
      break;

    case 'legal':
      filtered = filtered.filter((e) =>
        e.eventType.includes('LEGAL') ||
        e.eventType.includes('RIGHTS') ||
        e.eventType.includes('LICENSE')
      );
      break;

    case 'all':
    default:
      // No additional filtering
      break;
  }

  return filtered;
}

// ============================================================================
// 7) PRIORYTET / PINNING
// ============================================================================

export function sortAndPinEvents(events: ActivityEvent[]): ActivityEvent[] {
  const pinned: ActivityEvent[] = [];
  const regular: ActivityEvent[] = [];

  events.forEach((e) => {
    if (
      e.isPinned ||
      e.severity === 'ACTION_REQUIRED' ||
      (e.eventType === 'PAYMENT_REQUIRED' && e.severity !== 'SUCCESS')
    ) {
      pinned.push(e);
    } else {
      regular.push(e);
    }
  });

  // Sort pinned by severity
  const sortedPinned = pinned.sort((a, b) => {
    const severityOrder = { RISK: 0, ACTION_REQUIRED: 1, SUCCESS: 2, INFO: 3 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });

  // Sort regular by timestamp (newest first)
  const sortedRegular = regular.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return [...sortedPinned, ...sortedRegular];
}

// ============================================================================
// 8) DIGEST CREATION
// ============================================================================

export function createDigestEvent(
  events: ActivityEvent[],
  projectId: string,
  orderNumber: string
): ActivityEvent | null {
  if (events.length === 0) return null;

  const successCount = events.filter((e) => e.severity === 'SUCCESS').length;
  const infoCount = events.filter((e) => e.severity === 'INFO').length;
  const actionCount = events.filter((e) => e.severity === 'ACTION_REQUIRED').length;

  return {
    id: `digest_${projectId}_${Date.now()}`,
    eventType: 'HEARTBEAT_UPDATE',
    timestamp: new Date().toISOString(),
    projectId,
    orderNumber,
    actorType: 'SYSTEM',
    actorName: 'HITRO',
    severity: actionCount > 0 ? 'ACTION_REQUIRED' : 'INFO',
    visibility: ['CLIENT'],
    summaryPL: `Podsumowanie dnia: ${events.length} aktualizacji`,
    summaryEN: `Daily summary: ${events.length} updates`,
    detailsPL: `${successCount} ukończonych, ${infoCount} informacji${actionCount > 0 ? `, ${actionCount} wymaga akcji` : ''}.`,
    detailsEN: `${successCount} completed, ${infoCount} info${actionCount > 0 ? `, ${actionCount} require action` : ''}.`,
    batchedEventsCount: events.length,
  };
}

// ============================================================================
// 9) GŁÓWNA FUNKCJA PROCESSING
// ============================================================================

export function processActivityFeed(
  rawEvents: ActivityEvent[],
  userRole: 'CLIENT' | 'TALENT' | 'PM' | 'ADMIN',
  filter: FeedFilter = 'all',
  config: ActivityFeedConfig = DEFAULT_FEED_CONFIG
): ActivityEvent[] {
  // 1. Deduplikacja
  let processed = deduplicateEvents(rawEvents, config);

  // 2. Filtracja per-role i filter
  processed = filterEvents(processed, filter, userRole);

  // 3. Sortowanie i pinning
  processed = sortAndPinEvents(processed);

  // 4. Apply daily limit
  const { visible } = applyDailyLimit(processed, config.maxEventsPerDay);

  return visible;
}
