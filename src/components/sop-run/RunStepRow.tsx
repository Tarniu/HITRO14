/**
 * RunStepRow
 * Individual step in SOP run with status, actions, blocker handling
 */

import { 
  Play, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  SkipForward,
  ChevronRight,
  User,
  Camera,
  Shield,
  MessageSquare,
  Loader2,
  XCircle
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';
import type { SOPStepExecution, StepStatus } from '../../types/sop-brain';

interface RunStepRowProps {
  step: SOPStepExecution;
  isActive?: boolean;
  onStart?: () => void;
  onComplete?: () => void;
  onSkip?: () => void;
  onReportBlocker?: () => void;
  onResolveBlocker?: () => void;
  onViewDetails?: () => void;
  isLoading?: boolean;
  className?: string;
}

const STATUS_CONFIG: Record<StepStatus, {
  icon: React.ElementType;
  color: string;
  bgColor: string;
  label: string;
}> = {
  pending: {
    icon: Clock,
    color: 'text-gray-400',
    bgColor: 'bg-gray-100',
    label: 'Oczekuje',
  },
  ready: {
    icon: Play,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    label: 'Gotowy',
  },
  in_progress: {
    icon: Loader2,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    label: 'W trakcie',
  },
  blocked: {
    icon: AlertTriangle,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    label: 'Zablokowany',
  },
  skipped: {
    icon: SkipForward,
    color: 'text-gray-400',
    bgColor: 'bg-gray-100',
    label: 'Pominięty',
  },
  completed: {
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    label: 'Zakończony',
  },
  failed: {
    icon: XCircle,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    label: 'Nieudany',
  },
};

export function RunStepRow({
  step,
  isActive = false,
  onStart,
  onComplete,
  onSkip,
  onReportBlocker,
  onResolveBlocker,
  onViewDetails,
  isLoading = false,
  className,
}: RunStepRowProps) {
  const config = STATUS_CONFIG[step.status];
  const StatusIcon = config.icon;

  const formatDuration = (minutes?: number) => {
    if (!minutes) return null;
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <div className={cn(
      'bg-white rounded-lg border transition-all',
      isActive ? 'border-blue-300 shadow-md ring-2 ring-blue-100' : 'border-gray-200',
      step.status === 'blocked' && 'border-red-300 bg-red-50/50',
      step.isDeviation && 'border-orange-300 bg-orange-50/50',
      className
    )}>
      {/* Main row */}
      <div className="flex items-center gap-3 p-4">
        {/* Order number */}
        <div className={cn(
          'h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0',
          step.status === 'completed' ? 'bg-green-100 text-green-700' :
          step.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
          step.status === 'blocked' ? 'bg-red-100 text-red-700' :
          'bg-gray-100 text-gray-500'
        )}>
          {step.status === 'completed' ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            step.order
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className={cn(
              'font-medium truncate',
              step.status === 'completed' ? 'text-gray-500' :
              step.status === 'blocked' ? 'text-red-900' :
              'text-gray-900'
            )}>
              {step.name}
            </h4>
            
            {/* Badges */}
            {step.proofRequired && !step.proofSubmitted && step.status !== 'completed' && (
              <span className="flex items-center gap-1 px-2 py-0.5 bg-purple-50 text-purple-600 rounded-full text-xs">
                <Camera className="h-3 w-3" />
                Dowód
              </span>
            )}
            {step.approvalRequired && step.status !== 'completed' && (
              <span className="flex items-center gap-1 px-2 py-0.5 bg-yellow-50 text-yellow-600 rounded-full text-xs">
                <Shield className="h-3 w-3" />
                Akceptacja
              </span>
            )}
            {step.isDeviation && (
              <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full text-xs">
                Odstępstwo
              </span>
            )}
          </div>

          {/* Meta info */}
          <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
            <span className={cn('flex items-center gap-1', config.color)}>
              <StatusIcon className={cn('h-3 w-3', step.status === 'in_progress' && 'animate-spin')} />
              {config.label}
            </span>
            
            {step.estimatedMinutes && (
              <span>~{formatDuration(step.estimatedMinutes)}</span>
            )}
            
            {step.actualMinutes && step.status === 'completed' && (
              <span className={cn(
                step.actualMinutes > (step.estimatedMinutes || 0) * 1.2 
                  ? 'text-red-500' 
                  : 'text-green-500'
              )}>
                Rzeczywisty: {formatDuration(step.actualMinutes)}
              </span>
            )}

            {step.assignedToName && (
              <span className="flex items-center gap-1">
                <User className="h-3 w-3" />
                {step.assignedToName}
              </span>
            )}
          </div>
        </div>

        {/* Status indicator */}
        <div className={cn(
          'h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0',
          config.bgColor
        )}>
          <StatusIcon className={cn('h-5 w-5', config.color, step.status === 'in_progress' && 'animate-spin')} />
        </div>

        {/* View details */}
        {onViewDetails && (
          <button
            onClick={onViewDetails}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Blocker info */}
      {step.status === 'blocked' && step.blockerReason && (
        <div className="px-4 pb-4 pt-0">
          <div className="p-3 bg-red-100 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-red-900">Blokada</p>
                <p className="text-sm text-red-700 mt-1">{step.blockerReason}</p>
              </div>
            </div>
            {onResolveBlocker && (
              <Button
                size="sm"
                variant="outline"
                className="mt-3 bg-white"
                onClick={onResolveBlocker}
                disabled={isLoading}
              >
                <Shield className="h-4 w-4 mr-2" />
                Rozwiąż blokadę
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Approval status */}
      {step.approvalRequired && step.approvalStatus && (
        <div className="px-4 pb-4 pt-0">
          <div className={cn(
            'p-3 rounded-lg',
            step.approvalStatus === 'approved' ? 'bg-green-50' :
            step.approvalStatus === 'rejected' ? 'bg-red-50' :
            'bg-yellow-50'
          )}>
            <div className="flex items-center gap-2">
              <Shield className={cn(
                'h-4 w-4',
                step.approvalStatus === 'approved' ? 'text-green-600' :
                step.approvalStatus === 'rejected' ? 'text-red-600' :
                'text-yellow-600'
              )} />
              <span className="text-sm font-medium">
                {step.approvalStatus === 'approved' && 'Zaakceptowano'}
                {step.approvalStatus === 'rejected' && 'Odrzucono'}
                {step.approvalStatus === 'pending' && 'Oczekuje na akceptację'}
              </span>
              {step.approvedBy && step.approvedAt && (
                <span className="text-xs text-gray-500">
                  przez {step.approvedBy} · {new Date(step.approvedAt).toLocaleDateString('pl-PL')}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      {(step.status === 'ready' || step.status === 'in_progress') && (
        <div className="px-4 pb-4 pt-0 flex gap-2">
          {step.status === 'ready' && onStart && (
            <Button
              size="sm"
              onClick={onStart}
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Play className="h-4 w-4 mr-2" />
              )}
              Rozpocznij
            </Button>
          )}
          
          {step.status === 'in_progress' && onComplete && (
            <Button
              size="sm"
              onClick={onComplete}
              disabled={isLoading}
              className="bg-green-600 hover:bg-green-700"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              Zakończ
            </Button>
          )}

          {step.status === 'in_progress' && onReportBlocker && (
            <Button
              size="sm"
              variant="outline"
              onClick={onReportBlocker}
              disabled={isLoading}
              className="text-red-600 border-red-200 hover:bg-red-50"
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Zgłoś blokadę
            </Button>
          )}

          {onSkip && step.status !== 'completed' && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onSkip}
              disabled={isLoading}
              className="text-gray-500"
            >
              <SkipForward className="h-4 w-4 mr-2" />
              Pomiń
            </Button>
          )}
        </div>
      )}

      {/* Notes */}
      {step.notes && (
        <div className="px-4 pb-4 pt-0">
          <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
            <MessageSquare className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-gray-600">{step.notes}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default RunStepRow;
