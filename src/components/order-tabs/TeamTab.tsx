/**
 * TEAM TAB - Client collaborators & team management
 * 
 * Allows client to invite team members, manage roles, and see activity
 */

import React, { useState } from 'react';
import { Users, UserPlus, Link2, Clock, Shield, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  ProjectMember, 
  TeamActivityLogEntry,
  AccessRequest,
  Order,
  User,
  ClientMemberRole,
} from '../../types/core';
import {
  getActiveMembers,
  getPendingInvitations,
  getRoleDescription,
  formatTimeAgo,
} from '../../services/projectMembersService';
import { InvitePeopleModal } from '../modals/InvitePeopleModal';
import { MemberCard } from './team/MemberCard';
import { AccessRequestCard } from './team/AccessRequestCard';
import { TeamActivityLog } from './team/TeamActivityLog';

interface TeamTabProps {
  order: Order;
  currentUser: User;
  members: ProjectMember[];
  activityLog: TeamActivityLogEntry[];
  accessRequests?: AccessRequest[];
  onInviteMember: (email: string, role: ClientMemberRole, canAuthorizePayments?: boolean) => void;
  onResendInvite: (memberId: string) => void;
  onChangeRole: (memberId: string, newRole: ClientMemberRole, canAuthorizePayments?: boolean) => void;
  onRemoveMember: (memberId: string) => void;
  onApproveAccessRequest?: (requestId: string, role: ClientMemberRole) => void;
  onRejectAccessRequest?: (requestId: string, reason?: string) => void;
}

export function TeamTab({
  order,
  currentUser,
  members,
  activityLog,
  accessRequests = [],
  onInviteMember,
  onResendInvite,
  onChangeRole,
  onRemoveMember,
  onApproveAccessRequest,
  onRejectAccessRequest,
}: TeamTabProps) {
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'members' | 'activity'>('members');

  const activeMembers = getActiveMembers(members);
  const pendingInvitations = getPendingInvitations(members);
  const pendingRequests = accessRequests.filter(r => r.status === 'PENDING');

  // Find current user's member record
  const currentUserMember = members.find(m => m.userId === currentUser.id);
  const isOwner = currentUserMember?.role === 'CLIENT_OWNER';
  const canManageTeam = currentUserMember?.permissions.canManageTeam || false;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Zespół projektu
          </h2>
          <p className="text-muted-foreground mt-1">
            Zaproś członków zespołu do współpracy nad projektem
          </p>
        </div>
        
        {canManageTeam && (
          <Button onClick={() => setShowInviteModal(true)}>
            <UserPlus className="w-4 h-4 mr-2" />
            Zaproś osoby
          </Button>
        )}
      </div>

      {/* Pending access requests */}
      {pendingRequests.length > 0 && canManageTeam && (
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            Masz {pendingRequests.length} {pendingRequests.length === 1 ? 'prośbę' : 'próśb'} o dostęp do projektu
          </AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs value={selectedTab} onValueChange={(v) => setSelectedTab(v as any)}>
        <TabsList>
          <TabsTrigger value="members">
            <Users className="w-4 h-4 mr-2" />
            Członkowie ({activeMembers.length})
          </TabsTrigger>
          <TabsTrigger value="activity">
            <Activity className="w-4 h-4 mr-2" />
            Historia
          </TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="space-y-4">
          {/* Permission info */}
          {!canManageTeam && (
            <Alert>
              <Shield className="h-4 w-4" />
              <AlertDescription>
                Twoja rola: <strong>{getRoleDescription(currentUserMember?.role || 'CLIENT_VIEWER').label}</strong>
                <br />
                {getRoleDescription(currentUserMember?.role || 'CLIENT_VIEWER').description}
              </AlertDescription>
            </Alert>
          )}

          {/* Active Members */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Aktywni członkowie ({activeMembers.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activeMembers.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Brak aktywnych członków</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeMembers.map(member => (
                    <MemberCard
                      key={member.id}
                      member={member}
                      currentUser={currentUser}
                      canManage={canManageTeam}
                      onChangeRole={(newRole, canAuthorizePayments) => 
                        onChangeRole(member.id, newRole, canAuthorizePayments)
                      }
                      onRemove={() => onRemoveMember(member.id)}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pending Invitations */}
          {pendingInvitations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Oczekujące zaproszenia ({pendingInvitations.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pendingInvitations.map(member => (
                    <MemberCard
                      key={member.id}
                      member={member}
                      currentUser={currentUser}
                      canManage={canManageTeam}
                      onResendInvite={() => onResendInvite(member.id)}
                      onRemove={() => onRemoveMember(member.id)}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Access Requests */}
          {pendingRequests.length > 0 && canManageTeam && onApproveAccessRequest && onRejectAccessRequest && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link2 className="w-4 h-4" />
                  Prośby o dostęp ({pendingRequests.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pendingRequests.map(request => (
                    <AccessRequestCard
                      key={request.id}
                      request={request}
                      onApprove={(role) => onApproveAccessRequest(request.id, role)}
                      onReject={(reason) => onRejectAccessRequest(request.id, reason)}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Role Descriptions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Role i uprawnienia
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(['CLIENT_OWNER', 'CLIENT_APPROVER', 'CLIENT_COMMENTER', 'CLIENT_VIEWER'] as ClientMemberRole[]).map(role => {
                  const info = getRoleDescription(role);
                  return (
                    <div key={role} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4>{info.label}</h4>
                        <Badge variant="outline">{role}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {info.description}
                      </p>
                      <ul className="text-sm space-y-1">
                        {info.capabilities.map((cap, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-green-600 mt-0.5">✓</span>
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <TeamActivityLog activityLog={activityLog} />
        </TabsContent>
      </Tabs>

      {/* Invite Modal */}
      {showInviteModal && (
        <InvitePeopleModal
          isOpen={showInviteModal}
          onClose={() => setShowInviteModal(false)}
          onInvite={onInviteMember}
          existingEmails={members.map(m => m.email)}
        />
      )}
    </div>
  );
}
