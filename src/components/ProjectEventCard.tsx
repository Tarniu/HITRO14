import { User, Order } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  Clock,
  User as UserIcon,
  Link as LinkIcon,
  DollarSign,
  CheckCircle,
  AlertTriangle,
  MoreVertical,
  Trash2,
  Edit,
} from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { pl, enUS } from 'date-fns/locale';
import {
  ProjectEvent,
  PROJECT_EVENT_CONFIGS,
  RESPONSIBILITY_LABELS,
  formatTimelineImpact,
  getSeverityColor,
} from '../types/projectEvents';
import { useState } from 'react';

type ProjectEventCardProps = {
  event: ProjectEvent;
  order: Order;
  currentUser: User;
  language?: 'pl' | 'en';
  onDelete?: (eventId: string) => void;
  onResolve?: (eventId: string) => void;
  onGenerateFee?: (eventId: string) => void;
  onViewTask?: (taskId: string) => void;
  onViewFee?: (feeId: string) => void;
  compact?: boolean;
};

export function ProjectEventCard({
  event,
  order,
  currentUser,
  language = 'pl',
  onDelete,
  onResolve,
  onGenerateFee,
  onViewTask,
  onViewFee,
  compact = false,
}: ProjectEventCardProps) {
  const [showActions, setShowActions] = useState(false);
  const config = PROJECT_EVENT_CONFIGS[event.type];
  const isAdmin = currentUser.type === 'admin';

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return format(date, 'dd MMM yyyy, HH:mm', {
        locale: language === 'pl' ? pl : enUS,
      });
    } catch {
      return dateStr;
    }
  };

  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      createdBy: { pl: 'Utworzono przez', en: 'Created by' },
      responsibility: { pl: 'Odpowiedzialność', en: 'Responsibility' },
      timelineImpact: { pl: 'Wpływ na timeline', en: 'Timeline Impact' },
      relatedTasks: { pl: 'Powiązane zadania', en: 'Related Tasks' },
      relatedFee: { pl: 'Powiązany koszt', en: 'Related Fee' },
      resolved: { pl: 'Rozwiązane', en: 'Resolved' },
      resolvedBy: { pl: 'Rozwiązane przez', en: 'Resolved by' },
      resolvedAt: { pl: 'Rozwiązano', en: 'Resolved at' },
      resolutionNotes: { pl: 'Notatki', en: 'Notes' },
      generateFee: { pl: 'Wygeneruj koszt dodatkowy', en: 'Generate Additional Fee' },
      markResolved: { pl: 'Oznacz jako rozwiązane', en: 'Mark as Resolved' },
      delete: { pl: 'Usuń', en: 'Delete' },
      edit: { pl: 'Edytuj', en: 'Edit' },
      viewTask: { pl: 'Zobacz zadanie', en: 'View Task' },
      viewFee: { pl: 'Zobacz koszt', en: 'View Fee' },
      clientNote: {
        pl: 'To wydarzenie wynika z decyzji/działania po Twojej stronie.',
        en: 'This event resulted from a decision/action on your side.',
      },
    };
    return translations[key]?.[language] || key;
  };

  if (compact) {
    return (
      <div
        className={`p-3 rounded-lg border-l-4 ${config.color.bg} ${config.color.border} flex items-start gap-3`}
      >
        <div className="text-xl flex-shrink-0">{config.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <p className={`font-bold text-sm ${config.color.text}`}>{event.title}</p>
            {event.impactOnTimelineDays !== 0 && (
              <Badge
                className={
                  event.impactOnTimelineDays > 0
                    ? 'bg-red-100 text-red-800 text-xs'
                    : 'bg-green-100 text-green-800 text-xs'
                }
              >
                {formatTimelineImpact(event.impactOnTimelineDays, language)}
              </Badge>
            )}
          </div>
          <p className="text-xs text-gray-600">{formatDate(event.createdAt)}</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative"
    >
      <Card className={`p-6 border-l-4 ${config.color.border}`}>
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3 flex-1">
            <div className="text-3xl flex-shrink-0">{config.icon}</div>
            <div className="flex-1">
              <div className="flex items-start gap-2 mb-1">
                <h3 className="font-bold text-lg">{event.title}</h3>
                {event.resolved && (
                  <Badge className="bg-green-600 text-white flex-shrink-0">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    {t('resolved')}
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap gap-2 mb-2">
                <Badge variant="outline" className="text-xs">
                  {config.label[language]}
                </Badge>
                <Badge
                  className={`text-xs ${
                    RESPONSIBILITY_LABELS[event.responsibility].color
                  }`}
                >
                  {RESPONSIBILITY_LABELS[event.responsibility][language]}
                </Badge>
                {event.metadata?.severity && (
                  <Badge className={`text-xs ${getSeverityColor(event.metadata.severity)}`}>
                    {event.metadata.severity.toUpperCase()}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          {isAdmin && (
            <div className="relative">
              <button
                onClick={() => setShowActions(!showActions)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <MoreVertical className="w-5 h-5 text-gray-500" />
              </button>

              {showActions && (
                <div className="absolute right-0 top-10 bg-white border border-gray-200 rounded-lg shadow-xl z-10 min-w-[160px] sm:min-w-[180px]">
                  {!event.resolved && onResolve && (
                    <button
                      onClick={() => {
                        onResolve(event.id);
                        setShowActions(false);
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-sm"
                    >
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      {t('markResolved')}
                    </button>
                  )}
                  {config.canGenerateAdditionalFee &&
                    !event.relatedAdditionalFeeId &&
                    onGenerateFee && (
                      <button
                        onClick={() => {
                          onGenerateFee(event.id);
                          setShowActions(false);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-sm"
                      >
                        <DollarSign className="w-4 h-4 text-green-600" />
                        {t('generateFee')}
                      </button>
                    )}
                  {onDelete && (
                    <button
                      onClick={() => {
                        if (confirm(language === 'pl' ? 'Usunąć event?' : 'Delete event?')) {
                          onDelete(event.id);
                        }
                        setShowActions(false);
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-red-50 flex items-center gap-2 text-sm text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                      {t('delete')}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-gray-700 mb-4">{event.description}</p>

        {/* Client Note */}
        {currentUser.type === 'client' && event.responsibility === 'CLIENT' && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg mb-4 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-800">{t('clientNote')}</p>
          </div>
        )}

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {/* Created */}
          <div>
            <p className="text-xs text-gray-500 mb-1">{t('createdBy')}</p>
            <div className="flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-gray-400" />
              <p className="text-sm font-semibold">
                {/* Find creator user name */}
                {event.createdByUserId}
              </p>
            </div>
            <p className="text-xs text-gray-500 mt-1">{formatDate(event.createdAt)}</p>
          </div>

          {/* Timeline Impact */}
          {event.impactOnTimelineDays !== 0 && (
            <div>
              <p className="text-xs text-gray-500 mb-1">{t('timelineImpact')}</p>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                <p
                  className={`text-sm font-bold ${
                    event.impactOnTimelineDays > 0 ? 'text-red-600' : 'text-green-600'
                  }`}
                >
                  {formatTimelineImpact(event.impactOnTimelineDays, language)}
                </p>
              </div>
            </div>
          )}

          {/* Related Tasks */}
          {event.relatedTaskIds && event.relatedTaskIds.length > 0 && (
            <div>
              <p className="text-xs text-gray-500 mb-1">{t('relatedTasks')}</p>
              <div className="flex flex-wrap gap-1">
                {event.relatedTaskIds.slice(0, 3).map((taskId) => (
                  <button
                    key={taskId}
                    onClick={() => onViewTask && onViewTask(taskId)}
                    className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded text-xs hover:bg-indigo-200 transition-colors"
                  >
                    {taskId.slice(0, 8)}...
                  </button>
                ))}
                {event.relatedTaskIds.length > 3 && (
                  <span className="text-xs text-gray-500 px-2 py-1">
                    +{event.relatedTaskIds.length - 3}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Related Fee */}
          {event.relatedAdditionalFeeId && (
            <div>
              <p className="text-xs text-gray-500 mb-1">{t('relatedFee')}</p>
              <button
                onClick={() => onViewFee && onViewFee(event.relatedAdditionalFeeId!)}
                className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded hover:bg-green-200 transition-colors"
              >
                <DollarSign className="w-4 h-4" />
                <span className="text-sm font-semibold">{t('viewFee')}</span>
              </button>
            </div>
          )}
        </div>

        {/* Resolution Info */}
        {event.resolved && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="font-semibold text-green-900">{t('resolved')}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-green-700">{t('resolvedBy')}</p>
                <p className="font-semibold text-green-900">{event.resolvedByUserId}</p>
              </div>
              <div>
                <p className="text-xs text-green-700">{t('resolvedAt')}</p>
                <p className="font-semibold text-green-900">
                  {event.resolvedAt && formatDate(event.resolvedAt)}
                </p>
              </div>
            </div>
            {event.resolutionNotes && (
              <div className="mt-3">
                <p className="text-xs text-green-700 mb-1">{t('resolutionNotes')}</p>
                <p className="text-sm text-green-900">{event.resolutionNotes}</p>
              </div>
            )}
          </div>
        )}
      </Card>
    </motion.div>
  );
}
