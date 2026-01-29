/**
 * ActivityFeed
 * Timeline grouped by Today/Yesterday/Week with filters
 */

import { useState, useMemo } from 'react';
import { 
  Filter, 
  ChevronDown, 
  ChevronRight,
  Sparkles,
  X,
  Loader2
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';
import { EventCard } from './EventCard';
import type { ActivityEvent, ActivityEventType, GroupedActivityFeed } from '../../types/sop-brain';

interface ActivityFeedProps {
  events: ActivityEvent[];
  isLoading?: boolean;
  showFilters?: boolean;
  showAISummary?: boolean;
  aiSummary?: string;
  onLoadMore?: () => void;
  hasMore?: boolean;
  className?: string;
}

const EVENT_TYPE_FILTERS: { value: ActivityEventType | 'all'; label: string }[] = [
  { value: 'all', label: 'Wszystko' },
  { value: 'voice_note_added', label: 'Notatki głosowe' },
  { value: 'photo_uploaded', label: 'Zdjęcia' },
  { value: 'step_started', label: 'Kroki rozpoczęte' },
  { value: 'step_completed', label: 'Kroki zakończone' },
  { value: 'step_blocked', label: 'Blokady' },
  { value: 'approval_requested', label: 'Akceptacje' },
  { value: 'ai_suggestion_created', label: 'Sugestie AI' },
];

function groupEventsByDate(events: ActivityEvent[]): GroupedActivityFeed {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 86400000);
  const weekAgo = new Date(today.getTime() - 7 * 86400000);

  const grouped: GroupedActivityFeed = {
    today: [],
    yesterday: [],
    thisWeek: [],
    older: [],
  };

  for (const event of events) {
    const eventDate = new Date(event.createdAt);
    
    if (eventDate >= today) {
      grouped.today.push(event);
    } else if (eventDate >= yesterday) {
      grouped.yesterday.push(event);
    } else if (eventDate >= weekAgo) {
      grouped.thisWeek.push(event);
    } else {
      grouped.older.push(event);
    }
  }

  return grouped;
}

interface TimelineSectionProps {
  title: string;
  events: ActivityEvent[];
  defaultExpanded?: boolean;
}

