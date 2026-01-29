/**
 * ACTIVITY FEED ITEM - Single item w Activity Feed
 * 
 * Variants: system / PM / talent / client
 * Każdy wpis ma:
 * - kto (role label)
 * - co się wydarzyło
 * - co jest następne
 * - ewentualnie: "Zobacz" / "Odpowiedz"
 */

import { User, Settings, Wrench, MessageCircle, CheckCircle, Clock, ArrowRight } from 'lucide-react';

type ActivityFeedItemProps = {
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

export function ActivityFeedItem({
  id,
  actor,
  action,
  timestamp,
  nextStep,
  hasAction,
  actionLabel = 'Zobacz',
  onActionClick,
}: ActivityFeedItemProps) {
  const getActorIcon = () => {
    switch (actor.type) {
      case 'system':
        return <Settings className="w-4 h-4" />;
      case 'pm':
        return <User className="w-4 h-4" />;
      case 'talent':
        return <Wrench className="w-4 h-4" />;
      case 'client':
        return <MessageCircle className="w-4 h-4" />;
      default:
        return <CheckCircle className="w-4 h-4" />;
    }
  };

  const getActorColors = () => {
    switch (actor.type) {
      case 'system':
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-700',
          badge: 'bg-gray-200 text-gray-700',
        };
      case 'pm':
        return {
          bg: 'bg-indigo-100',
          text: 'text-indigo-700',
          badge: 'bg-indigo-200 text-indigo-700',
        };
      case 'talent':
        return {
          bg: 'bg-purple-100',
          text: 'text-purple-700',
          badge: 'bg-purple-200 text-purple-700',
        };
      case 'client':
        return {
          bg: 'bg-green-100',
          text: 'text-green-700',
          badge: 'bg-green-200 text-green-700',
        };
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-700',
          badge: 'bg-gray-200 text-gray-700',
        };
    }
  };

  const colors = getActorColors();
  const relativeTime = getRelativeTime(timestamp);

  return (
    <div className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
      {/* Avatar / Icon */}
      <div className={`flex-shrink-0 w-10 h-10 ${colors.bg} rounded-full flex items-center justify-center ${colors.text}`}>
        {actor.avatar ? (
          <img src={actor.avatar} alt={actor.name} className="w-10 h-10 rounded-full object-cover" />
        ) : (
          getActorIcon()
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colors.badge}`}>
            {getActorLabel(actor.type)}
          </span>
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {relativeTime}
          </span>
        </div>

        <p className="text-sm text-gray-900 mb-1">{action}</p>

        {nextStep && (
          <div className="flex items-start gap-2 mt-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
            <ArrowRight className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-700">
              <span className="font-semibold">Następny krok:</span> {nextStep}
            </p>
          </div>
        )}
      </div>

      {/* Action Button */}
      {hasAction && onActionClick && (
        <button
          onClick={onActionClick}
          className="flex-shrink-0 px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

function getActorLabel(type: 'system' | 'pm' | 'talent' | 'client'): string {
  switch (type) {
    case 'system':
      return 'System';
    case 'pm':
      return 'PM';
    case 'talent':
      return 'Talent';
    case 'client':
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
