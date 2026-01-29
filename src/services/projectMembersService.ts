/**
 * PROJECT MEMBERS SERVICE
 * 
 * Zarządza zaproszeniami i członkami zespołu po stronie klienta
 */

import { 
  ProjectMember, 
  ClientMemberRole, 
  ClientMemberStatus,
  InviteMemberPayload,
  TeamActivityLogEntry,
  AccessRequest,
  ProjectInviteLink,
  PermissionCheck,
  Order,
  User
} from '../types/core';

// ============================================================================
// PERMISSIONS HELPERS
// ============================================================================

/**
 * Get permissions for a specific role
 */
export function getPermissionsForRole(role: ClientMemberRole) {
  switch (role) {
    case 'CLIENT_OWNER':
      return {
        canViewProject: true,
        canComment: true,
        canApprove: true,
        canAuthorizePayments: true,
        canManageTeam: true,
      };
    case 'CLIENT_APPROVER':
      return {
        canViewProject: true,
        canComment: true,
        canApprove: true,
        canAuthorizePayments: false, // Can be enabled per-user
        canManageTeam: false,
      };
    case 'CLIENT_COMMENTER':
      return {
        canViewProject: true,
        canComment: true,
        canApprove: false,
        canAuthorizePayments: false,
        canManageTeam: false,
      };
    case 'CLIENT_VIEWER':
      return {
        canViewProject: true,
        canComment: false,
        canApprove: false,
        canAuthorizePayments: false,
        canManageTeam: false,
      };
  }
}

/**
 * Check if user has permission to perform an action
 */
export function checkPermission(
  member: ProjectMember | undefined,
  permission: keyof ProjectMember['permissions']
): PermissionCheck {
  if (!member) {
    return {
      allowed: false,
      reason: 'Nie jesteś członkiem tego projektu',
    };
  }

  if (member.status !== 'ACTIVE') {
    return {
      allowed: false,
      reason: 'Twoje konto nie jest aktywne w tym projekcie',
    };
  }

  const allowed = member.permissions[permission];
  
  if (!allowed) {
    const roleLabels: Record<ClientMemberRole, string> = {
      CLIENT_OWNER: 'Właściciel',
      CLIENT_APPROVER: 'Zatwierdzający',
      CLIENT_COMMENTER: 'Komentujący',
      CLIENT_VIEWER: 'Przeglądający',
    };
    
    return {
      allowed: false,
      reason: `Ta akcja wymaga wyższych uprawnień (Twoja rola: ${roleLabels[member.role]})`,
    };
  }

  return { allowed: true };
}

/**
 * Get role description
 */
export function getRoleDescription(role: ClientMemberRole): {
  label: string;
  description: string;
  capabilities: string[];
} {
  switch (role) {
    case 'CLIENT_OWNER':
      return {
        label: 'Właściciel',
        description: 'Pełna kontrola nad projektem i zespołem',
        capabilities: [
          'Pełny dostęp do projektu',
          'Zapraszanie i usuwanie członków',
          'Zatwierdzanie materiałów',
          'Autoryzacja płatności',
          'Zarządzanie uprawnieniami',
        ],
      };
    case 'CLIENT_APPROVER':
      return {
        label: 'Zatwierdzający',
        description: 'Może podejmować kluczowe decyzje o projekcie',
        capabilities: [
          'Przeglądanie projektu',
          'Dodawanie komentarzy',
          'Zatwierdzanie briefu, scenariusza, montażu',
          'Opcjonalnie: autoryzacja płatności',
        ],
      };
    case 'CLIENT_COMMENTER':
      return {
        label: 'Komentujący',
        description: 'Może dodawać uwagi i feedback',
        capabilities: [
          'Przeglądanie projektu',
          'Dodawanie komentarzy w czacie',
          'Komentowanie materiałów w review',
          'Przeglądanie postępów',
        ],
      };
    case 'CLIENT_VIEWER':
      return {
        label: 'Przeglądający',
        description: 'Dostęp tylko do odczytu',
        capabilities: [
          'Przeglądanie statusu projektu',
          'Przeglądanie timelin',
          'Dostęp do opublikowanych materiałów',
        ],
      };
  }
}

// ============================================================================
// INVITE TOKEN GENERATION
// ============================================================================

/**
 * Generate invite token (simplified - in real app would be cryptographically secure)
 */
