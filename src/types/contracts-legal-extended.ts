/**
 * HITRO Contracts & Legal Publishing System (Extended)
 * 
 * Extensions to base legal system:
 * - Publishing workflow with confirmation modal
 * - Signature queue management
 * - Document versioning & changelog
 * - Integration with costs & licenses
 * - Gate rules (e.g., Release blocks shooting)
 */

import { LegalDocType, DocVisibility, DocStatus } from './legal';

/**
 * Publishing Confirmation Data
 */
export interface PublishingConfirmation {
  documentId: string;
  documentTitle: string;
  documentType: LegalDocType;
  
  // Warnings
  warnings: Array<{
    type: 'SENSITIVE_DATA' | 'NOT_FINAL' | 'MISSING_SIGNATURES' | 'COST_INFO_VISIBLE';
    message: string;
    severity: 'WARNING' | 'INFO';
  }>;
  
  // Consequences
  consequences: string[];           // List of what will happen
  
  // Options
  visibilityOptions: Array<{
    value: DocVisibility;
    label: string;
    description: string;
    recommended: boolean;
  }>;
  
  permissionsOptions: Array<{
    value: 'VIEW' | 'COMMENT' | 'SIGN_REQUIRED';
    label: string;
    description: string;
  }>;
  
  // Checkboxes
  confirmationChecks: Array<{
    id: string;
    label: string;
    required: boolean;
  }>;
}

/**
 * Document Version
 */
export interface DocumentVersion {
  versionNumber: string;            // "1.0", "1.1", "2.0"
  documentId: string;
  
  // Status
  status: DocStatus;
  isCurrent: boolean;
  
  // Changes
  changesSummary: string;
  detailedChangelog?: Array<{
    section: string;
    change: string;
    reason?: string;
  }>;
  
  // Comparison
  previousVersionId?: string;
  diffAvailable: boolean;
  
  // Metadata
  createdAt: string;
  createdBy: string;
  createdByName: string;
  
  publishedAt?: string;
  publishedBy?: string;
  
  // Files
  fileUrl: string;
  fileSize: number;
}

/**
 * Signature Queue Item
 */
export interface SignatureQueueItem {
  id: string;
  documentId: string;
  documentTitle: string;
  
  // Signer
  signerId: string;
  signerName: string;
  signerEmail: string;
  signerRole: 'CLIENT_DECIDER' | 'CLIENT_FINANCE' | 'CLIENT_LEGAL' | 'TALENT' | 'VENDOR' | 'PM' | 'ADMIN';
  
  // Status
  status: 'NOT_REQUESTED' | 'REQUESTED' | 'VIEWED' | 'SIGNED' | 'DECLINED' | 'OVERDUE';
  
  // Timeline
  requestedAt?: string;
  viewedAt?: string;
  signedAt?: string;
  dueDate?: string;
  
  // Reminders
  remindersSent: number;
  lastReminderAt?: string;
  nextReminderAt?: string;
  
  // Overdue handling
  isOverdue: boolean;
  overdueBy?: number;               // Days
  
  // Actions
  availableActions: Array<{
    action: 'SEND_SIGNATURE_REQUEST' | 'RESEND' | 'SEND_REMINDER' | 'MARK_SIGNED_MANUALLY' | 'CANCEL_REQUEST';
    label: string;
    enabled: boolean;
    disabledReason?: string;
  }>;
}

/**
 * Document Gating Rule
 */
export interface DocumentGatingRule {
  ruleId: string;
  documentType: LegalDocType;
  
  // Blocks
  blocksAction: 
    | 'PROJECT_START'
    | 'SHOOTING_START'
    | 'TALENT_WORK_START'
    | 'ASSET_USAGE'
    | 'DELIVERY'
    | 'FINAL_PAYMENT';
  
  // Condition
  requiredStatus: Array<DocStatus>;
  requiresPayment: boolean;
  
  // Scope
  appliesToRoles?: string[];        // If specific to roles
  appliesToTalents?: string[];      // If specific to talents
  
  // Message
  blockMessage: string;
  clientMessage: string;            // Calm, concierge tone
  
  // Override
  canOverride: boolean;
  overrideRequiresApproval: boolean;
  overrideApprovalRole: 'PM' | 'ADMIN' | 'LEGAL_REVIEWER';
}

