import {
  LegalDoc,
  LicensingFee,
  LegalChecklist,
  MissingDocRecommendation,
  MissingLicenseRecommendation,
  LegalRiskAlert,
  ClientLegalSummary,
  AdminLegalDashboard
} from '../types/legal';

/**
 * Mock Legal Documents
 */
export const mockLegalDocs: LegalDoc[] = [
  {
    id: 'doc-001',
    projectId: 'project-123',
    type: 'MASTER_SERVICE_AGREEMENT',
    title: 'Master Service Agreement - Fashion Editorial',
    description: 'Main agreement covering scope, timeline, and deliverables',
    version: '2.0',
    ownerId: 'pm-1',
    ownerName: 'Sarah PM',
    visibility: 'CLIENT_VISIBLE',
    status: 'SIGNED',
    signatureRequired: true,
    signatureProvider: 'DOCUSIGN',
    signedBy: [
      {
        userId: 'client-1',
        userName: 'Jane Kowalski',
        role: 'CLIENT',
        signedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        ipAddress: '192.168.1.1'
      },
      {
        userId: 'pm-1',
        userName: 'Sarah PM',
        role: 'PM',
        signedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    attachments: [
      {
        url: 'https://example.com/docs/msa-fashion-editorial.pdf',
        filename: 'MSA_Fashion_Editorial_v2.0.pdf',
        size: 245678,
        uploadedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    relatedFeeIds: [],
    requiredFor: [
      {
        type: 'PHASE',
        id: 'phase-001',
        name: 'Project Start'
      }
    ],
    publishedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    publishedBy: 'pm-1',
    publishNotes: 'Final version approved by legal',
    isFinalVersion: true,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'doc-002',
    projectId: 'project-123',
    type: 'NDA',
    title: 'Non-Disclosure Agreement',
    description: 'Confidentiality agreement for brand materials and strategy',
    version: '1.0',
    ownerId: 'pm-1',
    ownerName: 'Sarah PM',
    visibility: 'CLIENT_VISIBLE',
    status: 'SIGNATURE_REQUESTED',
    signatureRequired: true,
    signatureProvider: 'HELLOSIGN',
    signedBy: [],
    attachments: [
      {
        url: 'https://example.com/docs/nda.pdf',
        filename: 'NDA_v1.0.pdf',
        size: 123456,
        uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    relatedFeeIds: [],
    requiredFor: [
      {
        type: 'PHASE',
        id: 'phase-001',
        name: 'Project Start'
      }
    ],
    publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    publishedBy: 'pm-1',
    isFinalVersion: true,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'doc-003',
    projectId: 'project-123',
    type: 'MODEL_RELEASE',
    title: 'Model Release - Main Talent',
    version: '1.0',
    ownerId: 'pm-1',
    ownerName: 'Sarah PM',
    visibility: 'PRIVATE',
    status: 'DRAFT',
    signatureRequired: true,
    signatureProvider: 'MANUAL_UPLOAD',
    signedBy: [],
    attachments: [],
    relatedFeeIds: ['fee-001'],
    requiredFor: [
      {
        type: 'MILESTONE',
        id: 'milestone-shoot',
        name: 'Shoot Day'
      }
    ],
    isFinalVersion: false,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

/**
 * Mock Licensing Fees
 */
export const mockLicensingFees: LicensingFee[] = [
  {
    id: 'fee-001',
    projectId: 'project-123',
    performerId: 'talent-model-1',
    performerName: 'Anna Nowak',
    performerRole: 'MODEL',
    fieldsOfExploitation: {
      media: {
        tv: false,
        radio: false,
        cinema: false,
        online: true,
        social: true,
        print: true,
        outdoor: false,
        events: false,
        internal: false,
        pos: false
      },
      usage: {
        organic: true,
        paid: true,
        sponsorship: false,
        broadcast: false
      },
      territory: {
        local: false,
        national: true,
        european: false,
        worldwide: false
      },
      duration: {
        years: 2,
        perpetual: false
      },
      special: {
        derivatives: false,
        archive: true,
        promotional: true,
        trailers: false
      }
    },
    scopeSummary: 'Online + Social + Print (paid ads allowed), Poland, 2 years',
    amount: 8000,
    currency: 'PLN',
    status: 'AWAITING_CLIENT_DECISION',
    decisionDeadline: new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString(),
    autoAcceptEnabled: true,
    blocksStartOf: [
      {
        type: 'MILESTONE',
        id: 'milestone-shoot',
        name: 'Shoot Day'
      }
    ],
    relatedDocIds: ['doc-003'],
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    sentToClientAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'fee-002',
    projectId: 'project-123',
    performerId: 'talent-voice-1',
    performerName: 'Piotr Kowalski',
    performerRole: 'VOICE_TALENT',
    fieldsOfExploitation: {
      media: {
        tv: true,
        radio: true,
        cinema: false,
        online: true,
        social: true,
        print: false,
        outdoor: false,
        events: false,
        internal: false,
        pos: false
      },
      usage: {
        organic: true,
        paid: true,
        sponsorship: true,
        broadcast: true
      },
      territory: {
        local: false,
        national: false,
        european: true,
        worldwide: false
      },
      duration: {
        years: 1,
        perpetual: false
      },
      special: {
        derivatives: false,
        archive: false,
        promotional: false,
        trailers: false
      }
    },
    scopeSummary: 'TV + Radio + Online (broadcast + paid), Europe, 1 year',
    amount: 12000,
    currency: 'PLN',
    status: 'PAID',
    autoAcceptEnabled: true,
    blocksStartOf: [],
    relatedDocIds: [],
    decidedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    decidedBy: 'client-1',
    paidAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    sentToClientAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  }
];

/**
 * Mock Legal Checklist
 */
export const mockLegalChecklist: LegalChecklist = {
  projectId: 'project-123',
  projectType: 'ADVERTISEMENT',
  requiredDocs: [
    {
      docType: 'MASTER_SERVICE_AGREEMENT',
      required: true,
      completed: true,
      docId: 'doc-001',
      reason: 'Main agreement covering project scope'
    },
    {
      docType: 'NDA',
      required: true,
      completed: false,
      reason: 'Required for brand confidentiality'
    },
    {
      docType: 'MODEL_RELEASE',
      required: true,
      completed: false,
      reason: 'Required for model appearance in ads'
    },
    {
      docType: 'DPA_GDPR',
      required: true,
      completed: false,
      reason: 'Required for personal data processing'
    }
  ],
  requiredLicenses: [
    {
      performerId: 'talent-model-1',
      performerName: 'Anna Nowak',
      performerRole: 'MODEL',
      required: true,
      completed: false,
      reason: 'Image rights for paid advertising'
    },
    {
      performerId: 'talent-voice-1',
      performerName: 'Piotr Kowalski',
      performerRole: 'VOICE_TALENT',
      required: true,
      completed: true,
      licenseId: 'fee-002'
    }
  ],
  totalRequired: 6,
  totalCompleted: 2,
  percentComplete: 33,
  allCriticalComplete: false,
  readyForProduction: false,
  readyForDelivery: false,
  lastUpdated: new Date().toISOString()
};

/**
 * Mock Missing Document Recommendations
 */
export const mockMissingDocs: MissingDocRecommendation[] = [
  {
    docType: 'DPA_GDPR',
    priority: 'CRITICAL',
    reason: 'Project involves personal data processing (model images, client data)',
    suggestedAction: 'Upload signed GDPR Data Processing Agreement before shoot',
    blocksProduction: true,
    templateAvailable: true,
    templateId: 'template-dpa-001'
  },
  {
    docType: 'MODEL_RELEASE',
    priority: 'CRITICAL',
    reason: 'Model appearance in commercial advertisement requires release',
    suggestedAction: 'Obtain signed model release with usage scope',
    blocksProduction: true,
    templateAvailable: true,
    templateId: 'template-release-001'
  },
  {
    docType: 'MUSIC_LICENSE',
    priority: 'HIGH',
    reason: 'Background music rights needed for commercial use',
    suggestedAction: 'Secure music license or use royalty-free alternatives',
    blocksProduction: false,
    templateAvailable: false
  }
];

/**
 * Mock Missing License Recommendations
 */
export const mockMissingLicenses: MissingLicenseRecommendation[] = [
  {
    performerId: 'talent-model-1',
    performerName: 'Anna Nowak',
    performerRole: 'MODEL',
    reason: 'Model licensing fee not yet paid - blocks shoot day',
    suggestedScope: {
      media: {
        tv: false,
        radio: false,
        cinema: false,
        online: true,
        social: true,
        print: true,
        outdoor: false,
        events: false,
        internal: false,
        pos: false
      },
      usage: {
        organic: true,
        paid: true,
        sponsorship: false,
        broadcast: false
      },
      territory: {
        local: false,
        national: true,
        european: false,
        worldwide: false
      },
      duration: {
        years: 2,
        perpetual: false
      }
    },
    estimatedCost: 8000,
    blocksProduction: true
  }
];

/**
 * Mock Legal Risk Alerts
 */
export const mockLegalRiskAlerts: LegalRiskAlert[] = [
  {
    id: 'risk-001',
    projectId: 'project-123',
    type: 'NO_TALENT_RELEASE',
    severity: 'CRITICAL',
    title: 'Missing Model Release',
    description: 'Model Anna Nowak does not have a signed release form',
    impact: 'Cannot legally use model images in advertisements without release',
    suggestedActions: [
      {
        action: 'Obtain signed model release before shoot',
        assignTo: 'PM',
        urgent: true
      },
      {
        action: 'Approve licensing fee (8,000 PLN)',
        assignTo: 'CLIENT',
        urgent: true
      }
    ],
    blocksProduction: true,
    blocksDelivery: false,
    status: 'ACTIVE',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'risk-002',
    projectId: 'project-123',
    type: 'PAID_ADS_NO_LICENSE',
    severity: 'HIGH',
    title: 'Paid Ads Without Extended License',
    description: 'Client wants paid advertising but model license pending approval',
    impact: 'Cannot run paid ads without proper licensing in place',
    suggestedActions: [
      {
        action: 'Client to approve licensing fees within 36h',
        assignTo: 'CLIENT',
        urgent: true
      },
      {
        action: 'If declined, revise scope to organic-only',
        assignTo: 'PM',
        urgent: false
      }
    ],
    blocksProduction: false,
    blocksDelivery: true,
    status: 'ACTIVE',
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
  }
];

/**
 * Mock Client Legal Summary
 */
export const mockClientLegalSummary: ClientLegalSummary = {
  projectId: 'project-123',
  documentsAvailable: mockLegalDocs.filter(d => d.visibility === 'CLIENT_VISIBLE'),
  documentsCount: 2,
  pendingActions: [
    {
      type: 'SIGN_DOCUMENT',
      docId: 'doc-002',
      title: 'Sign Non-Disclosure Agreement',
      description: 'Your signature is required to proceed with brand materials',
      urgent: true
    },
    {
      type: 'APPROVE_LICENSING',
      licenseId: 'fee-001',
      title: 'Approve Licensing Fees',
      description: 'Model licensing fee (8,000 PLN) awaiting your decision',
      deadline: new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString(),
      urgent: true
    }
  ],
  licensingFeesTotal: 20000,
  licensingFeesPending: 8000,
  licensingFeesPaid: 12000,
  allDocsReviewed: false,
  allLicensesApproved: false,
  readyToStart: false
};

/**
 * Mock Admin Legal Dashboard
 */
export const mockAdminLegalDashboard: AdminLegalDashboard = {
  projectId: 'project-123',
  allDocs: mockLegalDocs,
  checklist: mockLegalChecklist,
  missingDocs: mockMissingDocs,
  missingLicenses: mockMissingLicenses,
  riskAlerts: mockLegalRiskAlerts,
  allLicensingFees: mockLicensingFees,
  totalLicensingCost: 20000,
  productionBlocked: true,
  blockedBy: [
    'Model release not signed',
    'Licensing fee not paid (Anna Nowak)',
    'GDPR DPA missing'
  ],
  nextActions: [
    {
      action: 'Follow up with client on NDA signature',
      priority: 'CRITICAL',
      deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    },
    {
      action: 'Prepare GDPR DPA for client review',
      priority: 'CRITICAL',
      deadline: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
    },
    {
      action: 'Remind client about licensing fee auto-accept (36h)',
      priority: 'HIGH',
      deadline: new Date(Date.now() + 30 * 60 * 60 * 1000).toISOString()
    }
  ],
  lastUpdated: new Date().toISOString()
};
