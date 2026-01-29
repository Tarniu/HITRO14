import { useState } from 'react';
import { User, MoreVertical, Mail, Clock, Shield, Trash2, Edit } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { TeamMember, rolePermissions } from '../../types/teamPermissions';
import { useI18n } from '../../contexts/I18nContext';

type MemberCardProps = {
  member: TeamMember;
  currentUserId: string;
  canManage: boolean;
  onChangeRole?: (memberId: string, newRole: TeamMember['role']) => void;
  onRevoke?: (memberId: string) => void;
  onResendInvite?: (memberId: string) => void;
};

export function MemberCard({
  member,
  currentUserId,
  canManage,
  onChangeRole,
  onRevoke,
  onResendInvite
}: MemberCardProps) {
  const { language } = useI18n();
  const [showMenu, setShowMenu] = useState(false);
  const [showChangeRole, setShowChangeRole] = useState(false);

  const isCurrentUser = member.id === currentUserId;
  const roleInfo = rolePermissions[member.role];

  const formatLastActive = (timestamp?: string) => {
    if (!timestamp) return language === 'pl' ? 'Nigdy nie był aktywny' : 'Never active';
    
    const now = new Date();
    const then = new Date(timestamp);
    const diffMs = now.getTime() - then.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 5) return language === 'pl' ? 'Właśnie teraz' : 'Just now';
    if (diffMins < 60) return `${diffMins}${language === 'pl' ? 'min temu' : 'min ago'}`;
    if (diffHours < 24) return `${diffHours}${language === 'pl' ? 'h temu' : 'h ago'}`;
    return `${diffDays}${language === 'pl' ? 'd temu' : 'd ago'}`;
  };

  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
      <div className="flex items-center gap-3 flex-1">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-medium flex-shrink-0">
          {member.name ? member.name.charAt(0).toUpperCase() : <User className="w-5 h-5" />}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium text-gray-900 truncate">
              {member.name || member.email}
            </span>
            {isCurrentUser && (
              <Badge variant="outline" className="text-xs">
                {language === 'pl' ? 'Ty' : 'You'}
              </Badge>
            )}
            {member.status === 'pending' && (
              <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                {language === 'pl' ? 'Oczekujące' : 'Pending'}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-gray-600">
            <span className="flex items-center gap-1">
              <Mail className="w-3 h-3" />
              {member.email}
            </span>
            {member.status === 'active' && member.lastActive && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatLastActive(member.lastActive)}
              </span>
            )}
          </div>
        </div>

        {/* Role Badge */}
        <Badge className={`${roleInfo.color} text-xs font-medium`}>
          {roleInfo.name}
        </Badge>

        {/* Permissions Icons */}
        <div className="flex items-center gap-1">
          {member.canInviteOthers && (
            <div className="p-1.5 bg-blue-100 rounded" title={language === 'pl' ? 'Może zapraszać innych' : 'Can invite others'}>
              <Shield className="w-3 h-3 text-blue-600" />
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      {canManage && !isCurrentUser && (
        <div className="flex items-center gap-2 ml-4">
          {member.status === 'pending' && onResendInvite && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onResendInvite(member.id)}
              className="text-xs"
            >
              {language === 'pl' ? 'Wyślij ponownie' : 'Resend'}
            </Button>
          )}

          {member.status === 'active' && onChangeRole && (
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowChangeRole(!showChangeRole)}
              >
                <Edit className="w-4 h-4" />
              </Button>

              {showChangeRole && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setShowChangeRole(false)}
                  />
                  <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-20 p-2">
                    <p className="text-xs text-gray-600 px-2 py-1 mb-1">
                      {language === 'pl' ? 'Zmień rolę:' : 'Change role:'}
                    </p>
                    {Object.entries(rolePermissions).map(([key, info]) => (
                      <button
                        key={key}
                        onClick={() => {
                          onChangeRole(member.id, key as TeamMember['role']);
                          setShowChangeRole(false);
                        }}
                        className={`w-full text-left px-2 py-1.5 rounded text-xs hover:bg-gray-100 ${
                          member.role === key ? 'bg-blue-50' : ''
                        }`}
                      >
                        <div className="font-medium text-gray-900">{info.name}</div>
                        <div className="text-gray-600 text-[10px]">{info.description}</div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {onRevoke && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (confirm(language === 'pl' 
                  ? `Czy na pewno chcesz usunąć dostęp dla ${member.name || member.email}?` 
                  : `Are you sure you want to revoke access for ${member.name || member.email}?`)) {
                  onRevoke(member.id);
                }
              }}
            >
              <Trash2 className="w-4 h-4 text-red-600" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