/**
 * Cost Integration Link
 */
export interface CostIntegrationLink {
  documentId: string;
  
  // Linked items
  linkedChangeOrders: string[];
  linkedLicensingFees: string[];
  linkedMilestones: string[];
  
  // Status
  allItemsPaid: boolean;
  totalAmount: number;
  currency: string;
  
  // Blocking
  blocksDocumentSigning: boolean;
  blockReason?: string;
}

/**
 * Auto-Suggest Missing Docs (Enhanced)
 */
export interface AutoSuggestMissingDocs {
  projectId: string;
  
  // Project context
  projectType: string;
  talentCount: number;
  distributionChannels: string[];   // ["YouTube", "TV", "Social"]
  territory: string[];               // ["Poland", "EU", "Worldwide"]
  duration: string;                  // "1 year", "perpetual"
  usesMusic: boolean;
  usesStock: boolean;
  usesAI: boolean;
  hasOnScreenTalent: boolean;
  hasVoiceOver: boolean;
  hasLocations: boolean;
  
  // Missing documents
  missingDocs: Array<{
    docType: LegalDocType;
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    
    // Reasoning
    whyNeeded: string;
    impact: string;
    requiredFrom: 'CLIENT' | 'TALENT' | 'VENDOR' | 'PM';
    
    // Template
    hasTemplate: boolean;
    templateId?: string;
    
    // Actions
    quickActions: Array<{
      action: 'ADD_FROM_TEMPLATE' | 'REQUEST_FROM_CLIENT' | 'REQUEST_FROM_TALENT' | 'GENERATE_NOW';
      label: string;
      estimatedTime: string;
    }>;
  }>;
  
  // Summary
  totalMissing: number;
  criticalMissing: number;
  blocksProjectStart: boolean;
  
  generatedAt: string;
}

/**
 * Document Changelog Entry
 */
export interface DocumentChangelogEntry {
  changeId: string;
  documentId: string;
  versionFrom: string;
  versionTo: string;
  
  // Changes
  changeType: 'CONTENT_EDIT' | 'CLAUSE_ADDED' | 'CLAUSE_REMOVED' | 'TERMS_UPDATED' | 'FORMATTING';
  section: string;
  
  // Details
  description: string;
  previousValue?: string;
  newValue?: string;
  
  // Reason
  changeReason: string;
  requestedBy?: string;
  
  // Impact
  impactLevel: 'MAJOR' | 'MINOR' | 'COSMETIC';
  requiresClientReview: boolean;
  
  changedAt: string;
  changedBy: string;
}

/**
 * Publishing Workflow State
 */
export interface PublishingWorkflowState {
  documentId: string;
  
  // Current state
  currentStep: 
    | 'DRAFT'
    | 'REVIEW_REQUIRED'
    | 'READY_TO_PUBLISH'
    | 'AWAITING_CONFIRMATION'
    | 'PUBLISHED'
    | 'ARCHIVED';
  
  // Checks before publish
  prePublishChecks: Array<{
    checkType: 'FINAL_VERSION' | 'SENSITIVE_DATA_REVIEW' | 'APPROVAL_OBTAINED' | 'COST_LINKED';
    passed: boolean;
    message: string;
    blocksPublish: boolean;
  }>;
  
  // Can publish
  canPublish: boolean;
  blockingReasons: string[];
  
  // History
  workflowHistory: Array<{
    step: string;
    enteredAt: string;
    enteredBy: string;
    notes?: string;
  }>;
}

/**
 * Signature Escalation
 */
export interface SignatureEscalation {
  queueItemId: string;
  
  // Escalation type
  escalationType: 'GENTLE_REMINDER' | 'LAST_CALL' | 'OVERDUE_ALERT' | 'CRITICAL';
  
  // Timing
  scheduledAt: string;
  sentAt?: string;
  
  // Message
  messageTemplate: string;
  messageSubject: string;
  tone: 'GENTLE' | 'URGENT' | 'FORMAL';
  
  // Actions for PM
  pmActions: Array<{
    action: 'SEND_NOW' | 'SKIP' | 'SCHEDULE_CALL' | 'ESCALATE_TO_ADMIN';
    label: string;
    description: string;
  }>;
}

/**
 * Document Diff Preview
 */
export interface DocumentDiffPreview {
  documentId: string;
  versionFrom: string;
  versionTo: string;
  
