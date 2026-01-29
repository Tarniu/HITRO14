/**
 * HITRO Order Wizard Draft & Recovery System
 * 
 * Problem: Użytkownik jest na kroku 14/20, klika X lub odświeża stronę → TRACI WSZYSTKO
 * 
 * Solution:
 * - Auto-save co 3 sekundy do localStorage
 * - Warning przed zamknięciem ("Masz niezakończone zamówienie")
 * - Draft recovery banner ("Wróć do procesu")
 * - Draft manager (lista wszystkich drafts)
 * - Expire po 30 dniach
 */

/**
 * Order Wizard Draft (saved state)
 */
export interface OrderWizardDraft {
  id: string;                       // draft-{timestamp}-{random}
  
  // Metadata
  userId: string;
  userName: string;
  
  createdAt: string;
  lastSavedAt: string;
  expiresAt: string;                // 30 days from creation
  bookingsExpiresAt?: string;       // When talent bookings expire (10 min after exit from wizard)
  bookingExtensionsUsed?: number;   // How many times user extended booking timer (max 2)
  
  // Progress
  currentStep: number;
  totalSteps: number;
  progressPercentage: number;       // 0-100
  
  // Wizard state (entire form data)
  wizardState: {
    // Step 1-2: Package selection
    selectedPackageId?: string;
    selectedPackageName?: string;
    selectedPackagePrice?: number;
    
    // Step 3: Project type
    projectType?: 'brand_video' | 'product_showcase' | 'tutorial' | 'event_coverage' | 'other';
    projectTypeOther?: string;
    
    // Step 4: Project details
    projectName?: string;
    projectDescription?: string;
    
    // Step 5: Brand selection
    selectedBrandId?: string;
    selectedBrandName?: string;
    newBrandData?: {
      name: string;
      industry: string;
      description?: string;
    };
    
    // Step 6: Location
    selectedLocationId?: string;
    selectedLocationName?: string;
    newLocationData?: {
      name: string;
      address: string;
      type: string;
    };
    
    // Step 7: Talent preferences
    talentPreferences?: {
      gender?: 'male' | 'female' | 'any';
      ageRange?: string;
      ethnicity?: string;
      specialRequirements?: string;
    };
    
    // Step 8: Video length & style
    videoLength?: number;            // Seconds
    videoStyle?: 'cinematic' | 'casual' | 'corporate' | 'energetic' | 'minimal';
    
    // Step 9: Delivery date
    deliveryDate?: string;
    startDate?: string;
    isRush?: boolean;
    rushDecision?: any;              // RushDecision from rush-auto-proposals
    
    // Step 10: Budget
    budget?: number;
    currency?: string;
    budgetFlexibility?: 'strict' | 'flexible' | 'very_flexible';
    
    // Step 11: Brief / Script
    hasBrief?: boolean;
    briefText?: string;
    briefFileUrl?: string;
    needsBriefHelp?: boolean;
    
    // Step 12: Assets
    hasAssets?: boolean;
    assetUrls?: string[];
    assetsDescription?: string;
    needsAssetsHelp?: boolean;
    
    // Step 13: References
    referenceUrls?: string[];
    referenceNotes?: string;
    
    // Step 14: Special requests
    specialRequests?: string;
    
    // Step 15: Team members
    teamMembers?: Array<{
      email: string;
      role: string;
      permissions?: string[];
    }>;
    
    // Step 16: Approval workflow
    approvalWorkflow?: {
      enabled: boolean;
      approvers?: string[];
      levels?: number;
    };
    
    // Step 17: Payment
    paymentMethod?: 'card' | 'invoice' | 'po';
    billingEmail?: string;
    poNumber?: string;
    
    // Step 18: Legal
    legalAgreements?: {
      termsAccepted: boolean;
      nda: boolean;
      rightsTransfer: boolean;
    };
    
    // Step 19: Notifications
    notificationPreferences?: {
      email: boolean;
      sms: boolean;
      slack?: boolean;
    };
    
    // Step 20: Review & confirm
    reviewedAt?: string;
    
    // Policy Template (Surcharges & Costs)
    projectPolicyTemplate?: 'employment' | 'b2b' | 'custom'; // Project-level policy template
    projectPolicyTemplateReason?: string; // Reason for custom template (audit trail)
    
    // Additional metadata
    customFields?: Record<string, any>;
  };
  
