/**
 * HITRO Rights & Likeness Vault
 * 
 * Complete rights management system:
 * - Person likeness & voice tracking
 * - Asset registry & licensing
 * - Publishing eligibility matrix
 * - Automatic risk detection
 * - Production gating by legal compliance
 */

/**
 * Person Role in Project
 */
export type PersonRole = 
  | 'ACTOR'
  | 'VOICE_TALENT'
  | 'MODEL'
  | 'EXTRA'                         // Statysta
  | 'INTERVIEWEE'
  | 'STAFF'                         // Client staff/employees
  | 'CAMEO'
  | 'CLIENT_COLLABORATOR';          // Client's clients/partners

/**
 * Likeness Type
 */
export type LikenessType = 'IMAGE' | 'VOICE' | 'NAME' | 'SIGNATURE_STYLE';

/**
 * Usage Rights Structure
 */
export interface UsageRights {
  // Media channels
  media: {
    web: boolean;
    social: boolean;
    tv: boolean;
    cinema: boolean;
    events: boolean;
    internal: boolean;
    print: boolean;
    outdoor: boolean;
    radio: boolean;
    podcast: boolean;
  };
  
  // Usage type
  usageType: {
    organic: boolean;              // Owned media
    paidAds: boolean;              // Paid advertising
    sponsorship: boolean;          // Sponsored content
    broadcast: boolean;            // TV/Radio broadcast
  };
  
  // Territory
  territory: {
    poland: boolean;
    eu: boolean;
    worldwide: boolean;
    specific?: string[];           // List of countries
  };
  
  // Duration
  duration: {
    months?: number;               // e.g., 3, 6, 12
    years?: number;
    perpetual: boolean;
    endDate?: string;
  };
}

/**
 * Person Likeness Record
 */
export interface PersonLikeness {
  id: string;
  projectId: string;
  
  // Person
  personId: string;
  personName: string;
  personEmail?: string;
  
  // Role
  roleInProject: PersonRole;
  
  // Likeness types used
  likenessTypes: LikenessType[];
  
  // Legal documents
  releaseDocId?: string;           // Link to Contracts & Legal
  releaseStatus: 'MISSING' | 'PENDING_SIGNATURE' | 'SIGNED' | 'EXPIRED' | 'RESTRICTED';
  releaseSignedAt?: string;
  
  // Usage rights
  usageRights: UsageRights;
  
  // Restrictions
  restrictions: {
    noPolitical: boolean;
    noAlcohol: boolean;
    noTobacco: boolean;
    noAdultContent: boolean;
    noAIVoiceCloning: boolean;
    noDeepfake: boolean;
    noPaidAds: boolean;
    other?: string[];
  };
  
  // Licensing
  licensingFeeId?: string;         // Link to Payments system
  licensingFeePaid: boolean;
  
  // Gating
  blocksPublishingIfMissing: boolean;
  blocksShootIfMissing: boolean;
  
  // AI usage
  aiGenerated: boolean;            // If this is AI-generated likeness
  aiModelUsed?: string;
  explicitAIConsent: boolean;      // Required if AI used
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  addedBy: string;
}

/**
 * Asset Type
 */
export type AssetType = 
  | 'MUSIC'
  | 'SFX'
  | 'STOCK_VIDEO'
  | 'STOCK_PHOTO'
  | 'FONT'
  | 'GRAPHIC'
  | 'LOGO'
  | 'BRAND_MATERIAL'
  | 'AI_GENERATED_IMAGE'
  | 'AI_GENERATED_VOICE'
  | 'AI_GENERATED_MUSIC'
  | 'TEMPLATE'
  | 'OTHER';

/**
 * Asset Source
 */
export type AssetSource = 
  | 'CLIENT_PROVIDED'
  | 'HITRO_LIBRARY'
  | 'LICENSED_VENDOR'
  | 'CUSTOM_CREATED'
  | 'AI_MODEL'
  | 'PUBLIC_DOMAIN'
  | 'ROYALTY_FREE';

/**
 * Asset Risk Flags
 */
