import {
  ProjectEscrow,
  TalentPayoutSettings,
  BillingProfile,
  Invoice,
  Payout,
  PayrollRun,
  NoShowEvent,
  Dispute,
  TalentBalance,
  PayoutTimelineItem,
  PayrollException
} from '../types/payouts';

/**
 * Mock Project Escrow
 */
export const mockProjectEscrow: ProjectEscrow = {
  id: 'escrow-001',
  orderId: 'order-123',
  orderName: 'Fashion Editorial Video',
  totalClientPayment: 17258.88,
  totalEscrowHeld: 9546.35,
  totalReleased: 3201.80,
  totalRemaining: 6344.55,
  taskAllocations: [
    {
      taskId: 'task-001',
      taskName: 'Primary Video Edit',
      allocatedAmount: 3201.80,
      releasedAmount: 3201.80,
      status: 'FULLY_RELEASED'
    },
    {
      taskId: 'task-002',
      taskName: 'Color Grading',
      allocatedAmount: 4060.80,
      releasedAmount: 0,
      status: 'ALLOCATED'
    },
    {
      taskId: 'task-003',
      taskName: 'Sound Design',
      allocatedAmount: 2283.75,
      releasedAmount: 0,
      status: 'ALLOCATED'
    }
  ],
  events: [
    {
      type: 'FUNDS_RECEIVED',
      amount: 17258.88,
      timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      note: 'Client payment received'
    },
    {
      type: 'ALLOCATED_TO_TASK',
      amount: 3201.80,
      taskId: 'task-001',
      timestamp: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      type: 'RELEASED_TO_TALENT',
      amount: 3201.80,
      taskId: 'task-001',
      talentId: 'talent-1',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      note: 'Task approved, payout eligible'
    }
  ],
  currency: 'PLN',
  createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  lastUpdated: new Date().toISOString()
};

/**
 * Mock Talent Payout Settings
 */
export const mockTalentPayoutSettings: TalentPayoutSettings = {
  talentId: 'talent-1',
  payoutMethod: 'BANK_TRANSFER',
  bankDetails: {
    accountNumber: '12 3456 7890 1234 5678 9012 3456',
    bankName: 'PKO BP',
    swiftCode: 'PKOPPLPW'
  },
  frequency: 'WEEKLY',
  minimumThreshold: 500,
  autoPayoutEnabled: true,
  currency: 'PLN',
  lastUpdated: new Date().toISOString()
};

/**
 * Mock Billing Profile
 */
export const mockBillingProfile: BillingProfile = {
  talentId: 'talent-1',
  entityType: 'COMPANY',
  fullName: 'Alex Rivers',
  companyName: 'Rivers Media Sp. z o.o.',
  country: 'Poland',
  vatNumber: '1234567890',
  taxId: 'PL1234567890',
  requiresInvoice: true,
  invoiceGenerationMethod: 'UPLOAD_PDF',
  address: {
    street: 'ul. Filmowa 12',
    city: 'Warsaw',
    postalCode: '00-001',
    country: 'Poland'
  },
  ksefReady: true,
  ksefEnabled: true,
  documentStatus: 'APPROVED',
  createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
  lastUpdated: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
};

/**
 * Mock Invoice
 */
export const mockInvoice: Invoice = {
  id: 'invoice-001',
  talentId: 'talent-1',
  orderId: 'order-123',
  payoutId: 'payout-001',
  invoiceNumber: 'FV/2025/02/001',
  invoiceDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  dueDate: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000).toISOString(),
  netAmount: 2925.45,
  vatAmount: 672.85,
  grossAmount: 3598.30,
  currency: 'PLN',
  items: [
    {
      description: 'Video editing services - Fashion Editorial',
      quantity: 1,
      unitPrice: 2925.45,
      totalPrice: 2925.45,
      vatRate: 23
    }
  ],
  uploadedPdfUrl: 'https://example.com/invoices/FV-2025-02-001.pdf',
  ksefNumber: 'KSeF/2025/02/12345678',
  ksefStatus: 'ACCEPTED',
  status: 'APPROVED',
  reviewedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  reviewedBy: 'pm-1',
  createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
};

