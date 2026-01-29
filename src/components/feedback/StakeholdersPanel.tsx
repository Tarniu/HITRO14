import { Users, CheckCircle, Clock, Eye, MessageSquare, UserPlus, Mail } from 'lucide-react';
import { ReviewStakeholder } from '../../types/feedback';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface StakeholdersPanelProps {
  stakeholders: ReviewStakeholder[];
  totalResponded: number;
  totalBlocking: number;
  onInvite?: () => void;
  onRemind?: (stakeholderId: string) => void;
}

export function StakeholdersPanel({
  stakeholders,
  totalResponded,
  totalBlocking,
  onInvite,
  onRemind
}: StakeholdersPanelProps) {
  const getStatusBadge = (status: ReviewStakeholder['inviteStatus']) => {
    switch (status) {
      case 'APPROVED':
        return <Badge className="bg-green-100 text-green-800 text-xs"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'NEEDS_CHANGES':
        return <Badge className="bg-red-100 text-red-800 text-xs">Changes</Badge>;
      case 'COMMENTED':
        return <Badge className="bg-blue-100 text-blue-800 text-xs"><MessageSquare className="w-3 h-3 mr-1" />Commented</Badge>;
      case 'VIEWED':
        return <Badge className="bg-purple-100 text-purple-800 text-xs"><Eye className="w-3 h-3 mr-1" />Viewed</Badge>;
      case 'OPENED':
        return <Badge className="bg-yellow-100 text-yellow-800 text-xs">Opened</Badge>;
      case 'INVITED':
        return <Badge className="bg-gray-100 text-gray-800 text-xs"><Clock className="w-3 h-3 mr-1" />Invited</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 text-xs">Not Invited</Badge>;
    }
  };

  const getRoleLabel = (role: ReviewStakeholder['role']) => {
    return role.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const getStatusOrder = (status: ReviewStakeholder['inviteStatus']) => {
    const order: Record<string, number> = {
      'NOT_INVITED': 0,
      'INVITED': 1,
      'OPENED': 2,
      'VIEWED': 3,
      'COMMENTED': 4,
      'NEEDS_CHANGES': 5,
      'APPROVED': 6
    };
    return order[status] || 0;
  };

  const sortedStakeholders = [...stakeholders].sort((a, b) => {
    // Blocking first
    if (a.isBlocking !== b.isBlocking) return a.isBlocking ? -1 : 1;
    // Then by status (least progressed first)
    return getStatusOrder(a.inviteStatus) - getStatusOrder(b.inviteStatus);
  });

  const completionPercent = stakeholders.length > 0 
    ? Math.round((totalResponded / stakeholders.length) * 100)
    : 0;

  return (
    <Card className="p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-gray-700" />
          <h3 className="text-sm font-medium text-gray-900">
            Reviewers ({totalResponded}/{stakeholders.length})
          </h3>
        </div>
        {onInvite && (
          <Button
            onClick={onInvite}
            variant="outline"
            className="text-xs px-3 py-1"
          >
            <UserPlus className="w-3 h-3 mr-1" />
            Invite
          </Button>
        )}
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
          <span>Response Progress</span>
          <span className="font-medium">{completionPercent}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full transition-all"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>

      {/* Blocking alert */}
      {totalBlocking > 0 && (
        <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <p className="text-xs text-orange-900">
            <strong>{totalBlocking}</strong> key {totalBlocking > 1 ? 'reviewers' : 'reviewer'} {totalBlocking > 1 ? 'haven\'t' : 'hasn\'t'} responded yet
          </p>
        </div>
      )}

      {/* Stakeholders list */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {sortedStakeholders.map((stakeholder) => {
          const needsReminder = stakeholder.inviteStatus === 'INVITED' || stakeholder.inviteStatus === 'OPENED';
          
          return (
            <div
              key={stakeholder.id}
              className={`p-3 rounded-lg border transition-colors ${
                stakeholder.isBlocking 
                  ? 'bg-blue-50 border-blue-200' 
                  : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {stakeholder.name}
                    </p>
                    {stakeholder.isBlocking && (
                      <Badge className="bg-blue-600 text-white text-xs">
                        Key
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 truncate">
                    {stakeholder.email}
                  </p>
                </div>
                
                <div className="flex-shrink-0">
                  {getStatusBadge(stakeholder.inviteStatus)}
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">
                  {getRoleLabel(stakeholder.role)}
                  {stakeholder.role === 'EXTERNAL_GUEST' && ' 🔗'}
                </span>
                
                {needsReminder && onRemind && (
                  <Button
                    onClick={() => onRemind(stakeholder.id)}
                    variant="outline"
                    className="text-xs px-2 py-1"
                  >
                    <Mail className="w-3 h-3 mr-1" />
                    Remind
                  </Button>
                )}
              </div>
              
              {stakeholder.lastActionAt && (
                <p className="text-xs text-gray-500 mt-2">
                  Last activity: {new Date(stakeholder.lastActionAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {stakeholders.length === 0 && (
        <div className="text-center py-8">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-sm text-gray-600 mb-3">
            No reviewers invited yet
          </p>
          {onInvite && (
            <Button
              onClick={onInvite}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Invite First Reviewer
            </Button>
          )}
        </div>
      )}

      {/* Info */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          <strong>Tip:</strong> Mark key decision-makers to track their response status
        </p>
      </div>
    </Card>
  );
}
