/**
 * HITRO Contracts & Legal Automation
 * 
 * Complete legal document management:
 * - Visibility control (client/talent/admin)
 * - Missing documents detection
 * - Licensing fees with auto-accept
 * - Production gating by legal compliance
 * - Signature workflows
 */

/**
 * Legal Document Types
 */
export type LegalDocType = 
  | 'MASTER_SERVICE_AGREEMENT'
  | 'SOW'                           // Statement of Work
  | 'NDA'
  | 'DPA_GDPR'                      // Data Processing Agreement
  | 'BRIEF_APPROVAL'
  | 'CHANGE_ORDER_AGREEMENT'
  | 'TALENT_RELEASE'
  | 'VOICE_OVER_LICENSE'
  | 'MUSIC_LICENSE'
  | 'LOCATION_RELEASE'
  | 'PROPERTY_RELEASE'
  | 'MODEL_RELEASE'
  | 'IMAGE_RIGHTS'
  | 'WORK_FOR_HIRE'
  | 'CONSENT_GDPR'
  | 'OTHER';

/**
 * Document Visibility Control
 */
export type DocVisibility = 
  | 'PRIVATE'                       // Admin/PM only
  | 'CLIENT_VISIBLE'                // Client can see
  | 'TALENT_VISIBLE'                // Talent can see
  | 'PUBLIC';                       // All parties

/**
 * Document Status
 */
export type DocStatus = 
  | 'DRAFT'                         // Being prepared
  | 'PENDING_PUBLISH'               // Ready but not published
  | 'PUBLISHED'                     // Published to relevant parties
  | 'SIGNATURE_REQUESTED'           // Awaiting signatures
  | 'SIGNED'                        // Fully signed
  | 'EXPIRED'                       // No longer valid
  | 'REPLACED';                     // Superseded by new version

/**
 * Signature Provider
 */
export type SignatureProvider = 
  | 'NONE'                          // No signature needed
  | 'DOCUSIGN'
  | 'HELLOSIGN'
  | 'MANUAL_UPLOAD'                 // Client uploads signed PDF
  | 'SYSTEM_CHECKBOX';              // Simple checkbox acceptance

/**
 * Legal Document
 */
export interface LegalDoc {
  id: string;
  projectId: string;
  
  // Document details
  type: LegalDocType;
  title: string;
  description?: string;
  version: string;                  // e.g., "1.0", "2.1"
  
  // Ownership
  ownerId: string;                  // PM/Admin who created
  ownerName: string;
  
  // Visibility & status
  visibility: DocVisibility;
  status: DocStatus;
  
  // Signatures
  signatureRequired: boolean;
  signatureProvider: SignatureProvider;
  signedBy: Array<{
    userId: string;
    userName: string;
    role: 'CLIENT' | 'TALENT' | 'VENDOR' | 'PM' | 'ADMIN';
    signedAt: string;
    ipAddress?: string;
  }>;
  
  // Files
  attachments: Array<{
    url: string;
    filename: string;
    size: number;
    uploadedAt: string;
  }>;
  
  // Related data
  relatedFeeIds: string[];          // Licensing fees this doc covers
  requiredFor: Array<{
    type: 'MILESTONE' | 'TASK' | 'PHASE';
    id: string;
    name: string;
  }>;
  
  // Publishing
  publishedAt?: string;
  publishedBy?: string;
  publishNotes?: string;
  isFinalVersion: boolean;
  
  // Replacement
  replacedById?: string;            // New doc that replaced this
  replacesDocId?: string;           // Old doc this replaces
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}

/**
 * Performer Role (for licensing)
 */
export type PerformerRole = 
  | 'ACTOR'
  | 'VOICE_TALENT'
  | 'MODEL'
  | 'EXTRA'                         // Statysta
  | 'NARRATOR'
  | 'PRESENTER';

/**
 * Fields of Exploitation (Pola Eksploatacji)
 */
export interface FieldsOfExploitation {
  // Media channels
  media: {
    tv: boolean;
    radio: boolean;
    cinema: boolean;
    online: boolean;
    social: boolean;
    print: boolean;
    outdoor: boolean;
    events: boolean;
    internal: boolean;              // Internal company use
    pos: boolean;                   // Point of sale
  };
  
  // Usage type
  usage: {
    organic: boolean;               // Owned media
    paid: boolean;                  // Paid advertising
    sponsorship: boolean;
    broadcast: boolean;
  };
  
