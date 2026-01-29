// Team & Permissions types for HITRO Client Billing

export type TeamMemberRole = 
  | 'viewer' 
  | 'commenter' 
  | 'contributor' 
  | 'approver' 
  | 'billing_approver' 
  | 'final_decision_maker';

export type ApprovalMode = 
  | 'single_approver' 
  | 'dual_approval' 
  | 'any_of_x';

export type TeamMember = {
  id: string;
  email: string;
  name: string;
  role: TeamMemberRole;
  invitedBy: string;
  invitedAt: string;
  status: 'pending' | 'active' | 'revoked';
  lastActive?: string;
  lastSeenUpdate?: string;
  canInviteOthers: boolean;
  canSeeLegalDocs: boolean;
  avatarUrl?: string;
};

export type SecureShareLink = {
  id: string;
  createdBy: string;
  createdAt: string;
  expiresAt: string;
  accessLevel: 'viewer' | 'commenter';
  watermarkEnabled: boolean;
  downloadBlocked: boolean;
  isActive: boolean;
  accessCount: number;
  lastAccessedAt?: string;
  url: string;
};

export type ApprovalRule = {
  id: string;
  type: 'change_orders' | 'licensing' | 'outcome_plan' | 'brief_lock';
  mode: ApprovalMode;
  requiredRoles: TeamMemberRole[];
  minimumApprovals?: number; // For 'any_of_x' mode
  autoAcceptAfterHours?: number;
};

export type DecisionRequest = {
  id: string;
  type: 'change_order' | 'licensing' | 'payment' | 'brief_approval';
  itemId: string;
  itemTitle: string;
  amount?: number;
  currency?: string;
  requestedBy: string;
  requestedAt: string;
  deadline: string;
  approvers: {
    userId: string;
    name: string;
    role: TeamMemberRole;
    status: 'pending' | 'approved' | 'rejected';
    respondedAt?: string;
  }[];
  status: 'pending' | 'approved' | 'rejected' | 'auto_accepted' | 'escalated';
  escalationLevel: 0 | 1 | 2 | 3; // 0 = normal, 1 = reminder sent, 2 = escalated to FDM, 3 = at risk
  comments: DecisionComment[];
};

export type DecisionComment = {
  id: string;
  userId: string;
  userName: string;
  message: string;
  timestamp: string;
};

export type EscalationEvent = {
  id: string;
  timestamp: string;
  level: 1 | 2 | 3;
  action: string;
  targetUser: string;
  automated: boolean;
};

// Helper functions for role permissions
export const rolePermissions: Record<TeamMemberRole, {
  name: string;
  description: string;
  canView: boolean;
  canComment: boolean;
  canEdit: boolean;
  canApprove: boolean;
  canApproveBilling: boolean;
  canFinalDecision: boolean;
  color: string;
}> = {
  viewer: {
    name: 'Viewer',
    description: 'View-only access, no comments',
    canView: true,
    canComment: false,
    canEdit: false,
    canApprove: false,
    canApproveBilling: false,
    canFinalDecision: false,
    color: 'bg-gray-100 text-gray-800'
  },
  commenter: {
    name: 'Commenter',
    description: 'Can view and comment',
    canView: true,
    canComment: true,
    canEdit: false,
    canApprove: false,
    canApproveBilling: false,
    canFinalDecision: false,
    color: 'bg-blue-100 text-blue-800'
  },
  contributor: {
    name: 'Contributor',
    description: 'Can add assets and edit brief',
    canView: true,
    canComment: true,
    canEdit: true,
    canApprove: false,
    canApproveBilling: false,
    canFinalDecision: false,
    color: 'bg-green-100 text-green-800'
  },
  approver: {
    name: 'Approver',
    description: 'Can approve Outcome Plan and Brief',
    canView: true,
    canComment: true,
    canEdit: true,
    canApprove: true,
    canApproveBilling: false,
    canFinalDecision: false,
    color: 'bg-purple-100 text-purple-800'
  },
  billing_approver: {
    name: 'Billing Approver',
    description: 'Can approve and pay all financial items',
    canView: true,
    canComment: true,
    canEdit: true,
    canApprove: true,
    canApproveBilling: true,
    canFinalDecision: false,
    color: 'bg-amber-100 text-amber-800'
  },
  final_decision_maker: {
    name: 'Final Decision Maker',
    description: 'Ultimate authority for all decisions',
    canView: true,
    canComment: true,
    canEdit: true,
    canApprove: true,
    canApproveBilling: true,
    canFinalDecision: true,
    color: 'bg-red-100 text-red-800'
  }
};

export const canUserApprove = (role: TeamMemberRole, itemType: 'change_order' | 'licensing' | 'payment' | 'outcome_plan'): boolean => {
  const perms = rolePermissions[role];
  
  if (itemType === 'payment' || itemType === 'change_order') {
    return perms.canApproveBilling;
  }
  
  if (itemType === 'licensing') {
    return perms.canApproveBilling || perms.canFinalDecision;
  }
  
  if (itemType === 'outcome_plan') {
    return perms.canApprove;
  }
  
  return false;
};