export function generateInviteToken(): string {
  return `invite_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
}

/**
 * Hash invite token for storage (simplified)
 */
export function hashInviteToken(token: string): string {
  // In real app, use proper hashing (bcrypt, etc.)
  return `hash_${token}`;
}

/**
 * Verify invite token
 */
export function verifyInviteToken(token: string, hash: string): boolean {
  // In real app, use proper verification
  return hashInviteToken(token) === hash;
}

// ============================================================================
// INVITE MANAGEMENT
// ============================================================================

/**
 * Create invitation for new member
 */
export function createInvitation(
  orderId: string,
  payload: InviteMemberPayload,
  invitedByUser: User
): ProjectMember {
  const token = generateInviteToken();
  const permissions = getPermissionsForRole(payload.role);
  
  // For approvers, allow payment authorization if specified
  if (payload.role === 'CLIENT_APPROVER' && payload.canAuthorizePayments) {
    permissions.canAuthorizePayments = true;
  }

  const member: ProjectMember = {
    id: `member_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    orderId,
    email: payload.email.toLowerCase().trim(),
    role: payload.role,
    status: 'INVITED',
    permissions,
    invitedByUserId: invitedByUser.id,
    invitedByName: invitedByUser.name,
    inviteTokenHash: hashInviteToken(token),
    inviteExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return member;
}

/**
 * Accept invitation
 */