  // Preview data (for UI display)
  preview: {
    packageName: string;
    deliveryDate?: string;
    budget?: number;
    currency?: string;
    stepLabel: string;             // "Delivery Date & Timeline"
  };
  
  // Status
  status: 
    | 'IN_PROGRESS'                 // Active draft
    | 'ABANDONED'                   // User closed without saving
    | 'COMPLETED'                   // Converted to order
    | 'EXPIRED';                    // Older than 30 days
  
  // Version (for schema changes)
  version: number;                  // Current: 1
}

/**
 * Draft Auto-Save Config
 */
export interface DraftAutoSaveConfig {
  enabled: boolean;
  intervalMs: number;               // Default: 3000 (3 seconds)
  storageKey: string;               // 'hitro_order_wizard_drafts'
  maxDraftsPerUser: number;         // Default: 5
  expirationDays: number;           // Default: 30
  existingDraftId?: string;         // For recovery - continue saving to existing draft
}

/**
 * Draft Recovery Result
 */
export interface DraftRecoveryResult {
  hasDraft: boolean;
  draft?: OrderWizardDraft;
  
  // Actions
  canRecover: boolean;
  recoveryMessage?: string;
  
  // Multiple drafts
  multipleDrafts?: boolean;
  draftCount?: number;
}

/**
 * Draft Save Result
 */
export interface DraftSaveResult {
  success: boolean;
  draftId?: string;
  savedAt?: string;
  error?: string;
}

/**
 * Exit Warning State
 */
export interface ExitWarningState {
  show: boolean;
  
  // Reason
  reason: 
    | 'CLOSE_BUTTON'                // User clicked X
    | 'BACK_BUTTON'                 // Browser back
    | 'REFRESH'                     // Page refresh
    | 'NAVIGATION';                 // Navigate to other page
  
  // Current state
  currentStep: number;
  totalSteps: number;
  progressPercentage: number;
  
  // Data
  hasUnsavedChanges: boolean;
  lastSavedAt?: string;
  
  // Actions
  actions: Array<{
    action: 'SAVE_AND_EXIT' | 'EXIT_WITHOUT_SAVING' | 'CONTINUE_EDITING';
    label: string;
    description?: string;
    recommended?: boolean;
  }>;
}

/**
 * Draft Recovery Banner Data
 */
export interface DraftRecoveryBannerData {
  show: boolean;
  
  // Draft info
  draft: OrderWizardDraft;
  
  // Display
  message: string;                  // "Masz niezakończone zamówienie z 15 stycznia"
  details: string;                  // "Krok 14/20: Delivery Date & Timeline"
  
  // Time
  timeAgo: string;                  // "2 godziny temu"
  expiresIn: string;                // "Wygasa za 29 dni"
  
  // Actions
  actions: Array<{
    action: 'RESUME' | 'DELETE' | 'VIEW_ALL';
    label: string;
    primary?: boolean;
  }>;
}

/**
 * Draft Manager Data (list all drafts)
 */
export interface DraftManagerData {
  drafts: OrderWizardDraft[];
  
  // Filters
  filters: {
    status?: 'IN_PROGRESS' | 'ABANDONED' | 'COMPLETED' | 'EXPIRED';
    dateRange?: {
      from: string;
      to: string;
    };
  };
  
  // Actions
  bulkActions: Array<{
    action: 'DELETE_ALL' | 'DELETE_EXPIRED' | 'EXPORT';
    label: string;
  }>;
}

/**
 * Draft Card Data (single draft in list)
 */
export interface DraftCardData {
  draft: OrderWizardDraft;
  
  // Display
  title: string;                    // "Brand Video - Nike Campaign"
  subtitle: string;                 // "14/20 kroków (70%)"
  
  // Visual
  progressColor: string;            // Green > 80%, Yellow 50-80%, Red < 50%
  
  // Meta
  createdAt: string;
  lastSavedAt: string;
  expiresIn: string;
  
  // Actions
  actions: Array<{
    action: 'RESUME' | 'DUPLICATE' | 'DELETE' | 'EXPORT';
    label: string;
    icon: string;
  }>;
  
  // Status badge
  statusBadge: {
    label: string;
    color: string;
  };
}

/**
 * Draft Storage Service Interface
 */
export interface DraftStorageService {
  // Save
  saveDraft(draft: OrderWizardDraft): Promise<DraftSaveResult>;
  
