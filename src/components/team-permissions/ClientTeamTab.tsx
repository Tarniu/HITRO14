import { useState } from 'react';
import { Users, Plus, Activity, AlertTriangle, Clock, TrendingUp } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { TeamMember, DecisionRequest, EscalationEvent } from '../../types/teamPermissions';
import { MemberCard } from './MemberCard';
import { InviteMemberModal } from './InviteMemberModal';
import { EscalationTimeline } from './EscalationTimeline';
import { DecisionRequestCard } from './DecisionRequestCard';
import { useI18n } from '../../contexts/I18nContext';

type ClientTeamTabProps = {
  orderId: string;
  projectName: string;
  members: TeamMember[];
  decisionRequests: DecisionRequest[];
  escalationEvents: EscalationEvent[];
  onInviteOnBehalfOfClient: (email: string, role: TeamMember['role'], canInviteOthers: boolean, canSeeLegalDocs: boolean) => void;
  onChangeRole: (memberId: string, newRole: TeamMember['role']) => void;
  onRevokeMember: (memberId: string) => void;
  onResendInvite: (memberId: string) => void;
  onRequestDecisionCall: (decisionRequestId: string) => void;
  onSendReminder: (decisionRequestId: string, userId: string) => void;
};

export function ClientTeamTab({
  orderId,
  projectName,
  members,
  decisionRequests,
  escalationEvents,
  onInviteOnBehalfOfClient,
  onChangeRole,
  onRevokeMember,
  onResendInvite,
  onRequestDecisionCall,
  onSendReminder
}: ClientTeamTabProps) {
  const { language } = useI18n();
  const [showInviteModal, setShowInviteModal] = useState(false);

  const activeMembers = members.filter(m => m.status === 'active');
  const pendingMembers = members.filter(m => m.status === 'pending');
  
  const hasBillingApprover = members.some(m => 
    m.status === 'active' && 
    (m.role === 'billing_approver' || m.role === 'final_decision_maker')
  );

  const pendingDecisions = decisionRequests.filter(d => d.status === 'pending' || d.status === 'escalated');
  const atRiskDecisions = pendingDecisions.filter(d => d.escalationLevel >= 3);

  // Calculate team health metrics
  const inactiveMembers = activeMembers.filter(m => {
    if (!m.lastActive) return true;
    const daysSinceActive = (Date.now() - new Date(m.lastActive).getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceActive > 7;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-gray-900">Client Team Management</h2>
          <p className="text-sm text-gray-600 mt-1">
            Internal view • Manage client-side team and track decision flow
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setShowInviteModal(true)}
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Invite on Behalf of Client
        </Button>
      </div>

      {/* Empty state when no members at all */}
      {members.length === 0 && decisionRequests.length === 0 && (
        <Card className="p-12">
          <div className="text-center max-w-md mx-auto">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Zespół klienta nie został jeszcze utworzony
            </h3>
            <p className="text-gray-600 mb-6">
              Ten projekt nie ma jeszcze żadnych członków zespołu po stronie klienta. 
              Możesz zaprosić pierwszego członka w imieniu klienta lub poczekać, 
              aż klient sam zaprosi swojego współpracownika.
            </p>
            <Button onClick={() => setShowInviteModal(true)} size="lg">
              <Plus className="w-4 h-4 mr-2" />
              Zaproś pierwszego członka zespołu
            </Button>
            <p className="text-xs text-gray-500 mt-4">
              💡 Zalecamy, aby każdy projekt miał osobę autoryzującą płatności (Billing Approver)
            </p>
          </div>
        </Card>
      )}

      {/* Show dashboard only if there are members or decisions */}
      {(members.length > 0 || decisionRequests.length > 0) && (
        <>
          {/* Health Dashboard */}
          <div className="grid grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-blue-600" />
            <span className="text-xs text-gray-600">Active Members</span>
          </div>
          <p className="text-2xl font-medium text-gray-900">{activeMembers.length}</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-amber-600" />
            <span className="text-xs text-gray-600">Pending Decisions</span>
          </div>
          <p className="text-2xl font-medium text-gray-900">{pendingDecisions.length}</p>
          {pendingDecisions.length > 0 && (
            <p className="text-xs text-amber-600 mt-1">Needs attention</p>
          )}
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <span className="text-xs text-gray-600">At Risk</span>
          </div>
          <p className="text-2xl font-medium text-gray-900">{atRiskDecisions.length}</p>
          {atRiskDecisions.length > 0 && (
            <p className="text-xs text-red-600 mt-1">Escalate now</p>
          )}
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-green-600" />
            <span className="text-xs text-gray-600">Response Rate</span>
          </div>
          <p className="text-2xl font-medium text-gray-900">
            {Math.round((activeMembers.length - inactiveMembers.length) / Math.max(activeMembers.length, 1) * 100)}%
          </p>
        </Card>
      </div>

      {/* Warnings */}
      {!hasBillingApprover && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-red-900 mb-1">
              🚨 No Billing Approver Assigned
            </h3>
            <p className="text-sm text-red-800 mb-2">
              This project has no one authorized to approve payments. All billing decisions are blocked.
              Invite a Billing Approver or escalate to Final Decision Maker.
            </p>
            <Button
              size="sm"
              onClick={() => setShowInviteModal(true)}
              className="bg-red-600 hover:bg-red-700"
            >
              Assign Billing Approver Now
            </Button>
          </div>
        </div>
      )}

      {inactiveMembers.length > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
          <Clock className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-amber-900 mb-1">
              ⏰ {inactiveMembers.length} Inactive Members
            </h3>
            <p className="text-sm text-amber-800">
              {inactiveMembers.map(m => m.name || m.email).join(', ')} haven't been active in 7+ days.
              Consider sending a reminder or reassigning responsibilities.
            </p>
          </div>
        </div>
      )}

      {/* Pending Decisions */}
      {pendingDecisions.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Activity className="w-5 h-5 text-gray-700" />
            <h3 className="text-lg text-gray-900">Pending Decisions</h3>
            <Badge className="bg-amber-100 text-amber-800 text-xs">
              {pendingDecisions.length} Active
            </Badge>
          </div>

          <div className="space-y-3">
            {pendingDecisions.map((decision) => (
              <DecisionRequestCard
                key={decision.id}
                decision={decision}
                members={members}
                onRequestCall={onRequestDecisionCall}
                onSendReminder={onSendReminder}
              />
            ))}
          </div>
        </Card>
      )}

      {/* Active Members */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-gray-700" />
            <h3 className="text-lg text-gray-900">Client Team Members</h3>
            <Badge variant="outline" className="text-xs">
              {activeMembers.length} Active
            </Badge>
          </div>
        </div>

        {activeMembers.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <h4 className="text-sm font-medium text-gray-900 mb-1">No team members yet</h4>
            <p className="text-xs text-gray-600 mb-4">
              Client hasn't invited anyone. You can invite on their behalf if needed.
            </p>
            <Button onClick={() => setShowInviteModal(true)} size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Invite First Member
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {activeMembers.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                currentUserId="admin" // Admin view
                canManage={true}
                onChangeRole={onChangeRole}
                onRevoke={onRevokeMember}
              />
            ))}
          </div>
        )}
      </Card>

      {/* Pending Invites */}
      {pendingMembers.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-5 h-5 text-gray-700" />
            <h3 className="text-lg text-gray-900">Pending Invitations</h3>
            <Badge variant="outline" className="text-xs">
              {pendingMembers.length}
            </Badge>
          </div>

          <div className="space-y-3">
            {pendingMembers.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                currentUserId="admin"
                canManage={true}
                onResendInvite={onResendInvite}
                onRevoke={onRevokeMember}
              />
            ))}
          </div>
        </Card>
      )}

      {/* Escalation Timeline */}
      {escalationEvents.length > 0 && (
        <EscalationTimeline events={escalationEvents} />
      )}
        </>
      )}

      {/* Modals */}
      {showInviteModal && (
        <InviteMemberModal
          onClose={() => setShowInviteModal(false)}
          onInvite={(email, role, canInviteOthers, canSeeLegalDocs) => {
            onInviteOnBehalfOfClient(email, role, canInviteOthers, canSeeLegalDocs);
            setShowInviteModal(false);
          }}
        />
      )}
    </div>
  );
}
