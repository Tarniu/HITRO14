import { 
  Nudge, 
  MomentumScore, 
  NudgePreferences, 
  EscalationPolicy,
  KudosEvent,
  NoShowReschedule 
} from '../types/nudges';

/**
 * Mock Nudges - realistic examples across different sources and stages
 */

export const mockNudges: Nudge[] = [
  // CRITICAL: Payment approval (T+48h - about to auto-accept)
  {
    id: 'nudge-001',
    source: 'APPROVAL_PAYMENT',
    targetUserId: 'client-1',
    targetUserName: 'Sarah Chen',
    targetUserRole: 'client',
    contextId: 'approval-payment-001',
    contextType: 'APPROVAL',
    contextName: 'Final Payment - Product Photography',
    status: 'PENDING',
    priority: 'CRITICAL',
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    lastNudgedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    currentStage: 'T48_SOFT_ESCALATE',
    stageHistory: [
      {
        stage: 'T0_INITIAL',
        timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        channel: 'IN_APP',
        sent: true
      },
      {
        stage: 'T6_SOFT_REMINDER',
        timestamp: new Date(Date.now() - 42 * 60 * 60 * 1000).toISOString(),
        channel: 'IN_APP',
        sent: true
      },
      {
        stage: 'T24_ONE_TAP',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        channel: 'EMAIL',
        sent: true
      },
      {
        stage: 'T48_SOFT_ESCALATE',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        channel: 'IN_APP',
        sent: true
      }
    ],
    title: 'Payment approval needed',
    message: 'To keep your project on schedule, we need quick approval of the final payment.',
    suggestedAction: 'Review and approve payment',
    oneTapReplies: [
      {
        id: 'reply-1',
        label: 'Approve & Pay',
        icon: '✓',
        action: 'APPROVE'
      },
      {
        id: 'reply-2',
        label: 'Ask PM',
        icon: '❓',
        action: 'ASK_PM',
        requiresInput: true
      },
      {
        id: 'reply-3',
        label: 'Review Tomorrow',
        icon: '⏳',
        action: 'SNOOZE_24H'
      }
    ],
    impactChips: [
      {
        type: 'TIME',
        value: '-2 days',
        sentiment: 'NEGATIVE'
      },
      {
        type: 'COST',
        value: '+$0',
        sentiment: 'NEUTRAL'
      },
      {
        type: 'RISK',
        value: 'Schedule risk',
        sentiment: 'NEGATIVE'
      }
    ],
    snoozeCount: 1,
    hasDefaultDecision: true,
    defaultDecision: 'Proceed with approved budget and timeline'
  },

  // HIGH: Change order approval (T+24h - one-tap options)
  {
    id: 'nudge-002',
    source: 'APPROVAL_CHANGE_ORDER',
    targetUserId: 'client-1',
    targetUserName: 'Sarah Chen',
    targetUserRole: 'client',
    contextId: 'approval-change-001',
    contextType: 'APPROVAL',
    contextName: 'Add 2 extra locations',
    status: 'PENDING',
    priority: 'HIGH',
    createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(),
    lastNudgedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 23 * 60 * 60 * 1000).toISOString(),
    currentStage: 'T24_ONE_TAP',
    stageHistory: [
      {
        stage: 'T0_INITIAL',
        timestamp: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(),
        channel: 'IN_APP',
        sent: true
      },
      {
        stage: 'T6_SOFT_REMINDER',
        timestamp: new Date(Date.now() - 19 * 60 * 60 * 1000).toISOString(),
        channel: 'IN_APP',
        sent: true
      },
      {
        stage: 'T24_ONE_TAP',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        channel: 'EMAIL',
        sent: true
      }
    ],
    title: 'Change order approval needed',
    message: 'Your PM proposed adding 2 extra locations. Quick decision helps maintain momentum.',
    suggestedAction: 'Approve or suggest alternatives',
    oneTapReplies: [
      {
        id: 'reply-4',
        label: 'Approve',
        icon: '✓',
        action: 'APPROVE'
      },
      {
        id: 'reply-5',
        label: 'Reject',
        icon: '✗',
        action: 'REJECT',
        requiresInput: true
      },
      {
        id: 'reply-6',
        label: 'Discuss with PM',
        icon: '💬',
        action: 'ASK_PM'
      },
      {
        id: 'reply-7',
        label: 'Delegate',
        icon: '👤',
        action: 'DELEGATE',
        requiresInput: true
      }
    ],
    impactChips: [
      {
        type: 'COST',
        value: '+$800',
        sentiment: 'NEGATIVE'
      },
      {
        type: 'TIME',
        value: '+4 hours',
        sentiment: 'NEGATIVE'
      },
      {
        type: 'QUALITY',
        value: 'More variety',
        sentiment: 'POSITIVE'
      }
    ],
    snoozeCount: 0,
    hasDefaultDecision: false
  },

  // MEDIUM: Talent acceptance (T+6h - soft reminder)
  {
    id: 'nudge-003',
    source: 'TALENT_ACCEPTANCE',
    targetUserId: 'talent-2',
    targetUserName: 'Alex Rivers',
    targetUserRole: 'talent',
    contextId: 'order-123',
    contextType: 'ORDER',
    contextName: 'Fashion Editorial Shoot',
    status: 'PENDING',
    priority: 'MEDIUM',
    createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
    lastNudgedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() + 17 * 60 * 60 * 1000).toISOString(),
    currentStage: 'T6_SOFT_REMINDER',
    stageHistory: [
      {
        stage: 'T0_INITIAL',
        timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
        channel: 'IN_APP',
        sent: true
      },
      {
        stage: 'T6_SOFT_REMINDER',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        channel: 'IN_APP',
        sent: true
      }
    ],
    title: 'Project assignment awaiting confirmation',
    message: 'You\'ve been matched for a fashion editorial shoot. Confirm to lock in the booking.',
    suggestedAction: 'Accept or decline project',
    oneTapReplies: [
      {
        id: 'reply-8',
        label: 'Accept',
        icon: '✓',
        action: 'APPROVE'
      },
      {
        id: 'reply-9',
        label: 'Decline',
        icon: '✗',
        action: 'REJECT',
        requiresInput: true
      },
      {
        id: 'reply-10',
        label: 'Ask Questions',
        icon: '❓',
        action: 'ASK_PM'
      }
    ],
    snoozeCount: 0,
    hasDefaultDecision: false
  },

  // LOW: Missing availability (T+0 - initial)
  {
    id: 'nudge-004',
    source: 'MISSING_AVAILABILITY',
    targetUserId: 'talent-3',
    targetUserName: 'Jordan Smith',
    targetUserRole: 'talent',
    contextId: 'profile-talent-3',
    contextType: 'TASK',
    contextName: 'Update availability calendar',
    status: 'PENDING',
    priority: 'LOW',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    currentStage: 'T0_INITIAL',
    stageHistory: [
      {
        stage: 'T0_INITIAL',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        channel: 'IN_APP',
        sent: true
      }
    ],
    title: 'Availability calendar needs update',
    message: 'Keep your calendar current to receive relevant project matches.',
    suggestedAction: 'Update your next 30 days availability',
    oneTapReplies: [
      {
        id: 'reply-11',
        label: 'Update Now',
        icon: '📅',
        action: 'APPROVE'
      },
      {
        id: 'reply-12',
        label: 'Remind Tomorrow',
        icon: '⏳',
        action: 'SNOOZE_24H'
      }
    ],
    snoozeCount: 0,
    hasDefaultDecision: false
  }
];

