import {
  RoleRateCard,
  PricingMultipliers,
  MarginSettings,
  TalentPayCalculation,
  ClientPriceCalculation,
  TalentEarnings,
  QuoteBuilderState,
  Bonus
} from '../types/pricing';

/**
 * Mock Rate Cards
 */
export const mockRateCards: RoleRateCard[] = [
  {
    role: 'Editor (Video Editing)',
    baseRatePerHour: 180,
    currency: 'PLN',
    levelMultipliers: {
      L1: 0.80,
      L2: 0.90,
      L3: 1.00,
      L4: 1.20,
      L5: 1.45
    },
    mentorRate: 270,
    mentorMinDuration: 30,
    lastUpdated: new Date().toISOString()
  },
  {
    role: 'Colorist',
    baseRatePerHour: 240,
    currency: 'PLN',
    levelMultipliers: {
      L1: 0.80,
      L2: 0.90,
      L3: 1.00,
      L4: 1.20,
      L5: 1.45
    },
    mentorRate: 360,
    mentorMinDuration: 30,
    lastUpdated: new Date().toISOString()
  },
  {
    role: 'Sound Designer',
    baseRatePerHour: 200,
    currency: 'PLN',
    levelMultipliers: {
      L1: 0.80,
      L2: 0.90,
      L3: 1.00,
      L4: 1.20,
      L5: 1.45
    },
    mentorRate: 300,
    mentorMinDuration: 30,
    lastUpdated: new Date().toISOString()
  },
  {
    role: 'Camera Operator',
    baseRatePerHour: 220,
    currency: 'PLN',
    levelMultipliers: {
      L1: 0.80,
      L2: 0.90,
      L3: 1.00,
      L4: 1.20,
      L5: 1.45
    },
    mentorRate: 330,
    mentorMinDuration: 30,
    lastUpdated: new Date().toISOString()
  },
  {
    role: 'Motion Designer / 3D',
    baseRatePerHour: 260,
    currency: 'PLN',
    levelMultipliers: {
      L1: 0.80,
      L2: 0.90,
      L3: 1.00,
      L4: 1.20,
      L5: 1.45
    },
    mentorRate: 390,
    mentorMinDuration: 30,
    lastUpdated: new Date().toISOString()
  }
];

/**
 * Mock Pricing Multipliers
 */
export const mockPricingMultipliers: PricingMultipliers = {
  difficulty: {
    D1: 0.95,
    D2: 1.00,
    D3: 1.10,
    D4: 1.25,
    D5: 1.45
  },
  urgency: {
    NORMAL: 1.00,
    RUSH: 1.35,
    SUPER_RUSH: 1.60
  },
  confidence: {
    C90: 1.00,
    C70: 1.08,
    C50: 1.18
  },
  reliability: {
    excellent: { min: 90, max: 100, multiplier: 1.05 },
    good: { min: 75, max: 89, multiplier: 1.00 },
    fair: { min: 60, max: 74, multiplier: 0.97 },
    concerning: { min: 0, max: 59, multiplier: 0.93 }
  }
};

/**
 * Mock Margin Settings
 */
export const mockMarginSettings: MarginSettings = {
  margins: {
    STANDARD: 0.35,
    PREMIUM: 0.55
  },
  pmOverhead: {
    percentage: 0.08,
    minimum: 300
  },
  riskBuffer: {
    NORMAL: 0.00,
    RUSH: 0.08,
    SUPER_RUSH: 0.15,
    LOW_CONFIDENCE: 0.06,
    MULTI_ROLE: 0.05
  }
};

/**
 * Mock Talent Pay Calculations
 */
