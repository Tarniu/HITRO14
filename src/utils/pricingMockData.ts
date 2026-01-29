import {
  RateCardRole,
  TaskTemplate,
  PricingPolicy,
  OrderFinancials,
  TalentSkill,
  TalentPerformanceMetrics,
  DEFAULT_RATE_CARDS,
  DEFAULT_PRICING_POLICY,
  PackageTier,
} from '../types/pricing';

// ============================================
// MOCK TASK TEMPLATES
// ============================================

export const mockTaskTemplates: TaskTemplate[] = [
  // Pre-production
  {
    id: 'task-template-1',
    name: 'Script Development & Planning',
    department: 'PREPROD',
    roleKeyRequired: 'SCRIPT',
    defaultDurationMinutes: 240, // 4h
    taskType: 'PRODUCTION',
    complexityTier: 'M',
    description: 'Develop script, shot list, and production plan',
  },
  {
    id: 'task-template-2',
    name: 'Location Scouting',
    department: 'PREPROD',
    roleKeyRequired: 'PRODUCER',
    defaultDurationMinutes: 180, // 3h
    taskType: 'PRODUCTION',
    complexityTier: 'S',
    description: 'Scout and confirm shooting locations',
    dependencies: ['task-template-1'],
  },

  // Production
  {
    id: 'task-template-3',
    name: 'Main Camera Shoot',
    department: 'PROD',
    roleKeyRequired: 'CAMERA_OP',
    defaultDurationMinutes: 480, // 8h
    taskType: 'PRODUCTION',
    complexityTier: 'L',
    description: 'Primary video shooting',
    dependencies: ['task-template-2'],
  },
  {
    id: 'task-template-4',
    name: 'Sound Recording',
    department: 'PROD',
    roleKeyRequired: 'SOUND',
    defaultDurationMinutes: 480, // 8h
    taskType: 'PRODUCTION',
    complexityTier: 'M',
    description: 'Professional audio capture',
    dependencies: ['task-template-2'],
  },

  // Post-production
  {
    id: 'task-template-5',
    name: 'Video Editing',
    department: 'POST',
    roleKeyRequired: 'EDITOR',
    defaultDurationMinutes: 600, // 10h
    taskType: 'PRODUCTION',
    complexityTier: 'L',
    description: 'Rough cut to final edit',
    dependencies: ['task-template-3', 'task-template-4'],
  },
  {
    id: 'task-template-6',
    name: 'Color Grading',
    department: 'POST',
    roleKeyRequired: 'COLORIST',
    defaultDurationMinutes: 360, // 6h
    taskType: 'PRODUCTION',
    complexityTier: 'L',
    description: 'Professional color correction and grading',
    dependencies: ['task-template-5'],
  },
  {
    id: 'task-template-7',
    name: 'Sound Design & Mix',
    department: 'POST',
    roleKeyRequired: 'SOUND',
    defaultDurationMinutes: 240, // 4h
    taskType: 'PRODUCTION',
    complexityTier: 'M',
    description: 'Audio post-production and mixing',
    dependencies: ['task-template-5'],
  },
  {
    id: 'task-template-8',
    name: 'Motion Graphics & Titles',
    department: 'POST',
    roleKeyRequired: 'MOTION',
    defaultDurationMinutes: 300, // 5h
    taskType: 'PRODUCTION',
    complexityTier: 'L',
    description: 'Animated graphics and title sequences',
    dependencies: ['task-template-5'],
  },

  // Exploration example
  {
    id: 'task-template-9',
    name: 'VFX Feasibility Study',
    department: 'POST',
    roleKeyRequired: 'MOTION',
    defaultDurationMinutes: 120, // 2h
    taskType: 'EXPLORATION',
    complexityTier: 'M',
    description: 'Test VFX approaches before committing to production',
  },

  // Client-side
  {
    id: 'task-template-10',
    name: 'Client Review & Feedback',
    department: 'CLIENT',
    roleKeyRequired: 'PRODUCER',
    defaultDurationMinutes: 60, // 1h
    taskType: 'PRODUCTION',
    complexityTier: 'S',
    description: 'Present work to client and incorporate feedback',
    dependencies: ['task-template-6', 'task-template-7', 'task-template-8'],
  },
];

// ============================================
// MOCK PACKAGES
// ============================================

export type MockPackage = {
  id: string;
  name: string;
  description: string;
  tier: PackageTier;
  taskTemplateIds: string[];
  clientPrice: number;
  isPublished: boolean;
};

