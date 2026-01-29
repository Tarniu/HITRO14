/**
 * HITRO Brand System Upgrade
 * 
 * "Brand Directory + Brandbook Detection + Ultra-Class Communication"
 * 
 * Core upgrades:
 * - Brand Directory (centralne miejsce na assety)
 * - Intelligent Brandbook detection (no duplication)
 * - Asset Health Score (completeness tracking)
 * - Consultation upsell (natural, contextual)
 * - No-show logic (fair for both sides)
 * - Concierge communication (respect, not "premium badge")
 */

/**
 * Brand Directory
 */
export interface BrandDirectory {
  id: string;
  brandId: string;
  
  // Directory location
  url?: string;                     // Google Drive, Dropbox, Notion, Figma, Brandfolder
  type?: 
    | 'GOOGLE_DRIVE'
    | 'DROPBOX'
    | 'NOTION'
    | 'FIGMA'
    | 'BRANDFOLDER'
    | 'OTHER';
  
  // Access status
  accessStatus: 
    | 'PUBLIC'                      // Anyone with link
    | 'PRIVATE_GRANTED'             // We have access
    | 'PRIVATE_PENDING'             // Waiting for access
    | 'PRIVATE_NO_ACCESS';          // No access
  
  // Contents (checkboxes)
  contains: {
    logoSvgPng: boolean;
    fonts: boolean;
    colorsBrandTokens: boolean;
    productPhotos: boolean;
    videoMaterials: boolean;
    adExamplesInspirations: boolean;
    brandbookInDirectory: boolean;  // KEY: If true, hide Brandbook tab
  };
  
  // Metadata
  lastVerified?: string;            // Last time we checked
  lastUpdated?: string;             // Last update by client
  
  // Notes
  internalNotes?: string;           // PM notes (not visible to client)
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Brandbook (separate from Directory)
 */
export interface Brandbook {
  id: string;
  brandId: string;
  
  // Location
  url?: string;                     // Direct link
  type?: 'PDF' | 'URL' | 'FIGMA' | 'CANVA' | 'OTHER';
  
  // Status
  status: 
    | 'NONE'                        // No brandbook
    | 'IN_DIRECTORY'                // In Brand Directory
    | 'SEPARATE_LINK'               // Separate link provided
    | 'UPLOADED';                   // Uploaded file (future)
  
  // If uploaded (future)
  fileId?: string;
  fileName?: string;
  fileSize?: number;
  
  // Preview data
  title?: string;
  domain?: string;                  // Extracted from URL
  
  // Metadata
  lastVerified?: string;
  lastUpdated?: string;
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Asset Health Score
 */
export interface AssetHealthScore {
  brandId: string;
  
  // Score
  score: number;                    // 0-100
  label: 
    | 'READY'                       // 90-100
    | 'MOSTLY_READY'                // 70-89
    | 'NEEDS_WORK'                  // 40-69
    | 'INCOMPLETE';                 // 0-39
  
  // Breakdown
  breakdown: {
    directory: number;              // +40
    logo: number;                   // +15
    brandbook: number;              // +15
    fontsColors: number;            // +10
    adExamples: number;             // +10
    socialLinks: number;            // +10
  };
  
  // Missing items
  missingItems: Array<{
    item: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    impact: string;
    estimatedTime: string;          // "30 sec", "2 min"
  }>;
  
  // Recommendations
  recommendations: string[];
  
  calculatedAt: string;
}

/**
 * Brand Consultation Type
 */
export type BrandConsultationType = 
  | 'SHORT'                         // 1:30h
  | 'WORKSHOP';                     // 9h full-day

/**
 * Brand Consultation Status
 */
export type BrandConsultationStatus = 
  | 'NOT_BOOKED'                    // No consultation yet
  | 'SUGGESTED'                     // System suggests
  | 'SCHEDULED'                     // Booked, not confirmed by specialist
  | 'CONFIRMED'                     // Confirmed by specialist (irrevocable)
  | 'IN_PROGRESS'                   // Happening now
  | 'COMPLETED'                     // Done
  | 'MISSED_BY_CLIENT'              // Client no-show
  | 'MISSED_BY_SPECIALIST'          // Specialist no-show
  | 'RESCHEDULE_REQUESTED'          // One party requested reschedule
  | 'CANCELLED';                    // Cancelled

/**
 * Brand Consultation
 */
export interface BrandConsultation {
  id: string;
  brandId: string;
  
