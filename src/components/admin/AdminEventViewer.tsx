import { useState, useEffect, useCallback } from 'react';
import { cn } from '../ui/utils';
import { RefreshCw, Filter, Clock, User, Tag, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

interface StoredEvent {
  id: string;
  eventType: string;
  eventVersion: string;
  correlationId: string;
  causationId: string | null;
  actorId: string;
  actorType: string;
  tenantId: string;
  source: string;
  payload: Record<string, any>;
  createdAt: string;
  processedAt: string | null;
}

interface EventStats {
  totalEvents: number;
  eventsByType: Record<string, number>;
  eventsLast24h: number;
  eventsLast7d: number;
}

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

export function AdminEventViewer() {
  const [events, setEvents] = useState<StoredEvent[]>([]);
  const [stats, setStats] = useState<EventStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('');
  const [autoRefresh, setAutoRefresh] = useState(false);

  const fetchEvents = useCallback(async () => {
    try {
      setError(null);
      const [eventsRes, statsRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/v1/events?limit=50`),
        fetch(`${BACKEND_URL}/api/v1/events/stats/summary`),
      ]);

      if (!eventsRes.ok || !statsRes.ok) {
        throw new Error('Failed to fetch events');
      }

      const eventsData = await eventsRes.json();
      const statsData = await statsRes.json();

      setEvents(eventsData.events);
      setStats(statsData);
    } catch (err: any) {
      setError(err.message || 'Connection error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(fetchEvents, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchEvents]);

  const filteredEvents = events.filter(e => 
    filter ? e.eventType.includes(filter) : true
  );

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('pl-PL', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getEventColor = (eventType: string) => {
    if (eventType.includes('completed')) return 'bg-green-500/20 text-green-400';
    if (eventType.includes('failed') || eventType.includes('error')) return 'bg-red-500/20 text-red-400';
    if (eventType.includes('started') || eventType.includes('created')) return 'bg-blue-500/20 text-blue-400';
    if (eventType.includes('approved')) return 'bg-emerald-500/20 text-emerald-400';
    if (eventType.includes('voice')) return 'bg-purple-500/20 text-purple-400';
    return 'bg-gray-500/20 text-gray-400';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-6 text-center">
        <p className="text-red-400 font-medium mb-2">Connection Error</p>
        <p className="text-gray-400 text-sm mb-4">{error}</p>
        <p className="text-gray-500 text-xs">
          Make sure backend is running: <code className="bg-gray-800 px-2 py-1 rounded">cd backend && npm run start:dev</code>
        </p>
        <button 
          onClick={fetchEvents}
          className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg text-white text-sm"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Event Store</h2>
          <p className="text-sm text-gray-400">HITRO Backend - Real-time event log</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-400">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-gray-600 bg-gray-800"
            />
            Auto-refresh
          </label>
          <button
            onClick={fetchEvents}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-2xl font-bold text-white">{stats.totalEvents}</p>
            <p className="text-sm text-gray-400">Total Events</p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-2xl font-bold text-blue-400">{stats.eventsLast24h}</p>
            <p className="text-sm text-gray-400">Last 24h</p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-2xl font-bold text-green-400">{stats.eventsLast7d}</p>
            <p className="text-sm text-gray-400">Last 7 days</p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <p className="text-2xl font-bold text-purple-400">{Object.keys(stats.eventsByType).length}</p>
            <p className="text-sm text-gray-400">Event Types</p>
          </div>
        </div>
      )}

      {/* Event Type Distribution */}
      {stats && Object.keys(stats.eventsByType).length > 0 && (
        <div className="bg-gray-800/50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-400 mb-3">Event Types</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(stats.eventsByType).map(([type, count]) => (
              <button
                key={type}
                onClick={() => setFilter(filter === type ? '' : type)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium transition-colors',
                  filter === type
                    ? 'bg-blue-500 text-white'
                    : getEventColor(type),
                  'hover:opacity-80'
                )}
              >
                {type} ({count})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="relative">
        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter by event type..."
          className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Events List */}
      <div className="space-y-2">
        {filteredEvents.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No events found
          </div>
        ) : (
          filteredEvents.map((event) => (
            <div
              key={event.id}
              className="bg-gray-800/50 border border-gray-700/50 rounded-lg overflow-hidden"
            >
              {/* Event Header */}
              <button
                onClick={() => setExpandedEvent(expandedEvent === event.id ? null : event.id)}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-700/30 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <span className={cn('px-2 py-1 rounded text-xs font-medium', getEventColor(event.eventType))}>
                    {event.eventType}
                  </span>
                  <span className="text-gray-400 text-sm flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(event.createdAt)}
                  </span>
                  <span className="text-gray-500 text-xs flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {event.actorType}
                  </span>
                  <span className="text-gray-600 text-xs flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    {event.source}
                  </span>
                </div>
                {expandedEvent === event.id ? (
                  <ChevronUp className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                )}
              </button>

              {/* Event Details */}
              {expandedEvent === event.id && (
                <div className="border-t border-gray-700/50 p-4 bg-gray-900/30">
                  <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                    <div>
                      <p className="text-gray-500 text-xs mb-1">Event ID</p>
                      <p className="text-gray-300 font-mono text-xs">{event.id}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs mb-1">Correlation ID</p>
                      <p className="text-gray-300 font-mono text-xs">{event.correlationId}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs mb-1">Actor ID</p>
                      <p className="text-gray-300 font-mono text-xs">{event.actorId}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs mb-1">Tenant ID</p>
                      <p className="text-gray-300 font-mono text-xs">{event.tenantId}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs mb-2">Payload</p>
                    <pre className="bg-gray-950 p-3 rounded-lg text-xs text-green-400 overflow-x-auto">
                      {JSON.stringify(event.payload, null, 2)}
                    </pre>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <a
                      href={`${BACKEND_URL}/api/v1/events/${event.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-400 hover:underline flex items-center gap-1"
                    >
                      View in API <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={`${BACKEND_URL}/api/v1/events/correlation/${event.correlationId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-purple-400 hover:underline flex items-center gap-1"
                    >
                      Trace Workflow <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
