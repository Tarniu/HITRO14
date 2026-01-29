/**
 * HITRO Invite Collaborators / Client Team System
 * 
 * "Prosto jak Google Drive sharing, ale premium i produkcyjnie"
 * 
 * Core features:
 * - Invite by email or secure link
 * - 3 roles: Viewer, Commenter, Approver (only 1 active)
 * - Permission matrix per tab/feature
 * - Anti-chaos: Decision queue, Single source of truth
 * - Integrations: Mission Control, Payments, Contracts, Feedback
 */

/**
 * Collaborator Role
 */
export type CollaboratorRole = 
  | 'VIEWER'                        // Read-only access
  | 'COMMENTER'                     // Can comment/feedback
  | 'APPROVER';                     // Final decision maker (1 only)

/**
 * Invite Status
 */
export type InviteStatus = 
  | 'PENDING'                       // Sent, not accepted
  | 'ACCEPTED'                      // Accepted and active
  | 'EXPIRED'                       // Link/invite expired
  | 'REVOKED'                       // Access removed
  | 'BOUNCED'                       // Email failed
  | 'FAILED';                       // Other failure

/**
 * Invite Method
 */
export type InviteMethod = 
  | 'EMAIL'                         // Email invitation
  | 'SECURE_LINK';                  // Shareable link

/**
 * Link Security Level
 */
export type LinkSecurityLevel = 
  | '7_DAYS'                        // Expires in 7 days (default)
  | '24_HOURS'                      // Expires in 24 hours
  | 'PERPETUAL';                    // No expiration (Approver only)

/**
 * Tab Permission
 */
export type TabPermission = 
  | 'NONE'                          // No access
  | 'VIEW'                          // Read-only
  | 'COMMENT'                       // Can comment
  | 'EDIT'                          // Can edit
  | 'APPROVE';                      // Can approve/decide

/**
 * Permission Preset
 */
export type PermissionPreset = 
  | 'VIEWER_SIMPLE'                 // Simple viewer
  | 'COMMENTER_FEEDBACK'            // Feedback role
  | 'APPROVER_FULL'                 // Decision + Payments
  | 'CUSTOM';                       // Advanced matrix

/**
 * Tab Access Permissions
 */
export interface TabAccessPermissions {
  missionControl: TabPermission;
  briefAndDocs: TabPermission;
  feedbackApprovals: TabPermission;
  timelineTasks: TabPermission;
  paymentsCosts: TabPermission;
  contractsLegal: TabPermission;
  filesAssets: TabPermission;
  
  // Special permissions
  canDownloadFiles: boolean;
  canUploadFiles: boolean;
  canApproveDocuments: boolean;
}

/**
 * Collaborator
 */
export interface Collaborator {
  id: string;
  projectId: string;
  
  // Identity
  email: string;
  name?: string;
  department?: string;                // "Marketing", "Legal", etc.
  companyRole?: string;               // "CMO", "Product Manager", etc.
  
  // HITRO role
  role: CollaboratorRole;
  
  // Permissions
  permissionPreset: PermissionPreset;
  permissions: TabAccessPermissions;
  
  // Invite details
  inviteMethod: InviteMethod;
  invitedBy: string;                  // User ID who invited
  invitedByName: string;
  invitedAt: string;
  
  // Status
  status: InviteStatus;
  acceptedAt?: string;
  lastActivityAt?: string;
  
  // Secure link (if applicable)
  secureLink?: {
    linkId: string;
    linkUrl: string;
    securityLevel: LinkSecurityLevel;
    expiresAt?: string;
    requiresEmailVerification: boolean;
    domainRestriction?: string;       // "@company.com"
    viewLimit?: number;
    viewCount: number;
  };
  
  // Approver delegation (if Approver+)
  canDelegate: boolean;
  delegatedTo?: string;               // Collaborator ID
  delegatedAt?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
}

/**
 * Invite Request
 */
export interface InviteRequest {
  projectId: string;
  
  // Invitee
  email: string;
  name?: string;
  department?: string;
  companyRole?: string;
  
  // Role & permissions
  role: CollaboratorRole;
  permissionPreset: PermissionPreset;
  customPermissions?: Partial<TabAccessPermissions>;
  