  // Territory
  territory: {
    local: boolean;                 // City/region
    national: boolean;              // Country
    european: boolean;              // EU
    worldwide: boolean;
    specific?: string[];            // List of countries
  };
  
  // Duration
  duration: {
    days?: number;                  // Specific days
    months?: number;                // Specific months
    years?: number;                 // Specific years
    perpetual: boolean;             // Unlimited
    endDate?: string;               // Specific end date
  };
  
  // Special rights
  special: {
    derivatives: boolean;           // Right to create derivatives
    archive: boolean;               // Archival use
    promotional: boolean;           // Behind-the-scenes, BTS
    trailers: boolean;
  };
}

/**
 * Licensing Fee Status
 */
export type LicensingFeeStatus = 
  | 'PROPOSED'                      // PM created, not sent to client
  | 'AWAITING_CLIENT_DECISION'      // Sent to client, 2-day timer
  | 'ACCEPTED'                      // Client accepted
  | 'AUTO_ACCEPTED'                 // 2 days passed, auto-accepted
  | 'DECLINED'                      // Client declined
  | 'INVOICED'                      // Invoice sent
  | 'PAID';                         // Payment received

/**
 * Licensing Fee
 */
export interface LicensingFee {
  id: string;
  projectId: string;
  
  // Performer
  performerId: string;
  performerName: string;
  performerRole: PerformerRole;
  
  // Scope
  fieldsOfExploitation: FieldsOfExploitation;
  scopeSummary: string;             // Human-readable summary
  
  // Financial
  amount: number;
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Status & decision
  status: LicensingFeeStatus;
  decisionDeadline?: string;        // 2 days from sent
  autoAcceptEnabled: boolean;       // Default: true
  
  // Client decision
  decidedAt?: string;
  decidedBy?: string;
  decisionNotes?: string;
  
  // Payment
  invoiceId?: string;
  paidAt?: string;
  
  // Gating
  blocksStartOf: Array<{
    type: 'TASK' | 'MILESTONE' | 'PHASE';
    id: string;
    name: string;
  }>;
  
  // Related docs
  relatedDocIds: string[];          // Talent release, etc.
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  sentToClientAt?: string;
}

/**
 * Project Type (for standard legal pack recommendations)
 */
export type ProjectType = 
  | 'EXPLAINER'
  | 'DOCUMENTARY'
  | 'ADVERTISEMENT'
  | 'TESTIMONIAL'
  | 'EVENT'
  | 'BRAND_VIDEO'
  | 'PRODUCT'
  | 'SOCIAL_CONTENT'
  | 'CORPORATE'
  | 'OTHER';

/**
 * Missing Document Recommendation
 */
export interface MissingDocRecommendation {
  docType: LegalDocType;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  reason: string;
  suggestedAction: string;
  blocksProduction: boolean;
  
  // Template
  templateAvailable: boolean;
  templateId?: string;
}

/**
 * Missing License Recommendation
 */
export interface MissingLicenseRecommendation {
  performerId: string;
  performerName: string;
  performerRole: PerformerRole;
  reason: string;
  suggestedScope: Partial<FieldsOfExploitation>;
  estimatedCost?: number;
  blocksProduction: boolean;
}

/**
 * Legal Risk Alert
 */
export type RiskType = 
  | 'NO_NDA'
  | 'NO_TALENT_RELEASE'
  | 'PAID_ADS_NO_LICENSE'
  | 'LOCATION_NO_RELEASE'
  | 'MUSIC_NO_LICENSE'
  | 'GDPR_NO_CONSENT'
  | 'EXPIRED_DOC'
  | 'UNSIGNED_AGREEMENT'
  | 'SCOPE_EXCEEDS_LICENSE';

export interface LegalRiskAlert {
  id: string;
  projectId: string;
  
  type: RiskType;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  
  title: string;
  description: string;
  impact: string;                   // What could go wrong
  
  // Resolution
  suggestedActions: Array<{
    action: string;
    assignTo: 'PM' | 'CLIENT' | 'TALENT';
    urgent: boolean;
  }>;
  
  // Blocking
  blocksProduction: boolean;
  blocksDelivery: boolean;
  
  // Status
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED' | 'DISMISSED';
  resolvedAt?: string;
  resolvedBy?: string;
  
  createdAt: string;
}