  // Type
  type: BrandConsultationType;
  duration: number;                 // Minutes
  
  // Status
  status: BrandConsultationStatus;
  
  // Scheduling
  scheduledDate?: string;
  scheduledTime?: string;
  scheduledStart?: string;          // ISO timestamp
  scheduledEnd?: string;
  
  // Participants
  clientId: string;
  specialistId?: string;
  specialistName?: string;
  specialistAvatar?: string;
  specialistRole?: string;
  
  // Meeting
  meetingLink?: string;
  meetingPlatform?: 'GOOGLE_MEET' | 'ZOOM' | 'TEAMS' | 'OTHER';
  
  // Payment
  isPaid: boolean;
  paymentStatus: 'UNPAID' | 'PAID' | 'REFUNDED' | 'RESCHEDULE_ALLOWED';
  price: number;
  currency: string;
  
  // Confirmation
  confirmedBySpecialist: boolean;
  confirmedBySpecialistAt?: string;
  confirmationIrrevocable: boolean; // True after specialist confirms
  
  // Pre-meeting
  clientQuestionsPreMeeting?: string;
  specialistNotesPreMeeting?: string;
  
  // Post-meeting
  completedAt?: string;
  specialistNotesPostMeeting?: string;
  followUpActions?: string[];
  
  // No-show handling
  noShow?: {
    detectedAt: string;
    party: 'CLIENT' | 'SPECIALIST';
    
    // Resolution
    clientConfirmed?: boolean;      // Client says it happened/didn't
    specialistConfirmed?: boolean;  // Specialist says it happened/didn't
    pmResolution?: 'HAPPENED' | 'CLIENT_NO_SHOW' | 'SPECIALIST_NO_SHOW' | 'PARTIAL';
    pmResolvedBy?: string;
    pmResolvedAt?: string;
    
    // Compensation (if specialist no-show)
    bonusMinutesGranted?: number;   // Extra 15 min gratis
    rescheduleAllowed: boolean;
    rescheduleCount: number;
  };
  
  // Reschedule
  rescheduleLimit?: number;         // Max free reschedules
  rescheduleCount: number;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
}

/**
 * Specialist Confirmation Modal Data
 */
export interface SpecialistConfirmationModalData {
  consultationId: string;
  
  // Consultation details
  brandName: string;
  clientName: string;
  type: BrandConsultationType;
  scheduledDate: string;
  scheduledTime: string;
  duration: number;
  
  // Warning
  warningMessage: string;           // "This is irrevocable..."
  
  // Requirements check
  requirementsCheck: {
    availabilitySet: boolean;
    calendarSynced: boolean;
    profileComplete: boolean;
  };
  
  // Confirmation
  requiresCheckbox: boolean;
  checkboxLabel: string;            // "I understand and confirm"
}

/**
 * No-Show Detection Prompt
 */
export interface NoShowDetectionPrompt {
  consultationId: string;
  
  // Details
  brandName: string;
  scheduledDate: string;
  scheduledTime: string;
  
  // Grace period
  gracePeriodMinutes: number;       // 10 min default
  promptTriggeredAt: string;
  
  // Question
  question: string;                 // "Did the meeting happen?"
  
  // Options
  options: Array<{
    value: 'YES' | 'NO' | 'PARTIAL';
    label: string;
    description?: string;
  }>;
  
  // For
  forRole: 'CLIENT' | 'SPECIALIST';
}

/**
 * No-Show Resolution (PM)
 */
export interface NoShowResolution {
  consultationId: string;
  
  // Conflict
  clientSays: 'YES' | 'NO' | 'PARTIAL';
  specialistSays: 'YES' | 'NO' | 'PARTIAL';
  
  // PM Decision
  pmResolution: 'HAPPENED' | 'CLIENT_NO_SHOW' | 'SPECIALIST_NO_SHOW' | 'PARTIAL';
  pmNotes?: string;
  pmResolvedBy: string;
  pmResolvedAt: string;
  
  // Actions taken
  actionsTaken: Array<{
    action: 
      | 'RESCHEDULE_OFFERED'
      | 'BONUS_MINUTES_GRANTED'
      | 'REFUND_ISSUED'
      | 'MARKED_COMPLETE'
      | 'OTHER';
    
    details?: string;
  }>;
}

/**
 * Consultation Banner State
 */
export interface ConsultationBannerState {
  brandId: string;
  
  // Display
  show: boolean;
  
