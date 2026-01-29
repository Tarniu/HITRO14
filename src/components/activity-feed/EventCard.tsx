/**
 * EventCard
 * Polymorphic card for different activity event types
 */

import { 
  Mic, 
  Image, 
  Video, 
  Play, 
  CheckCircle, 
  AlertTriangle,
  Clock,
  Shield,
  ThumbsUp,
  ThumbsDown,
  Lightbulb,
  AlertCircle,
  Zap,
  User,
  Bot
} from 'lucide-react';
import { cn } from '../ui/utils';
import type { ActivityEvent, ActivityEventType } from '../../types/sop-brain';

interface EventCardProps {
  event: ActivityEvent;
  compact?: boolean;
  showProject?: boolean;
  className?: string;
}

const EVENT_CONFIG: Record<ActivityEventType, {
  icon: React.ElementType;
  color: string;
  bgColor: string;
  label: string;
}> = {
  voice_note_added: {
    icon: Mic,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    label: 'Notatka głosowa',
  },
  photo_uploaded: {
    icon: Image,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    label: 'Zdjęcie',
  },
  video_uploaded: {
    icon: Video,
    color: 'text-pink-600',
    bgColor: 'bg-pink-50',
    label: 'Wideo',
  },
  step_started: {
    icon: Play,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    label: 'Krok rozpoczęty',
  },
  step_completed: {
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    label: 'Krok zakończony',
  },
  step_blocked: {
    icon: AlertTriangle,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    label: 'Blokada',
  },
  blocker_resolved: {
    icon: Shield,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    label: 'Blokada rozwiązana',
  },
  run_started: {
    icon: Zap,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    label: 'SOP rozpoczęty',
  },
  run_completed: {
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    label: 'SOP zakończony',
  },
  approval_requested: {
    icon: Clock,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
    label: 'Prośba o akceptację',
  },
  approval_granted: {
    icon: ThumbsUp,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    label: 'Zaakceptowane',
  },
  approval_rejected: {
    icon: ThumbsDown,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    label: 'Odrzucone',
  },
  ai_suggestion_created: {
    icon: Lightbulb,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    label: 'Sugestia AI',
  },
  deviation_detected: {
    icon: AlertCircle,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    label: 'Odstępstwo',
  },
  check_in: {
    icon: Play,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    label: 'Check-in',
  },
  check_out: {
    icon: CheckCircle,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    label: 'Check-out',
  },
};

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'teraz';
  if (minutes < 60) return `${minutes} min temu`;
  if (hours < 24) return `${hours} godz. temu`;
  if (days < 7) return `${days} dni temu`;
  
  return new Date(date).toLocaleDateString('pl-PL', {
    day: 'numeric',
    month: 'short',
  });
}

export function EventCard({ event, compact = false, showProject = false, className }: EventCardProps) {
  const config = EVENT_CONFIG[event.type] || {
    icon: AlertCircle,
    color: 'text-gray-600',
    bgColor: 'bg-gray-50',
    label: event.type,
  };
  
  const Icon = config.icon;
  const isAI = event.actorType === 'ai' || event.actorType === 'system';
  const ActorIcon = isAI ? Bot : User;

  if (compact) {
    return (
      <div className={cn(
        'flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors',
        className
      )}>
        <div className={cn(
          'h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0',
          config.bgColor
        )}>
          <Icon className={cn('h-4 w-4', config.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-900 truncate">{event.title}</p>
          <p className="text-xs text-gray-500">
            {event.actorName} · {formatRelativeTime(event.createdAt)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      'bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow',
      className
    )}>
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        <div className={cn(
          'h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0',
          config.bgColor
        )}>
          <Icon className={cn('h-5 w-5', config.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn(
              'text-xs font-medium px-2 py-0.5 rounded-full',
              config.bgColor, config.color
            )}>
              {config.label}
            </span>
            {showProject && event.metadata?.projectName && (
              <span className="text-xs text-gray-400">
                {event.metadata.projectName}
              </span>
            )}
          </div>
          <h4 className="font-medium text-gray-900 mt-1">{event.title}</h4>
        </div>
        <span className="text-xs text-gray-400 flex-shrink-0">
          {formatRelativeTime(event.createdAt)}
        </span>
      </div>

      {/* Description */}
      {event.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {event.description}
        </p>
      )}

      {/* Media preview */}
      {event.mediaUrl && (
        <div className="mb-3">
          {event.type === 'voice_note_added' ? (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <button className="h-10 w-10 rounded-full bg-blue-500 text-white flex items-center justify-center hover:bg-blue-600 transition-colors">
                <Play className="h-5 w-5 ml-0.5" />
              </button>
              <div className="flex-1 h-8 bg-gray-200 rounded-full overflow-hidden">
                {/* Waveform placeholder */}
                <div className="h-full flex items-center justify-center gap-0.5">
                  {Array(40).fill(0).map((_, i) => (
                    <div
                      key={i}
                      className="w-1 bg-gray-400 rounded-full"
                      style={{ height: `${Math.random() * 100}%` }}
                    />
                  ))}
                </div>
              </div>
              <span className="text-xs text-gray-500">
                {event.metadata?.duration ? 
                  `${Math.floor(event.metadata.duration / 60)}:${(event.metadata.duration % 60).toString().padStart(2, '0')}` 
                  : '0:00'}
              </span>
            </div>
          ) : event.mediaThumbnail || event.mediaUrl ? (
            <img
              src={event.mediaThumbnail || event.mediaUrl}
              alt=""
              className="w-full h-40 object-cover rounded-lg"
            />
          ) : null}
        </div>
      )}

      {/* Actor */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        {event.actorAvatar ? (
          <img
            src={event.actorAvatar}
            alt={event.actorName}
            className="h-5 w-5 rounded-full"
          />
        ) : (
          <div className={cn(
            'h-5 w-5 rounded-full flex items-center justify-center',
            isAI ? 'bg-purple-100' : 'bg-gray-100'
          )}>
            <ActorIcon className={cn(
              'h-3 w-3',
              isAI ? 'text-purple-600' : 'text-gray-600'
            )} />
          </div>
        )}
        <span>{event.actorName}</span>
      </div>
    </div>
  );
}

export default EventCard;
