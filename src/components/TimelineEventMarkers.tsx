import { Order } from '../App';
import { Badge } from './ui/badge';
import { AlertTriangle, Calendar } from 'lucide-react';
import { ProjectEvent, PROJECT_EVENT_CONFIGS } from '../types/projectEvents';
import { getProjectEvents, getEventsWithTimelineImpact } from '../services/projectEventService';
import { format, isSameDay } from 'date-fns';
import { pl, enUS } from 'date-fns/locale';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

type TimelineEventMarkersProps = {
  order: Order;
  date: Date;
  language?: 'pl' | 'en';
  onEventClick?: (event: ProjectEvent) => void;
};

export function TimelineEventMarkers({
  order,
  date,
  language = 'pl',
  onEventClick,
}: TimelineEventMarkersProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  
  const allEvents = getProjectEvents(order.id);
  
  // Find events on this date
  const eventsOnDate = allEvents.filter((event) => {
    const eventDate = new Date(event.createdAt);
    return isSameDay(eventDate, date);
  });

  if (eventsOnDate.length === 0) return null;

  const criticalEvents = eventsOnDate.filter(
    (e) => e.metadata?.severity === 'critical' || e.metadata?.severity === 'high'
  );

  return (
    <div className="relative inline-block">
      <button
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="relative"
      >
        {/* Event Marker */}
        <div
          className={`w-2 h-2 rounded-full ${
            criticalEvents.length > 0
              ? 'bg-red-600 animate-pulse'
              : 'bg-orange-500'
          }`}
        />
        
        {/* Event Count Badge */}
        {eventsOnDate.length > 1 && (
          <div className="absolute -top-2 -right-2 w-4 h-4 bg-red-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
            {eventsOnDate.length}
          </div>
        )}
      </button>

      {/* Tooltip */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -5 }}
            className="absolute left-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-xl z-50 w-[calc(100vw-2rem)] sm:w-auto sm:min-w-[280px] max-w-[320px] p-3"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-2 pb-2 border-b">
                <Calendar className="w-4 h-4 text-gray-600" />
                <p className="text-xs font-bold text-gray-900">
                  {format(date, 'dd MMM yyyy', {
                    locale: language === 'pl' ? pl : enUS,
                  })}
                </p>
                <Badge className="ml-auto text-xs">
                  {eventsOnDate.length} {language === 'pl' ? 'zdarzeń' : 'events'}
                </Badge>
              </div>

              {eventsOnDate.slice(0, 3).map((event) => {
                const config = PROJECT_EVENT_CONFIGS[event.type];
                return (
                  <button
                    key={event.id}
                    onClick={() => onEventClick && onEventClick(event)}
                    className="w-full p-2 rounded hover:bg-gray-50 transition-colors text-left"
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-lg flex-shrink-0">{config.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                          {event.title}
                        </p>
                        <p className="text-xs text-gray-600 line-clamp-1">
                          {config.label[language]}
                        </p>
                        {event.impactOnTimelineDays !== 0 && (
                          <Badge
                            className={`mt-1 text-xs ${
                              event.impactOnTimelineDays > 0
                                ? 'bg-red-100 text-red-800'
                                : 'bg-green-100 text-green-800'
                            }`}
                          >
                            {event.impactOnTimelineDays > 0 ? '+' : ''}
                            {event.impactOnTimelineDays} {language === 'pl' ? 'dni' : 'days'}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}

              {eventsOnDate.length > 3 && (
                <p className="text-xs text-center text-gray-500 pt-2 border-t">
                  +{eventsOnDate.length - 3} {language === 'pl' ? 'więcej' : 'more'}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Inline marker component for micro timeline
export function InlineEventMarker({
  event,
  language = 'pl',
}: {
  event: ProjectEvent;
  language?: 'pl' | 'en';
}) {
  const config = PROJECT_EVENT_CONFIGS[event.type];

  return (
    <div
      className={`inline-flex items-center gap-2 px-2 py-1 rounded-lg border ${config.color.border} ${config.color.bg}`}
      title={event.title}
    >
      <span className="text-sm">{config.icon}</span>
      {event.impactOnTimelineDays !== 0 && (
        <span
          className={`text-xs font-bold ${
            event.impactOnTimelineDays > 0 ? 'text-red-600' : 'text-green-600'
          }`}
        >
          {event.impactOnTimelineDays > 0 ? '+' : ''}
          {event.impactOnTimelineDays}
          {language === 'pl' ? 'd' : 'd'}
        </span>
      )}
    </div>
  );
}