export type AssetRiskFlag = 
  | 'MISSING_LICENSE'
  | 'WRONG_SCOPE'
  | 'PAID_ADS_NOT_ALLOWED'
  | 'UNKNOWN_ORIGIN'
  | 'AI_RESTRICTIONS'
  | 'EXPIRED_LICENSE'
  | 'ATTRIBUTION_REQUIRED'
  | 'TERRITORY_MISMATCH'
  | 'DURATION_EXCEEDED';

/**
 * Asset Registry Item
 */
export interface AssetRegistryItem {
  id: string;
  projectId: string;
  
  // Asset details
  type: AssetType;
  name: string;
  description?: string;
  
  // Source
  source: AssetSource;
  vendor?: string;                 // e.g., "Artlist", "Epidemic Sound"
  
  // Files
  fileUrl?: string;
  thumbnailUrl?: string;
  
  // Licensing
  licenseDocId?: string;           // Link to Contracts & Legal
  licenseUrl?: string;             // External license link
  invoiceRef?: string;             // Invoice reference
  purchaseDate?: string;
  licenseExpiresAt?: string;
  
  // Usage rights
  usageRights: UsageRights;
  
  // Attribution
  attributionRequired: boolean;
  attributionText?: string;
  
  // AI info
  aiGenerated: boolean;
  aiModel?: string;
  aiPrompt?: string;
  
  // Risk assessment
  riskFlags: AssetRiskFlag[];
  status: 'OK' | 'AT_RISK' | 'BLOCKED';
  
  // Evidence
  evidenceUploaded: boolean;       // Has proof of license
  evidenceUrl?: string;
  evidenceNotes?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  addedBy: string;
}

/**
 * Publishing Channel
 */
export type PublishingChannel = 
  | 'ORGANIC_WEB'
  | 'ORGANIC_SOCIAL'
  | 'PAID_ADS'
  | 'SPONSORSHIP'
  | 'BROADCAST'
  | 'EVENTS'
  | 'INTERNAL';

/**
 * Publishing Eligibility
 */
export interface PublishingEligibility {
  projectId: string;
  
  // Eligibility by channel
  eligibleFor: {
    organicWeb: {
      eligible: boolean;
      blockers: string[];
      warnings: string[];
    };
    organicSocial: {
      eligible: boolean;
      blockers: string[];
      warnings: string[];
    };
    paidAds: {
      eligible: boolean;
      blockers: string[];
      warnings: string[];
    };
    sponsorship: {
      eligible: boolean;
      blockers: string[];
      warnings: string[];
    };
    broadcast: {
      eligible: boolean;
      blockers: string[];
      warnings: string[];
    };
    events: {
      eligible: boolean;
      blockers: string[];
      warnings: string[];
    };
    internal: {
      eligible: boolean;
      blockers: string[];
      warnings: string[];
    };
  };
  
  // Overall status
  overallStatus: 'READY' | 'READY_WITH_RESTRICTIONS' | 'BLOCKED';
  
  // Summary
  totalBlockers: number;
  totalWarnings: number;
  
  // Next actions
  nextActions: Array<{
    action: string;
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    assignTo: 'CLIENT' | 'PM' | 'TALENT';
    deadline?: string;
  }>;
  
  // Last check
  lastCheckedAt: string;
  checkedBy: string;
}

/**
 * Eligibility Matrix (for admin view)
 */
export interface EligibilityMatrix {
  projectId: string;
  