export const mockTalentPayCalculations: TalentPayCalculation[] = [
  {
    talentId: 'talent-1',
    talentName: 'Alex Rivers',
    taskId: 'task-001',
    taskName: 'Primary Video Edit',
    role: 'Editor (Video Editing)',
    experienceLevel: 4,
    baseRatePerHour: 180,
    levelMultiplier: 1.20,
    talentBaseRate: 216, // 180 * 1.20
    taskType: 'PRODUCTION',
    estimatedHours: 12,
    difficulty: 3,
    urgency: 'NORMAL',
    confidence: 90,
    difficultyMultiplier: 1.10,
    urgencyMultiplier: 1.00,
    confidenceMultiplier: 1.00,
    reliabilityScore: 96,
    reliabilityMultiplier: 1.05,
    talentPayRate: 250.15, // 216 * 1.10 * 1.00 * 1.00 * 1.05
    basePay: 3001.80, // 250.15 * 12
    fixedTaskBonus: 200,
    totalPay: 3201.80,
    currency: 'PLN',
    calculatedAt: new Date().toISOString()
  },
  {
    talentId: 'talent-2',
    talentName: 'Jordan Smith',
    taskId: 'task-002',
    taskName: 'Color Grading',
    role: 'Colorist',
    experienceLevel: 3,
    baseRatePerHour: 240,
    levelMultiplier: 1.00,
    talentBaseRate: 240,
    taskType: 'PRODUCTION',
    estimatedHours: 8,
    difficulty: 5,
    urgency: 'RUSH',
    confidence: 70,
    difficultyMultiplier: 1.45,
    urgencyMultiplier: 1.35,
    confidenceMultiplier: 1.08,
    reliabilityScore: 78,
    reliabilityMultiplier: 1.00,
    talentPayRate: 507.60, // 240 * 1.45 * 1.35 * 1.08 * 1.00
    basePay: 4060.80,
    totalPay: 4060.80,
    currency: 'PLN',
    calculatedAt: new Date().toISOString()
  },
  {
    talentId: 'talent-3',
    talentName: 'Maria Chen',
    taskId: 'task-003',
    taskName: 'Sound Design',
    role: 'Sound Designer',
    experienceLevel: 5,
    baseRatePerHour: 200,
    levelMultiplier: 1.45,
    talentBaseRate: 290,
    taskType: 'PRODUCTION',
    estimatedHours: 6,
    difficulty: 4,
    urgency: 'NORMAL',
    confidence: 90,
    difficultyMultiplier: 1.25,
    urgencyMultiplier: 1.00,
    confidenceMultiplier: 1.00,
    reliabilityScore: 94,
    reliabilityMultiplier: 1.05,
    talentPayRate: 380.63, // 290 * 1.25 * 1.00 * 1.00 * 1.05
    basePay: 2283.75,
    totalPay: 2283.75,
    currency: 'PLN',
    calculatedAt: new Date().toISOString()
  }
];

/**
 * Mock Client Price Calculation
 */
export const mockClientPriceCalculation: ClientPriceCalculation = {
  orderId: 'order-123',
  orderName: 'Fashion Editorial Video',
  talentCosts: mockTalentPayCalculations,
  totalTalentPay: 9546.35, // Sum of all talent pay
  pmOverhead: 763.71, // 9546.35 * 0.08
  pmOverheadPercentage: 0.08,
  pmOverheadMinimum: 300,
  marginTier: 'PREMIUM',
  marginPercentage: 0.55,
  marginAmount: 5670.53, // (9546.35 + 763.71) * 0.55
  riskBufferReasons: [
    { reason: 'RUSH', percentage: 0.08 }
  ],
  totalRiskBufferPercentage: 0.08,
  riskBufferAmount: 1278.29, // (10310.06 + 5670.53) * 0.08
  subtotal: 10310.06, // 9546.35 + 763.71
  marginApplied: 5670.53,
  riskBufferApplied: 1278.29,
  clientPrice: 17258.88, // 10310.06 + 5670.53 + 1278.29
  currency: 'PLN',
  breakdown: [
    { label: 'Production Team', amount: 9546.35 },
    { label: 'Project Management', amount: 763.71, percentage: 0.08 },
    { label: 'HITRO Service Fee', amount: 5670.53, percentage: 0.55 },
    { label: 'Contingency Buffer', amount: 1278.29, percentage: 0.08 },
    { label: 'Total Investment', amount: 17258.88 }
  ],
  calculatedAt: new Date().toISOString(),
  lockedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
};

/**
 * Mock Bonuses
 */
