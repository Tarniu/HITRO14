/**
 * HITRO Stakeholder Invite System
 * 
 * Universal invitation system for:
 * - Projects
 * - Reviews/Feedback
 * - Brands (My Brands)
 * - Consultations
 * 
 * Features:
 * - Role-based access control
 * - Magic links for external guests
 * - Audit trail
 * - Expiry & revocation
 */

/**
 * Access Scope Type
 */
export type AccessScopeType = 
  | 'PROJECT'
  | 'REVIEW'
  | 'BRAND'
  | 'CONSULTATION'
  | 'BILLING';

/**
 * Access Role
 */
export type AccessRole = 
  | 'VIEWER'                        // View only
  | 'COMMENTER'                     // View + comment
  | 'APPROVER'                      // View + comment + approve
  | 'EDITOR'                        // View + comment + edit
  | 'BILLING'                       // View + billing/payments
  | 'ADMIN';                        // Full access

/**
 * Role Preset
 */
export interface RolePreset {
  id: string;
  name: string;
  description: string;
  role: AccessRole;
  permissions: string[];
  icon: string;
}

/**
 * Access Scope
 */
export interface AccessScope {
  id: string;
  
  // Scope
  scopeType: AccessScopeType;
  scopeId: string;
  scopeName: string;                // e.g., project name, brand name
  
  // Organization
  orgId: string;
  orgName: string;
  
  // User or Guest
  userId?: string;                  // If registered user
  guestId?: string;                 // If external guest
  
  // Person details
  email: string;
  name: string;
  company?: string;
  
  // Access
  role: AccessRole;
  permissions: string[];
  
  // Status
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  
  // Dates
  createdAt: string;
  createdBy: string;
  createdByName: string;
  
  expiresAt?: string;               // For guests
  revokedAt?: string;
  revokedBy?: string;
  revokedReason?: string;
  
  // Activity
  lastAccessedAt?: string;
  totalAccesses: number;
  
  // Notifications
  notifyOnActivity: boolean;
}

/**
 * Guest Link
 */
export interface GuestLink {
  id: string;
  token: string;                    // URL-safe random token
  
  // Scope
  scopeType: AccessScopeType;
  scopeId: string;
  scopeName: string;
  
  // Permissions
  permissions: string[];
  canComment: boolean;
  canDownload: boolean;
  canViewBilling: boolean;
  
  // Limits
  expiresAt: string;
  maxUses?: number;                 // Optional limit
  currentUses: number;
  
  // Creator
  createdBy: string;
  createdByName: string;
  createdAt: string;
  
  // Usage
  lastUsedAt?: string;
  lastUsedBy?: string;
  
  // Status
  status: 'ACTIVE' | 'EXPIRED' | 'REVOKED' | 'MAX_USES_REACHED';
  
  // Revocation
  revokedAt?: string;
  revokedBy?: string;
}

/**
 * Audit Event
 */
export interface AccessAuditEvent {
  id: string;
  
  // Scope
  scopeType: AccessScopeType;
  scopeId: string;
  
  // Event
  eventType: 
    | 'INVITED'
    | 'ACCEPTED'
    | 'OPENED'
    | 'VIEWED'
    | 'COMMENTED'
    | 'APPROVED'
    | 'EDITED'
    | 'DOWNLOADED'
    | 'PAYMENT_VIEWED'
    | 'PAYMENT_APPROVED'
    | 'REVOKED'
    | 'EXPIRED';
  
  // Actor
  actorType: 'USER' | 'GUEST';
  actorId: string;
  actorName: string;
  actorEmail: string;
  
  // Details
  details: string;
  metadata?: any;
  
  // Technical
  ipAddress?: string;
  userAgent?: string;
  
  timestamp: string;
}

/**
 * Invitation Request
 */
export interface InvitationRequest {
  // Scope
  scopeType: AccessScopeType;
  scopeId: string;
  
  // Recipient
  email: string;
  name?: string;
  company?: string;
  
  // Access
  role: AccessRole;
  permissions?: string[];
  
  // Guest settings
  isExternalGuest: boolean;
  generateMagicLink: boolean;
  
  // Link settings (if guest)
  linkExpiresInDays?: number;       // Default: 7
  maxUses?: number;
  canComment?: boolean;
  canDownload?: boolean;
  
  // Message
  personalMessage?: string;
  
  // Notifications
  sendEmail: boolean;
  
  // Creator
  createdBy: string;
}

/**
 * Collaborator (unified view)
 */
export interface Collaborator {
  id: string;
  
  // Person
  userId?: string;
  email: string;
  name: string;
  company?: string;
  avatarUrl?: string;
  