  // Matrix rows (categories) x columns (channels)
  matrix: {
    // Likeness
    likeness: {
      organicWeb: 'OK' | 'AT_RISK' | 'BLOCKED';
      organicSocial: 'OK' | 'AT_RISK' | 'BLOCKED';
      paidAds: 'OK' | 'AT_RISK' | 'BLOCKED';
      sponsorship: 'OK' | 'AT_RISK' | 'BLOCKED';
      broadcast: 'OK' | 'AT_RISK' | 'BLOCKED';
    };
    
    // Assets
    assets: {
      organicWeb: 'OK' | 'AT_RISK' | 'BLOCKED';
      organicSocial: 'OK' | 'AT_RISK' | 'BLOCKED';
      paidAds: 'OK' | 'AT_RISK' | 'BLOCKED';
      sponsorship: 'OK' | 'AT_RISK' | 'BLOCKED';
      broadcast: 'OK' | 'AT_RISK' | 'BLOCKED';
    };
    
    // Locations
    locations: {
      organicWeb: 'OK' | 'AT_RISK' | 'BLOCKED';
      organicSocial: 'OK' | 'AT_RISK' | 'BLOCKED';
      paidAds: 'OK' | 'AT_RISK' | 'BLOCKED';
      sponsorship: 'OK' | 'AT_RISK' | 'BLOCKED';
      broadcast: 'OK' | 'AT_RISK' | 'BLOCKED';
    };
    
    // Music
    music: {
      organicWeb: 'OK' | 'AT_RISK' | 'BLOCKED';
      organicSocial: 'OK' | 'AT_RISK' | 'BLOCKED';
      paidAds: 'OK' | 'AT_RISK' | 'BLOCKED';
      sponsorship: 'OK' | 'AT_RISK' | 'BLOCKED';
      broadcast: 'OK' | 'AT_RISK' | 'BLOCKED';
    };
    
    // AI
    ai: {
      organicWeb: 'OK' | 'AT_RISK' | 'BLOCKED';
      organicSocial: 'OK' | 'AT_RISK' | 'BLOCKED';
      paidAds: 'OK' | 'AT_RISK' | 'BLOCKED';
      sponsorship: 'OK' | 'AT_RISK' | 'BLOCKED';
      broadcast: 'OK' | 'AT_RISK' | 'BLOCKED';
    };
    
    // Releases
    releases: {
      organicWeb: 'OK' | 'AT_RISK' | 'BLOCKED';
      organicSocial: 'OK' | 'AT_RISK' | 'BLOCKED';
      paidAds: 'OK' | 'AT_RISK' | 'BLOCKED';
      sponsorship: 'OK' | 'AT_RISK' | 'BLOCKED';
      broadcast: 'OK' | 'AT_RISK' | 'BLOCKED';
    };
  };
  
  lastUpdated: string;
}

/**
 * Risk Alert
 */
export interface RightsRiskAlert {
  id: string;
  projectId: string;
  
  // Risk details
  type: 'LIKENESS_RISK' | 'ASSET_RISK' | 'AI_RISK' | 'LICENSE_RISK' | 'TERRITORY_RISK' | 'DURATION_RISK';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  
  title: string;
  description: string;
  impact: string;
  
  // Related entities
  relatedLikenessIds?: string[];
  relatedAssetIds?: string[];
  
  // Affects
  affectsChannels: PublishingChannel[];
  blocksProduction: boolean;
  blocksPublishing: boolean;
  
  // Resolution
  suggestedActions: Array<{
    action: string;
    assignTo: 'CLIENT' | 'PM' | 'TALENT';
    estimatedTime: string;         // e.g., "2 minutes"
    urgent: boolean;
  }>;
  
  playbook?: string;               // Link to resolution playbook
  
  // Status
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'RESOLVED' | 'DISMISSED';
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionNotes?: string;
  
  // Metadata
  createdAt: string;
  detectedBy: 'SYSTEM' | 'PM' | 'COMPLIANCE_CHECK';
}

/**
 * AI Usage Policy
 */
export interface AIUsagePolicy {
  projectId: string;
  
  // AI usage flags
  aiVoiceUsed: boolean;
  aiImageUsed: boolean;
  aiStockUsed: boolean;
  aiScriptUsed: boolean;
  aiMusicUsed: boolean;
  
  // Models used
  modelsUsed: Array<{
    type: 'VOICE' | 'IMAGE' | 'MUSIC' | 'TEXT';
    modelName: string;
    vendor: string;
  }>;
  
  // Compliance
  explicitConsentsObtained: boolean;
  deepfakeRiskAssessed: boolean;
  ethicalReviewCompleted: boolean;
  
  // Restrictions
  restrictions: {
    noVoiceCloning: boolean;
    noDeepfake: boolean;
    noMisleadingContent: boolean;
    disclosureRequired: boolean;
  };
  
