import { Task, Talent, Order, KnowledgeCard } from '../App';

/**
 * Mock data for testing Task Type System
 * Use this data to populate dashboards and test components
 */

// ============================================
// MOCK TALENTS
// ============================================

export const mockTalents: Talent[] = [
  {
    id: 'talent-1',
    name: 'Anna Kowalska',
    role: 'Senior Editor',
    rate: 150,
    avatar: 'https://i.pravatar.cc/150?img=1',
    availability: 'available',
    rating: 4.8,
    skills: ['editing', 'colorGrading', 'premiere', 'davinci'],
    skillsExtended: new Map([
      ['editing', 5],
      ['colorGrading', 4],
      ['premiere', 5],
      ['davinci', 4],
      ['soundDesign', 3]
    ]),
    experienceByTaskType: new Map([
      ['documentary', 5],
      ['commercial', 4],
      ['music-video', 3]
    ]),
    reliabilityScore: 95,
    qualityScore: 92,
    autonomyScore: 88,
    availableForMentoring: true,
    mentoringRateInternal: 100,
    mentoringTopics: ['editing', 'colorGrading', 'davinci'],
    location: {
      lat: 52.2297,
      lng: 21.0122,
      address: 'Warsaw, Poland'
    },
    maxRadius: 50
  },
  {
    id: 'talent-2',
    name: 'Piotr Nowak',
    role: 'Junior Editor',
    rate: 80,
    avatar: 'https://i.pravatar.cc/150?img=2',
    availability: 'available',
    rating: 4.2,
    skills: ['editing', 'premiere'],
    skillsExtended: new Map([
      ['editing', 3],
      ['colorGrading', 2],
      ['premiere', 3],
      ['davinci', 1]
    ]),
    experienceByTaskType: new Map([
      ['documentary', 2],
      ['commercial', 3],
      ['social-media', 4]
    ]),
    reliabilityScore: 78,
    qualityScore: 85,
    autonomyScore: 72,
    availableForMentoring: false,
    location: {
      lat: 52.2297,
      lng: 21.0122,
      address: 'Warsaw, Poland'
    },
    maxRadius: 30
  },
  {
    id: 'talent-3',
    name: 'Maria Wiśniewska',
    role: 'Color Grading Specialist',
    rate: 200,
    avatar: 'https://i.pravatar.cc/150?img=3',
    availability: 'busy',
    rating: 4.9,
    skills: ['colorGrading', 'davinci', 'lookDev'],
    skillsExtended: new Map([
      ['colorGrading', 5],
      ['davinci', 5],
      ['lookDev', 5],
      ['editing', 3]
    ]),
    experienceByTaskType: new Map([
      ['feature-film', 5],
      ['documentary', 5],
      ['commercial', 5]
    ]),
    reliabilityScore: 98,
    qualityScore: 97,
    autonomyScore: 95,
    availableForMentoring: true,
    mentoringRateInternal: 150,
    mentoringTopics: ['colorGrading', 'davinci', 'lookDev', 'hdr'],
    location: {
      lat: 52.2297,
      lng: 21.0122,
      address: 'Warsaw, Poland'
    },
    maxRadius: 100
  }
];

// ============================================
// MOCK TASKS
// ============================================

