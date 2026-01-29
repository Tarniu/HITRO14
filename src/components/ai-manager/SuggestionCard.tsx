/**
 * SuggestionCard
 * AI suggestion display with actions and audit trail
 */

import { useState } from 'react';
import { 
  Lightbulb, 
  AlertTriangle, 
  TrendingUp, 
  Zap,
  Target,
  Users,
  ChevronDown,
  Check,
  X,
  Edit3,
  Clock,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Loader2
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';
import type { AISuggestion, SuggestionType, SuggestionConfidence } from '../../types/sop-brain';

interface SuggestionCardProps {
  suggestion: AISuggestion;
  onApprove?: (notes?: string) => void;
  onReject?: (reason: string) => void;
  onEdit?: () => void;
  showDetails?: boolean;
  compact?: boolean;
  isLoading?: boolean;
  className?: string;
}

const TYPE_CONFIG: Record<SuggestionType, {
  icon: React.ElementType;
  color: string;
  bgColor: string;
  label: string;
}> = {
  next_step: {
    icon: Zap,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    label: 'Następny krok',
  },
  inferred_sop_update: {
    icon: Edit3,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    label: 'Aktualizacja SOP',
  },
  risk_flag: {
    icon: AlertTriangle,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    label: 'Ryzyko',
  },
  optimization: {
    icon: TrendingUp,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    label: 'Optymalizacja',
  },
  blocker_resolution: {
    icon: Target,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    label: 'Rozwiązanie blokady',
  },
  resource_allocation: {
    icon: Users,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50',
    label: 'Alokacja zasobów',
  },
};

const CONFIDENCE_CONFIG: Record<SuggestionConfidence, {
  color: string;
  bgColor: string;
  label: string;
}> = {
  low: { color: 'text-gray-600', bgColor: 'bg-gray-100', label: 'Niska' },
  medium: { color: 'text-yellow-600', bgColor: 'bg-yellow-100', label: 'Średnia' },
  high: { color: 'text-green-600', bgColor: 'bg-green-100', label: 'Wysoka' },
  very_high: { color: 'text-blue-600', bgColor: 'bg-blue-100', label: 'Bardzo wysoka' },
};

export function SuggestionCard({
  suggestion,
  onApprove,
  onReject,
  onEdit,
  showDetails = false,
  compact = false,
  isLoading = false,
  className,
}: SuggestionCardProps) {
  const [isExpanded, setIsExpanded] = useState(showDetails);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [approveNotes, setApproveNotes] = useState('');
  const [showApproveNotes, setShowApproveNotes] = useState(false);

  const typeConfig = TYPE_CONFIG[suggestion.type];
  const confidenceConfig = CONFIDENCE_CONFIG[suggestion.confidence];
  const TypeIcon = typeConfig.icon;

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('pl-PL', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleApprove = () => {
    if (showApproveNotes && approveNotes) {
      onApprove?.(approveNotes);
    } else {
      onApprove?.();
    }
    setShowApproveNotes(false);
    setApproveNotes('');
  };

  const handleReject = () => {
    if (rejectReason) {
      onReject?.(rejectReason);
      setShowRejectForm(false);
      setRejectReason('');
    }
  };

  if (compact) {
    return (
      <div className={cn(
        'flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100 hover:shadow-sm transition-shadow',
        className
      )}>
        <div className={cn(
          'h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0',
          typeConfig.bgColor
        )}>
          <TypeIcon className={cn('h-5 w-5', typeConfig.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-gray-900 truncate">{suggestion.title}</h4>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className={cn('px-1.5 py-0.5 rounded', typeConfig.bgColor, typeConfig.color)}>
              {typeConfig.label}
            </span>
            <span>{confidenceConfig.label}</span>
          </div>
        </div>
        {suggestion.status === 'pending' && (
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 text-green-600"
              onClick={() => onApprove?.()}
              disabled={isLoading}
            >
              <Check className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 text-red-600"
              onClick={() => setShowRejectForm(true)}
              disabled={isLoading}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn(
      'bg-white rounded-xl border border-gray-200 overflow-hidden',
      suggestion.type === 'risk_flag' && 'border-red-200',
      className
    )}>
      {/* Header */}
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className={cn(
            'h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0',
            typeConfig.bgColor
          )}>
            <TypeIcon className={cn('h-6 w-6', typeConfig.color)} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={cn(
                'text-xs font-medium px-2 py-0.5 rounded-full',
                typeConfig.bgColor, typeConfig.color
              )}>
                {typeConfig.label}
              </span>
              {suggestion.urgency === 'critical' && (
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                  Pilne
                </span>
              )}
            </div>
            <h3 className="font-semibold text-gray-900">{suggestion.title}</h3>
            <p className="text-sm text-gray-600 mt-1">{suggestion.description}</p>
          </div>
        </div>

        {/* Metrics */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Pewność:</span>
            <span className={cn(
              'text-xs font-medium px-2 py-0.5 rounded',
              confidenceConfig.bgColor,
              confidenceConfig.color
            )}>
              {suggestion.confidenceScore}%
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Wpływ:</span>
            <div className="flex gap-0.5">
              {Array(10).fill(0).map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    'h-2 w-1 rounded-sm',
                    i < suggestion.impactScore ? 'bg-blue-500' : 'bg-gray-200'
                  )}
                />
              ))}
            </div>
            <span className="text-xs text-gray-500">{suggestion.impactScore}/10</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <Clock className="h-3 w-3" />
            {formatDate(suggestion.createdAt)}
          </div>
        </div>
      </div>

      {/* Expandable explanation */}
      <div className="border-t border-gray-100">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
        >
          <span className="text-sm font-medium text-gray-700">Dlaczego ta sugestia?</span>
          <ChevronDown className={cn(
            'h-4 w-4 text-gray-400 transition-transform',
            isExpanded && 'rotate-180'
          )} />
        </button>
        
        {isExpanded && (
          <div className="px-4 pb-4">
            <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
              {suggestion.explanation}
            </div>
            
            {/* Proposed changes */}
            {suggestion.proposedChanges && suggestion.proposedChanges.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                  Proponowane zmiany
                </p>
                <ul className="space-y-1">
                  {suggestion.proposedChanges.map((change, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-blue-500">•</span>
                      <span>
                        {change.type === 'add_step' && 'Dodaj krok'}
                        {change.type === 'modify_step' && 'Zmodyfikuj krok'}
                        {change.type === 'remove_step' && 'Usuń krok'}
                        {change.type === 'reorder' && 'Zmień kolejność'}
                        {change.type === 'update_estimate' && 'Zaktualizuj estymację'}
                        : {JSON.stringify(change.details)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      {suggestion.status === 'pending' && (
        <div className="border-t border-gray-100 p-4">
          {!showRejectForm && !showApproveNotes ? (
            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() => setShowApproveNotes(true)}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <ThumbsUp className="h-4 w-4 mr-2" />
                )}
                Zatwierdź
              </Button>
              {onEdit && (
                <Button
                  variant="outline"
                  onClick={onEdit}
                  disabled={isLoading}
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edytuj
                </Button>
              )}
              <Button
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => setShowRejectForm(true)}
                disabled={isLoading}
              >
                <ThumbsDown className="h-4 w-4 mr-2" />
                Odrzuć
              </Button>
            </div>
          ) : showApproveNotes ? (
            <div className="space-y-3">
              <textarea
                value={approveNotes}
                onChange={(e) => setApproveNotes(e.target.value)}
                placeholder="Opcjonalne uwagi..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none"
                rows={2}
              />
              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  onClick={handleApprove}
                  disabled={isLoading}
                >
                  Zatwierdź
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowApproveNotes(false);
                    setApproveNotes('');
                  }}
                >
                  Anuluj
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Powód odrzucenia (wymagane)..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none"
                rows={2}
              />
              <div className="flex gap-2">
                <Button
                  className="flex-1 bg-red-600 hover:bg-red-700"
                  onClick={handleReject}
                  disabled={!rejectReason || isLoading}
                >
                  Odrzuć
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowRejectForm(false);
                    setRejectReason('');
                  }}
                >
                  Anuluj
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Decided state */}
      {suggestion.status !== 'pending' && suggestion.decidedBy && (
        <div className={cn(
          'border-t p-4',
          suggestion.status === 'approved' ? 'bg-green-50 border-green-100' :
          suggestion.status === 'rejected' ? 'bg-red-50 border-red-100' :
          'bg-gray-50 border-gray-100'
        )}>
          <div className="flex items-center gap-2">
            {suggestion.status === 'approved' && (
              <>
                <Check className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-700">Zatwierdzone</span>
              </>
            )}
            {suggestion.status === 'rejected' && (
              <>
                <X className="h-4 w-4 text-red-600" />
                <span className="text-sm font-medium text-red-700">Odrzucone</span>
              </>
            )}
            {suggestion.status === 'applied' && (
              <>
                <Check className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">Zastosowane</span>
              </>
            )}
            <span className="text-xs text-gray-500">
              przez {suggestion.decidedBy} · {suggestion.decidedAt && formatDate(suggestion.decidedAt)}
            </span>
          </div>
          {suggestion.decisionNote && (
            <p className="text-sm text-gray-600 mt-2">{suggestion.decisionNote}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default SuggestionCard;