/**
 * Mock Payouts
 */
export const mockPayouts: Payout[] = [
  {
    id: 'payout-001',
    talentId: 'talent-1',
    talentName: 'Alex Rivers',
    orderId: 'order-123',
    orderName: 'Fashion Editorial Video',
    taskIds: ['task-001'],
    baseAmount: 3201.80,
    bonusAmount: 384.22,
    holdbackAmount: 358.60,
    deductions: 0,
    totalAmount: 3227.42,
    status: 'SCHEDULED',
    eligibleAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    scheduledAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    payoutMethod: 'BANK_TRANSFER',
    invoiceRequired: true,
    invoiceId: 'invoice-001',
    invoiceStatus: 'APPROVED',
    blockedReasons: [],
    currency: 'PLN',
    payrollRunId: 'payroll-run-001',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    lastUpdated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'payout-002',
    talentId: 'talent-2',
    talentName: 'Jordan Smith',
    orderId: 'order-456',
    orderName: 'Product Launch Campaign',
    taskIds: ['task-004'],
    baseAmount: 4060.80,
    bonusAmount: 0,
    holdbackAmount: 406.08,
    deductions: 0,
    totalAmount: 3654.72,
    status: 'DISPUTED',
    eligibleAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    payoutMethod: 'BANK_TRANSFER',
    invoiceRequired: true,
    invoiceStatus: 'PENDING_REVIEW',
    blockedReasons: [
      {
        type: 'DISPUTED',
        description: 'Quality dispute active on deliverable',
        addedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    currency: 'PLN',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    lastUpdated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

/**
 * Mock Payroll Run
 */
export const mockPayrollRun: PayrollRun = {
  id: 'payroll-run-001',
  scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
  status: 'PREVIEW',
  payoutIds: ['payout-001', 'payout-002'],
  payouts: mockPayouts,
  totalTalents: 2,
  totalAmount: 6882.14,
  successCount: 1,
  failureCount: 0,
  blockedCount: 1,
  exceptions: [
    {
      payoutId: 'payout-002',
      talentId: 'talent-2',
      talentName: 'Jordan Smith',
      reason: 'Payout blocked due to active quality dispute',
      severity: 'ERROR',
      action: 'Resolve dispute or remove from payroll run'
    }
  ],
  currency: 'PLN',
  createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
};

/**
 * Mock No-Show Event
 */
export const mockNoShowEvent: NoShowEvent = {
  id: 'noshow-001',
  meetingId: 'meeting-001',
  meetingType: 'BRAND_CONSULTATION',
  noShowParty: 'TALENT',
  noShowUserId: 'talent-3',
  noShowUserName: 'Maria Chen',
  scheduledAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  noShowDetectedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 15 * 60 * 1000).toISOString(),
  impact: {
    reliabilityPenalty: 5,
    newAssignmentsBlocked: true,
    blockedUntil: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  resolution: {
    type: 'RESCHEDULED',
    newMeetingId: 'meeting-002',
    resolvedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    resolvedBy: 'pm-1',
    notes: 'Rescheduled for tomorrow, talent apologized'
  },
  clientNotified: true,
  talentNotified: true,
  pmNotified: true,
  createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
};

/**
 * Mock Dispute
 */
export const mockDispute: Dispute = {
  id: 'dispute-001',
  orderId: 'order-456',
  taskId: 'task-004',
  openedBy: 'CLIENT',
  openedByUserId: 'client-1',
  openedByUserName: 'Jane Kowalski',
  type: 'QUALITY_ISSUE',
  title: 'Color grading does not match brand guidelines',
  description: 'The color grading applied to the video does not align with our brand color palette. Specifically, skin tones appear too warm and the overall saturation is higher than requested in the brief.',
  attachments: [
    {
      url: 'https://example.com/attachments/comparison.jpg',
      filename: 'brand-vs-delivered-comparison.jpg',
      uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  blockedPayoutIds: ['payout-002'],
  blockedAmount: 3654.72,
  status: 'UNDER_REVIEW',
  priority: 'HIGH',
  resolutionDeadline: new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString(),
  resolutionTimerStarted: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  messages: [
    {
      fromUserId: 'client-1',
      fromUserName: 'Jane Kowalski',
      fromRole: 'CLIENT',
      message: 'I've attached a comparison showing the difference between our brand colors and the delivered grading.',
      timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      fromUserId: 'talent-2',
      fromUserName: 'Jordan Smith',
      fromRole: 'TALENT',
      message: 'I understand the concern. The brief mentioned "cinematic look" which I interpreted as warmer tones. I can adjust to match the exact brand palette.',
      timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString()
    },
    {
      fromUserId: 'pm-1',
      fromUserName: 'Sarah PM',
      fromRole: 'PM',
      message: 'Let's schedule a quick review call to align on the exact color targets. I'll prepare reference frames.',
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
    }
  ],
  createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
};

/**
 * Mock Talent Balance
 */
export const mockTalentBalance: TalentBalance = {
  talentId: 'talent-1',
  availableBalance: 3227.42,
  inEscrow: 6344.55,
  holdbackAmount: 358.60,
  scheduledPayout: 3227.42,
  totalEarnings: 12450.80,
  totalPaidOut: 8892.38,
  totalPending: 9930.57,
  nextPayoutDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
  nextPayoutAmount: 3227.42,
  minimumThreshold: 500,
  meetsThreshold: true,
  currency: 'PLN',
  lastUpdated: new Date().toISOString()
};

/**
 * Mock Payout Timeline
 */
export const mockPayoutTimeline: PayoutTimelineItem[] = [
  {
    id: 'timeline-001',
    type: 'PAYOUT_SCHEDULED',
    title: 'Payout Scheduled',
    description: 'Your payout of 3,227.42 PLN is scheduled for Feb 14',
    amount: 3227.42,
    status: 'IN_PROGRESS',
    payoutId: 'payout-001',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'timeline-002',
    type: 'BONUS_EARNED',
    title: 'Quality Bonus Earned',
    description: 'Zero revisions on Fashion Editorial Video',
    amount: 224.13,
    status: 'COMPLETED',
    orderId: 'order-123',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'timeline-003',
    type: 'TASK_COMPLETED',
    title: 'Task Completed',
    description: 'Primary Video Edit approved',
    amount: 3201.80,
    status: 'COMPLETED',
    orderId: 'order-123',
    taskId: 'task-001',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'timeline-004',
    type: 'HOLDBACK_RELEASED',
    title: 'Holdback Released',
    description: 'Quality assurance period completed',
    amount: 358.60,
    status: 'UPCOMING',
    timestamp: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString()
  }
];

/**
 * Mock Payroll Exceptions
 */
export const mockPayrollExceptions: PayrollException[] = [
  {
    type: 'MISSING_INVOICE',
    payoutId: 'payout-003',
    talentId: 'talent-3',
    talentName: 'Maria Chen',
    amount: 2283.75,
    description: 'Invoice not uploaded. Talent requires invoice per billing profile.',
    severity: 'ERROR',
    action: 'Request talent to upload invoice',
    canOverride: true,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    type: 'DISPUTE_ACTIVE',
    payoutId: 'payout-002',
    talentId: 'talent-2',
    talentName: 'Jordan Smith',
    amount: 3654.72,
    description: 'Quality dispute active on task-004',
    severity: 'ERROR',
    action: 'Resolve dispute before payout',
    canOverride: false,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    type: 'HOLDBACK_NOT_RELEASED',
    payoutId: 'payout-004',
    talentId: 'talent-4',
    talentName: 'David Kim',
    amount: 450.00,
    description: 'Holdback period active (auto-release in 3 days)',
    severity: 'INFO',
    action: 'Wait for auto-release or manually release',
    canOverride: true,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];
