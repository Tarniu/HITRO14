import { Users, Mail, MoreVertical, Shield, Link as LinkIcon, Ban, RefreshCw } from 'lucide-react';
import { Collaborator, AccessRole } from '../../types/invites';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface CollaboratorsTableProps {
  collaborators: Collaborator[];
  onInvite?: () => void;
  onRevoke?: (collaboratorId: string) => void;
  onResend?: (collaboratorId: string) => void;
  onEdit?: (collaboratorId: string) => void;
}

export function CollaboratorsTable({
  collaborators,
  onInvite,
  onRevoke,
  onResend,
  onEdit
}: CollaboratorsTableProps) {
  const getRoleBadge = (role: AccessRole) => {
    const config: Record<AccessRole, { bg: string; text: string }> = {
      VIEWER: { bg: 'bg-gray-100', text: 'text-gray-800' },
      COMMENTER: { bg: 'bg-blue-100', text: 'text-blue-800' },
      APPROVER: { bg: 'bg-green-100', text: 'text-green-800' },
      EDITOR: { bg: 'bg-purple-100', text: 'text-purple-800' },
      BILLING: { bg: 'bg-orange-100', text: 'text-orange-800' },
      ADMIN: { bg: 'bg-red-100', text: 'text-red-800' }
    };
    
    const { bg, text } = config[role];
    return (
      <Badge className={`${bg} ${text} text-xs`}>
        {role.replace(/_/g, ' ')}
      </Badge>
    );
  };

  const getStatusBadge = (status: Collaborator['status']) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge className="bg-green-100 text-green-800 text-xs">Active</Badge>;
      case 'PENDING':
        return <Badge className="bg-yellow-100 text-yellow-800 text-xs">Pending</Badge>;
      case 'EXPIRED':
        return <Badge className="bg-gray-100 text-gray-800 text-xs">Expired</Badge>;
      case 'REVOKED':
        return <Badge className="bg-red-100 text-red-800 text-xs">Revoked</Badge>;
    }
  };

  const activeCollaborators = collaborators.filter(c => c.status === 'ACTIVE' || c.status === 'PENDING');
  const inactiveCollaborators = collaborators.filter(c => c.status === 'EXPIRED' || c.status === 'REVOKED');

  return (
    <Card className="p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-gray-700" />
          <h3 className="text-sm font-medium text-gray-900">
            Team Members ({activeCollaborators.length})
          </h3>
        </div>
        
        {onInvite && (
          <Button
            onClick={onInvite}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm"
          >
            <Mail className="w-4 h-4 mr-2" />
            Invite
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-xs text-gray-600 mb-1">Total</p>
          <p className="text-lg font-medium text-gray-900">{collaborators.length}</p>
        </div>
        <div className="p-3 bg-green-50 rounded-lg border border-green-200">
          <p className="text-xs text-green-700 mb-1">Active</p>
          <p className="text-lg font-medium text-green-900">
            {collaborators.filter(c => c.status === 'ACTIVE').length}
          </p>
        </div>
        <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
          <p className="text-xs text-yellow-700 mb-1">Pending</p>
          <p className="text-lg font-medium text-yellow-900">
            {collaborators.filter(c => c.status === 'PENDING').length}
          </p>
        </div>
        <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
          <p className="text-xs text-purple-700 mb-1">Guests</p>
          <p className="text-lg font-medium text-purple-900">
            {collaborators.filter(c => c.isGuest).length}
          </p>
        </div>
      </div>

      {/* Active Collaborators */}
      {activeCollaborators.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Active Members</h4>
          <div className="space-y-2">
            {activeCollaborators.map((collaborator) => (
              <div
                key={collaborator.id}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-medium text-blue-700">
                      {collaborator.name ? collaborator.name.charAt(0).toUpperCase() : '?'}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h5 className="text-sm font-medium text-gray-900 truncate">
                        {collaborator.name || collaborator.email}
                      </h5>
                      {collaborator.isGuest && (
                        <Badge className="bg-purple-100 text-purple-800 text-xs">
                          <LinkIcon className="w-3 h-3 mr-1" />
                          Guest
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 mb-2 truncate">
                      {collaborator.email}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {getRoleBadge(collaborator.role)}
                      {getStatusBadge(collaborator.status)}
                      {collaborator.company && (
                        <span className="text-xs text-gray-600">
                          {collaborator.company}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Activity */}
                  <div className="text-right flex-shrink-0">
                    {collaborator.lastAccessedAt ? (
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Last active</p>
                        <p className="text-xs text-gray-900">
                          {new Date(collaborator.lastAccessedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </p>
                        <p className="text-xs text-gray-600">
                          {collaborator.totalAccesses} {collaborator.totalAccesses === 1 ? 'visit' : 'visits'}
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Invited</p>
                        <p className="text-xs text-gray-900">
                          {new Date(collaborator.invitedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1 flex-shrink-0">
                    {collaborator.canResend && collaborator.status === 'PENDING' && onResend && (
                      <Button
                        onClick={() => onResend(collaborator.id)}
                        variant="outline"
                        className="text-xs px-2 py-1"
                        title="Resend invitation"
                      >
                        <RefreshCw className="w-3 h-3" />
                      </Button>
                    )}
                    
                    {collaborator.canRevoke && onRevoke && (
                      <Button
                        onClick={() => onRevoke(collaborator.id)}
                        variant="outline"
                        className="text-xs px-2 py-1 text-red-700 hover:bg-red-50"
                        title="Revoke access"
                      >
                        <Ban className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>

                {/* Guest expiry */}
                {collaborator.isGuest && collaborator.expiresAt && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-600">
                      🔗 Guest link expires: {new Date(collaborator.expiresAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inactive Collaborators */}
      {inactiveCollaborators.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3">Inactive</h4>
          <div className="space-y-2">
            {inactiveCollaborators.map((collaborator) => (
              <div
                key={collaborator.id}
                className="p-4 border border-gray-200 rounded-lg bg-gray-50 opacity-60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                      <span className="text-xs font-medium text-gray-600">
                        {collaborator.name ? collaborator.name.charAt(0).toUpperCase() : '?'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-700">
                        {collaborator.name || collaborator.email}
                      </p>
                      <p className="text-xs text-gray-600">{collaborator.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getRoleBadge(collaborator.role)}
                    {getStatusBadge(collaborator.status)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {collaborators.length === 0 && (
        <div className="text-center py-8">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-sm text-gray-600 mb-4">
            No team members yet
          </p>
          {onInvite && (
            <Button
              onClick={onInvite}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Mail className="w-4 h-4 mr-2" />
              Invite First Member
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
