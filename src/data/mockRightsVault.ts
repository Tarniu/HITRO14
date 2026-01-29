import {
  PersonLikeness,
  AssetRegistryItem,
  PublishingEligibility,
  EligibilityMatrix,
  RightsRiskAlert,
  AIUsagePolicy,
  ClientVaultSummary,
  AdminVaultDashboard
} from '../types/rights-vault';

/**
 * Mock Person Likeness Records
 */
export const mockPersonLikeness: PersonLikeness[] = [
  {
    id: 'likeness-001',
    projectId: 'project-123',
    personId: 'talent-model-1',
    personName: 'Anna Nowak',
    personEmail: 'anna@example.com',
    roleInProject: 'MODEL',
    likenessTypes: ['IMAGE'],
    releaseDocId: 'doc-003',
    releaseStatus: 'PENDING_SIGNATURE',
    usageRights: {
      media: {
        web: true,
        social: true,
        tv: false,
        cinema: false,
        events: false,
        internal: false,
        print: true,
        outdoor: false,
        radio: false,
        podcast: false
      },
      usageType: {
        organic: true,
        paidAds: true,
        sponsorship: false,
        broadcast: false
      },
      territory: {
        poland: true,
        eu: false,
        worldwide: false
      },
      duration: {
        years: 2,
        perpetual: false
      }
    },
    restrictions: {
      noPolitical: true,
      noAlcohol: true,
      noTobacco: true,
      noAdultContent: true,
      noAIVoiceCloning: true,
      noDeepfake: true,
      noPaidAds: false,
      other: []
    },
    licensingFeeId: 'fee-001',
    licensingFeePaid: false,
    blocksPublishingIfMissing: true,
    blocksShootIfMissing: true,
    aiGenerated: false,
    explicitAIConsent: false,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    addedBy: 'pm-1'
  },
  {
    id: 'likeness-002',
    projectId: 'project-123',
    personId: 'talent-voice-1',
    personName: 'Piotr Kowalski',
    roleInProject: 'VOICE_TALENT',
    likenessTypes: ['VOICE'],
    releaseDocId: 'doc-004',
    releaseStatus: 'SIGNED',
    releaseSignedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    usageRights: {
      media: {
        web: true,
        social: true,
        tv: true,
        cinema: false,
        events: false,
        internal: false,
        print: false,
        outdoor: false,
        radio: true,
        podcast: true
      },
      usageType: {
        organic: true,
        paidAds: true,
        sponsorship: true,
        broadcast: true
      },
      territory: {
        poland: false,
        eu: true,
        worldwide: false
      },
      duration: {
        years: 1,
        perpetual: false
      }
    },
    restrictions: {
      noPolitical: false,
      noAlcohol: false,
      noTobacco: false,
      noAdultContent: false,
      noAIVoiceCloning: true,
      noDeepfake: false,
      noPaidAds: false
    },
    licensingFeeId: 'fee-002',
    licensingFeePaid: true,
    blocksPublishingIfMissing: false,
    blocksShootIfMissing: false,
    aiGenerated: false,
    explicitAIConsent: false,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    addedBy: 'pm-1'
  }
];

/**
 * Mock Asset Registry
 */
export const mockAssets: AssetRegistryItem[] = [
  {
    id: 'asset-001',
    projectId: 'project-123',
    type: 'MUSIC',
    name: 'Background Music - Upbeat Corporate',
    description: 'Energetic background track for product showcase',
    source: 'LICENSED_VENDOR',
    vendor: 'Artlist',
    licenseUrl: 'https://artlist.io/license/ABC123',
    purchaseDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    usageRights: {
      media: {
        web: true,
        social: true,
        tv: false,
        cinema: false,
        events: false,
        internal: true,
        print: false,
        outdoor: false,
        radio: false,
        podcast: false
      },
      usageType: {
        organic: true,
        paidAds: false,
        sponsorship: false,
        broadcast: false
      },
      territory: {
        poland: true,
        eu: true,
        worldwide: true
      },
      duration: {
        perpetual: true
      }
    },
    attributionRequired: false,
    aiGenerated: false,
    riskFlags: ['PAID_ADS_NOT_ALLOWED'],
    status: 'AT_RISK',
    evidenceUploaded: true,
    evidenceUrl: 'https://example.com/licenses/artlist-license.pdf',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    addedBy: 'pm-1'
  },
  {
    id: 'asset-002',
    projectId: 'project-123',
    type: 'STOCK_VIDEO',
    name: 'City Skyline B-Roll',
    source: 'LICENSED_VENDOR',
    vendor: 'Pexels',
    usageRights: {
      media: {
        web: true,
        social: true,
        tv: false,
        cinema: false,
        events: false,
        internal: false,
        print: false,
        outdoor: false,
        radio: false,
        podcast: false
      },
      usageType: {
        organic: true,
        paidAds: false,
        sponsorship: false,
        broadcast: false
      },
      territory: {
        poland: true,
        eu: true,
        worldwide: true
      },
      duration: {
        perpetual: true
      }
    },
    attributionRequired: false,
    aiGenerated: false,
    riskFlags: ['MISSING_LICENSE'],
    status: 'BLOCKED',
    evidenceUploaded: false,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    addedBy: 'pm-1'
  },
  {
    id: 'asset-003',
    projectId: 'project-123',
    type: 'AI_GENERATED_IMAGE',
    name: 'Product Background - AI Generated',
    description: 'Custom background created with Midjourney',
    source: 'AI_MODEL',
    aiGenerated: true,
    aiModel: 'Midjourney v6',
    aiPrompt: 'Modern minimalist product background, soft gradient, professional',
    usageRights: {
      media: {
        web: true,
        social: true,
        tv: false,
        cinema: false,
        events: false,
        internal: true,
        print: true,
        outdoor: false,
        radio: false,
        podcast: false
      },
      usageType: {
        organic: true,
        paidAds: true,
        sponsorship: true,
        broadcast: false
      },
      territory: {
        poland: true,
        eu: true,
        worldwide: true
      },
      duration: {
        perpetual: true
      }
    },
    attributionRequired: false,
    riskFlags: [],
    status: 'OK',
    evidenceUploaded: true,
    evidenceNotes: 'Midjourney Pro subscription allows commercial use',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    addedBy: 'pm-1'
  }
];