export const mockTasks: Task[] = [
  // Production task - on track
  {
    id: 'task-1',
    projectId: 'order-1',
    title: 'Edit main documentary footage',
    status: 'in-progress',
    assignedTo: 'talent-1',
    priority: 'high',
    dueDate: '2024-01-25T00:00:00Z',
    taskType: 'PRODUCTION',
    difficultyLevel: 4,
    requiredSkills: [
      { skillKey: 'editing', requiredLevel: 4, weight: 0.8 },
      { skillKey: 'premiere', requiredLevel: 4, weight: 0.6 }
    ],
    estimatedMinHours: 20,
    estimatedLikelyHours: 30,
    estimatedMaxHours: 45,
    confidenceScore: 85,
    doneDefinition: 'Rough cut completed with all footage organized, transitions placed, and audio synced',
    progressPercent: 45,
    checkpoints: [
      { name: 'Organize footage', targetPercent: 20, dueAt: '2024-01-20T00:00:00Z', reachedAt: '2024-01-19T14:00:00Z' },
      { name: 'Rough cut', targetPercent: 60, dueAt: '2024-01-23T00:00:00Z' },
      { name: 'Final cut', targetPercent: 100, dueAt: '2024-01-25T00:00:00Z' }
    ],
    riskStatus: 'ON_TRACK',
    startedAt: '2024-01-18T09:00:00Z',
    lastProgressAt: '2024-01-19T16:00:00Z'
  },
  
  // Production task - at risk
  {
    id: 'task-2',
    projectId: 'order-1',
    title: 'Color grade documentary',
    status: 'in-progress',
    assignedTo: 'talent-2',
    priority: 'high',
    dueDate: '2024-01-27T00:00:00Z',
    taskType: 'PRODUCTION',
    difficultyLevel: 5,
    requiredSkills: [
      { skillKey: 'colorGrading', requiredLevel: 5, weight: 1.0 },
      { skillKey: 'davinci', requiredLevel: 4, weight: 0.8 }
    ],
    estimatedMinHours: 12,
    estimatedLikelyHours: 18,
    estimatedMaxHours: 28,
    confidenceScore: 45,
    doneDefinition: 'All scenes color graded with consistent look, exported in Rec.709 and HDR',
    progressPercent: 35,
    checkpoints: [
      { name: 'Primary correction', targetPercent: 40, dueAt: '2024-01-24T00:00:00Z' },
      { name: 'Secondary grading', targetPercent: 80, dueAt: '2024-01-26T00:00:00Z' },
      { name: 'Final export', targetPercent: 100, dueAt: '2024-01-27T00:00:00Z' }
    ],
    riskStatus: 'AT_RISK',
    helpNeeded: true,
    helpReason: 'Complex HDR workflow, first time doing this type of grade',
    startedAt: '2024-01-20T09:00:00Z',
    lastProgressAt: '2024-01-22T11:00:00Z'
  },
  
  // Exploration task - in timebox
  {
    id: 'task-3',
    projectId: 'order-1',
    title: 'Test AI upscaling for 4K delivery',
    status: 'in-progress',
    assignedTo: 'talent-1',
    priority: 'medium',
    dueDate: '2024-01-22T00:00:00Z',
    taskType: 'EXPLORATION',
    difficultyLevel: 3,
    requiredSkills: [
      { skillKey: 'postProduction', requiredLevel: 3, weight: 0.7 }
    ],
    timeboxHours: 8,
    researchQuestion: 'Can we reliably upscale 1080p footage to 4K without visible artifacts for this documentary?',
    confidenceScore: 60,
    startedAt: '2024-01-21T09:00:00Z',
    lastProgressAt: '2024-01-21T14:00:00Z'
  },
  
  // Exploration task - timebox exceeded
  {
    id: 'task-4',
    projectId: 'order-2',
    title: 'Research drone stabilization workflow',
    status: 'in-progress',
    assignedTo: 'talent-2',
    priority: 'medium',
    dueDate: '2024-01-23T00:00:00Z',
    taskType: 'EXPLORATION',
    difficultyLevel: 4,
    requiredSkills: [
      { skillKey: 'postProduction', requiredLevel: 4, weight: 0.8 }
    ],
    timeboxHours: 4,
    researchQuestion: 'What is the best stabilization method for our drone footage: DaVinci or After Effects?',
    confidenceScore: 40,
    riskStatus: 'AT_RISK',
    startedAt: '2024-01-20T10:00:00Z',
    lastProgressAt: '2024-01-20T15:00:00Z'
  },
  
  // Production task - blocked
  {
    id: 'task-5',
    projectId: 'order-2',
    title: 'Final export and delivery',
    status: 'review',
    assignedTo: 'talent-1',
    priority: 'critical',
    dueDate: '2024-01-26T00:00:00Z',
    taskType: 'PRODUCTION',
    difficultyLevel: 2,
    requiredSkills: [
      { skillKey: 'editing', requiredLevel: 3, weight: 0.6 }
    ],
    estimatedMinHours: 2,
    estimatedLikelyHours: 4,
    estimatedMaxHours: 6,
    confidenceScore: 90,
    doneDefinition: 'Video exported in all required formats (4K, 1080p, Instagram square) with correct codec settings',
    progressPercent: 80,
    riskStatus: 'BLOCKED',
    blockedReason: 'AWAITING_CLIENT',
    helpReason: 'Waiting for client approval on final cut before export',
    startedAt: '2024-01-24T09:00:00Z',
    lastProgressAt: '2024-01-24T16:00:00Z'
  }
];