  // Load
  loadDraft(draftId: string): Promise<OrderWizardDraft | null>;
  loadAllDrafts(userId: string): Promise<OrderWizardDraft[]>;
  loadLatestDraft(userId: string): Promise<OrderWizardDraft | null>;
  
  // Delete
  deleteDraft(draftId: string): Promise<boolean>;
  deleteAllDrafts(userId: string): Promise<number>;        // Returns count deleted
  deleteExpiredDrafts(): Promise<number>;
  
  // Update
  updateDraftStatus(draftId: string, status: OrderWizardDraft['status']): Promise<boolean>;
  
  // Cleanup
  cleanupOldDrafts(): Promise<number>;
}

/**
 * Auto-Save Hook State
 */
export interface AutoSaveHookState {
  // Status
  isSaving: boolean;
  lastSavedAt?: string;
  error?: string;
  
  // Draft
  currentDraftId?: string;
  
  // Methods
  forceSave: () => Promise<void>;
  clearDraft: () => Promise<void>;
  
  // Indicator
  saveIndicator: {
    show: boolean;
    message: string;               // "Saving...", "Saved", "Error"
    icon: string;
    color: string;
  };
}

/**
 * Resume Draft Action
 */
export interface ResumeDraftAction {
  draftId: string;
  
  // Restore state
  restoreState: {
    currentStep: number;
    wizardState: OrderWizardDraft['wizardState'];
  };
  
  // UI feedback
  message: string;                  // "Przywrócono postęp z 15 stycznia"
  
  // Analytics
  resumedAt: string;
  timeSinceLastEdit: number;        // Seconds
}

/**
 * Draft Conflict Resolution (multiple tabs open)
 */
export interface DraftConflictResolution {
  hasConflict: boolean;
  
  // Conflicting versions
  localVersion: OrderWizardDraft;
  remoteVersion: OrderWizardDraft;
  
  // Comparison
  differences: Array<{
    field: string;
    localValue: any;
    remoteValue: any;
    lastModified: {
      local: string;
      remote: string;
    };
  }>;
  
  // Resolution
  resolution: 
    | 'USE_LOCAL'                   // Use local version
    | 'USE_REMOTE'                  // Use remote version (newer)
    | 'MERGE'                       // Merge both (advanced)
    | 'ASK_USER';                   // Show conflict modal
  
  // Recommended
  recommended: 'LOCAL' | 'REMOTE';
}

/**
 * Draft Export Format
 */
export interface DraftExportFormat {
  // Export type
  format: 'JSON' | 'CSV' | 'PDF';
  
  // Data
  draft: OrderWizardDraft;
  
  // Metadata
  exportedAt: string;
  exportedBy: string;
  
  // File info
  fileName: string;
  fileSize?: number;
}

/**
 * Draft Analytics Event
 */
export interface DraftAnalyticsEvent {
  eventType: 
    | 'DRAFT_CREATED'
    | 'DRAFT_SAVED'
    | 'DRAFT_RESUMED'
    | 'DRAFT_ABANDONED'
    | 'DRAFT_COMPLETED'
    | 'DRAFT_DELETED'
    | 'DRAFT_EXPIRED';
  
  // Context
  draftId: string;
  userId: string;
  
  // Data
  data: {
    currentStep?: number;
    progressPercentage?: number;
    timeSinceCreation?: number;     // Seconds
    timeSinceLastEdit?: number;     // Seconds
    completionRate?: number;        // 0-100
  };
  
  // Timestamp
  timestamp: string;
}

/**
 * Step Validation State (before allowing save)
 */
export interface StepValidationState {
  step: number;
  
  // Validation
  isValid: boolean;
  errors: Array<{
    field: string;
    message: string;
  }>;
  warnings: Array<{
    field: string;
    message: string;
  }>;
  
  // Can save?
  canSaveDraft: boolean;            // Always true (even if invalid)
  canProceed: boolean;              // False if invalid
}

/**
 * Draft Sharing (advanced feature)
 */
export interface DraftSharing {
  draftId: string;
  
  // Sharing
  isShared: boolean;
  sharedWith: Array<{
    userId: string;
    userName: string;
    email: string;
    role: 'VIEWER' | 'EDITOR';
    sharedAt: string;
  }>;
  
  // Link sharing
  shareLink?: string;
  shareLinkExpires?: string;
  
  // Permissions
  allowEdit: boolean;
  allowComment: boolean;
}

/**
 * Draft Template (save draft as template)
 */