  // Invite options
  method: InviteMethod;
  
  // If secure link
  linkOptions?: {
    securityLevel: LinkSecurityLevel;
    requiresEmailVerification: boolean;
    domainRestriction?: string;
    viewLimit?: number;
  };
  
  // Message (optional)
  personalMessage?: string;
  
  // Invited by
  invitedBy: string;
}

/**
 * Secure Link Configuration
 */
export interface SecureLinkConfiguration {
  // Security
  securityLevel: LinkSecurityLevel;
  expiresAt?: string;
  
  // Verification
  requiresEmailVerification: boolean;
  domainRestriction?: string;         // Only "@company.com"
  
  // Limits
  viewLimit?: number;                 // Max people who can use link
  viewCount: number;                  // Current count
  
  // Stats
  totalViews: number;
  uniqueVisitors: number;
  lastAccessedAt?: string;
}

/**
 * Approver Change Request
 */
export interface ApproverChangeRequest {
  projectId: string;
  
  // Current approver
  currentApproverId: string;
  currentApproverName: string;
  
  // New approver
  newApproverEmail: string;
  newApproverName?: string;
  
  // Action
  action: 'REPLACE' | 'SET_AS_COMMENTER';
  
  // Reason (optional)
  reason?: string;
  
  requestedBy: string;
  requestedAt: string;
}

/**
 * Role Change Request
 */
export interface RoleChangeRequest {
  collaboratorId: string;
  
  // Current role
  currentRole: CollaboratorRole;
  
  // New role
  newRole: CollaboratorRole;
  
  // If changing to/from Approver
  requiresApproverCheck: boolean;
  approverConflict?: ApproverChangeRequest;
  
  changedBy: string;
  changedAt: string;
}

/**
 * Access Revocation
 */
export interface AccessRevocation {
  collaboratorId: string;
  
  // Revocation details
  revokedBy: string;
  revokedByName: string;
  revokedAt: string;
  reason?: string;
  
  // Impact
  hadActiveComments: boolean;
  hadPendingApprovals: boolean;
  
  // Confirmation
  confirmed: boolean;
  confirmationWarning: string;
}

/**
 * Permission Matrix Config
 */
export interface PermissionMatrixConfig {
  // Mode
  mode: 'SIMPLE' | 'ADVANCED';
  
  // Simple presets
  simplePresets: {
    viewer: {
      label: string;
      description: string;
      permissions: TabAccessPermissions;
    };
    commenter: {
      label: string;
      description: string;
      permissions: TabAccessPermissions;
    };
    approver: {
      label: string;
      description: string;
      permissions: TabAccessPermissions;
    };
  };
  
  // Advanced toggles
  advancedToggles: Array<{
    tabName: string;
    tabKey: keyof TabAccessPermissions;
    availablePermissions: TabPermission[];
    description: string;
  }>;
}

/**
 * Client Team Dashboard
 */
export interface ClientTeamDashboard {
  projectId: string;
  
  // Members
  members: {
    active: Collaborator[];
    pending: Collaborator[];
    revoked: Collaborator[];
  };
  
  // Stats
  totalMembers: number;
  activeMembers: number;
  pendingInvites: number;
  
  // Approver
  approver?: Collaborator;
  hasApprover: boolean;
  
  // Activity
  recentActivity: Array<{
    collaboratorId: string;
    collaboratorName: string;
    action: string;
    timestamp: string;
  }>;
  
  // Permissions summary
  permissionsSummary: {
    viewersCount: number;
    commentersCount: number;
    approversCount: number;
  };
}

/**
 * Onboarding Screen Data
 */
export interface CollaboratorOnboardingData {
  collaboratorId: string;
  
  // Project context
  projectId: string;
  projectName: string;
  
  // Role
  role: CollaboratorRole;
  roleDescription: string;
  
  // Top actions (1-2)
  topActions: Array<{
    action: string;
    description: string;
    ctaLabel: string;
    ctaLink: string;
  }>;
  
  // Inviter
  invitedBy: string;
  invitedByName: string;
  
  // Status
  accessGrantedAt: string;
}

/**
 * Anti-Chaos: Decision Queue
 */