  // State
  state: 
    | 'SUGGEST_UPSELL'              // Show upsell banner
    | 'SCHEDULED_PENDING'           // Scheduled, awaiting specialist confirm
    | 'SCHEDULED_CONFIRMED'         // Confirmed (show details card)
    | 'IN_PROGRESS'                 // Happening now
    | 'COMPLETED'                   // Done, hide banner
    | 'MISSED';                     // No-show, show resolution
  
  // Upsell content (if SUGGEST_UPSELL)
  upsell?: {
    headline: string;
    subheadline: string;
    
    options: Array<{
      type: BrandConsultationType;
      duration: string;             // "1:30h", "9h"
      price: number;
      currency: string;
      description: string;
      ctaLabel: string;
    }>;
  };
  
  // Scheduled content (if SCHEDULED_*)
  scheduled?: {
    type: BrandConsultationType;
    date: string;
    time: string;
    specialistName: string;
    specialistAvatar?: string;
    status: 'PENDING_CONFIRM' | 'CONFIRMED';
    
    actions: Array<{
      action: 'RESCHEDULE' | 'ADD_QUESTIONS' | 'VIEW_DETAILS';
      label: string;
    }>;
  };
  
  // Missed content (if MISSED)
  missed?: {
    party: 'CLIENT' | 'SPECIALIST';
    message: string;
    
    actions: Array<{
      action: 'RESCHEDULE' | 'CONTACT_PM';
      label: string;
    }>;
    
    compensation?: {
      bonusMinutes: number;
      message: string;
    };
  };
}

/**
 * Brand Assets Status (UI Component Data)
 */
export interface BrandAssetsStatusData {
  brandId: string;
  
  // Health
  healthScore: AssetHealthScore;
  
  // Quick stats
  directorySet: boolean;
  brandbookSet: boolean;
  logoSet: boolean;
  
  // Visual
  progressBarColor: string;
  statusIcon: string;
  
  // CTA
  primaryCTA: {
    label: string;
    action: 'COMPLETE_DIRECTORY' | 'ADD_BRANDBOOK' | 'UPLOAD_LOGO' | 'OPEN_DIRECTORY';
    estimatedTime?: string;
  };
  
  // Suggestions
  suggestions: string[];
}

/**
 * Brandbook Conditional Tab Logic
 */
export interface BrandbookConditionalTabLogic {
  brandId: string;
  
  // Show tab?
  showTab: boolean;
  
  // Reason
  reason: 
    | 'HAS_SEPARATE_LINK'           // Show: has brandbook link
    | 'IN_DIRECTORY'                // Hide: in directory
    | 'NO_BRANDBOOK';               // Hide: no brandbook at all
  
  // If IN_DIRECTORY
  directoryChip?: {
    label: string;                  // "Brandbook: In Directory"
    ctaLabel: string;               // "Open Directory"
    ctaLink: string;
  };
  
  // If NO_BRANDBOOK
  promptToAdd?: {
    message: string;
    ctaLabel: string;
    benefit: string;                // "Speeds up start..."
  };
}

/**
 * Brand Communication Tone
 */
export interface BrandCommunicationTone {
  // Terminology (avoid)
  avoid: {
    premiumBadge: true;
    vip: true;
    goldMember: true;
  };
  
  // Terminology (use)
  use: {
    conciergeSupport: string;       // "Concierge Support"
    priorityCare: string;           // "Priority Care"
    dedicatedSpecialist: string;    // "Dedicated Specialist"
    whiteGlove: string;             // "White Glove Service"
  };
  
  // Microcopy examples
  examples: {
    care: string;                   // "We'll take care of this"
    ease: string;                   // "We make this easy for you"
    takeover: string;               // "We can handle this for you"
  };
}

/**
 * Brand Edge Cases
 */
export interface BrandEdgeCase {
  caseType: 
    | 'BRAND_IN_ACTIVE_PROJECT'
    | 'DIRECTORY_ACCESS_DENIED'
    | 'DIRECTORY_LINK_CHANGED'
    | 'BRANDBOOK_LINK_BROKEN'
    | 'INCOMPLETE_DURING_PRODUCTION';
  
  // Detection
  detected: boolean;
  detectedAt?: string;
  
  // Warning
  warningMessage: string;
  impactDescription?: string;
  
  // Actions
  suggestedActions: Array<{
    action: string;
    label: string;
    risk: 'LOW' | 'MEDIUM' | 'HIGH';
  }>;
  