/**
 * Legal Checklist (Standard Pack)
 */
export interface LegalChecklist {
  projectId: string;
  projectType: ProjectType;
  
  // Required docs
  requiredDocs: Array<{
    docType: LegalDocType;
    required: boolean;
    completed: boolean;
    docId?: string;
    reason: string;
  }>;
  
  // Required licenses
  requiredLicenses: Array<{
    performerId: string;
    performerName: string;
    performerRole: PerformerRole;
    required: boolean;
    completed: boolean;
    licenseId?: string;
  }>;
  
  // Progress
  totalRequired: number;
  totalCompleted: number;
  percentComplete: number;
  
  // Status
  allCriticalComplete: boolean;
  readyForProduction: boolean;
  readyForDelivery: boolean;
  
  lastUpdated: string;
}

/**
 * Document Publishing Event (Audit Trail)
 */
export interface DocPublishEvent {
  id: string;
  docId: string;
  projectId: string;
  
  action: 'PUBLISHED' | 'UNPUBLISHED' | 'VISIBILITY_CHANGED' | 'REPLACED' | 'DELETED';
  
  // Who
  performedBy: string;
  performedByName: string;
  
  // What changed
  before?: {
    visibility: DocVisibility;
    status: DocStatus;
  };
  after?: {
    visibility: DocVisibility;
    status: DocStatus;
  };
  
  // Why
  notes?: string;
  isFinalVersion?: boolean;
  
  // When
  timestamp: string;
}

/**
 * Signature Request
 */
export interface SignatureRequest {
  id: string;
  docId: string;
  projectId: string;
  
  // Who needs to sign
  requestedFrom: {
    userId: string;
    userName: string;
    userEmail: string;
    role: 'CLIENT' | 'TALENT' | 'VENDOR';
  };
  
  // Provider
  provider: SignatureProvider;
  providerRequestId?: string;       // DocuSign envelope ID, etc.
  providerUrl?: string;             // Signing URL
  
  // Status
  status: 'SENT' | 'OPENED' | 'SIGNED' | 'DECLINED' | 'EXPIRED';
  
  // Deadlines
  sentAt: string;
  expiresAt: string;
  
  // Reminders
  remindersSent: number;
  lastReminderAt?: string;
  
  // Completion
  signedAt?: string;
  declinedAt?: string;
  declineReason?: string;
  
  // Metadata
  createdAt: string;
}

/**
 * Client Legal View Summary
 */
export interface ClientLegalSummary {
  projectId: string;
  
  // Documents accessible to client
  documentsAvailable: LegalDoc[];
  documentsCount: number;
  
  // What client needs to do
  pendingActions: Array<{
    type: 'SIGN_DOCUMENT' | 'APPROVE_LICENSING' | 'UPLOAD_DOCUMENT' | 'REVIEW_AGREEMENT';
    docId?: string;
    licenseId?: string;
    title: string;
    description: string;
    deadline?: string;
    urgent: boolean;
  }>;
  
  // Licensing fees summary
  licensingFeesTotal: number;
  licensingFeesPending: number;
  licensingFeesPaid: number;
  
  // Status
  allDocsReviewed: boolean;
  allLicensesApproved: boolean;
  readyToStart: boolean;
}

/**
 * Admin Legal Dashboard
 */
export interface AdminLegalDashboard {
  projectId: string;
  
  // All docs
  allDocs: LegalDoc[];
  
  // Checklist
  checklist: LegalChecklist;
  
  // Missing items
  missingDocs: MissingDocRecommendation[];
  missingLicenses: MissingLicenseRecommendation[];
  
  // Risks
  riskAlerts: LegalRiskAlert[];
  
  // Licensing
  allLicensingFees: LicensingFee[];
  totalLicensingCost: number;
  
  // Production gates
  productionBlocked: boolean;
  blockedBy: string[];              // List of blocker reasons
  
  // Next actions for PM
  nextActions: Array<{
    action: string;
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    deadline?: string;
  }>;
  
  lastUpdated: string;
}

/**
 * Publish Confirmation Data
 */
export interface PublishConfirmation {
  docId: string;
  docTitle: string;
  currentVisibility: DocVisibility;
  newVisibility: DocVisibility;
  
  // Consequences
  consequences: string[];
  
  // Options
  markAsFinal: boolean;
  notifyRecipients: boolean;
  
  // Message to recipients
  publishMessage?: string;
}
