import {
  TalentCommitment,
  SkillFit,
  MentorSession,
  SwapCandidate,
  ReliabilityMetrics,
  MentorRecommendation
} from '../types/talent-commitment';

/**
 * Mock Talent Commitments
 */

export const mockTalentCommitments: TalentCommitment[] = [
  // Active commitment - highest priority
  {
    id: 'commitment-001',
    orderId: 'order-123',
    orderName: 'Fashion Editorial Shoot',
    talentId: 'talent-1',
    talentName: 'Alex Rivers',
    taskIds: ['task-001', 'task-002', 'task-003'],
    status: 'ACTIVE',
    proposedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    acceptedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    activatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    commitmentSequence: 1,
    skillMatchScore: 95,
    requiredSkills: [
      { skill: 'Product Photography', requiredLevel: 4, talentLevel: 5, gap: 0 },
      { skill: 'Lighting Setup', requiredLevel: 4, talentLevel: 4, gap: 0 }
    ],
    initialConfidence: 90,
    currentConfidence: 90,
    riskFlags: [],
    mentorSessions: [],
    nextAction: {
      type: 'COMPLETE_TASK',
      description: 'Complete primary shoot session',
      deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  },

  // AT RISK commitment - needs attention
  {
    id: 'commitment-002',
    orderId: 'order-456',
    orderName: 'Product Video Campaign',
    talentId: 'talent-2',
    talentName: 'Jordan Smith',
    taskIds: ['task-004', 'task-005'],
    status: 'AT_RISK',
    proposedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    acceptedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
    activatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    commitmentSequence: 2,
    skillMatchScore: 72,
    requiredSkills: [
      { skill: 'Color Grading', requiredLevel: 5, talentLevel: 3, gap: 2 },
      { skill: 'Video Editing', requiredLevel: 4, talentLevel: 4, gap: 0 }
    ],
    initialConfidence: 70,
    currentConfidence: 50,
    riskFlags: [
      {
        reason: 'SKILL_GAP',
        detectedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        resolution: 'MENTOR_ADDED'
      },
      {
        reason: 'BEHIND_SCHEDULE',
        detectedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    mentorSessions: [
      {
        id: 'mentor-session-001',
        orderId: 'order-456',
        taskId: 'task-004',
        mentorId: 'mentor-1',
        mentorName: 'Sarah Martinez',
        menteeId: 'talent-2',
        menteeName: 'Jordan Smith',
        scheduledAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        duration: 60,
        status: 'SCHEDULED',
        rate: 150,
        totalCost: 150,
        billableToClient: false,
        purpose: 'Advanced color grading in DaVinci Resolve',
        skillsAddressed: ['Color Grading', 'DaVinci Resolve']
      }
    ],
    nextAction: {
      type: 'RESPOND_TO_RISK',
      description: 'Complete mentor session and update progress',
      deadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  },

  // Proposed commitment - awaiting acceptance
  {
    id: 'commitment-003',
    orderId: 'order-789',
    orderName: 'Brand Photography Package',
    talentId: 'talent-1',
    talentName: 'Alex Rivers',
    taskIds: ['task-006', 'task-007'],
    status: 'PROPOSED',
    proposedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    commitmentSequence: 3,
    skillMatchScore: 88,
    requiredSkills: [
      { skill: 'Brand Photography', requiredLevel: 4, talentLevel: 4, gap: 0 },
      { skill: 'Retouching', requiredLevel: 3, talentLevel: 4, gap: 0 }
    ],
    initialConfidence: 90,
    riskFlags: [],
    mentorSessions: [],
    nextAction: {
      type: 'ACCEPT',
      description: 'Review and accept project commitment',
      deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  }
];

/**
 * Mock Skill Fit Examples
 */

export const mockSkillFits: SkillFit[] = [
  // Excellent match
  {
    taskId: 'task-001',
    taskName: 'Product Photography - Main Shoot',
    difficulty: 3,
    requiredSkills: [
      { skill: 'Product Photography', minLevel: 4 },
      { skill: 'Lighting Setup', minLevel: 4 }
    ],
    requiredTools: ['Canon EOS R5', 'Profoto lighting'],
    talentId: 'talent-1',
    matchScore: 95,
    skillGaps: [],
    toolGaps: [],
    canDoPrimary: true,
    needsMentor: false,
    shouldSwap: false
  },

  // Needs mentor
  {
    taskId: 'task-004',
    taskName: 'Color Grading - Advanced',
    difficulty: 5,
    requiredSkills: [
      { skill: 'Color Grading', minLevel: 5 },
      { skill: 'DaVinci Resolve', minLevel: 4 }
    ],
    requiredTools: ['DaVinci Resolve', 'Color calibration monitor'],
    talentId: 'talent-2',
    matchScore: 65,
    skillGaps: [
      { skill: 'Color Grading', required: 5, current: 3, gap: 2 }
    ],
    toolGaps: [],
    canDoPrimary: false,
    needsMentor: true,
    shouldSwap: false
  },

  // Should swap
  {
    taskId: 'task-008',
    taskName: '3D Product Visualization',
    difficulty: 5,
    requiredSkills: [
      { skill: '3D Modeling', minLevel: 5 },
      { skill: 'Cinema 4D', minLevel: 4 }
    ],
    requiredTools: ['Cinema 4D', 'Octane Render'],
    talentId: 'talent-3',
    matchScore: 35,
    skillGaps: [
      { skill: '3D Modeling', required: 5, current: 2, gap: 3 },
      { skill: 'Cinema 4D', required: 4, current: 1, gap: 3 }
    ],
    toolGaps: ['Cinema 4D', 'Octane Render'],
    canDoPrimary: false,
    needsMentor: false,
    shouldSwap: true
  }
];

/**
 * Mock Swap Candidates
 */

export const mockSwapCandidates: SwapCandidate[] = [
  {
    talentId: 'talent-5',
    talentName: 'Maria Chen',
    skillMatchScore: 98,
    reliability: 96,
    isAvailable: true,
    availableFrom: new Date().toISOString(),
    availableUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    estimatedRate: 120,
    estimatedTotal: 2400,
    costDelta: 200,
    pastProjectsCount: 45,
    avgRating: 4.9,
    onTimeRate: 98,
    isPreferred: true,
    previouslyWorkedWith: true
  },
  {
    talentId: 'talent-6',
    talentName: 'David Kim',
    skillMatchScore: 92,
    reliability: 88,
    isAvailable: true,
    availableFrom: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    estimatedRate: 100,
    estimatedTotal: 2000,
    costDelta: -200,
    pastProjectsCount: 32,
    avgRating: 4.7,
    onTimeRate: 92,
    isPreferred: false,
    previouslyWorkedWith: false
  },
  {
    talentId: 'talent-7',
    talentName: 'Emma Rodriguez',
    skillMatchScore: 85,
    reliability: 90,
    isAvailable: false,
    availableFrom: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    conflictingProjects: ['order-999'],
    estimatedRate: 110,
    estimatedTotal: 2200,
    costDelta: 0,
    pastProjectsCount: 28,
    avgRating: 4.8,
    onTimeRate: 95,
    isPreferred: false,
    previouslyWorkedWith: true
  }
];

/**
 * Mock Mentor Recommendations
 */

export const mockMentorRecommendations: MentorRecommendation = {
  mentors: [
    {
      mentorId: 'mentor-1',
      mentorName: 'Sarah Martinez',
      expertise: ['Color Grading', 'DaVinci Resolve', 'Color Theory'],
      rate: 150,
      availability: 'Next 2 days',
      pastSessionsCount: 87,
      avgRating: 4.9,
      estimatedCost30: 75,
      estimatedCost60: 150,
      estimatedCost90: 225
    },
    {
      mentorId: 'mentor-2',
      mentorName: 'Michael Chang',
      expertise: ['Video Editing', 'Motion Graphics', 'After Effects'],
      rate: 130,
      availability: 'Tomorrow',
      pastSessionsCount: 64,
      avgRating: 4.8,
      estimatedCost30: 65,
      estimatedCost60: 130,
      estimatedCost90: 195
    },
    {
      mentorId: 'mentor-3',
      mentorName: 'Lisa Anderson',
      expertise: ['Color Grading', 'Premiere Pro', 'Workflow Optimization'],
      rate: 140,
      availability: 'This week',
      pastSessionsCount: 52,
      avgRating: 4.7,
      estimatedCost30: 70,
      estimatedCost60: 140,
      estimatedCost90: 210
    }
  ],
  suggestedDuration: 60,
  suggestedTopics: [
    'Advanced color grading techniques',
    'DaVinci Resolve workflow',
    'LUT creation and management',
    'Color matching across shots'
  ]
};

/**
 * Mock Reliability Metrics
 */

export const mockReliabilityMetrics: Record<string, ReliabilityMetrics> = {
  'talent-1': {
    talentId: 'talent-1',
    reliabilityScore: 96,
    trend30d: 'STABLE',
    trend90d: 'IMPROVING',
    noShowCount30d: 0,
    noShowCount90d: 0,
    onTimeRate: 98,
    reworkRate: 5,
    avgRevisionCount: 1.2,
    atRiskEvents: [],
    avgResponseTime: 2.5,
    communicationScore: 95,
    qualityScore: 94,
    clientSatisfaction: 96,
    lastUpdated: new Date().toISOString()
  },
  'talent-2': {
    talentId: 'talent-2',
    reliabilityScore: 78,
    trend30d: 'DECLINING',
    trend90d: 'STABLE',
    noShowCount30d: 0,
    noShowCount90d: 1,
    onTimeRate: 82,
    reworkRate: 18,
    avgRevisionCount: 2.8,
    atRiskEvents: [
      {
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        reason: 'SKILL_GAP',
        resolved: false
      },
      {
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        reason: 'BEHIND_SCHEDULE',
        resolved: true,
        resolutionTime: 48
      }
    ],
    avgResponseTime: 8.5,
    communicationScore: 75,
    qualityScore: 80,
    clientSatisfaction: 78,
    lastUpdated: new Date().toISOString()
  }
};