/**
 * Mock Momentum Scores
 */

export const mockMomentumScores: Record<string, MomentumScore> = {
  'client-1': {
    userId: 'client-1',
    userType: 'client',
    responseReliability: 92,
    avgResponseTime: 3.5,
    onTimeConfirmations: 23,
    totalConfirmations: 25,
    kudosReceived: [
      {
        id: 'kudos-001',
        type: 'FAST_RESPONSE',
        message: 'Lightning-fast approval — helped us stay ahead of schedule!',
        earnedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        fromRole: 'system'
      },
      {
        id: 'kudos-002',
        type: 'HELPFUL_FEEDBACK',
        message: 'Clear, detailed feedback accelerated the edit process by ~1 day.',
        earnedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        fromRole: 'pm'
      }
    ],
    currentStreak: 8,
    lastUpdated: new Date().toISOString()
  },

  'talent-2': {
    userId: 'talent-2',
    userType: 'talent',
    responseReliability: 96,
    avgResponseTime: 1.8,
    onTimeConfirmations: 18,
    totalConfirmations: 18,
    deliveryMomentum: 'GREEN',
    onTimeDeliveries: 15,
    lateDeliveries: 1,
    noShows: 0,
    kudosReceived: [
      {
        id: 'kudos-003',
        type: 'EXCELLENT_DELIVERY',
        message: 'Outstanding work — delivered 2 hours early with perfect quality!',
        earnedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        fromRole: 'pm'
      },
      {
        id: 'kudos-004',
        type: 'STREAK_MILESTONE',
        message: '10-project streak with 100% reliability. Verified partner status earned!',
        earnedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        fromRole: 'admin'
      }
    ],
    currentStreak: 12,
    lastUpdated: new Date().toISOString()
  }
};