export function acceptInvitation(
  member: ProjectMember,
  user: User
): ProjectMember {
  return {
    ...member,
    userId: user.id,
    name: user.name,
    avatar: user.profilePicture,
    status: 'ACTIVE',
    inviteAcceptedAt: new Date().toISOString(),
    joinedProjectAt: new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Check if invite is expired
 */
export function isInviteExpired(member: ProjectMember): boolean {
  if (!member.inviteExpiresAt) return false;
  return new Date(member.inviteExpiresAt) < new Date();
}

/**
 * Resend invitation
 */
export function resendInvitation(member: ProjectMember): ProjectMember {
  const newToken = generateInviteToken();
  
  return {
    ...member,
    inviteTokenHash: hashInviteToken(newToken),
    inviteExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// ============================================================================
// MEMBER MANAGEMENT
// ============================================================================

/**
 * Change member role
 */
export function changeMemberRole(
  member: ProjectMember,
  newRole: ClientMemberRole,
  canAuthorizePayments?: boolean
): ProjectMember {
  const permissions = getPermissionsForRole(newRole);
  
  // For approvers, preserve or update payment authorization
  if (newRole === 'CLIENT_APPROVER' && canAuthorizePayments !== undefined) {
    permissions.canAuthorizePayments = canAuthorizePayments;
  }

  return {
    ...member,
    role: newRole,
    permissions,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Remove member access
 */
export function removeMemberAccess(member: ProjectMember): ProjectMember {
  return {
    ...member,
    status: 'REMOVED',
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Update last active timestamp
 */
export function updateLastActive(member: ProjectMember): ProjectMember {
  return {
    ...member,
    lastActiveAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// ============================================================================
// TEAM ACTIVITY LOG
// ============================================================================

/**
 * Create activity log entry
 */
export function createActivityLogEntry(
  orderId: string,
  action: TeamActivityLogEntry['action'],
  actor: { userId: string; name: string; role: ClientMemberRole },
  target: { email: string; userId?: string; name?: string },
  details?: { oldRole?: ClientMemberRole; newRole?: ClientMemberRole }
): TeamActivityLogEntry {
  return {
    id: `activity_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    orderId,
    action,
    actorUserId: actor.userId,
    actorName: actor.name,
    actorRole: actor.role,
    targetEmail: target.email,
    targetUserId: target.userId,
    targetName: target.name,
    oldRole: details?.oldRole,
    newRole: details?.newRole,
    timestamp: new Date().toISOString(),
  };
}

// ============================================================================
// PUBLIC INVITE LINK
// ============================================================================

/**
 * Create public invite link
 */
export function createInviteLink(
  orderId: string,
  createdBy: User,
  defaultRole: ClientMemberRole = 'CLIENT_VIEWER',
  requiresApproval: boolean = true
): ProjectInviteLink {
  const token = generateInviteToken();

  return {
    id: `link_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    orderId,
    token,
    isActive: true,
    defaultRole,
    requiresApproval,
    usageCount: 0,
    createdByUserId: createdBy.id,
    createdByName: createdBy.name,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Deactivate invite link
 */
export function deactivateInviteLink(
  link: ProjectInviteLink,
  deactivatedBy: User
): ProjectInviteLink {
  return {
    ...link,
    isActive: false,
    deactivatedAt: new Date().toISOString(),
    deactivatedByUserId: deactivatedBy.id,
  };
}

/**
 * Create access request from public link
 */
export function createAccessRequest(
  orderId: string,
  email: string,
  name: string | undefined,
  message: string | undefined,
  linkToken: string
): AccessRequest {
  return {
    id: `request_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    orderId,
    email: email.toLowerCase().trim(),
    name,
    message,
    status: 'PENDING',
    inviteLinkToken: linkToken,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Approve access request
 */
export function approveAccessRequest(
  request: AccessRequest,
  approvedBy: User,
  role: ClientMemberRole
): AccessRequest {
  return {
    ...request,
    status: 'APPROVED',
    reviewedByUserId: approvedBy.id,
    reviewedByName: approvedBy.name,
    reviewedAt: new Date().toISOString(),
    approvedRole: role,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Reject access request
 */
export function rejectAccessRequest(
  request: AccessRequest,
  rejectedBy: User,
  reason?: string
): AccessRequest {
  return {
    ...request,
    status: 'REJECTED',
    reviewedByUserId: rejectedBy.id,
    reviewedByName: rejectedBy.name,
    reviewedAt: new Date().toISOString(),
    rejectionReason: reason,
    updatedAt: new Date().toISOString(),
  };
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get member by email in order
 */
export function getMemberByEmail(
  order: Order,
  email: string
): ProjectMember | undefined {
  // In real app, would come from order.members array
  // For now, return undefined (mock implementation)
  return undefined;
}

/**
 * Get member by userId in order
 */
export function getMemberByUserId(
  order: Order,
  userId: string
): ProjectMember | undefined {
  // In real app, would come from order.members array
  return undefined;
}

/**
 * Check if user is member of order
 */
export function isMemberOfOrder(
  order: Order,
  userId: string
): boolean {
  const member = getMemberByUserId(order, userId);
  return member !== undefined && member.status === 'ACTIVE';
}

/**
 * Get all active members
 */
export function getActiveMembers(members: ProjectMember[]): ProjectMember[] {
  return members.filter(m => m.status === 'ACTIVE');
}

/**
 * Get all pending invitations
 */
export function getPendingInvitations(members: ProjectMember[]): ProjectMember[] {
  return members.filter(m => m.status === 'INVITED' && !isInviteExpired(m));
}

/**
 * Get owner member
 */
export function getOwnerMember(members: ProjectMember[]): ProjectMember | undefined {
  return members.find(m => m.role === 'CLIENT_OWNER' && m.status === 'ACTIVE');
}

/**
 * Get approvers
 */
export function getApprovers(members: ProjectMember[]): ProjectMember[] {
  return members.filter(
    m => (m.role === 'CLIENT_OWNER' || m.role === 'CLIENT_APPROVER') && m.status === 'ACTIVE'
  );
}

/**
 * Format time ago
 */
export function formatTimeAgo(timestamp: string): string {
  const now = new Date();
  const then = new Date(timestamp);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'przed chwilą';
  if (diffMins < 60) return `${diffMins} min temu`;
  if (diffHours < 24) return `${diffHours} godz. temu`;
  if (diffDays < 7) return `${diffDays} dni temu`;
  
  return new Date(timestamp).toLocaleDateString('pl-PL');
}

/**
 * Generate invite URL
 */
export function generateInviteUrl(token: string): string {
  // In real app, would use actual domain
  return `${window.location.origin}/invite/${token}`;
}

/**
 * Send invitation email (mock)
 */
export async function sendInvitationEmail(
  member: ProjectMember,
  order: Order,
  inviteToken: string
): Promise<void> {
  const inviteUrl = generateInviteUrl(inviteToken);
  
  console.log('[ProjectMembers] Sending invitation email', {
    to: member.email,
    orderNumber: order.orderNumber,
    role: member.role,
    inviteUrl,
  });

  // In real app, would call email service
  // await emailService.sendInvitation({...});
}