  // Resolution
  resolved: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
}

/**
 * Brand Directory Panel Data
 */
export interface BrandDirectoryPanelData {
  brandId: string;
  
  // Directory
  directory?: BrandDirectory;
  
  // Status
  status: 
    | 'COMPLETE'                    // All good
    | 'INCOMPLETE'                  // Missing items
    | 'NO_DIRECTORY';               // Not set up
  
  // Checklist
  checklist: Array<{
    item: string;
    checked: boolean;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
  }>;
  
  // Quick actions
  quickActions: Array<{
    action: 'OPEN' | 'COPY_LINK' | 'REQUEST_ACCESS' | 'REQUEST_COMPLETION';
    label: string;
    enabled: boolean;
  }>;
  
  // Validation
  validation: {
    linkValid: boolean;
    accessGranted: boolean;
    contentsVerified: boolean;
    lastChecked?: string;
  };
}

/**
 * My Brands List View Data
 */
export interface MyBrandsListViewData {
  brands: Array<{
    id: string;
    name: string;
    logoUrl?: string;
    
    // Asset Health (1 line)
    assetHealth: {
      label: string;                // "Complete", "Needs work", "Incomplete"
      color: string;
      icon: string;
    };
    
    // Status icons (mini)
    statusIcons: {
      directoryStatus: '✅' | '⚠️' | '❌';
      brandbookStatus: '✅' | '❌' | '📁';  // 📁 = in directory
      socialLinksStatus: '✅' | '❌';
    };
    
    // Last updated
    lastUpdated?: string;
    
    // Quick actions
    quickActions: Array<{
      action: 'OPEN' | 'COPY_DIRECTORY_LINK';
      label: string;
      icon: string;
    }>;
  }>;
  
  // Empty state
  emptyState?: {
    message: string;
    description: string;
    primaryCTA: {
      label: string;
      action: 'ADD_BRAND';
    };
    secondaryCTA?: {
      label: string;
      action: 'VIEW_EXAMPLE';
    };
  };
}

/**
 * Brand Modal/Page Tabs Config
 */
export interface BrandModalTabsConfig {
  brandId: string;
  
  // Tabs (all available)
  tabs: Array<{
    id: 'OVERVIEW' | 'DIRECTORY' | 'BRANDBOOK' | 'IDENTITY' | 'PEOPLE' | 'CONSULTATIONS';
    label: string;
    visible: boolean;               // Dynamic visibility
    badge?: string;                 // "New", "2 missing", etc.
  }>;
  
  // Default tab
  defaultTab: string;
}

/**
 * Consultation Upsell Context
 */
export interface ConsultationUpsellContext {
  brandId: string;
  
  // Trigger
  trigger: 
    | 'NO_BRANDBOOK_NO_DIRECTORY'   // Both missing
    | 'ASSETS_COMPLETE'             // All good, upsell workshop
    | 'CLIENT_BROWSING_DIRECTORY'   // Client on directory page
    | 'PROJECT_STARTING_SOON';      // Project starts < 7 days
  
  // Upsell type
  recommendationType: 'SHORT' | 'WORKSHOP' | 'DOWN_SELL_CHECKLIST';
  
  // Message
  headline: string;
  description: string;
  
  // CTA
  primaryCTA: {
    label: string;
    action: 'BOOK_SHORT' | 'BOOK_WORKSHOP' | 'DOWNLOAD_CHECKLIST';
  };
  
  secondaryCTA?: {
    label: string;
    action: 'DISMISS' | 'LEARN_MORE';
  };
}

/**
 * Access Request (for directory)
 */
export interface DirectoryAccessRequest {
  id: string;
  brandId: string;
  directoryUrl: string;
  
  // Request
  requestedBy: string;
  requestedByName: string;
  requestedAt: string;
  
  // Status
  status: 'PENDING' | 'GRANTED' | 'DENIED' | 'EXPIRED';
  
  // Pre-filled message
  prefilledMessage: string;
  
  // Response
  grantedBy?: string;
  grantedAt?: string;
  
  // Metadata
  expiresAt?: string;
}

/**
 * Brand Audit Trail
 */
export interface BrandAuditTrail {
  brandId: string;
  
