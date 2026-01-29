/**
 * HITRO Version Lock & Release Notes System
 * 
 * Complete versioning and changelog system:
 * - Version locking (no edits after approval)
 * - Release notes (AI-generated + manual)
 * - Revision counting & billing
 * - Version comparison
 * - Superseded version detection
 */

/**
 * Version State
 */
export type VersionState = 
  | 'DRAFT'                         // Work in progress, internal
  | 'SUBMITTED'                     // Sent to client
  | 'IN_REVIEW'                     // Client reviewing
  | 'APPROVED'                      // Client approved
  | 'CHANGES_REQUESTED'             // Client requested changes
  | 'LOCKED'                        // Frozen, no more edits
  | 'SUPERSEDED';                   // Replaced by newer version

/**
 * Release Note Entry
 */
export interface ReleaseNoteEntry {
  id: string;
  versionId: string;
  projectId: string;
  
  // Version info
  versionNumber: number;
  versionLabel: string;
  previousVersionId?: string;
  
  // Summary
  summaryBullets: string[];         // 3-7 key changes
  
  // Optional sections
  highlights?: string[];            // 1-3 major improvements
  breakingChanges?: string[];       // e.g., "Changed CTA", "New voice-over"
  openItems?: string[];             // Not included in this version
  
  // What client needs to do
  clientAction?: {
    title: string;                  // e.g., "Review and approve"
    description: string;
    ctaLabel: string;
    urgent: boolean;
  };
  
  // Generation
  createdBy: 'AI' | 'TALENT' | 'PM';
  aiGenerated: boolean;
  manuallyEdited: boolean;
  
  // Visibility
  clientFacing: boolean;
  
  // Attachments
  attachments?: Array<{
    type: 'VIDEO' | 'AUDIO' | 'DOCUMENT' | 'IMAGE';
    url: string;
    filename: string;
    size: number;
  }>;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
}

/**
 * Version Lock Record
 */
export interface VersionLock {
  id: string;
  versionId: string;
  projectId: string;
  
  // Lock details
  lockedAt: string;
  lockedBy: string;
  lockedByName: string;
  lockReason: 'APPROVED' | 'MANUAL_LOCK' | 'AUTO_LOCK';
  
  // Snapshot at lock time
  snapshot: {
    fileUrl: string;
    thumbnailUrl?: string;
    duration: number;
    totalComments: number;
    resolvedComments: number;
    rejectedComments: number;
    releaseNoteId?: string;
    finalDecision?: {
      type: 'APPROVED' | 'PROCEEDED';
      madeBy: string;
      madeAt: string;
    };
  };
  
  // Current version marker
  isCurrentApproved: boolean;
  
  // Superseded info
  supersededBy?: string;            // Version ID that replaced this
  supersededAt?: string;
}

/**
 * Revision Counter
 */
export interface RevisionCounter {
  projectId: string;
  
  // Package limits
  includedRevisions: number;        // e.g., 2 rounds included
  
  // Current usage
  currentRevision: number;          // e.g., 1, 2, 3...
  versionsSubmitted: number;        // Total versions sent to client
  
  // Status
  withinLimit: boolean;
  revisionsRemaining: number;
  
  // Overflow
  additionalRevisionsUsed: number;
  additionalRevisionCost: number;   // Per revision
  
  // Billing
  changeOrderTriggered: boolean;
  changeOrderId?: string;
  
  lastUpdated: string;
}

/**
 * Version Comparison
 */
export interface VersionComparison {
  fromVersionId: string;
  toVersionId: string;
  
  fromVersion: {
    number: number;
    label: string;
    createdAt: string;
  };
  
  toVersion: {
    number: number;
    label: string;
    createdAt: string;
  };
  
  // Changes
  changes: {
    added: string[];
    removed: string[];
    modified: string[];
  };
  
  // Comments
  comments: {
    resolved: number;
    new: number;
    carried: number;                // Still open from previous
  };
  
