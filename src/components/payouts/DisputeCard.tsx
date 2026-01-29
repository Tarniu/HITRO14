import { AlertTriangle, Clock, CheckCircle, MessageSquare, Paperclip } from 'lucide-react';
import { Dispute } from '../../types/payouts';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface DisputeCardProps {
  dispute: Dispute;
  onViewDetails?: () => void;
  onResolve?: () => void;
  onAddMessage?: () => void;
  currency: 'PLN' | 'USD' | 'EUR';
}

export function DisputeCard({
  dispute,
  onViewDetails,
  onResolve,
  onAddMessage,
  currency
}: DisputeCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency
    }).format(amount);
  };

  const getStatusBadge = (status: Dispute['status']) => {
    switch (status) {
      case 'RESOLVED':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Resolved</Badge>;
      case 'UNDER_REVIEW':
        return <Badge className="bg-blue-100 text-blue-800"><Clock className="w-3 h-3 mr-1" />Under Review</Badge>;
      case 'ESCALATED':
        return <Badge className="bg-red-100 text-red-800"><AlertTriangle className="w-3 h-3 mr-1" />Escalated</Badge>;
      case 'CLOSED':
        return <Badge className="bg-gray-100 text-gray-800">Closed</Badge>;
      default:
        return <Badge className="bg-orange-100 text-orange-800"><AlertTriangle className="w-3 h-3 mr-1" />Open</Badge>;
    }
  };

  const getPriorityColor = (priority: Dispute['priority']) => {
    switch (priority) {
      case 'URGENT':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'HIGH':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'MEDIUM':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const typeLabels: Record<Dispute['type'], string> = {
    QUALITY_ISSUE: 'Quality Issue',
    MISSING_ASSETS: 'Missing Assets',
    CLIENT_BLOCKED: 'Client Blocked',
    SCOPE_CREEP: 'Scope Creep',
    DEADLINE_RISK: 'Deadline Risk',
    RUSH_CHANGE: 'Rush Change',
    PAYMENT_ISSUE: 'Payment Issue'
  };

  const timeRemaining = dispute.resolutionDeadline 
    ? Math.max(0, Math.ceil((new Date(dispute.resolutionDeadline).getTime() - Date.now()) / (1000 * 60 * 60)))
    : null;

  return (
    <Card className={`p-5 border-2 ${getPriorityColor(dispute.priority)}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="text-sm font-medium text-gray-900">
              {dispute.title}
            </h4>
            {getStatusBadge(dispute.status)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-gray-100 text-gray-800 text-xs">
              {typeLabels[dispute.type]}
            </Badge>
            <Badge className={`text-xs ${getPriorityColor(dispute.priority)}`}>
              {dispute.priority} Priority
            </Badge>
            <span className="text-xs text-gray-600">
              Opened by {dispute.openedByUserName}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-700 mb-4">
        {dispute.description}
      </p>

      {/* Blocked amount */}
      {dispute.blockedAmount > 0 && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-red-700 mb-1">Blocked Payout Amount</p>
              <p className="text-lg font-medium text-red-900">
                {formatCurrency(dispute.blockedAmount)}
              </p>
            </div>
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <p className="text-xs text-red-700 mt-2">
            {dispute.blockedPayoutIds.length} payout{dispute.blockedPayoutIds.length > 1 ? 's' : ''} on hold
          </p>
        </div>
      )}

      {/* Resolution timer */}
      {dispute.status === 'OPEN' && timeRemaining !== null && (
        <div className={`mb-4 p-3 rounded-lg border ${
          timeRemaining <= 12 ? 'bg-red-50 border-red-200' :
          timeRemaining <= 24 ? 'bg-orange-50 border-orange-200' :
          'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex items-center gap-2">
            <Clock className={`w-4 h-4 ${
              timeRemaining <= 12 ? 'text-red-600' :
              timeRemaining <= 24 ? 'text-orange-600' :
              'text-blue-600'
            }`} />
            <div className="flex-1">
              <p className={`text-xs font-medium ${
                timeRemaining <= 12 ? 'text-red-900' :
                timeRemaining <= 24 ? 'text-orange-900' :
                'text-blue-900'
              }`}>
                {timeRemaining <= 12 ? 'Urgent: ' : ''}Resolution timer
              </p>
              <p className={`text-xs ${
                timeRemaining <= 12 ? 'text-red-800' :
                timeRemaining <= 24 ? 'text-orange-800' :
                'text-blue-800'
              }`}>
                {timeRemaining}h remaining until deadline
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Attachments */}
      {dispute.attachments.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-gray-600 mb-2">
            {dispute.attachments.length} attachment{dispute.attachments.length > 1 ? 's' : ''}
          </p>
          <div className="flex flex-wrap gap-2">
            {dispute.attachments.map((attachment, index) => (
              <a
                key={index}
                href={attachment.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-xs text-gray-700 transition-colors"
              >
                <Paperclip className="w-3 h-3" />
                {attachment.filename}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Messages count */}
      {dispute.messages.length > 0 && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-gray-600" />
            <p className="text-xs text-gray-700">
              {dispute.messages.length} message{dispute.messages.length > 1 ? 's' : ''} in discussion
            </p>
          </div>
        </div>
      )}

      {/* Resolution (if resolved) */}
      {dispute.resolution && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-green-900 mb-1">
                Resolved: {dispute.resolution.type.replace(/_/g, ' ')}
              </p>
              <p className="text-xs text-green-800 mb-2">
                {dispute.resolution.decision}
              </p>
              {dispute.resolution.payoutAdjustment && (
                <p className="text-xs text-green-700">
                  Payout adjusted: {formatCurrency(dispute.resolution.payoutAdjustment)}
                </p>
              )}
              <p className="text-xs text-green-700 mt-2">
                Resolved by {dispute.resolution.decidedBy} on {new Date(dispute.resolution.decidedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        {onViewDetails && (
          <Button
            onClick={onViewDetails}
            variant="outline"
            className="flex-1 text-xs"
          >
            View Details
          </Button>
        )}
        
        {dispute.status === 'OPEN' && onAddMessage && (
          <Button
            onClick={onAddMessage}
            variant="outline"
            className="flex-1 text-xs"
          >
            <MessageSquare className="w-3 h-3 mr-2" />
            Add Message
          </Button>
        )}

        {(dispute.status === 'OPEN' || dispute.status === 'UNDER_REVIEW') && onResolve && (
          <Button
            onClick={onResolve}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white text-xs"
          >
            <CheckCircle className="w-3 h-3 mr-2" />
            Resolve
          </Button>
        )}
      </div>

      {/* Timestamp */}
      <p className="text-xs text-gray-500 mt-4">
        Opened {new Date(dispute.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}
      </p>
    </Card>
  );
}