  // Changes summary
  totalChanges: number;
  additions: number;
  deletions: number;
  modifications: number;
  
  // Sections changed
  sectionsChanged: string[];
  
  // Key changes (highlighted)
  keyChanges: Array<{
    section: string;
    type: 'ADDED' | 'REMOVED' | 'MODIFIED';
    description: string;
    important: boolean;
  }>;
  
  // Full diff (if available)
  diffUrl?: string;
}

/**
 * Legal Vault View (PM/Admin)
 */
export interface LegalVaultView {
  projectId: string;
  
  // Documents by category
  categories: Array<{
    categoryName: string;
    categoryType: 'DRAFTS' | 'READY_TO_PUBLISH' | 'PUBLISHED';
    documents: Array<{
      documentId: string;
      title: string;
      type: LegalDocType;
      status: DocStatus;
      version: string;
      lastUpdated: string;
      flags: string[];              // ["Needs signatures", "Overdue"]
    }>;
    count: number;
  }>;
  
  // Auto-suggest panel
  missingDocs: AutoSuggestMissingDocs;
  
  // Signature queue
  signatureQueue: SignatureQueueItem[];
  
  // Recent activity
  recentActivity: Array<{
    action: string;
    documentTitle: string;
    performedBy: string;
    performedAt: string;
  }>;
}

/**
 * Client Legal View
 */
export interface ClientLegalView {
  projectId: string;
  
  // Published documents only
  publishedDocuments: Array<{
    documentId: string;
    title: string;
    type: string;                   // Client-friendly type name
    status: 'PUBLISHED' | 'AWAITING_YOUR_SIGNATURE' | 'SIGNED';
    publishedAt: string;
    version: string;
    
    // Actions
    canView: boolean;
    canSign: boolean;
    canDownload: boolean;
    
    // Signatures
    requiresYourSignature: boolean;
    signedBy: string[];             // Names only
    pendingSignatures: string[];    // Names only
  }>;
  
  // Summary
  totalDocuments: number;
  awaitingYourSignature: number;
  fullyCompleted: number;
  
  // Next action
  nextAction?: {
    message: string;
    ctaLabel: string;
    ctaAction: string;
  };
}

/**
 * Document Template
 */
export interface DocumentTemplate {
  templateId: string;
  name: string;
  docType: LegalDocType;
  
  // Description
  description: string;
  whenToUse: string;
  
  // Content
  templateUrl: string;
  
  // Variables
  variables: Array<{
    variableName: string;
    displayName: string;
    type: 'TEXT' | 'DATE' | 'NUMBER' | 'SELECT';
    required: boolean;
    defaultValue?: string;
    options?: string[];             // If SELECT
  }>;
  
  // Metadata
  createdAt: string;
  lastUpdated: string;
  usageCount: number;
}

/**
 * Rights & Licensing Integration
 */
export interface RightsLicensingIntegration {
  documentId: string;
  
  // Linked to Rights Vault
  linkedRightsAssets: Array<{
    assetId: string;
    assetType: 'TALENT_IMAGE' | 'TALENT_VOICE' | 'MUSIC' | 'STOCK_FOOTAGE' | 'AI_GENERATED';
    talentId?: string;
    talentName?: string;
    
    // Rights
    rightsGranted: string[];
    territory: string[];
    duration: string;
    usageTypes: string[];
    
    // Status
    releaseStatus: 'PENDING' | 'SIGNED' | 'EXPIRED';
  }>;
  
  // Compliance
  compliant: boolean;
  complianceIssues: string[];
  
  // Blocking
  blocksDelivery: boolean;
}

/**
 * Legal Compliance Gate
 */
export interface LegalComplianceGate {
  projectId: string;
  
  // Gate status
  passed: boolean;
  
  // Required documents
  requiredDocs: Array<{
    docType: LegalDocType;
    status: 'COMPLETE' | 'INCOMPLETE' | 'MISSING';
    blockingLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  }>;
  
  // Blocking actions
  blockedActions: Array<{
    action: string;
    blockedBy: string[];            // Document IDs
    canOverride: boolean;
  }>;
  
  // Next steps
  nextSteps: Array<{
    step: string;
    owner: 'CLIENT' | 'PM' | 'TALENT';
    deadline?: string;
  }>;
}