function TimelineSection({ title, events, defaultExpanded = true }: TimelineSectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  if (events.length === 0) return null;

  return (
    <div className="mb-6">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 mb-3 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
      >
        {isExpanded ? (
          <ChevronDown className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
        <span>{title}</span>
        <span className="text-gray-400">({events.length})</span>
      </button>
      
      {isExpanded && (
        <div className="space-y-3 relative">
          {/* Timeline line */}
          <div className="absolute left-5 top-0 bottom-0 w-px bg-gray-200" />
          
          {events.map((event, index) => (
            <div key={event.id} className="relative pl-12">
              {/* Timeline dot */}
              <div className="absolute left-3.5 top-5 w-3 h-3 rounded-full bg-white border-2 border-gray-300" />
              <EventCard event={event} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ActivityFeed({
  events,
  isLoading = false,
  showFilters = true,
  showAISummary = false,
  aiSummary,
  onLoadMore,
  hasMore = false,
  className,
}: ActivityFeedProps) {
  const [selectedType, setSelectedType] = useState<ActivityEventType | 'all'>('all');
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [summaryExpanded, setSummaryExpanded] = useState(false);

  // Get unique persons
  const persons = useMemo(() => {
    const unique = new Map<string, string>();
    events.forEach(e => unique.set(e.actorId, e.actorName));
    return Array.from(unique.entries()).map(([id, name]) => ({ id, name }));
  }, [events]);

  // Filter events
  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      if (selectedType !== 'all' && event.type !== selectedType) return false;
      if (selectedPerson && event.actorId !== selectedPerson) return false;
      return true;
    });
  }, [events, selectedType, selectedPerson]);

  // Group by date
  const grouped = useMemo(() => groupEventsByDate(filteredEvents), [filteredEvents]);

  const hasActiveFilters = selectedType !== 'all' || selectedPerson !== null;

  return (
    <div className={cn('', className)}>
      {/* AI Summary */}
      {showAISummary && aiSummary && (
        <div className="mb-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl border border-purple-100 overflow-hidden">
          <button
            onClick={() => setSummaryExpanded(!summaryExpanded)}
            className="w-full flex items-center justify-between p-4 hover:bg-white/50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <span className="font-medium text-gray-900">Podsumowanie AI</span>
            </div>
            <ChevronDown className={cn(
              'h-5 w-5 text-gray-400 transition-transform',
              summaryExpanded && 'rotate-180'
            )} />
          </button>
          {summaryExpanded && (
            <div className="px-4 pb-4">
              <p className="text-sm text-gray-600 leading-relaxed">{aiSummary}</p>
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      {showFilters && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Button
              variant={showFilterPanel ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowFilterPanel(!showFilterPanel)}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filtry
              {hasActiveFilters && (
                <span className="ml-2 h-5 w-5 rounded-full bg-blue-100 text-blue-700 text-xs flex items-center justify-center">
                  {(selectedType !== 'all' ? 1 : 0) + (selectedPerson ? 1 : 0)}
                </span>
              )}
            </Button>
            
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedType('all');
                  setSelectedPerson(null);
                }}
              >
                <X className="h-4 w-4 mr-1" />
                Wyczyść
              </Button>
            )}
          </div>

          {showFilterPanel && (
            <div className="p-4 bg-gray-50 rounded-lg space-y-4 mb-4">
              {/* Type filter */}
              <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">
                  Typ zdarzenia
                </label>
                <div className="flex flex-wrap gap-2">
                  {EVENT_TYPE_FILTERS.map(filter => (
                    <button
                      key={filter.value}
                      onClick={() => setSelectedType(filter.value)}
                      className={cn(
                        'px-3 py-1.5 text-sm rounded-full transition-colors',
                        selectedType === filter.value
                          ? 'bg-blue-500 text-white'
                          : 'bg-white border border-gray-200 text-gray-700 hover:border-gray-300'
                      )}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Person filter */}
              {persons.length > 1 && (
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">
                    Osoba
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedPerson(null)}
                      className={cn(
                        'px-3 py-1.5 text-sm rounded-full transition-colors',
                        !selectedPerson
                          ? 'bg-blue-500 text-white'
                          : 'bg-white border border-gray-200 text-gray-700 hover:border-gray-300'
                      )}
                    >
                      Wszyscy
                    </button>
                    {persons.map(person => (
                      <button
                        key={person.id}
                        onClick={() => setSelectedPerson(person.id)}
                        className={cn(
                          'px-3 py-1.5 text-sm rounded-full transition-colors',
                          selectedPerson === person.id
                            ? 'bg-blue-500 text-white'
                            : 'bg-white border border-gray-200 text-gray-700 hover:border-gray-300'
                        )}
                      >
                        {person.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Loading */}
      {isLoading && events.length === 0 && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      )}

      {/* Empty state */}
      {!isLoading && filteredEvents.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <p className="text-lg mb-2">Brak aktywności</p>
          {hasActiveFilters && (
            <p className="text-sm">Spróbuj zmienić filtry</p>
          )}
        </div>
      )}

      {/* Timeline sections */}
      <TimelineSection title="Dzisiaj" events={grouped.today} />
      <TimelineSection title="Wczoraj" events={grouped.yesterday} />
      <TimelineSection title="Ten tydzień" events={grouped.thisWeek} defaultExpanded={false} />
      <TimelineSection title="Wcześniej" events={grouped.older} defaultExpanded={false} />

      {/* Load more */}
      {hasMore && onLoadMore && (
        <div className="text-center py-4">
          <Button
            variant="outline"
            onClick={onLoadMore}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : null}
            Załaduj więcej
          </Button>
        </div>
      )}
    </div>
  );
}

export default ActivityFeed;
