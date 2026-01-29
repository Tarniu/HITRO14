import { Clock, AlertTriangle, Phone, Mail, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { DecisionRequest, TeamMember, rolePermissions } from '../../types/teamPermissions';
import { useI18n } from '../../contexts/I18nContext';

type DecisionRequestCardProps = {
  decision: DecisionRequest;
  members: TeamMember[];
  onRequestCall: (decisionId: string) => void;
  onSendReminder: (decisionId: string, userId: string) => void;
};

export function DecisionRequestCard({
  decision,
  members,
  onRequestCall,
  onSendReminder
}: DecisionRequestCardProps) {
  const { language } = useI18n();

  const getTimeRemaining = () => {
    const now = new Date();
    const deadline = new Date(decision.deadline);
    const diffMs = deadline.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffMs < 0) return { text: language === 'pl' ? 'Przekroczony' : 'Overdue', color: 'text-red-600' };
    if (diffHours < 24) return { text: `${diffHours}h ${language === 'pl' ? 'pozostało' : 'left'}`, color: 'text-amber-600' };
    const diffDays = Math.floor(diffHours / 24);
    return { text: `${diffDays}d ${language === 'pl' ? 'pozostało' : 'left'}`, color: 'text-gray-600' };
  };

  const timeRemaining = getTimeRemaining();

  const getEscalationBadge = () => {
    if (decision.escalationLevel === 0) return null;
    if (decision.escalationLevel === 1) return (
      <Badge className="bg-yellow-100 text-yellow-800 text-xs">
        Reminder Sent
      </Badge>
    );
    if (decision.escalationLevel === 2) return (
      <Badge className="bg-orange-100 text-orange-800 text-xs">
        Escalated to FDM
      </Badge>
    );
    return (
      <Badge className="bg-red-100 text-red-800 text-xs">
        ⚠️ At Risk
      </Badge>
    );
  };

  return (
    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-sm font-medium text-gray-900">{decision.itemTitle}</h4>
            <Badge variant="outline" className="text-xs">
              {decision.type.replace(/_/g, ' ').toUpperCase()}
            </Badge>
            {getEscalationBadge()}
          </div>

          <div className="flex items-center gap-3 text-xs text-gray-600">
            {decision.amount && (
              <span>
                {decision.amount.toLocaleString()} {decision.currency}
              </span>
            )}
            <span className={`flex items-center gap-1 ${timeRemaining.color}`}>
              <Clock className="w-3 h-3" />
              {timeRemaining.text}
            </span>
          </div>
        </div>
      </div>

      {/* Approvers */}
      <div className="space-y-2 mb-3">
        {decision.approvers.map((approver) => {
          const member = members.find(m => m.id === approver.userId);
          const roleInfo = member ? rolePermissions[member.role] : null;

          return (
            <div
              key={approver.userId}
              className="flex items-center justify-between p-2 bg-white border border-gray-200 rounded"
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs">
                  {approver.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-900">{approver.name}</p>
                  {roleInfo && (
                    <p className="text-[10px] text-gray-600">{roleInfo.name}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {approver.status === 'approved' && (
                  <Badge className="bg-green-100 text-green-800 text-xs flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Approved
                  </Badge>
                )}
                {approver.status === 'rejected' && (
                  <Badge className="bg-red-100 text-red-800 text-xs flex items-center gap-1">
                    <XCircle className="w-3 h-3" />
                    Rejected
                  </Badge>
                )}
                {approver.status === 'pending' && (
                  <>
                    <Badge className="bg-amber-100 text-amber-800 text-xs">
                      Pending
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSendReminder(decision.id, approver.userId)}
                      className="text-xs h-6 px-2"
                    >
                      <Mail className="w-3 h-3" />
                    </Button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      {decision.escalationLevel >= 3 && (
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={() => onRequestCall(decision.id)}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-xs"
          >
            <Phone className="w-3 h-3" />
            Request Decision Call
          </Button>
        </div>
      )}

      {/* Comments Preview */}
      {decision.comments.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-gray-600 mb-1">
            {decision.comments.length} {language === 'pl' ? 'komentarzy' : 'comments'} in decision chat
          </p>
        </div>
      )}
    </div>
  );
}
