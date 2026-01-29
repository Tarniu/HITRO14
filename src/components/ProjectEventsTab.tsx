import { useState, useEffect } from 'react';
import { User, Order } from '../App';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import {
  Plus,
  Filter,
  Calendar,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  BarChart3,
} from 'lucide-react';
import {
  ProjectEvent,
  ProjectEventType,
  ProjectEventResponsibility,
  filterEventsForRole,
  PROJECT_EVENT_CONFIGS,
  RESPONSIBILITY_LABELS,
} from '../types/projectEvents';
import {
  getProjectEvents,
  getUnresolvedEvents,
  getEventsWithTimelineImpact,
  calculateTotalTimelineImpact,
  deleteProjectEvent,
  resolveProjectEvent,
} from '../services/projectEventService';
import { ProjectEventCard } from './ProjectEventCard';
import { CreateProjectEventModal } from './CreateProjectEventModal';
import { motion } from 'motion/react';

type ProjectEventsTabProps = {
  order: Order;
  currentUser: User;
  language?: 'pl' | 'en';
  onGenerateFee?: (eventId: string) => void;
  onViewTask?: (taskId: string) => void;
  onViewFee?: (feeId: string) => void;
};

export function ProjectEventsTab({
  order,
  currentUser,
  language = 'pl',
  onGenerateFee,
  onViewTask,
  onViewFee,
}: ProjectEventsTabProps) {
  const [events, setEvents] = useState<ProjectEvent[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<ProjectEvent[]>([]);
  const [filterType, setFilterType] = useState<ProjectEventType | 'ALL'>('ALL');
  const [filterResponsibility, setFilterResponsibility] = useState<
    ProjectEventResponsibility | 'ALL'
  >('ALL');
  const [filterResolved, setFilterResolved] = useState<'all' | 'unresolved' | 'resolved'>(
    'all'
  );
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const isAdmin = currentUser.type === 'admin';

  useEffect(() => {
    loadEvents();
  }, [order.id]);

  useEffect(() => {
    applyFilters();
  }, [events, filterType, filterResponsibility, filterResolved]);

  const loadEvents = () => {
    const allEvents = getProjectEvents(order.id);
    // Filter by role
    const roleFiltered = filterEventsForRole(allEvents, currentUser.type);
    setEvents(roleFiltered);
  };

  const applyFilters = () => {
    let filtered = [...events];

    // Filter by type
    if (filterType !== 'ALL') {
      filtered = filtered.filter((e) => e.type === filterType);
    }

    // Filter by responsibility
    if (filterResponsibility !== 'ALL') {
      filtered = filtered.filter((e) => e.responsibility === filterResponsibility);
    }

    // Filter by resolved
    if (filterResolved === 'unresolved') {
      filtered = filtered.filter((e) => !e.resolved);
    } else if (filterResolved === 'resolved') {
      filtered = filtered.filter((e) => e.resolved);
    }

    setFilteredEvents(filtered);
  };

  const handleDelete = (eventId: string) => {
    deleteProjectEvent(eventId);
    loadEvents();
  };

  const handleResolve = (eventId: string) => {
    const notes = prompt(
      language === 'pl' ? 'Notatki rozwiązania (opcjonalne):' : 'Resolution notes (optional):'
    );
    resolveProjectEvent(eventId, currentUser.id, notes || undefined);
    loadEvents();
  };

  const handleEventCreated = (event: ProjectEvent) => {
    loadEvents();
  };

  const totalTimelineImpact = calculateTotalTimelineImpact(order.id);
  const unresolvedEvents = getUnresolvedEvents(order.id);
  const eventsWithImpact = getEventsWithTimelineImpact(order.id);

  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      title: { pl: 'Zdarzenia projektu', en: 'Project Events' },
      subtitle: {
        pl: 'Historia ważnych wydarzeń, zmian i problemów',
        en: 'History of important events, changes and issues',
      },
      createEvent: { pl: 'Nowe zdarzenie', en: 'New Event' },
      filters: { pl: 'Filtry', en: 'Filters' },
      allTypes: { pl: 'Wszystkie typy', en: 'All Types' },
      allResponsibilities: { pl: 'Wszystkie', en: 'All' },
      all: { pl: 'Wszystkie', en: 'All' },
      unresolved: { pl: 'Nierozwiązane', en: 'Unresolved' },
      resolved: { pl: 'Rozwiązane', en: 'Resolved' },
      noEvents: { pl: 'Brak zdarzeń', en: 'No events' },
      noEventsDesc: {
        pl: 'Nie dodano jeszcze żadnych zdarzeń do projektu.',
        en: 'No events have been added to the project yet.',
      },
      stats: { pl: 'Statystyki', en: 'Statistics' },
      totalEvents: { pl: 'Wszystkich zdarzeń', en: 'Total Events' },
      unresolvedCount: { pl: 'Nierozwiązanych', en: 'Unresolved' },
      timelineImpact: { pl: 'Wpływ na timeline', en: 'Timeline Impact' },
      days: { pl: 'dni', en: 'days' },
      eventsWithImpact: { pl: 'Ze wpływem na timeline', en: 'With Timeline Impact' },
    };
    return translations[key]?.[language] || key;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{t('title')}</h2>
          <p className="text-gray-600 mt-1">{t('subtitle')}</p>
        </div>

        {isAdmin && (
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-indigo-600 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t('createEvent')}
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{events.length}</p>
              <p className="text-xs text-gray-600">{t('totalEvents')}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{unresolvedEvents.length}</p>
              <p className="text-xs text-gray-600">{t('unresolvedCount')}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                totalTimelineImpact > 0
                  ? 'bg-red-100'
                  : totalTimelineImpact < 0
                  ? 'bg-green-100'
                  : 'bg-gray-100'
              }`}
            >
              <Calendar
                className={`w-5 h-5 ${
                  totalTimelineImpact > 0
                    ? 'text-red-600'
                    : totalTimelineImpact < 0
                    ? 'text-green-600'
                    : 'text-gray-600'
                }`}
              />
            </div>
            <div>
              <p
                className={`text-2xl font-bold ${
                  totalTimelineImpact > 0
                    ? 'text-red-600'
                    : totalTimelineImpact < 0
                    ? 'text-green-600'
                    : 'text-gray-600'
                }`}
              >
                {totalTimelineImpact > 0 ? '+' : ''}
                {totalTimelineImpact}
              </p>
              <p className="text-xs text-gray-600">
                {t('days')} - {t('timelineImpact')}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{eventsWithImpact.length}</p>
              <p className="text-xs text-gray-600">{t('eventsWithImpact')}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-3 mb-4">
          <Filter className="w-5 h-5 text-gray-600" />
          <h3 className="font-bold">{t('filters')}</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Type Filter */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              {language === 'pl' ? 'Typ' : 'Type'}
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as ProjectEventType | 'ALL')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="ALL">{t('allTypes')}</option>
              {(Object.keys(PROJECT_EVENT_CONFIGS) as ProjectEventType[]).map((type) => (
                <option key={type} value={type}>
                  {PROJECT_EVENT_CONFIGS[type].label[language]}
                </option>
              ))}
            </select>
          </div>

          {/* Responsibility Filter */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              {language === 'pl' ? 'Odpowiedzialność' : 'Responsibility'}
            </label>
            <select
              value={filterResponsibility}
              onChange={(e) =>
                setFilterResponsibility(
                  e.target.value as ProjectEventResponsibility | 'ALL'
                )
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="ALL">{t('allResponsibilities')}</option>
              {(Object.keys(RESPONSIBILITY_LABELS) as ProjectEventResponsibility[]).map(
                (resp) => (
                  <option key={resp} value={resp}>
                    {RESPONSIBILITY_LABELS[resp][language]}
                  </option>
                )
              )}
            </select>
          </div>

          {/* Resolved Filter */}
          <div>
            <label className="block text-sm font-semibold mb-2">Status</label>
            <div className="flex gap-2">
              <button
                onClick={() => setFilterResolved('all')}
                className={`flex-1 px-3 py-2 rounded-lg text-sm transition-colors ${
                  filterResolved === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                {t('all')}
              </button>
              <button
                onClick={() => setFilterResolved('unresolved')}
                className={`flex-1 px-3 py-2 rounded-lg text-sm transition-colors ${
                  filterResolved === 'unresolved'
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                {t('unresolved')}
              </button>
              <button
                onClick={() => setFilterResolved('resolved')}
                className={`flex-1 px-3 py-2 rounded-lg text-sm transition-colors ${
                  filterResolved === 'resolved'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                {t('resolved')}
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Events List */}
      <div className="space-y-4">
        {filteredEvents.length === 0 ? (
          <Card className="p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">{t('noEvents')}</h3>
            <p className="text-gray-600">{t('noEventsDesc')}</p>
            {isAdmin && (
              <Button
                onClick={() => setIsCreateModalOpen(true)}
                className="mt-4 bg-indigo-600 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                {t('createEvent')}
              </Button>
            )}
          </Card>
        ) : (
          filteredEvents.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <ProjectEventCard
                event={event}
                order={order}
                currentUser={currentUser}
                language={language}
                onDelete={isAdmin ? handleDelete : undefined}
                onResolve={isAdmin ? handleResolve : undefined}
                onGenerateFee={onGenerateFee}
                onViewTask={onViewTask}
                onViewFee={onViewFee}
              />
            </motion.div>
          ))
        )}
      </div>

      {/* Create Modal */}
      <CreateProjectEventModal
        isOpen={isCreateModalOpen}
        order={order}
        currentUser={currentUser}
        language={language}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={handleEventCreated}
      />
    </div>
  );
}