/**
 * Mock Eligibility Matrix
 */
export const mockEligibilityMatrix: EligibilityMatrix = {
  projectId: 'project-123',
  matrix: {
    likeness: {
      organicWeb: 'AT_RISK',
      organicSocial: 'AT_RISK',
      paidAds: 'BLOCKED',
      sponsorship: 'BLOCKED',
      broadcast: 'OK'
    },
    assets: {
      organicWeb: 'AT_RISK',
      organicSocial: 'AT_RISK',
      paidAds: 'BLOCKED',
      sponsorship: 'BLOCKED',
      broadcast: 'BLOCKED'
    },
    locations: {
      organicWeb: 'OK',
      organicSocial: 'OK',
      paidAds: 'OK',
      sponsorship: 'OK',
      broadcast: 'OK'
    },
    music: {
      organicWeb: 'OK',
      organicSocial: 'OK',
      paidAds: 'BLOCKED',
      sponsorship: 'BLOCKED',
      broadcast: 'BLOCKED'
    },
    ai: {
      organicWeb: 'OK',
      organicSocial: 'OK',
      paidAds: 'OK',
      sponsorship: 'OK',
      broadcast: 'AT_RISK'
    },
    releases: {
      organicWeb: 'AT_RISK',
      organicSocial: 'AT_RISK',
      paidAds: 'BLOCKED',
      sponsorship: 'BLOCKED',
      broadcast: 'OK'
    }
  },
  lastUpdated: new Date().toISOString()
};

/**
 * Mock Publishing Eligibility
 */
export const mockPublishingEligibility: PublishingEligibility = {
  projectId: 'project-123',
  eligibleFor: {
    organicWeb: {
      eligible: true,
      blockers: [],
      warnings: ['Model release pending signature']
    },
    organicSocial: {
      eligible: true,
      blockers: [],
      warnings: ['Model release pending signature']
    },
    paidAds: {
      eligible: false,
      blockers: [
        'Model licensing fee not paid',
        'Music license does not cover paid ads',
        'Stock video license missing'
      ],
      warnings: []
    },
    sponsorship: {
      eligible: false,
      blockers: [
        'Model licensing fee not paid',
        'Music license does not cover sponsorship'
      ],
      warnings: []
    },
    broadcast: {
      eligible: true,
      blockers: [],
      warnings: ['AI usage disclosure required']
    },
    events: {
      eligible: true,
      blockers: [],
      warnings: []
    },
    internal: {
      eligible: true,
      blockers: [],
      warnings: []
    }
  },
  overallStatus: 'READY_WITH_RESTRICTIONS',
  totalBlockers: 4,
  totalWarnings: 3,
  nextActions: [
    {
      action: 'Approve model licensing fee (8,000 PLN)',
      priority: 'CRITICAL',
      assignTo: 'CLIENT',
      deadline: new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString()
    },
    {
      action: 'Upload stock video license proof',
      priority: 'CRITICAL',
      assignTo: 'PM'
    },
    {
      action: 'Follow up on model release signature',
      priority: 'HIGH',
      assignTo: 'PM'
    }
  ],
  lastCheckedAt: new Date().toISOString(),
  checkedBy: 'pm-1'
};

/**
 * Mock Rights Risk Alerts
 */