  // Client messaging
  clientNotified: boolean;
  clientApproved: boolean;
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Compliance Check Result
 */
export interface ComplianceCheckResult {
  projectId: string;
  checkType: 'MANUAL' | 'AUTOMATIC' | 'SCHEDULED';
  
  // Results
  passed: boolean;
  score: number;                   // 0-100
  
  // Issues found
  criticalIssues: number;
  highIssues: number;
  mediumIssues: number;
  lowIssues: number;
  
  // Details
  issues: Array<{
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    category: 'LIKENESS' | 'ASSET' | 'AI' | 'LICENSE' | 'TERRITORY';
    description: string;
    recommendation: string;
  }>;
  
  // Publishing readiness
  readyForOrganic: boolean;
  readyForPaid: boolean;
  readyForBroadcast: boolean;
  
  // Performed
  performedAt: string;
  performedBy: string;
}

/**
 * Vault Audit Event
 */
export interface VaultAuditEvent {
  id: string;
  projectId: string;
  
  eventType: 
    | 'PERSON_ADDED'
    | 'PERSON_REMOVED'
    | 'RELEASE_SIGNED'
    | 'ASSET_ADDED'
    | 'ASSET_REMOVED'
    | 'LICENSE_UPDATED'
    | 'RISK_DETECTED'
    | 'RISK_RESOLVED'
    | 'ELIGIBILITY_CHANGED'
    | 'COMPLIANCE_CHECK';
  
  // Who
  performedBy: string;
  performedByName: string;
  
  // What
  entityType: 'LIKENESS' | 'ASSET' | 'RISK' | 'ELIGIBILITY';
  entityId: string;
  
  // Changes
  before?: any;
  after?: any;
  
  // Context
  notes?: string;
  automated: boolean;
  
  timestamp: string;
}

/**
 * Client Vault Summary (simplified view)
 */
export interface ClientVaultSummary {
  projectId: string;
  
  // Overall status
  complianceStatus: 'READY' | 'READY_WITH_RESTRICTIONS' | 'BLOCKED';
  complianceMessage: string;       // Simple explanation
  
  // What's needed
  pendingItems: Array<{
    type: 'CONSENT' | 'LICENSE_PAYMENT' | 'DOCUMENT_SIGNATURE' | 'EVIDENCE_UPLOAD';
    title: string;
    description: string;
    urgent: boolean;
    estimatedTime: string;
    ctaLabel: string;
    ctaAction: string;
  }>;
  
  // Publishing scope
  publishingScope: {
    organic: {
      ready: boolean;
      platforms: string[];
    };
    paidAds: {
      ready: boolean;
      platforms: string[];
      blockers: string[];
    };
    sponsorship: {
      ready: boolean;
      blockers: string[];
    };
  };
  
  // People
  peopleCount: number;
  peopleWithConsent: number;
  peoplePending: number;
  
  // Assets
  assetsCount: number;
  assetsLicensed: number;
  assetsAtRisk: number;
  
  lastUpdated: string;
}

/**
 * Admin Vault Dashboard
 */
export interface AdminVaultDashboard {
  projectId: string;
  
  // Complete data
  allLikeness: PersonLikeness[];
  allAssets: AssetRegistryItem[];
  
  // Eligibility
  eligibilityMatrix: EligibilityMatrix;
  publishingEligibility: PublishingEligibility;
  
  // Risks
  activeRisks: RightsRiskAlert[];
  
  // AI
  aiUsagePolicy?: AIUsagePolicy;
  
  // Compliance
  latestComplianceCheck?: ComplianceCheckResult;
  complianceScore: number;
  
  // Gating
  productionBlocked: boolean;
  publishingBlocked: boolean;
  blockers: Array<{
    category: string;
    reason: string;
    severity: 'CRITICAL' | 'HIGH';
  }>;
  
  // Next actions
  nextActions: Array<{
    action: string;
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    assignTo: 'CLIENT' | 'PM' | 'TALENT';
    deadline?: string;
  }>;
  
  lastUpdated: string;
}