// ============================================
// MOCK ORDERS
// ============================================

export const mockOrders: Order[] = [
  {
    id: 'order-1',
    clientId: 'client-1',
    clientName: 'Acme Productions',
    packageId: 'pkg-advanced',
    packageName: 'Advanced Documentary Package',
    date: '2024-01-20',
    timeSlot: 'morning',
    locationId: 'loc-1',
    locationName: 'Studio A',
    selectedStyle: 'documentary',
    selectedVibe: 'professional',
    functionality: ['editing', 'colorGrading', 'soundDesign'],
    status: 'in-progress',
    assignedTalentId: 'talent-1',
    assignedTalentName: 'Anna Kowalska',
    totalPrice: 5000,
    currency: 'PLN',
    notes: 'High-profile documentary project',
    createdAt: '2024-01-15T10:00:00Z',
    learningBudgetPercent: 10,
    learningBudgetHours: 8,
    learningSpentHours: 6,
    competencyGatingEnabled: true,
    forecastSummary: {
      expectedDelivery: '2024-01-27T00:00:00Z',
      p80Delivery: '2024-01-29T00:00:00Z',
      riskDrivers: ['Color grading complexity', 'Client approval delays']
    },
    approvalsSLA: {
      targetResponseHours: 24,
      clientAverageResponseHours: 18,
      overdueApprovals: 0
    },
    tasks: [
      mockTasks[0], // Edit main footage
      mockTasks[1], // Color grade
      mockTasks[2]  // Test AI upscaling
    ]
  },
  {
    id: 'order-2',
    clientId: 'client-2',
    clientName: 'Tech Startup Inc',
    packageId: 'pkg-standard',
    packageName: 'Standard Promo Package',
    date: '2024-01-22',
    timeSlot: 'afternoon',
    locationId: 'loc-2',
    locationName: 'Outdoor Location',
    selectedStyle: 'commercial',
    selectedVibe: 'dynamic',
    functionality: ['droneFootage', 'editing', 'colorGrading'],
    status: 'in-progress',
    assignedTalentId: 'talent-2',
    assignedTalentName: 'Piotr Nowak',
    totalPrice: 3000,
    currency: 'PLN',
    notes: 'Startup promotional video with drone shots',
    createdAt: '2024-01-18T14:00:00Z',
    learningBudgetPercent: 15,
    learningBudgetHours: 6,
    learningSpentHours: 4,
    competencyGatingEnabled: true,
    forecastSummary: {
      expectedDelivery: '2024-01-26T00:00:00Z',
      p80Delivery: '2024-01-27T00:00:00Z',
      riskDrivers: ['Drone stabilization unknown', 'Junior editor on complex task']
    },
    approvalsSLA: {
      targetResponseHours: 48,
      clientAverageResponseHours: 36,
      overdueApprovals: 1
    },
    tasks: [
      mockTasks[3], // Research drone stabilization
      mockTasks[4]  // Final export (blocked)
    ]
  }
];

// ============================================
// MOCK KNOWLEDGE CARDS
// ============================================