export interface DecisionQueue {
  projectId: string;
  approverId: string;
  
  // Pending decisions
  pendingDecisions: Array<{
    id: string;
    type: 'COMMENT' | 'APPROVAL' | 'PAYMENT' | 'DOCUMENT' | 'CHANGE_ORDER';
    title: string;
    description: string;
    source: string;                   // Where it came from
    requestedBy: string;
    requestedByName: string;
    requestedAt: string;
    
    // Priority
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    blocking: boolean;
    
    // Actions
    actions: Array<{
      action: 'APPROVE' | 'REJECT' | 'COMMENT' | 'DELEGATE';
      label: string;
    }>;
  }>;
  
  // Stats
  totalPending: number;
  highPriority: number;
  blocking: number;
}

/**
 * Single Source of Truth Suggestion
 */
export interface SingleSourceOfTruthSuggestion {
  commentId: string;
  
  // Current location
  currentLocation: string;           // "Email thread", "Slack", etc.
  
  // Suggested location
  suggestedLocation: 
    | 'TIMECODE_REVIEW'
    | 'BRIEF_COMMENT'
    | 'DOCUMENT_COMMENT'
    | 'TASK_COMMENT';
  
  suggestedLocationLabel: string;
  
  // Reason
  reason: string;
  
  // Action
  canMove: boolean;
  moveAction: string;
}

/**
 * Comment Freeze
 */
export interface CommentFreeze {
  projectId: string;
  
  // Freeze status
  frozen: boolean;
  
  // Details
  frozenBy: string;
  frozenByName: string;
  frozenAt?: string;
  unfrozenAt?: string;
  
  // Reason
  reason: string;                     // "Final review in progress"
  
  // Message to show
  messageToCollaborators: string;
  
  // Exceptions (who can still comment)
  exceptions: string[];               // Collaborator IDs
}

/**
 * Invite Email Template Data
 */
export interface InviteEmailTemplateData {
  // Recipient
  recipientEmail: string;
  recipientName?: string;
  
  // Project
  projectName: string;
  projectId: string;
  
  // Role
  role: CollaboratorRole;
  roleDescription: string;
  
  // Inviter
  inviterName: string;
  inviterEmail: string;
  
  // Link
  inviteLink: string;
  expiresAt?: string;
  
  // Message
  personalMessage?: string;
  
  // Security note
  securityNote: string;               // "This link is private..."
}

/**
 * Audit Log Entry
 */
export interface CollaboratorAuditLogEntry {
  id: string;
  projectId: string;
  
  // Action
  action: 
    | 'INVITED'
    | 'ACCEPTED'
    | 'ROLE_CHANGED'
    | 'PERMISSIONS_CHANGED'
    | 'REVOKED'
    | 'DELEGATED'
    | 'RESENT';
  
  // Entities
  collaboratorId: string;
  collaboratorEmail: string;
  
  performedBy: string;
  performedByName: string;
  
  // Details
  details: {
    previousRole?: CollaboratorRole;
    newRole?: CollaboratorRole;
    previousPermissions?: Partial<TabAccessPermissions>;
    newPermissions?: Partial<TabAccessPermissions>;
    reason?: string;
  };
  
  // Metadata
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
}

/**
 * Payment Access Request
 */
export interface PaymentAccessRequest {
  projectId: string;
  
  // Requester (not Approver)
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  
  // Request
  requestType: 'VIEW_INVOICE' | 'APPROVE_PAYMENT' | 'VIEW_COSTS';
  requestReason?: string;
  
  // Approver
  approverId: string;
  approverName: string;
  approverEmail: string;
  
  // Pre-filled message
  prefilledMessage: string;
  
  requestedAt: string;
}

/**
 * Document Access Log
 */
export interface DocumentAccessLog {
  documentId: string;
  projectId: string;
  
  // Accessor
  collaboratorId: string;
  collaboratorName: string;
  collaboratorRole: CollaboratorRole;
  
  // Action
  action: 'VIEWED' | 'DOWNLOADED' | 'ACCEPTED' | 'SIGNED';
  
  // Details
  documentType: string;
  documentTitle: string;
  
