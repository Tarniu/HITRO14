/**
 * ACTIVITY FEED ITEM ENHANCED
 * 
 * 4 warianty severity: INFO, SUCCESS, ACTION_REQUIRED, RISK
 * Z mini CTA w itemie
 */

import { 
  User, 
  Settings, 
  Wrench, 
  MessageCircle, 
  CheckCircle, 
  Clock, 
  ArrowRight,
  AlertCircle,
  Star,
  Info
} from 'lucide-react';
import { ActivityEvent, Severity } from '../../types/activityFeed';

type ActivityFeedItemEnhancedProps = {
  event: ActivityEvent;
  language?: 'pl' | 'en';
  onActionClick?: (event: ActivityEvent) => void;
  onMarkAsRead?: (eventId: string) => void;
};

export function ActivityFeedItemEnhanced({
  event,
  language = 'pl',
  onActionClick,
  onMarkAsRead,
}: ActivityFeedItemEnhancedProps) {
  const summary = language === 'pl' ? event.summaryPL : event.summaryEN;
  const details = language === 'pl' ? event.detailsPL : event.detailsEN;
  const ctaLabel = language === 'pl' ? event.ctaLabelPL : event.ctaLabelEN;

  const handleClick = () => {
    if (onActionClick && ctaLabel) {
      onActionClick(event);
    }
    if (onMarkAsRead && !event.isRead) {
      onMarkAsRead(event.id);
    }
  };

  const severityConfig = getSeverityConfig(event.severity);

  return (
    <div
      className={`
        flex items-start gap-3 p-4 rounded-lg transition-all
        ${event.isRead ? 'bg-white' : 'bg-blue-50/30'}
        ${event.isPinned ? 'border-2 border-indigo-300' : 'border border-gray-200'}
        ${ctaLabel ? 'hover:shadow-md cursor-pointer' : ''}
      `}
      onClick={ctaLabel ? handleClick : undefined}
    >
      {/* Avatar / Icon */}
      <div className={`flex-shrink-0 w-10 h-10 ${severityConfig.iconBg} rounded-full flex items-center justify-center ${severityConfig.iconColor}`}>
        {event.actorAvatar ? (
          <img 
            src={event.actorAvatar} 
            alt={event.actorName} 
            className="w-10 h-10 rounded-full object-cover" 
          />
        ) : (
          getActorIcon(event.actorType)
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          {/* Severity Badge */}
          {event.severity !== 'INFO' && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${severityConfig.badge}`}>
              {getSeverityLabel(event.severity)}
            </span>
          )}

          {/* Actor Badge */}
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getActorBadge(event.actorType)}`}>
            {getActorLabel(event.actorType)}
          </span>

          {/* Timestamp */}
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {getRelativeTime(event.timestamp)}
          </span>

          {/* Pinned indicator */}
          {event.isPinned && (
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          )}

          {/* Batched count */}
          {event.batchedEventsCount && event.batchedEventsCount > 1 && (
            <span className="text-xs px-2 py-0.5 bg-gray-200 text-gray-700 rounded-full font-medium">
              {event.batchedEventsCount}×
            </span>
          )}
        </div>

        {/* Summary */}
        <p className="text-sm text-gray-900 mb-1 font-medium">
          {summary}
        </p>

        {/* Details */}
        {details && (
          <p className="text-sm text-gray-600 mb-2">
            {details}
          </p>
        )}

        {/* CTA Button (Mini) */}
        {ctaLabel && onActionClick && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onActionClick(event);
            }}
            className={`
              inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
              ${severityConfig.ctaBg} ${severityConfig.ctaText} ${severityConfig.ctaHover}
            `}
          >
            {ctaLabel}
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Severity Icon (right side) */}
      <div className={`flex-shrink-0 ${severityConfig.iconColor}`}>
        {getSeverityIcon(event.severity)}
      </div>
    </div>
  );
}

// ============================================================================
// Helper Functions
// ============================================================================

function getSeverityConfig(severity: Severity) {
  switch (severity) {
    case 'ACTION_REQUIRED':
      return {
        iconBg: 'bg-orange-100',
        iconColor: 'text-orange-600',
        badge: 'bg-orange-100 text-orange-700',
        ctaBg: 'bg-orange-600',
        ctaText: 'text-white',
        ctaHover: 'hover:bg-orange-700',
      };
    case 'RISK':
      return {
        iconBg: 'bg-red-100',
        iconColor: 'text-red-600',
        badge: 'bg-red-100 text-red-700',
        ctaBg: 'bg-red-600',
        ctaText: 'text-white',
        ctaHover: 'hover:bg-red-700',
      };
    case 'SUCCESS':
      return {
        iconBg: 'bg-green-100',
        iconColor: 'text-green-600',
        badge: 'bg-green-100 text-green-700',
        ctaBg: 'bg-green-600',
        ctaText: 'text-white',
        ctaHover: 'hover:bg-green-700',
      };
    default: // INFO
      return {
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
        badge: 'bg-blue-100 text-blue-700',
        ctaBg: 'bg-blue-600',
        ctaText: 'text-white',
        ctaHover: 'hover:bg-blue-700',
      };
  }
}

function getSeverityIcon(severity: Severity) {
  switch (severity) {
    case 'ACTION_REQUIRED':
      return <AlertCircle className="w-5 h-5" />;
    case 'RISK':
      return <AlertCircle className="w-5 h-5" />;
    case 'SUCCESS':
      return <CheckCircle className="w-5 h-5" />;
    default:
      return <Info className="w-5 h-5" />;
  }
}

function getSeverityLabel(severity: Severity): string {
  switch (severity) {
    case 'ACTION_REQUIRED':
      return 'Wymagana akcja';
    case 'RISK':
      return 'Ryzyko';
    case 'SUCCESS':
      return 'Sukces';
    default:
      return 'Info';
  }
}

function getActorIcon(actorType: string) {
  switch (actorType) {
    case 'SYSTEM':
      return <Settings className="w-5 h-5" />;
    case 'PM':
      return <User className="w-5 h-5" />;
    case 'TALENT':
      return <Wrench className="w-5 h-5" />;
    case 'CLIENT':
      return <MessageCircle className="w-5 h-5" />;
    default:
      return <CheckCircle className="w-5 h-5" />;
  }
}

function getActorBadge(actorType: string): string {
  switch (actorType) {
    case 'SYSTEM':
      return 'bg-gray-200 text-gray-700';
    case 'PM':
      return 'bg-indigo-200 text-indigo-700';
    case 'TALENT':
      return 'bg-purple-200 text-purple-700';
    case 'CLIENT':
      return 'bg-green-200 text-green-700';
    default:
      return 'bg-gray-200 text-gray-700';
  }
}

function getActorLabel(actorType: string): string {
  switch (actorType) {
    case 'SYSTEM':
      return 'System';
    case 'PM':
      return 'PM';
    case 'TALENT':
      return 'Talent';
    case 'CLIENT':
      return 'Client';
    default:
      return 'Unknown';
  }
}

function getRelativeTime(timestamp: string): string {
  const now = new Date().getTime();
  const then = new Date(timestamp).getTime();
  const diff = now - then;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d temu`;
  if (hours > 0) return `${hours}h temu`;
  if (minutes > 0) return `${minutes}m temu`;
  return 'przed chwilą';
}