export const mockKnowledgeCards: KnowledgeCard[] = [
  {
    id: 'kc-1',
    title: 'DaVinci Resolve - Documentary Color Grading Workflow',
    relatedTaskType: 'PRODUCTION',
    relatedSkillKeys: ['colorGrading', 'davinci'],
    createdFromTaskId: 'task-completed-1',
    summary: 'Step-by-step color grading workflow for documentary projects using DaVinci Resolve. Focuses on natural look while maintaining consistency across different lighting conditions.',
    decision: 'Use Color Wheels for primary correction first, then HSL Curves for skin tone isolation. Apply film grain last for organic feel.',
    checklist: [
      'Import footage and create timeline',
      'Balance white balance across all clips using Color Wheels',
      'Apply primary color correction (exposure, contrast, saturation)',
      'Use HSL Qualifier to isolate and correct skin tones',
      'Match shots from same scene using Color Match tool',
      'Apply secondary corrections for specific elements (sky, foliage)',
      'Add subtle film grain (0.3-0.5 intensity)',
      'Export color space: Rec.709 for web, P3 for cinema'
    ],
    templatesLinks: [
      'https://example.com/davinci-documentary-preset.drx',
      'https://example.com/film-grain-overlay.mp4'
    ],
    createdBy: 'Maria Wiśniewska',
    createdAt: '2024-01-15T16:00:00Z',
    tags: ['colorGrading', 'davinci', 'documentary', 'workflow', 'postProduction']
  },
  {
    id: 'kc-2',
    title: 'AI Upscaling: Topaz Video AI vs Premiere Super Resolution',
    relatedTaskType: 'EXPLORATION',
    relatedSkillKeys: ['postProduction', 'premiere'],
    createdFromTaskId: 'task-3',
    summary: 'Comparison of AI upscaling tools for converting 1080p footage to 4K. Tested on documentary footage with interviews and b-roll.',
    decision: 'Use Topaz Video AI with "Artemis High Quality" model for talking heads and static shots. Use Premiere Super Resolution for fast-motion b-roll. Avoid upscaling handheld footage - too many artifacts.',
    checklist: [
      'Export test clips (30 sec each): interview, b-roll static, b-roll motion, handheld',
      'Upscale using Topaz Video AI - Artemis HQ model',
      'Upscale using Premiere Pro - Super Resolution',
      'Compare side-by-side at 100% zoom',
      'Check for artifacts: ringing, smoothing, temporal flickering',
      'Test export times and file sizes',
      'Make decision based on quality vs time tradeoff'
    ],
    templatesLinks: [
      'https://example.com/topaz-artemis-settings.json',
      'https://example.com/upscaling-comparison-template.prproj'
    ],
    createdBy: 'Anna Kowalska',
    createdAt: '2024-01-21T17:00:00Z',
    tags: ['aiUpscaling', 'topaz', 'premiere', '4k', 'postProduction', 'exploration']
  },
  {
    id: 'kc-3',
    title: 'Drone Footage Stabilization: DaVinci vs After Effects Warp Stabilizer',
    relatedTaskType: 'EXPLORATION',
    relatedSkillKeys: ['postProduction', 'davinci', 'afterEffects'],
    summary: 'Best practices for stabilizing drone footage. Comparison of DaVinci Resolve stabilizer vs After Effects Warp Stabilizer.',
    decision: 'For subtle stabilization: use DaVinci (Camera Lock mode with 50% smoothness). For heavy stabilization: use After Effects Warp Stabilizer (Smooth Motion, 50% smoothness, crop 10%). Always shoot in highest resolution possible to allow for crop.',
    checklist: [
      'Import drone footage (highest resolution available)',
      'Identify type of stabilization needed: subtle (smooth existing motion) vs heavy (remove all shake)',
      'For subtle: DaVinci → Stabilization → Camera Lock → Smooth 50%',
      'For heavy: After Effects → Warp Stabilizer → Smooth Motion → 50% smooth → Crop',
      'Check edges for warping artifacts',
      'Adjust smoothness and crop percentage as needed',
      'Export with quality preset matching original footage'
    ],
    templatesLinks: [
      'https://example.com/davinci-stabilization-preset.drx',
      'https://example.com/ae-warp-stabilizer-preset.ffx'
    ],
    createdBy: 'Piotr Nowak',
    createdAt: '2024-01-20T16:30:00Z',
    tags: ['droneFootage', 'stabilization', 'davinci', 'afterEffects', 'postProduction']
  }
];

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get talent by ID
 */
export function getMockTalentById(id: string): Talent | undefined {
  return mockTalents.find(t => t.id === id);
}

/**
 * Get all tasks for an order
 */
export function getMockTasksForOrder(orderId: string): Task[] {
  return mockTasks.filter(t => t.projectId === orderId);
}

/**
 * Get order by ID
 */
export function getMockOrderById(id: string): Order | undefined {
  return mockOrders.find(o => o.id === id);
}

/**
 * Get at-risk tasks
 */
export function getMockAtRiskTasks(): Task[] {
  return mockTasks.filter(t => 
    t.riskStatus === 'AT_RISK' || 
    t.riskStatus === 'BLOCKED' || 
    t.riskStatus === 'DELAYED'
  );
}

/**
 * Get exploration tasks
 */
export function getMockExplorationTasks(): Task[] {
  return mockTasks.filter(t => t.taskType === 'EXPLORATION');
}

/**
 * Get production tasks
 */
export function getMockProductionTasks(): Task[] {
  return mockTasks.filter(t => t.taskType === 'PRODUCTION');
}

/**
 * Get mentoring-available talents
 */
export function getMockMentors(): Talent[] {
  return mockTalents.filter(t => t.availableForMentoring);
}
