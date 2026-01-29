import { useState } from 'react';
import { Users, Plus, Shield, Link as LinkIcon, Settings, AlertCircle } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { TeamMember, ApprovalRule, SecureShareLink } from '../../types/teamPermissions';
import { MemberCard } from './MemberCard';
import { InviteMemberModal } from './InviteMemberModal';
import { ApprovalRulesCard } from './ApprovalRulesCard';
import { SecureShareLinkCard } from './SecureShareLinkCard';
import { useI18n } from '../../contexts/I18nContext';

type TeamPermissionsTabProps = {
  orderId: string;
  projectName: string;
  currentUserId: string;
  members: TeamMember[];
  approvalRules: ApprovalRule[];
  shareLinks: SecureShareLink[];
  onInviteMember: (email: string, role: TeamMember['role'], canInviteOthers: boolean, canSeeLegalDocs: boolean, message?: string) => void;
  onChangeRole: (memberId: string, newRole: TeamMember['role']) => void;
  onRevokeMember: (memberId: string) => void;
  onResendInvite: (memberId: string) => void;
  onUpdateApprovalRule: (rule: ApprovalRule) => void;
  onCreateShareLink: (accessLevel: 'viewer' | 'commenter', ttlDays: number, watermark: boolean, downloadBlocked: boolean) => void;
  onRevokeShareLink: (linkId: string) => void;
};

export function TeamPermissionsTab({
  orderId,
  projectName,
  currentUserId,
  members,
  approvalRules,
  shareLinks,
  onInviteMember,
  onChangeRole,
  onRevokeMember,
  onResendInvite,
  onUpdateApprovalRule,
  onCreateShareLink,
  onRevokeShareLink
}: TeamPermissionsTabProps) {
  const { language } = useI18n();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showShareLinkModal, setShowShareLinkModal] = useState(false);

  const currentMember = members.find(m => m.id === currentUserId);
  const canInviteOthers = currentMember?.canInviteOthers || false;

  const activeMembers = members.filter(m => m.status === 'active');
  const pendingMembers = members.filter(m => m.status === 'pending');
  
  const hasBillingApprover = members.some(m => 
    m.status === 'active' && 
    (m.role === 'billing_approver' || m.role === 'final_decision_maker')
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-gray-900">Team & Permissions</h2>
          <p className="text-sm text-gray-600 mt-1">
            {language === 'pl' 
              ? 'Zarządzaj dostępem do projektu i uprawnieniami do zatwierdzania' 
              : 'Manage project access and approval permissions'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canInviteOthers && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowShareLinkModal(true)}
                className="flex items-center gap-2"
              >
                <LinkIcon className="w-4 h-4" />
                {language === 'pl' ? 'Utwórz link' : 'Share Link'}
              </Button>
              <Button
                size="sm"
                onClick={() => setShowInviteModal(true)}
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                {language === 'pl' ? 'Zaproś osobę' : 'Invite Member'}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Warning: No Billing Approver */}
      {!hasBillingApprover && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-amber-900 mb-1">
              {language === 'pl' ? 'Brak osoby odpowiedzialnej za płatności' : 'No Billing Approver Assigned'}
            </h3>
            <p className="text-sm text-amber-800 mb-2">
              {language === 'pl' 
                ? 'Żadna osoba w zespole nie ma uprawnień do zatwierdzania płatności. Dopłaty i change orders będą blokowane.' 
                : 'No team member has billing approval permissions. Payments and change orders will be blocked.'}
            </p>
            {canInviteOthers && (
              <Button
                size="sm"
                onClick={() => setShowInviteModal(true)}
                className="bg-amber-600 hover:bg-amber-700"
              >
                {language === 'pl' ? 'Przypisz Billing Approver' : 'Assign Billing Approver'}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Approval Rules */}
      <ApprovalRulesCard
        approvalRules={approvalRules}
        members={members}
        onUpdateRule={onUpdateApprovalRule}
      />

      {/* Active Members */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-gray-700" />
            <h3 className="text-lg text-gray-900">
              {language === 'pl' ? 'Członkowie zespołu' : 'Team Members'}
            </h3>
            <Badge variant="outline" className="text-xs">
              {activeMembers.length} Active
            </Badge>
          </div>
        </div>

        {activeMembers.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <h4 className="text-sm font-medium text-gray-900 mb-1">
              {language === 'pl' ? 'Nie masz jeszcze nikogo w zespole' : 'No team members yet'}
            </h4>
            <p className="text-xs text-gray-600 mb-4">
              {language === 'pl' 
                ? 'Zaproś współpracowników, aby mogli przeglądać i zatwierdzać elementy projektu' 
                : 'Invite colleagues to view and approve project items'}
            </p>
            {canInviteOthers && (
              <Button onClick={() => setShowInviteModal(true)} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                {language === 'pl' ? 'Zaproś pierwszą osobę' : 'Invite First Member'}
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {activeMembers.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                currentUserId={currentUserId}
                canManage={canInviteOthers}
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
            <Shield className="w-5 h-5 text-gray-700" />
            <h3 className="text-lg text-gray-900">
              {language === 'pl' ? 'Oczekujące zaproszenia' : 'Pending Invites'}
            </h3>
            <Badge variant="outline" className="text-xs">
              {pendingMembers.length}
            </Badge>
          </div>

          <div className="space-y-3">
            {pendingMembers.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                currentUserId={currentUserId}
                canManage={canInviteOthers}
                onResendInvite={onResendInvite}
                onRevoke={onRevokeMember}
              />
            ))}
          </div>
        </Card>
      )}

      {/* Secure Share Links */}
      {shareLinks.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <LinkIcon className="w-5 h-5 text-gray-700" />
            <h3 className="text-lg text-gray-900">
              {language === 'pl' ? 'Linki do udostępniania' : 'Secure Share Links'}
            </h3>
            <Badge variant="outline" className="text-xs">
              {shareLinks.filter(l => l.isActive).length} Active
            </Badge>
          </div>

          <div className="space-y-3">
            {shareLinks.map((link) => (
              <SecureShareLinkCard
                key={link.id}
                link={link}
                onRevoke={onRevokeShareLink}
              />
            ))}
          </div>
        </Card>
      )}

      {/* Info Box */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="text-sm font-medium text-blue-900 mb-2">
          💡 {language === 'pl' ? 'Jak działają role?' : 'How do roles work?'}
        </h4>
        <ul className="text-xs text-blue-800 space-y-1">
          <li><strong>Viewer:</strong> {language === 'pl' ? 'Tylko podgląd, bez komentarzy' : 'View-only access, no comments'}</li>
          <li><strong>Commenter:</strong> {language === 'pl' ? 'Może komentować dokumenty i timeline' : 'Can comment on documents and timeline'}</li>
          <li><strong>Contributor:</strong> {language === 'pl' ? 'Może dodawać pliki i edytować brief' : 'Can add assets and edit brief'}</li>
          <li><strong>Approver:</strong> {language === 'pl' ? 'Zatwierdza Outcome Plan i Brief' : 'Approves Outcome Plan and Brief'}</li>
          <li><strong>Billing Approver:</strong> {language === 'pl' ? 'Zatwierdza płatności i change orders' : 'Approves payments and change orders'}</li>
          <li><strong>Final Decision Maker:</strong> {language === 'pl' ? 'Ostateczna decyzja w sprawach spornych' : 'Final authority for all decisions'}</li>
        </ul>
      </div>

      {/* Modals */}
      {showInviteModal && (
        <InviteMemberModal
          onClose={() => setShowInviteModal(false)}
          onInvite={onInviteMember}
        />
      )}
    </div>
  );
}