  // Access
  role: AccessRole;
  scopeType: AccessScopeType;
  scopeId: string;
  
  // Status
  status: 'ACTIVE' | 'PENDING' | 'EXPIRED' | 'REVOKED';
  inviteStatus: 'INVITED' | 'ACCEPTED' | 'OPENED' | 'ACTIVE';
  
  // Guest info
  isGuest: boolean;
  guestLinkToken?: string;
  expiresAt?: string;
  
  // Activity
  lastAccessedAt?: string;
  totalAccesses: number;
  
  // Actions
  canRevoke: boolean;
  canEdit: boolean;
  canResend: boolean;
  
  // Dates
  invitedAt: string;
  invitedBy: string;
}

/**
 * Project Team (specific to projects)
 */
export interface ProjectTeam {
  projectId: string;
  projectName: string;
  
  // Members
  members: Collaborator[];
  
  // Stats
  totalMembers: number;
  activeMembers: number;
  guestMembers: number;
  
  // Roles breakdown
  roleBreakdown: {
    viewer: number;
    commenter: number;
    approver: number;
    editor: number;
    billing: number;
    admin: number;
  };
  
  lastUpdated: string;
}

/**
 * Brand Collaborators
 */
export interface BrandCollaborators {
  brandId: string;
  brandName: string;
  
  // Members
  collaborators: Collaborator[];
  
  // Brand-specific roles
  brandRoles: {
    brandViewer: number;            // Can view brand assets
    brandEditor: number;            // Can edit brand
    directoryAccess: number;        // Access to brand directory only
  };
  
  totalCollaborators: number;
  
  lastUpdated: string;
}

/**
 * Consultation Attendees
 */
export interface ConsultationAttendees {
  consultationId: string;
  consultationTitle: string;
  
  // Attendees
  attendees: Array<{
    id: string;
    email: string;
    name: string;
    role: 'ATTENDEE' | 'VIEWER';
    status: 'INVITED' | 'CONFIRMED' | 'DECLINED' | 'ATTENDED';
    confirmedAt?: string;
    joinedAt?: string;
  }>;
  
  totalAttendees: number;
  confirmed: number;
  declined: number;
  
  lastUpdated: string;
}

/**
 * Invite Modal Data
 */
export interface InviteModalData {
  scopeType: AccessScopeType;
  scopeId: string;
  scopeName: string;
  
  // Available roles
  availableRoles: RolePreset[];
  
  // Defaults
  defaultRole: AccessRole;
  defaultLinkExpiry: number;        // Days
  
  // Settings
  allowExternalGuests: boolean;
  allowBillingAccess: boolean;
  requireApproval: boolean;
}

/**
 * Access Revocation
 */
export interface AccessRevocation {
  accessScopeId: string;
  
  // Reason
  reason: 'USER_REQUEST' | 'SECURITY' | 'PROJECT_ENDED' | 'EXPIRED' | 'OTHER';
  note?: string;
  
  // Revoked by
  revokedBy: string;
  revokedByName: string;
  
  // Impact
  affectsOtherScopes: boolean;
  otherScopesCount?: number;
  
  // Confirmation
  confirmed: boolean;
}

/**
 * Access Log Entry
 */
export interface AccessLogEntry {
  id: string;
  
  timestamp: string;
  
  // Event
  event: string;
  eventType: AccessAuditEvent['eventType'];
  
  // Actor
  actorName: string;
  actorEmail: string;
  actorType: 'USER' | 'GUEST';
  
  // Details
  details: string;
  
  // Visibility
  visibleToClient: boolean;
}

/**
 * Collaborators Table Data
 */
export interface CollaboratorsTableData {
  scopeType: AccessScopeType;
  scopeId: string;
  
  // Collaborators
  collaborators: Collaborator[];
  
  // Filters
  filters: {
    role?: AccessRole;
    status?: 'ACTIVE' | 'PENDING' | 'EXPIRED' | 'REVOKED';
    isGuest?: boolean;
  };
  
  // Stats
  stats: {
    total: number;
    active: number;
    pending: number;
    guests: number;
  };
  
  // Actions
  canInvite: boolean;
  canRevoke: boolean;
  canViewAudit: boolean;
}

/**
 * Guest Link Card Data
 */
export interface GuestLinkCardData {
  link: GuestLink;
  
  // URL
  fullUrl: string;
  
  // Status
  isExpired: boolean;
  isRevoked: boolean;
  isMaxUsesReached: boolean;
  
  // Time
  hoursUntilExpiry: number;
  daysUntilExpiry: number;
  
  // Usage
  usagePercentage: number;          // If maxUses set
  
  // Actions
  canCopy: boolean;
  canRevoke: boolean;
  canExtend: boolean;
}