export const mockRightsRisks: RightsRiskAlert[] = [
  {
    id: 'risk-vault-001',
    projectId: 'project-123',
    type: 'LIKENESS_RISK',
    severity: 'CRITICAL',
    title: 'Model Release Not Signed',
    description: 'Anna Nowak has not signed model release form',
    impact: 'Cannot legally use model images in final content without signed release',
    relatedLikenessIds: ['likeness-001'],
    affectsChannels: ['PAID_ADS', 'SPONSORSHIP'],
    blocksProduction: false,
    blocksPublishing: true,
    suggestedActions: [
      {
        action: 'Send release form to model via email',
        assignTo: 'PM',
        estimatedTime: '2 minutes',
        urgent: true
      },
      {
        action: 'Approve licensing fee to unlock release',
        assignTo: 'CLIENT',
        estimatedTime: '5 minutes',
        urgent: true
      }
    ],
    status: 'ACTIVE',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    detectedBy: 'SYSTEM'
  },
  {
    id: 'risk-vault-002',
    projectId: 'project-123',
    type: 'ASSET_RISK',
    severity: 'CRITICAL',
    title: 'Missing Stock Video License',
    description: 'Stock video asset has no proof of licensing',
    impact: 'Cannot publish content with unlicensed stock footage',
    relatedAssetIds: ['asset-002'],
    affectsChannels: ['ORGANIC_WEB', 'ORGANIC_SOCIAL', 'PAID_ADS'],
    blocksProduction: false,
    blocksPublishing: true,
    suggestedActions: [
      {
        action: 'Upload license document or invoice',
        assignTo: 'PM',
        estimatedTime: '3 minutes',
        urgent: true
      }
    ],
    status: 'ACTIVE',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    detectedBy: 'COMPLIANCE_CHECK'
  }
];

/**
 * Mock Client Vault Summary
 */
export const mockClientVaultSummary: ClientVaultSummary = {
  projectId: 'project-123',
  complianceStatus: 'READY_WITH_RESTRICTIONS',
  complianceMessage: 'Your content is ready for organic publishing. For paid advertising, we need a few more items.',
  pendingItems: [
    {
      type: 'LICENSE_PAYMENT',
      title: 'Approve Model Licensing Fee',
      description: 'Licensing fee for Anna Nowak (8,000 PLN) enables paid advertising',
      urgent: true,
      estimatedTime: '5 minutes',
      ctaLabel: 'Approve Fee',
      ctaAction: 'approve_licensing_fee'
    },
    {
      type: 'CONSENT',
      title: 'Model Release Signature Pending',
      description: 'Waiting for Anna Nowak to sign image usage consent',
      urgent: false,
      estimatedTime: 'Handled by team',
      ctaLabel: 'View Status',
      ctaAction: 'view_release_status'
    }
  ],
  publishingScope: {
    organic: {
      ready: true,
      platforms: ['Website', 'Social Media', 'Blog']
    },
    paidAds: {
      ready: false,
      platforms: [],
      blockers: ['Model licensing fee not paid', 'Music license limited']
    },
    sponsorship: {
      ready: false,
      blockers: ['Model licensing fee not paid']
    }
  },
  peopleCount: 2,
  peopleWithConsent: 1,
  peoplePending: 1,
  assetsCount: 3,
  assetsLicensed: 2,
  assetsAtRisk: 1,
  lastUpdated: new Date().toISOString()
};

/**
 * Mock Admin Vault Dashboard
 */
export const mockAdminVaultDashboard: AdminVaultDashboard = {
  projectId: 'project-123',
  allLikeness: mockPersonLikeness,
  allAssets: mockAssets,
  eligibilityMatrix: mockEligibilityMatrix,
  publishingEligibility: mockPublishingEligibility,
  activeRisks: mockRightsRisks,
  aiUsagePolicy: {
    projectId: 'project-123',
    aiVoiceUsed: false,
    aiImageUsed: true,
    aiStockUsed: false,
    aiScriptUsed: false,
    aiMusicUsed: false,
    modelsUsed: [
      {
        type: 'IMAGE',
        modelName: 'Midjourney v6',
        vendor: 'Midjourney'
      }
    ],
    explicitConsentsObtained: true,
    deepfakeRiskAssessed: true,
    ethicalReviewCompleted: true,
    restrictions: {
      noVoiceCloning: true,
      noDeepfake: true,
      noMisleadingContent: true,
      disclosureRequired: false
    },
    clientNotified: true,
    clientApproved: true,
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  },
  complianceScore: 67,
  productionBlocked: false,
  publishingBlocked: false,
  blockers: [],
  nextActions: [
    {
      action: 'Follow up with client on licensing fee approval',
      priority: 'CRITICAL',
      assignTo: 'PM',
      deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    },
    {
      action: 'Upload stock video license proof',
      priority: 'CRITICAL',
      assignTo: 'PM'
    },
    {
      action: 'Send reminder to model for release signature',
      priority: 'HIGH',
      assignTo: 'PM'
    }
  ],
  lastUpdated: new Date().toISOString()
};