export const mockBonuses: Bonus[] = [
  {
    id: 'bonus-001',
    type: 'ON_TIME',
    amount: 160.09,
    percentage: 0.05,
    reason: 'Delivered 1 day before deadline with no AT RISK flags',
    earnedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    approvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    approvedBy: 'pm-1'
  },
  {
    id: 'bonus-002',
    type: 'QUALITY',
    amount: 224.13,
    percentage: 0.07,
    reason: 'Zero revisions requested, client approved first submission',
    earnedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    approvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    approvedBy: 'pm-1',
    paidAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

/**
 * Mock Talent Earnings
 */
export const mockTalentEarnings: TalentEarnings = {
  talentId: 'talent-1',
  talentName: 'Alex Rivers',
  orderId: 'order-123',
  orderName: 'Fashion Editorial Video',
  tasks: [
    {
      taskId: 'task-001',
      taskName: 'Primary Video Edit',
      basePay: 3001.80,
      hours: 12,
      rate: 250.15
    }
  ],
  totalBasePay: 3201.80, // Including fixed bonus
  bonuses: mockBonuses,
  totalBonuses: 384.22,
  holdback: {
    id: 'holdback-001',
    talentId: 'talent-1',
    orderId: 'order-123',
    totalEarnings: 3586.02,
    holdbackPercentage: 0.10,
    holdbackAmount: 358.60,
    status: 'HELD',
    releaseCondition: 'AUTO_APPROVE_7_DAYS',
    releaseDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  totalEarnings: 3586.02,
  amountAvailable: 3227.42, // 3586.02 - 358.60
  amountPaid: 0,
  amountPending: 3227.42,
  suggestions: [
    {
      type: 'IMPROVE_RELIABILITY',
      currentValue: 96,
      targetValue: 98,
      potentialIncrease: 9.00, // Additional PLN/h
      description: 'Maintain 98%+ reliability for 2 more projects to unlock +5 PLN/h rate increase'
    },
    {
      type: 'LEVEL_UP',
      currentValue: 4,
      targetValue: 5,
      potentialIncrease: 45.00, // 20% increase on base
      description: 'Complete advanced training to reach Level 5 (Expert) and unlock 45% multiplier'
    }
  ],
  currency: 'PLN',
  periodStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  periodEnd: new Date().toISOString(),
  lastUpdated: new Date().toISOString()
};

/**
 * Mock Quote Builder State
 */
export const mockQuoteBuilderState: QuoteBuilderState = {
  orderId: 'order-456',
  orderName: 'Product Launch Campaign',
  clientBudget: 15000,
  clientBudgetCurrency: 'PLN',
  tasks: [
    {
      taskId: 'task-101',
      taskName: 'Hero Video Edit',
      taskType: 'PRODUCTION',
      difficulty: 4,
      urgency: 'RUSH',
      confidence: 90,
      estimatedHours: 10,
      assignedTalentId: 'talent-1',
      assignedTalentName: 'Alex Rivers',
      talentPayCalculation: {
        ...mockTalentPayCalculations[0],
        estimatedHours: 10,
        basePay: 2501.50
      },
      warnings: []
    },
    {
      taskId: 'task-102',
      taskName: 'Advanced Color Grading',
      taskType: 'PRODUCTION',
      difficulty: 5,
      urgency: 'RUSH',
      confidence: 70,
      estimatedHours: 8,
      assignedTalentId: 'talent-2',
      assignedTalentName: 'Jordan Smith',
      talentPayCalculation: mockTalentPayCalculations[1],
      warnings: [
        {
          type: 'SKILL_MISMATCH',
          severity: 'WARNING',
          message: 'Talent skill match is 72% - below recommended 85%',
          suggestedAction: 'Consider adding mentor session or swap to higher-skilled colorist'
        }
      ]
    },
    {
      taskId: 'task-103',
      taskName: '3D Product Visualization',
      taskType: 'PRODUCTION',
      difficulty: 5,
      urgency: 'SUPER_RUSH',
      confidence: 50,
      estimatedHours: 12,
      warnings: [
        {
          type: 'NO_TALENT_AVAILABLE',
          severity: 'ERROR',
          message: 'No suitable 3D talent available with required skill level',
          suggestedAction: 'Search external talent pool or recommend 2h exploration spike first'
        },
        {
          type: 'LOW_CONFIDENCE',
          severity: 'WARNING',
          message: 'Confidence is 50% - high risk of timeline issues',
          suggestedAction: 'Suggest 2h exploration spike to validate feasibility'
        }
      ]
    }
  ],
  marginTier: 'STANDARD',
  clientPriceCalculation: {
    ...mockClientPriceCalculation,
    orderId: 'order-456',
    orderName: 'Product Launch Campaign',
    clientPrice: 18500 // Over budget
  },
  status: 'READY',
  canLock: true,
  canSend: false,
  budgetStatus: 'OVER',
  budgetDelta: 3500, // 18500 - 15000
  createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  lastUpdated: new Date().toISOString()
};