export const mockPackages: MockPackage[] = [
  {
    id: 'pkg-simple',
    name: 'Simple Video Package',
    description: 'Basic video production for social media and web',
    tier: 'Simple',
    taskTemplateIds: [
      'task-template-3', // Camera
      'task-template-5', // Editing
      'task-template-10', // Client review
    ],
    clientPrice: 3500, // Calculated with 40% margin
    isPublished: true,
  },
  {
    id: 'pkg-standard',
    name: 'Standard Production Package',
    description: 'Professional video with color grading and sound design',
    tier: 'Standard',
    taskTemplateIds: [
      'task-template-1', // Script
      'task-template-2', // Location
      'task-template-3', // Camera
      'task-template-4', // Sound
      'task-template-5', // Editing
      'task-template-6', // Color
      'task-template-7', // Sound mix
      'task-template-10', // Client review
    ],
    clientPrice: 8500, // Calculated with 35% margin
    isPublished: true,
  },
  {
    id: 'pkg-advanced',
    name: 'Advanced Video Package',
    description: 'Complete production with motion graphics and VFX',
    tier: 'Advanced',
    taskTemplateIds: [
      'task-template-1',
      'task-template-2',
      'task-template-3',
      'task-template-4',
      'task-template-5',
      'task-template-6',
      'task-template-7',
      'task-template-8', // Motion graphics
      'task-template-9', // VFX exploration
      'task-template-10',
    ],
    clientPrice: 12500, // Calculated with 30% margin
    isPublished: true,
  },
];

// ============================================
// MOCK TALENTS WITH SKILLS
// ============================================

export type MockTalent = {
  id: string;
  name: string;
  avatar: string;
  level: 'Junior' | 'Mid' | 'Senior' | 'Elite';
  primaryRole: string;
  skills: TalentSkill[];
  performanceMetrics: TalentPerformanceMetrics;
  hourlyRate?: number; // For display only (calculated from base + level)
};

export const mockTalents: MockTalent[] = [
  {
    id: 'talent-1',
    name: 'Anna Kowalska',
    avatar: 'https://i.pravatar.cc/150?img=1',
    level: 'Senior',
    primaryRole: 'Editor',
    skills: [
      { roleKey: 'EDITOR', level: 5, yearsExperience: 8 },
      { roleKey: 'COLORIST', level: 4, yearsExperience: 6 },
      { roleKey: 'MOTION', level: 3, yearsExperience: 4 },
    ],
    performanceMetrics: {
      onTimeRate30d: 95,
      revisionRate30d: 0.8,
      reworkRate30d: 2,
      reliabilityScore: 98,
      mentorScore: 92,
      rescueScore: 88,
      verifiedBadges: ['Top Rated', 'Certified Editor'],
      totalBonusesEarnedPLN: 8420,
      bonusCountLast30d: 12,
    },
    hourlyRate: 213, // 170 * 1.25 (Senior)
  },
  {
    id: 'talent-2',
    name: 'Piotr Nowak',
    avatar: 'https://i.pravatar.cc/150?img=2',
    level: 'Mid',
    primaryRole: 'Camera Operator',
    skills: [
      { roleKey: 'CAMERA_OP', level: 4, yearsExperience: 5 },
      { roleKey: 'DIRECTOR', level: 3, yearsExperience: 3 },
    ],
    performanceMetrics: {
      onTimeRate30d: 88,
      revisionRate30d: 1.2,
      reworkRate30d: 5,
      reliabilityScore: 87,
      mentorScore: 75,
      rescueScore: 80,
      verifiedBadges: ['Verified'],
      totalBonusesEarnedPLN: 3240,
      bonusCountLast30d: 6,
    },
    hourlyRate: 160, // 160 * 1.00 (Mid)
  },
  {
    id: 'talent-3',
    name: 'Maria Wiśniewska',
    avatar: 'https://i.pravatar.cc/150?img=3',
    level: 'Elite',
    primaryRole: 'Colorist',
    skills: [
      { roleKey: 'COLORIST', level: 5, yearsExperience: 12 },
      { roleKey: 'EDITOR', level: 4, yearsExperience: 10 },
    ],
    performanceMetrics: {
      onTimeRate30d: 100,
      revisionRate30d: 0.3,
      reworkRate30d: 0,
      reliabilityScore: 100,
      mentorScore: 98,
      rescueScore: 95,
      verifiedBadges: ['Top Rated', 'Master Colorist', 'Mentor'],
      totalBonusesEarnedPLN: 15680,
      bonusCountLast30d: 8,
    },
    hourlyRate: 295, // 190 * 1.55 (Elite)
  },
  {
    id: 'talent-4',
    name: 'Jan Kowalski',
    avatar: 'https://i.pravatar.cc/150?img=4',
    level: 'Junior',
    primaryRole: 'Assistant',
    skills: [
      { roleKey: 'ASSISTANT', level: 3, yearsExperience: 2 },
      { roleKey: 'CAMERA_OP', level: 2, yearsExperience: 1 },
    ],
    performanceMetrics: {
      onTimeRate30d: 82,
      revisionRate30d: 1.8,
      reworkRate30d: 8,
      reliabilityScore: 78,
      mentorScore: 0, // Not available for mentoring
      rescueScore: 65,
      verifiedBadges: ['Verified'],
      totalBonusesEarnedPLN: 840,
      bonusCountLast30d: 4,
    },
    hourlyRate: 94, // 110 * 0.85 (Junior)
  },
  {
    id: 'talent-5',
    name: 'Katarzyna Nowak',
    avatar: 'https://i.pravatar.cc/150?img=5',
    level: 'Senior',
    primaryRole: 'Sound Designer',
    skills: [
      { roleKey: 'SOUND', level: 5, yearsExperience: 10 },
      { roleKey: 'MOTION', level: 3, yearsExperience: 4 },
    ],
    performanceMetrics: {
      onTimeRate30d: 92,
      revisionRate30d: 0.9,
      reworkRate30d: 3,
      reliabilityScore: 94,
      mentorScore: 88,
      rescueScore: 85,
      verifiedBadges: ['Top Rated', 'Audio Expert'],
      totalBonusesEarnedPLN: 6720,
      bonusCountLast30d: 9,
    },
    hourlyRate: 200, // 160 * 1.25 (Senior)
  },
];