  // Events
  events: Array<{
    id: string;
    event: 
      | 'BRAND_CREATED'
      | 'DIRECTORY_ADDED'
      | 'DIRECTORY_UPDATED'
      | 'BRANDBOOK_ADDED'
      | 'BRANDBOOK_UPDATED'
      | 'CONSULTATION_SCHEDULED'
      | 'CONSULTATION_COMPLETED'
      | 'USED_IN_PROJECT'
      | 'CHANGED_DURING_PROJECT';
    
    userId: string;
    userName: string;
    timestamp: string;
    
    details?: any;
    
    // If project active
    projectId?: string;
    warningIssued?: boolean;
  }>;
  
  // Summary
  totalEvents: number;
  usedInProjects: number;
  lastUsedInProject?: string;
}

/**
 * Brand Validation
 */
export interface BrandValidation {
  brandId: string;
  
  // Checks
  checks: Array<{
    check: 
      | 'DIRECTORY_URL_VALID'
      | 'DIRECTORY_ACCESS_GRANTED'
      | 'BRANDBOOK_URL_VALID'
      | 'LOGO_PRESENT'
      | 'FONTS_PRESENT'
      | 'COLORS_PRESENT';
    
    passed: boolean;
    message?: string;
    lastChecked: string;
  }>;
  
  // Overall
  overallValid: boolean;
  blockers: string[];
  warnings: string[];
  
  // Next check
  nextCheckScheduled?: string;
}

/**
 * Smart Suggestions (Brand Context)
 */
export interface BrandSmartSuggestion {
  id: string;
  brandId: string;
  
  // Type
  type: 
    | 'ADD_DIRECTORY'
    | 'ADD_BRANDBOOK'
    | 'ADD_EXAMPLES'
    | 'BOOK_CONSULTATION'
    | 'REQUEST_ACCESS'
    | 'COMPLETE_CHECKLIST';
  
  // Content
  title: string;
  description: string;
  benefit: string;                  // "Reduces revisions by 30%"
  
  // Priority
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  
  // CTA
  ctaLabel: string;
  ctaAction: string;
  estimatedTime?: string;
  
  // Dismissible
  dismissible: boolean;
  dismissed: boolean;
  dismissedAt?: string;
  
  createdAt: string;
}

/**
 * Brand Completeness Report
 */
export interface BrandCompletenessReport {
  brandId: string;
  
  // Overall
  overallScore: number;             // 0-100
  overallLabel: string;
  
  // Categories
  categories: Array<{
    category: 'DIRECTORY' | 'BRANDBOOK' | 'ASSETS' | 'IDENTITY' | 'SOCIAL';
    score: number;
    weight: number;
    
    items: Array<{
      item: string;
      present: boolean;
      priority: 'HIGH' | 'MEDIUM' | 'LOW';
    }>;
  }>;
  
  // Recommendations
  recommendations: Array<{
    recommendation: string;
    impact: 'HIGH' | 'MEDIUM' | 'LOW';
    effort: string;                 // "30 sec", "2 min"
  }>;
  
  // Generated
  generatedAt: string;
  validUntil: string;
}

/**
 * Consultation Pre-Meeting Prep
 */
export interface ConsultationPreMeetingPrep {
  consultationId: string;
  
  // Client prep
  clientPrep: {
    questionsForSpecialist?: string;
    goalsForSession?: string;
    challengesFacing?: string;
  };
  
  // Specialist prep
  specialistPrep: {
    reviewedBrand: boolean;
    reviewedDirectory: boolean;
    reviewedBrandbook: boolean;
    notesPreMeeting?: string;
    suggestedAgenda?: string[];
  };
  
  // Status
  clientPrepComplete: boolean;
  specialistPrepComplete: boolean;
  
  // Deadline
  prepDeadline?: string;            // 24h before meeting
}

/**
 * Consultation Post-Meeting Summary
 */
export interface ConsultationPostMeetingSummary {
  consultationId: string;
  
  // Specialist notes
  keyTakeaways: string[];
  recommendedActions: string[];
  assetGaps: string[];
  
  // Follow-up
  followUpNeeded: boolean;
  followUpActions: Array<{
    action: string;
    owner: 'CLIENT' | 'SPECIALIST' | 'PM';
    deadline?: string;
  }>;
  
  // Deliverables (if any)
  deliverables?: Array<{
    type: 'CHECKLIST' | 'TEMPLATE' | 'GUIDELINES' | 'RECOMMENDATIONS';
    title: string;
    fileUrl?: string;
  }>;
  
  // Rating
  clientRating?: number;            // 1-5
  clientFeedback?: string;
  
  // Created
  createdAt: string;
  sharedWithClient: boolean;
}
