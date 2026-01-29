import { User, Mail, Clock } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { TeamMember, rolePermissions } from '../../types/teamPermissions';
import { useI18n } from '../../contexts/I18nContext';

type DecisionOwnerChipProps = {
  owner?: TeamMember;
  dueBy?: string;
  onContact?: () => void;
  onRemind?: () => void;
  onReassign?: () => void;
  showActions?: boolean;
};

export function DecisionOwnerChip({
  owner,
  dueBy,
  onContact,
  onRemind,
  onReassign,
  showActions = true
}: DecisionOwnerChipProps) {
  const { language } = useI18n();

  if (!owner) {
    return (
      <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-sm text-red-900 font-medium mb-1">
          ⚠️ {language === 'pl' ? 'Brak osoby odpowiedzialnej' : 'No Decision Owner'}
        </p>
        <p className="text-xs text-red-800 mb-2">
          {language === 'pl' 
            ? 'Przypisz osobę z uprawnieniami Billing Approver lub Final Decision Maker' 
            : 'Assign a Billing Approver or Final Decision Maker'}
        </p>
        {onReassign && (
          <Button size="sm" onClick={onReassign} className="text-xs">
            {language === 'pl' ? 'Przypisz teraz' : 'Assign Now'}
          </Button>
        )}
      </div>
    );
  }

  const roleInfo = rolePermissions[owner.role];

  const getTimeStatus = () => {
    if (!dueBy) return null;

    const now = new Date();
    const deadline = new Date(dueBy);
    const diffMs = deadline.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffMs < 0) {
      return { text: language === 'pl' ? 'Przekroczony termin' : 'Overdue', color: 'text-red-600', urgent: true };
    }
    if (diffHours < 24) {
      return { text: `${diffHours}h ${language === 'pl' ? 'pozostało' : 'left'}`, color: 'text-amber-600', urgent: true };
    }
    const diffDays = Math.floor(diffHours / 24);
    return { text: `${diffDays}d ${language === 'pl' ? 'pozostało' : 'left'}`, color: 'text-gray-600', urgent: false };
  };

  const timeStatus = getTimeStatus();

  return (
    <div className={`p-3 rounded-lg border ${timeStatus?.urgent ? 'bg-amber-50 border-amber-200' : 'bg-blue-50 border-blue-200'}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-sm font-medium">
            {owner.name?.charAt(0).toUpperCase() || <User className="w-4 h-4" />}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{owner.name || owner.email}</p>
            <Badge className={`${roleInfo.color} text-xs`}>
              {roleInfo.name}
            </Badge>
          </div>
        </div>

        {timeStatus && (
          <div className="flex items-center gap-1">
            <Clock className={`w-4 h-4 ${timeStatus.color}`} />
            <span className={`text-xs font-medium ${timeStatus.color}`}>
              {timeStatus.text}
            </span>
          </div>
        )}
      </div>

      {showActions && (
        <div className="flex gap-2 mt-2">
          {onContact && (
            <Button
              variant="outline"
              size="sm"
              onClick={onContact}
              className="flex-1 flex items-center justify-center gap-1 text-xs h-7"
            >
              <Mail className="w-3 h-3" />
              {language === 'pl' ? 'Napisz' : 'Contact'}
            </Button>
          )}
          {onRemind && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRemind}
              className="flex-1 flex items-center justify-center gap-1 text-xs h-7"
            >
              <Clock className="w-3 h-3" />
              {language === 'pl' ? 'Przypomnij' : 'Remind'}
            </Button>
          )}
          {onReassign && (
            <Button
              variant="outline"
              size="sm"
              onClick={onReassign}
              className="text-xs h-7"
            >
              {language === 'pl' ? 'Przekaż' : 'Reassign'}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