  // Technical changes
  technical: {
    durationChange?: number;        // Seconds
    formatChange?: boolean;
    aspectRatioChange?: boolean;
  };
  
  generatedAt: string;
}

/**
 * Submission Readiness Check
 */
export interface SubmissionReadinessCheck {
  versionId: string;
  projectId: string;
  
  // Checks
  checks: Array<{
    category: 'RELEASE_NOTES' | 'EXPORT_FORMAT' | 'DISTRIBUTION' | 'RIGHTS_VAULT' | 'BRANDING';
    title: string;
    status: 'PASSED' | 'FAILED' | 'WARNING';
    message: string;
    fixAction?: string;
    fixEstimatedTime?: string;      // e.g., "30 seconds"
  }>;
  
  // Overall
  readyToSubmit: boolean;
  totalChecks: number;
  passedChecks: number;
  failedChecks: number;
  warningChecks: number;
  
  // Summary
  summary: string;
  
  performedAt: string;
}

/**
 * AI Release Notes Draft
 */
export interface AIReleaseNotesDraft {
  versionId: string;
  
  // Detected changes
  detectedChanges: Array<{
    category: 'VISUAL' | 'AUDIO' | 'COPY' | 'TIMING' | 'STRUCTURE' | 'OTHER';
    description: string;
    confidence: number;             // 0-100
  }>;
  
  // From resolved comments
  fromComments: Array<{
    commentId: string;
    category: string;
    text: string;
    resolution: string;
  }>;
  
  // Suggested bullets
  suggestedBullets: string[];
  suggestedHighlights: string[];
  
  // Client action suggestion
  suggestedClientAction: {
    title: string;
    description: string;
    ctaLabel: string;
  };
  
  generatedAt: string;
}

/**
 * Version History Item (for timeline)
 */
export interface VersionHistoryItem {
  versionId: string;
  versionNumber: number;
  versionLabel: string;
  state: VersionState;
  
  // Metrics
  commentsTotal: number;
  commentsResolved: number;
  commentsRejected: number;
  
  // Dates
  createdAt: string;
  submittedAt?: string;
  approvedAt?: string;
  lockedAt?: string;
  supersededAt?: string;
  
  // Release notes
  hasReleaseNotes: boolean;
  releaseNoteId?: string;
  
  // Lock
  isLocked: boolean;
  isCurrent: boolean;               // Current approved version
  
  // Actions available
  canView: boolean;
  canComment: boolean;
  canEdit: boolean;
  canLock: boolean;
  canCompare: boolean;
}

/**
 * Superseded Version Alert
 */
export interface SupersededVersionAlert {
  versionId: string;
  versionNumber: number;
  
  supersededBy: {
    versionId: string;
    versionNumber: number;
    versionLabel: string;
    state: VersionState;
  };
  
  message: string;
  recommendation: string;
  
  ctaLabel: string;
  ctaAction: string;
}

/**
 * Lock Confirmation Data
 */
export interface LockConfirmationData {
  versionId: string;
  versionNumber: number;
  versionLabel: string;
  
  // Impact
  impacts: Array<{
    title: string;
    description: string;
    severity: 'INFO' | 'WARNING' | 'CRITICAL';
  }>;
  
  // Stats
  openComments: number;
  unresolvedIssues: number;
  
  // Warnings
  warnings: string[];
  
  // Confirmation
  requiresCheckbox: boolean;
  checkboxText: string;
}

/**
 * Revision Overflow Alert
 */
export interface RevisionOverflowAlert {
  projectId: string;
  
  // Limits
  includedRevisions: number;
  currentRevision: number;
  
  // Status
  isOverLimit: boolean;
  revisionsOver: number;
  
  // Cost
  additionalCostPer: number;
  totalAdditionalCost: number;
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Message
  message: string;
  recommendation: string;
  
  // Change order
  changeOrderRequired: boolean;
  changeOrderDraftId?: string;
  
  // Actions
  actions: Array<{
    label: string;
    action: string;
    primary: boolean;
  }>;
}
