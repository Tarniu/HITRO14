import { Clock, DollarSign, Calendar, AlertTriangle, CheckCircle, User } from 'lucide-react';
import { Badge } from '../ui/badge';
import { ApprovalItem, getApprovalItemBadgeColor, getApprovalItemTypeLabel, getPriorityIcon } from '../../types/approvalInbox';
import { useI18n } from '../../contexts/I18nContext';

type ApprovalItemCardProps = {
  item: ApprovalItem;
  currentUserId: string;
  onClick: () => void;
};

export function ApprovalItemCard({ item, currentUserId, onClick }: ApprovalItemCardProps) {
  const { language } = useI18n();

  const getTimeRemaining = () => {
    if (!item.dueBy) return null;

    const now = new Date();
    const deadline = new Date(item.dueBy);
    const diffMs = deadline.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffMs < 0) {
      return { 
        text: language === 'pl' ? 'Przekroczony termin' : 'Overdue', 
        color: 'text-red-600 bg-red-50', 
        urgent: true 
      };
    }
    if (diffHours < 24) {
      return { 
        text: language === 'pl' ? `${diffHours}h pozostało` : `${diffHours}h left`, 
        color: 'text-amber-600 bg-amber-50', 
        urgent: true 
      };
    }
    const diffDays = Math.floor(diffHours / 24);
    return { 
      text: language === 'pl' ? `${diffDays} dni` : `${diffDays} days`, 
      color: 'text-gray-600 bg-gray-50', 
      urgent: false 
    };
  };

  const timeRemaining = getTimeRemaining();
  const isMyAction = !item.currentApprover || item.currentApprover.userId === currentUserId;
  const isCompleted = item.status === 'approved' || item.status === 'paid' || item.status === 'rejected';

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-xl border-2 transition-all hover:shadow-lg ${
        isCompleted 
          ? 'bg-gray-50 border-gray-200 opacity-60' 
          : item.impact.blocksStart 
          ? 'bg-red-50 border-red-300 hover:border-red-400' 
          : 'bg-white border-gray-200 hover:border-blue-400'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            {/* Priority Icon */}
            <span className="text-lg">{getPriorityIcon(item.priority)}</span>
            
            {/* Title */}
            <h3 className="text-sm font-medium text-gray-900 flex-1">
              {item.title}
            </h3>

            {/* Type Badge */}
            <Badge className={`${getApprovalItemBadgeColor(item.type)} text-xs`}>
              {getApprovalItemTypeLabel(item.type, language)}
            </Badge>
          </div>

          {/* Reason */}
          <p className="text-xs text-gray-600 mb-2 line-clamp-2">
            {item.reason}
          </p>

          {/* Impact Chips */}
          <div className="flex flex-wrap gap-2">
            {item.impact.cost && (
              <div className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                <DollarSign className="w-3 h-3" />
                {item.impact.cost.amount.toLocaleString()} {item.impact.cost.currency}
              </div>
            )}

            {item.impact.time && (
              <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                <Calendar className="w-3 h-3" />
                +{item.impact.time.days} {language === 'pl' ? 'dni' : 'days'}
              </div>
            )}

            {item.impact.blocksStart && (
              <div className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">
                <AlertTriangle className="w-3 h-3" />
                {language === 'pl' ? 'Blokuje start' : 'Blocks Start'}
              </div>
            )}
          </div>
        </div>

        {/* Status Indicator */}
        {isCompleted && (
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
        <div className="flex items-center gap-3">
          {/* Owner */}
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-[10px]">
              {item.owner.name.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs text-gray-600">{item.owner.name}</span>
          </div>

          {/* Current Approver (if waiting on others) */}
          {!isMyAction && item.currentApprover && (
            <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-100 rounded text-xs">
              <User className="w-3 h-3 text-amber-700" />
              <span className="text-amber-800">
                {language === 'pl' ? 'Czeka na:' : 'Waiting:'} {item.currentApprover.name}
              </span>
            </div>
          )}
        </div>

        {/* Time Remaining */}
        {timeRemaining && (
          <div className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${timeRemaining.color}`}>
            <Clock className="w-3 h-3" />
            {timeRemaining.text}
          </div>
        )}
      </div>

      {/* Unread Messages Indicator */}
      {item.conversationPreview && item.conversationPreview.unreadCount > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-200">
          <span className="text-xs text-blue-600">
            💬 {item.conversationPreview.unreadCount} {language === 'pl' ? 'nowych wiadomości' : 'new messages'}
          </span>
        </div>
      )}
    </button>
  );
}
