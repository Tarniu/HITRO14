import { Clock, CheckCircle, AlertTriangle, MessageSquare, Users, Calendar, DollarSign, Zap } from 'lucide-react';
import { Nudge, OneTapReply, ImpactChip } from '../../types/nudges';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface NudgeCardProps {
  nudge: Nudge;
  onOneTapReply: (nudgeId: string, action: OneTapReply) => void;
  onDismiss?: (nudgeId: string) => void;
  compact?: boolean;
}

export function NudgeCard({ nudge, onOneTapReply, onDismiss, compact = false }: NudgeCardProps) {
  const getPriorityColor = () => {
    switch (nudge.priority) {
      case 'CRITICAL': return 'border-red-300 bg-red-50';
      case 'HIGH': return 'border-orange-300 bg-orange-50';
      case 'MEDIUM': return 'border-blue-300 bg-blue-50';
      case 'LOW': return 'border-gray-300 bg-gray-50';
    }
  };

  const getStageInfo = () => {
    switch (nudge.currentStage) {
      case 'T0_INITIAL':
        return { icon: CheckCircle, label: 'New', color: 'text-blue-600' };
      case 'T6_SOFT_REMINDER':
        return { icon: Clock, label: 'Reminder', color: 'text-blue-600' };
      case 'T24_ONE_TAP':
        return { icon: Zap, label: 'Quick action', color: 'text-orange-600' };
      case 'T48_SOFT_ESCALATE':
        return { icon: AlertTriangle, label: 'Important', color: 'text-red-600' };
      case 'T72_HUMAN':
        return { icon: Users, label: 'PM attention', color: 'text-red-600' };
      default:
        return { icon: CheckCircle, label: 'Resolved', color: 'text-green-600' };
    }
  };

  const stageInfo = getStageInfo();
  const StageIcon = stageInfo.icon;

  const getImpactColor = (sentiment: ImpactChip['sentiment']) => {
    switch (sentiment) {
      case 'POSITIVE': return 'bg-green-100 text-green-800 border-green-200';
      case 'NEGATIVE': return 'bg-red-100 text-red-800 border-red-200';
      case 'NEUTRAL': return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getImpactIcon = (type: ImpactChip['type']) => {
    switch (type) {
      case 'COST': return DollarSign;
      case 'TIME': return Clock;
      case 'RISK': return AlertTriangle;
      case 'QUALITY': return CheckCircle;
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const then = new Date(timestamp);
    const diffHours = Math.floor((now.getTime() - then.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'just now';
    if (diffHours === 1) return '1 hour ago';
    if (diffHours < 24) return `${diffHours} hours ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return '1 day ago';
    return `${diffDays} days ago`;
  };

  if (compact) {
    return (
      <Card className={`p-3 border-l-4 ${getPriorityColor()}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <StageIcon className={`w-4 h-4 flex-shrink-0 ${stageInfo.color}`} />
              <p className="text-sm font-medium text-gray-900 truncate">{nudge.title}</p>
            </div>
            <p className="text-xs text-gray-600 line-clamp-1">{nudge.message}</p>
          </div>
          <Badge className="bg-gray-100 text-gray-800 text-xs flex-shrink-0">
            {formatTimeAgo(nudge.createdAt)}
          </Badge>
        </div>
      </Card>
    );
  }

  return (
    <Card className={`p-6 border-2 ${getPriorityColor()}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            nudge.priority === 'CRITICAL' ? 'bg-red-100' :
            nudge.priority === 'HIGH' ? 'bg-orange-100' :
            nudge.priority === 'MEDIUM' ? 'bg-blue-100' :
            'bg-gray-100'
          }`}>
            <StageIcon className={`w-5 h-5 ${stageInfo.color}`} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-900">{nudge.title}</h3>
            <p className="text-xs text-gray-600 mt-0.5">{nudge.contextName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={`${
            nudge.priority === 'CRITICAL' ? 'bg-red-100 text-red-800' :
            nudge.priority === 'HIGH' ? 'bg-orange-100 text-orange-800' :
            nudge.priority === 'MEDIUM' ? 'bg-blue-100 text-blue-800' :
            'bg-gray-100 text-gray-800'
          } text-xs`}>
            {stageInfo.label}
          </Badge>
          <Badge className="bg-gray-100 text-gray-800 text-xs">
            {formatTimeAgo(nudge.createdAt)}
          </Badge>
        </div>
      </div>

      {/* Message */}
      <div className="mb-4">
        <p className="text-sm text-gray-700 mb-2">{nudge.message}</p>
        <p className="text-sm text-gray-900">
          <strong>Next step:</strong> {nudge.suggestedAction}
        </p>
      </div>

      {/* Impact Chips (shown at T+24h and later) */}
      {nudge.impactChips && nudge.impactChips.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-gray-600 mb-2">Impact if delayed:</p>
          <div className="flex flex-wrap gap-2">
            {nudge.impactChips.map((chip, idx) => {
              const ImpactIcon = getImpactIcon(chip.type);
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs ${getImpactColor(chip.sentiment)}`}
                >
                  <ImpactIcon className="w-3 h-3" />
                  <span className="font-medium">{chip.value}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Default Decision Warning (at T+48h) */}
      {nudge.hasDefaultDecision && nudge.currentStage === 'T48_SOFT_ESCALATE' && !nudge.defaultAppliedAt && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-xs text-amber-900 mb-1">
                <strong>Fair notice:</strong> If no response by {nudge.expiresAt && new Date(nudge.expiresAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}, we'll proceed with:
              </p>
              <p className="text-xs text-amber-800 font-medium">
                {nudge.defaultDecision}
              </p>
              <p className="text-xs text-amber-700 mt-1">
                You can override this anytime by taking action below.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Snooze Info */}
      {nudge.snoozedUntil && new Date(nudge.snoozedUntil) > new Date() && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            <p className="text-xs text-blue-900">
              Snoozed until {new Date(nudge.snoozedUntil).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
      )}

      {/* One-Tap Replies */}
      {nudge.oneTapReplies.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-gray-600 mb-2">Quick actions (takes 30 seconds):</p>
          <div className="grid grid-cols-2 gap-2">
            {nudge.oneTapReplies.map((reply) => (
              <Button
                key={reply.id}
                onClick={() => onOneTapReply(nudge.id, reply)}
                variant={reply.action === 'APPROVE' ? 'default' : 'outline'}
                className={`flex items-center justify-center gap-2 ${
                  reply.action === 'APPROVE' 
                    ? 'bg-green-600 hover:bg-green-700 text-white' 
                    : reply.action === 'REJECT'
                    ? 'border-red-200 hover:bg-red-50 text-red-700'
                    : ''
                }`}
              >
                <span>{reply.icon}</span>
                <span className="text-sm">{reply.label}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Dismiss option (for low priority) */}
      {onDismiss && nudge.priority === 'LOW' && (
        <button
          onClick={() => onDismiss(nudge.id)}
          className="mt-3 text-xs text-gray-500 hover:text-gray-700 underline"
        >
          Dismiss this reminder
        </button>
      )}

      {/* Escalation indicator (at T+72h) */}
      {nudge.currentStage === 'T72_HUMAN' && nudge.escalatedTo && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <Users className="w-3 h-3" />
            <span>PM will reach out shortly to help resolve this</span>
          </div>
        </div>
      )}
    </Card>
  );
}