// ============================================
// MOCK ORDER FINANCIALS
// ============================================

export const mockOrderFinancials: OrderFinancials = {
  basePackagePriceClient: 8500,
  computedDirectCosts: {
    laborCost: 4200,
    travelCost: 350,
    gearCost: 800,
    licensesCost: 0,
    total: 5350,
  },
  overheadAmount: 624, // 12% of (labor + travel + gear)
  contingencyAmount: 416, // 8% of (labor + travel + gear)
  learningBudgetAmount: 294, // 7% of labor
  estimatedGrossMarginAmount: 1816,
  estimatedGrossMarginPct: 21.4,
  actualCosts: {
    labor: 4150,
    travel: 320,
    gear: 800,
    licenses: 0,
    mentoring: 220,
    total: 5490,
  },
  changeOrders: [
    {
      id: 'co-1',
      orderId: 'order-1',
      description: 'Add drone footage to opening sequence',
      amountPLN: 1200,
      status: 'APPROVED',
      requestedBy: 'talent-2',
      requestedAt: '2024-01-15T10:00:00Z',
      approvedBy: 'client-1',
      approvedAt: '2024-01-15T14:30:00Z',
      reason: 'Significantly improves production value',
      relatedTaskIds: ['task-3'],
    },
  ],
  refunds: [],
  payouts: [
    {
      id: 'payout-1',
      orderId: 'order-1',
      talentId: 'talent-1',
      basePay: 2130,
      bonuses: {
        onTime: 106,
        quality: 106,
        overdelivery: 120,
      },
      totalPayout: 2462,
      status: 'PAID',
      paidAt: '2024-01-20T12:00:00Z',
      taskIds: ['task-5', 'task-6'],
    },
    {
      id: 'payout-2',
      orderId: 'order-1',
      talentId: 'talent-2',
      basePay: 1280,
      bonuses: {
        onTime: 64,
      },
      totalPayout: 1344,
      status: 'APPROVED',
      taskIds: ['task-3'],
    },
  ],
  auditTrail: [
    {
      id: 'audit-1',
      timestamp: '2024-01-15T14:30:00Z',
      userId: 'admin-1',
      userName: 'Admin User',
      action: 'CHANGE_ORDER_CREATED',
      description: 'Approved change order for drone footage',
      amountBefore: 8500,
      amountAfter: 9700,
      reason: 'Client requested value add',
    },
    {
      id: 'audit-2',
      timestamp: '2024-01-20T12:00:00Z',
      userId: 'admin-1',
      userName: 'Admin User',
      action: 'BONUS_APPLIED',
      description: 'Applied bonuses to talent-1 payout',
      amountBefore: 2130,
      amountAfter: 2462,
      reason: 'On-time + quality + overdelivery bonuses',
    },
  ],
  rushLevel: 1,
  rushMultiplier: 1.25,
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get mock talent by ID
 */
export function getMockTalentById(id: string): MockTalent | undefined {
  return mockTalents.find(t => t.id === id);
}

/**
 * Get mock package by ID
 */
export function getMockPackageById(id: string): MockPackage | undefined {
  return mockPackages.find(p => p.id === id);
}

/**
 * Get task templates for a package
 */
export function getPackageTaskTemplates(packageId: string): TaskTemplate[] {
  const pkg = getMockPackageById(packageId);
  if (!pkg) return [];
  
  return mockTaskTemplates.filter(t => pkg.taskTemplateIds.includes(t.id));
}

/**
 * Find talents with specific skill
 */
export function findTalentsBySkill(
  roleKey: string,
  minLevel: number = 1
): MockTalent[] {
  return mockTalents.filter(t =>
    t.skills.some(s => s.roleKey === roleKey && s.level >= minLevel)
  );
}

/**
 * Get top rated talents
 */
export function getTopRatedTalents(limit: number = 5): MockTalent[] {
  return [...mockTalents]
    .sort((a, b) => b.performanceMetrics.reliabilityScore - a.performanceMetrics.reliabilityScore)
    .slice(0, limit);
}

/**
 * Get available mentors
 */
export function getAvailableMentors(): MockTalent[] {
  return mockTalents.filter(t => t.performanceMetrics.mentorScore > 0);
}