/**
 * Mock Nudge Preferences
 */

export const mockNudgePreferences: Record<string, NudgePreferences> = {
  'client-1': {
    userId: 'client-1',
    enableInApp: true,
    enableEmail: true,
    enablePush: false,
    enableSms: false,
    maxNudgesPerDay: 2,
    maxEmailsPerWeek: 2,
    quietHoursEnabled: true,
    quietHoursStart: '20:00',
    quietHoursEnd: '08:00',
    timezone: 'America/New_York'
  },

  'talent-2': {
    userId: 'talent-2',
    enableInApp: true,
    enableEmail: true,
    enablePush: true,
    enableSms: false,
    maxNudgesPerDay: 3,
    maxEmailsPerWeek: 3,
    quietHoursEnabled: true,
    quietHoursStart: '22:00',
    quietHoursEnd: '09:00',
    timezone: 'America/Los_Angeles'
  }
};

/**
 * Mock Escalation Policies
 */

export const mockEscalationPolicies: EscalationPolicy[] = [
  {
    // Default global policy
    t6_enabled: true,
    t24_enabled: true,
    t48_enabled: true,
    t72_enabled: true,
    t6_channels: ['IN_APP'],
    t24_channels: ['IN_APP', 'EMAIL'],
    t48_channels: ['IN_APP', 'EMAIL', 'PUSH'],
    t72_channels: ['IN_APP', 'EMAIL'],
    autoAcceptEnabled: true,
    autoAcceptAfterHours: 72,
    autoAcceptScope: ['APPROVAL_OUTCOME', 'FEEDBACK_BRIEF_CONFIRMATION'],
    humanEscalationRole: 'PM',
    criticalGates: ['APPROVAL_PAYMENT', 'APPROVAL_LEGAL', 'APPROVAL_LICENSING']
  }
];

/**
 * Mock No-Show Reschedule
 */

export const mockNoShowReschedules: NoShowReschedule[] = [
  {
    id: 'noshow-001',
    originalConsultationId: 'consult-123',
    noShowParty: 'CLIENT',
    noShowAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    originalDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    duration: 60,
    price: 500,
    currency: 'PLN',
    isPaid: true,
    availableSlots: [
      {
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        time: '10:00',
        specialistId: 'specialist-1',
        specialistName: 'Maria Kowalska'
      },
      {
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        time: '14:00',
        specialistId: 'specialist-1',
        specialistName: 'Maria Kowalska'
      },
      {
        date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        time: '11:00',
        specialistId: 'specialist-2',
        specialistName: 'Jan Nowak'
      }
    ],
    status: 'PENDING',
    rescheduleDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    nudgesSent: 1,
    lastNudgeAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  }
];

/**
 * Mock Kudos Events (for toast display)
 */

export const mockKudosEvents: KudosEvent[] = [
  {
    id: 'kudos-toast-001',
    userId: 'client-1',
    userName: 'Sarah Chen',
    type: 'FAST_RESPONSE',
    message: 'Quick approval helped us move forward without delay!',
    impact: 'Saved ~1 day on project timeline',
    contextId: 'approval-001',
    contextType: 'APPROVAL',
    earnedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    shownToUser: false
  }
];