export interface DraftTemplate {
  id: string;
  
  // Template info
  name: string;
  description?: string;
  
  // Based on draft
  basedOnDraftId: string;
  
  // Template data (sanitized, no personal info)
  templateState: Partial<OrderWizardDraft['wizardState']>;
  
  // Usage
  useCount: number;
  lastUsedAt?: string;
  
  // Visibility
  isPublic: boolean;
  createdBy: string;
  createdAt: string;
}

/**
 * Draft Recovery Options
 */
export interface DraftRecoveryOptions {
  // Auto-resume
  autoResume: boolean;              // Automatically resume last draft on wizard open
  
  // Show banner
  showBanner: boolean;
  bannerDelay: number;              // ms to wait before showing
  
  // Prompt
  promptBeforeResume: boolean;      // Ask user before resuming
  
  // Cleanup
  cleanupOnComplete: boolean;       // Delete draft after order created
  cleanupOnExpire: boolean;         // Delete expired drafts automatically
}

/**
 * Draft Notification Preferences
 */
export interface DraftNotificationPreferences {
  // Notifications
  notifyOnSave: boolean;            // Show "Draft saved" toast
  notifyOnError: boolean;           // Show error toast
  notifyOnExpiringSoon: boolean;    // Email when draft expires in 3 days
  
  // Reminder
  sendReminder: boolean;            // Email reminder for abandoned drafts
  reminderAfterDays: number;        // Default: 7 days
}

/**
 * Wizard Step Metadata (for draft preview)
 */
export interface WizardStepMetadata {
  step: number;
  label: string;
  icon: string;
  category: 'SETUP' | 'DETAILS' | 'CUSTOMIZATION' | 'REVIEW';
  estimatedTime: number;            // Minutes
  isOptional: boolean;
  dependencies?: number[];          // Steps that must be completed first
}

/**
 * Draft Restore Validation
 */
export interface DraftRestoreValidation {
  canRestore: boolean;
  
  // Checks
  checks: Array<{
    check: 
      | 'VERSION_COMPATIBLE'
      | 'NOT_EXPIRED'
      | 'USER_MATCH'
      | 'DATA_VALID'
      | 'SCHEMA_VALID';
    
    passed: boolean;
    message?: string;
  }>;
  
  // Warnings
  warnings: string[];
  
  // Migration needed?
  needsMigration: boolean;
  migrationSteps?: string[];
}

/**
 * Draft Auto-Save Indicator Props
 */
export interface DraftAutoSaveIndicatorProps {
  state: AutoSaveHookState;
  
  // Position
  position: 'TOP_RIGHT' | 'BOTTOM_RIGHT' | 'TOP_LEFT' | 'BOTTOM_LEFT';
  
  // Style
  variant: 'COMPACT' | 'DETAILED';
  
  // Show conditions
  showOnSaving: boolean;
  showOnSaved: boolean;
  showOnError: boolean;
  
  // Auto-hide
  autoHideAfter?: number;           // ms (default: 2000)
}

/**
 * Exit Warning Modal Props
 */
export interface ExitWarningModalProps {
  show: boolean;
  state: ExitWarningState;
  
  // Callbacks
  onSaveAndExit: () => void;
  onExitWithoutSaving: () => void;
  onContinueEditing: () => void;
  
  // Style
  variant: 'GENTLE' | 'URGENT';     // Gentle for early steps, urgent for late steps
}

/**
 * Draft Recovery Banner Props
 */
export interface DraftRecoveryBannerProps {
  data: DraftRecoveryBannerData;
  
  // Callbacks
  onResume: (draftId: string) => void;
  onDelete: (draftId: string) => void;
  onViewAll: () => void;
  onDismiss: () => void;
  
  // Position
  position: 'TOP' | 'BOTTOM' | 'FLOATING';
  
  // Auto-dismiss
  autoDismissAfter?: number;        // ms
}

/**
 * Draft Manager Panel Props
 */
export interface DraftManagerPanelProps {
  data: DraftManagerData;
  
  // Callbacks
  onResumeDraft: (draftId: string) => void;
  onDeleteDraft: (draftId: string) => void;
  onDuplicateDraft: (draftId: string) => void;
  onExportDraft: (draftId: string, format: 'JSON' | 'CSV' | 'PDF') => void;
  onBulkAction: (action: string, draftIds: string[]) => void;
  
  // View
  viewMode: 'GRID' | 'LIST' | 'TABLE';
}