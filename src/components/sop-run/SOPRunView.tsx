/**
 * SOPRunView
 * Full SOP run management view with steps, blockers, approvals
 */

import { useState, useMemo } from 'react';
import { 
  Play, 
  Pause, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  ChevronDown,
  BarChart3,
  Users,
  Calendar,
  MessageSquare,
  Shield,
  Loader2,
  MoreHorizontal,
  XCircle
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';
import { RunStepRow } from './RunStepRow';
import { BlockerBadge } from './BlockerBadge';
import type { SOPRun, SOPStepExecution, ApprovalRequest } from '../../types/sop-brain';

interface SOPRunViewProps {
  run: SOPRun;
  pendingApprovals?: ApprovalRequest[];
  onStartStep?: (stepId: string) => void;
  onCompleteStep?: (stepId: string) => void;
  onSkipStep?: (stepId: string) => void;
  onReportBlocker?: (stepId: string) => void;
  onResolveBlocker?: (stepId: string) => void;
  onPauseRun?: () => void;
  onResumeRun?: () => void;
  onCancelRun?: () => void;
  onApproval?: (approvalId: string, decision: 'approve' | 'reject') => void;
  isLoading?: boolean;
  className?: string;
}

export function SOPRunView({
  run,
  pendingApprovals = [],
  onStartStep,
  onCompleteStep,
  onSkipStep,
  onReportBlocker,
  onResolveBlocker,
  onPauseRun,
  onResumeRun,
  onCancelRun,
  onApproval,
  isLoading = false,
  className,
}: SOPRunViewProps) {
  const [showApprovals, setShowApprovals] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Calculate stats
  const stats = useMemo(() => {
    const completed = run.steps.filter(s => s.status === 'completed').length;
    const blocked = run.steps.filter(s => s.status === 'blocked').length;
    const inProgress = run.steps.filter(s => s.status === 'in_progress').length;
    const total = run.steps.length;
    
    return { completed, blocked, inProgress, total };
  }, [run.steps]);

  // Find current step (first in_progress or first ready)
  const currentStep = useMemo(() => {
    return run.steps.find(s => s.status === 'in_progress') ||
           run.steps.find(s => s.status === 'ready');
  }, [run.steps]);

  const formatDate = (date?: Date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('pl-PL', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleAction = async (action: () => void, id: string) => {
    setActionLoading(id);
    try {
      await action();
    } finally {
      setActionLoading(null);
    }
  };

  const statusConfig = {
    draft: { label: 'Szkic', color: 'text-gray-600', bgColor: 'bg-gray-100' },
    active: { label: 'Aktywny', color: 'text-blue-600', bgColor: 'bg-blue-100' },
    paused: { label: 'Wstrzymany', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
    completed: { label: 'Zakończony', color: 'text-green-600', bgColor: 'bg-green-100' },
    cancelled: { label: 'Anulowany', color: 'text-gray-600', bgColor: 'bg-gray-100' },
    failed: { label: 'Nieudany', color: 'text-red-600', bgColor: 'bg-red-100' },
  };

  const status = statusConfig[run.status];

  return (
    <div className={cn('max-w-4xl mx-auto', className)}>
      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-xl font-semibold text-gray-900">{run.templateName}</h1>
              <span className={cn(
                'px-2 py-0.5 rounded-full text-xs font-medium',
                status.bgColor,
                status.color
              )}>
                {status.label}
              </span>
              <span className="text-xs text-gray-400">v{run.templateVersion}</span>
            </div>
            {run.projectName && (
              <p className="text-gray-600">{run.projectName}</p>
            )}
          </div>
          
          {/* Actions */}
          <div className="flex items-center gap-2">
            {run.status === 'active' && onPauseRun && (
              <Button variant="outline" size="sm" onClick={onPauseRun}>
                <Pause className="h-4 w-4 mr-2" />
                Wstrzymaj
              </Button>
            )}
            {run.status === 'paused' && onResumeRun && (
              <Button size="sm" onClick={onResumeRun}>
                <Play className="h-4 w-4 mr-2" />
                Wznów
              </Button>
            )}
            {(run.status === 'active' || run.status === 'paused') && onCancelRun && (
              <Button variant="ghost" size="sm" className="text-red-600" onClick={onCancelRun}>
                <XCircle className="h-4 w-4 mr-2" />
                Anuluj
              </Button>
            )}
          </div>
        </div>

        {/* Progress */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-600">Postęp</span>
            <span className="font-medium text-gray-900">{run.progress}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full transition-all duration-500',
                stats.blocked > 0 ? 'bg-gradient-to-r from-blue-500 to-red-500' : 'bg-blue-500'
              )}
              style={{ width: `${run.progress}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-center gap-1 text-green-600 mb-1">
              <CheckCircle className="h-4 w-4" />
              <span className="text-lg font-semibold">{stats.completed}</span>
            </div>
            <p className="text-xs text-gray-500">Zakończone</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-center gap-1 text-blue-600 mb-1">
              <Play className="h-4 w-4" />
              <span className="text-lg font-semibold">{stats.inProgress}</span>
            </div>
            <p className="text-xs text-gray-500">W trakcie</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-center gap-1 text-red-600 mb-1">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-lg font-semibold">{stats.blocked}</span>
            </div>
            <p className="text-xs text-gray-500">Zablokowane</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-center gap-1 text-gray-600 mb-1">
              <Clock className="h-4 w-4" />
              <span className="text-lg font-semibold">{stats.total - stats.completed}</span>
            </div>
            <p className="text-xs text-gray-500">Pozostało</p>
          </div>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-gray-100 text-sm text-gray-500">
          {run.startedAt && (
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Start: {formatDate(run.startedAt)}
            </span>
          )}
          {run.estimatedCompletionAt && (
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              Est.: {formatDate(run.estimatedCompletionAt)}
            </span>
          )}
          {run.assignedTo && run.assignedTo.length > 0 && (
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {run.assignedTo.length} osób
            </span>
          )}
        </div>
      </div>

      {/* Pending Approvals */}
      {pendingApprovals.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
          <button
            onClick={() => setShowApprovals(!showApprovals)}
            className="w-full flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-yellow-600" />
              <span className="font-medium text-yellow-900">
                {pendingApprovals.length} oczekujących akceptacji
              </span>
            </div>
            <ChevronDown className={cn(
              'h-5 w-5 text-yellow-600 transition-transform',
              showApprovals && 'rotate-180'
            )} />
          </button>
          
          {showApprovals && (
            <div className="mt-4 space-y-3">
              {pendingApprovals.map(approval => (
                <div
                  key={approval.id}
                  className="bg-white rounded-lg p-4 border border-yellow-100"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">{approval.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{approval.description}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {approval.requestedByName} · {formatDate(approval.requestedAt)}
                      </p>
                    </div>
                    {onApproval && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onApproval(approval.id, 'reject')}
                          disabled={actionLoading === approval.id}
                          className="text-red-600 border-red-200"
                        >
                          Odrzuć
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => onApproval(approval.id, 'approve')}
                          disabled={actionLoading === approval.id}
                        >
                          {actionLoading === approval.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            'Zatwierdź'
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Active Blockers */}
      {stats.blocked > 0 && (
        <div className="mb-6 space-y-3">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
            Aktywne blokady ({stats.blocked})
          </h3>
          {run.steps
            .filter(s => s.status === 'blocked')
            .map(step => (
              <BlockerBadge
                key={step.id}
                severity="high"
                reason={step.blockerReason}
                blocker={{
                  stepId: step.id,
                  stepName: step.name,
                  reason: step.blockerReason || 'Nieznany powód',
                  reportedBy: step.assignedToName || 'Nieznany',
                  reportedAt: new Date(),
                  severity: 'high',
                }}
              />
            ))}
        </div>
      )}

      {/* Steps list */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
          Kroki ({run.steps.length})
        </h3>
        {run.steps.map(step => (
          <RunStepRow
            key={step.id}
            step={step}
            isActive={currentStep?.id === step.id}
            onStart={onStartStep ? () => handleAction(() => onStartStep(step.id), step.id) : undefined}
            onComplete={onCompleteStep ? () => handleAction(() => onCompleteStep(step.id), step.id) : undefined}
            onSkip={onSkipStep ? () => handleAction(() => onSkipStep(step.id), step.id) : undefined}
            onReportBlocker={onReportBlocker ? () => onReportBlocker(step.id) : undefined}
            onResolveBlocker={onResolveBlocker ? () => onResolveBlocker(step.id) : undefined}
            isLoading={actionLoading === step.id}
          />
        ))}
      </div>
    </div>
  );
}

export default SOPRunView;
