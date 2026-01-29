/**
 * BlockerBadge
 * Visual indicator for blockers with severity levels
 */

import { AlertTriangle, AlertCircle, XCircle, Clock } from 'lucide-react';
import { cn } from '../ui/utils';
import type { BlockerInfo } from '../../types/sop-brain';

interface BlockerBadgeProps {
  blocker?: BlockerInfo;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  reason?: string;
  compact?: boolean;
  className?: string;
}

const SEVERITY_CONFIG = {
  low: {
    icon: Clock,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    label: 'Niska',
  },
  medium: {
    icon: AlertCircle,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    label: 'Średnia',
  },
  high: {
    icon: AlertTriangle,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    label: 'Wysoka',
  },
  critical: {
    icon: XCircle,
    color: 'text-red-700',
    bgColor: 'bg-red-100',
    borderColor: 'border-red-300',
    label: 'Krytyczna',
  },
};

export function BlockerBadge({
  blocker,
  severity = blocker?.severity || 'medium',
  reason = blocker?.reason,
  compact = false,
  className,
}: BlockerBadgeProps) {
  const config = SEVERITY_CONFIG[severity];
  const Icon = config.icon;

  if (compact) {
    return (
      <span className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium',
        config.bgColor,
        config.color,
        className
      )}>
        <Icon className="h-3 w-3" />
        Blokada
      </span>
    );
  }

  return (
    <div className={cn(
      'p-3 rounded-lg border',
      config.bgColor,
      config.borderColor,
      className
    )}>
      <div className="flex items-start gap-3">
        <div className={cn(
          'h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0',
          config.color,
          severity === 'critical' ? 'bg-red-200' : 'bg-white'
        )}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn('text-sm font-medium', config.color)}>
              Blokada
            </span>
            <span className={cn(
              'text-xs px-1.5 py-0.5 rounded',
              config.bgColor,
              config.color
            )}>
              {config.label}
            </span>
          </div>
          {reason && (
            <p className="text-sm text-gray-700 mt-1">{reason}</p>
          )}
          {blocker?.suggestedActions && blocker.suggestedActions.length > 0 && (
            <div className="mt-2">
              <p className="text-xs text-gray-500 mb-1">Sugerowane działania:</p>
              <ul className="text-xs text-gray-600 list-disc list-inside">
                {blocker.suggestedActions.map((action, i) => (
                  <li key={i}>{action}</li>
                ))}
              </ul>
            </div>
          )}
          {blocker?.reportedBy && blocker?.reportedAt && (
            <p className="text-xs text-gray-400 mt-2">
              Zgłoszone przez {blocker.reportedBy} · {new Date(blocker.reportedAt).toLocaleString('pl-PL')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default BlockerBadge;