  // Metadata
  accessedAt: string;
  ipAddress?: string;
  duration?: number;                  // Seconds (if tracked)
}

/**
 * Mission Control Widget Data
 */
export interface ClientTeamMissionControlWidget {
  projectId: string;
  
  // Status
  hasApprover: boolean;
  pendingInvites: number;
  
  // Message
  message: string;
  ctaLabel: string;
  ctaAction: string;
  
  // Urgency
  urgent: boolean;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  
  // Details
  details?: {
    missingApprover: boolean;
    pendingEmails: string[];
  };
}

/**
 * Resend Invite Request
 */
export interface ResendInviteRequest {
  collaboratorId: string;
  
  // Original invite
  originalInviteDate: string;
  originalMethod: InviteMethod;
  
  // Resend options
  updateMessage: boolean;
  newMessage?: string;
  
  // New expiry (if link)
  extendExpiry: boolean;
  newExpiryDate?: string;
  
  resentBy: string;
  resentAt: string;
}

/**
 * Wizard Integration
 */
export interface ClientTeamWizardIntegration {
  // Step
  stepNumber: number;
  stepName: string;
  
  // When to show
  showAfter: 'PROJECT_CREATED' | 'PAYMENT_COMPLETE';
  
  // Optional
  optional: boolean;
  recommended: boolean;
  
  // Skip
  canSkip: boolean;
  skipMessage?: string;
  
  // Quick invite
  quickInviteEnabled: boolean;
  quickInviteFields: Array<'email' | 'name' | 'role'>;
}

/**
 * Approver Badge Config
 */
export interface ApproverBadgeConfig {
  // Style
  style: 'SUBTLE' | 'PROMINENT';
  
  // Label
  label: string;                      // "Decision Owner"
  
  // Color
  color: string;
  backgroundColor: string;
  
  // Icon
  icon?: string;
}

/**
 * Empty State
 */
export interface ClientTeamEmptyState {
  message: string;
  description: string;
  
  // Primary action
  primaryAction: {
    label: string;
    action: 'INVITE_APPROVER' | 'INVITE_TEAM';
  };
  
  // Visual
  icon: string;
  illustrationUrl?: string;
}

/**
 * Error State
 */
export interface ClientTeamErrorState {
  errorType: 
    | 'EMAIL_FAILED'
    | 'LINK_EXPIRED'
    | 'DOMAIN_MISMATCH'
    | 'LIMIT_REACHED';
  
  message: string;
  
  // Fix actions
  fixActions: Array<{
    label: string;
    action: string;
  }>;
}

/**
 * 2FA Config (future-ready)
 */
export interface TwoFactorAuthConfig {
  // Status
  enabled: boolean;
  
  // Requirements
  requiredForRole: CollaboratorRole[];
  
  // Methods
  availableMethods: Array<'SMS' | 'EMAIL' | 'AUTHENTICATOR'>;
  
  // Placeholder for future
  placeholder: boolean;
}

/**
 * Collaborator Activity Summary
 */
export interface CollaboratorActivitySummary {
  collaboratorId: string;
  
  // Activity stats
  lastActiveAt?: string;
  daysInactive?: number;
  
  // Actions taken
  commentsCount: number;
  approvalsCount: number;
  documentsViewedCount: number;
  filesDownloadedCount: number;
  
  // Engagement
  engagementLevel: 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';
}

/**
 * Bulk Invite Request
 */
export interface BulkInviteRequest {
  projectId: string;
  
  // Invites
  invites: Array<{
    email: string;
    name?: string;
    role: CollaboratorRole;
    department?: string;
  }>;
  
  // Shared settings
  permissionPreset: PermissionPreset;
  personalMessage?: string;
  
  invitedBy: string;
}

/**
 * Collaborator Notification Settings
 */
export interface CollaboratorNotificationSettings {
  collaboratorId: string;
  
  // Notification preferences
  emailNotifications: {
    newComments: boolean;
    decisionsNeeded: boolean;
    projectUpdates: boolean;
    documentShared: boolean;
  };
  
  // Frequency
  frequency: 'REALTIME' | 'DAILY_DIGEST' | 'WEEKLY_DIGEST';
  
  // Mute
  muteUntil?: string;
}
