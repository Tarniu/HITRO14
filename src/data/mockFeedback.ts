import {
  ReviewVersion,
  ReviewStakeholder,
  TimecodeComment,
  FeedbackDecision,
  AIFeedbackSummary,
  ChangeOrderDraft,
  ReviewRiskAlert,
  ClientFeedbackDashboard,
  PMFeedbackDashboard,
  ProceedDecisionOptions
} from '../types/feedback';

/**
 * Mock Review Versions
 */
export const mockReviewVersions: ReviewVersion[] = [
  {
    id: 'review-v1',
    reviewId: 'review-001',
    projectId: 'project-123',
    versionNumber: 1,
    versionLabel: 'V1 - First Draft',
    fileUrl: 'https://example.com/videos/project-123-v1.mp4',
    thumbnailUrl: 'https://example.com/videos/project-123-v1-thumb.jpg',
    duration: 180,
    createdBy: 'pm-1',
    createdByName: 'Sarah PM',
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    status: 'AT_RISK',
    reviewWindow: {
      startAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      dueAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
      timeboxHours: 48,
      currentlyElapsed: 75
    },
    rules: {
      allowNewCommentsUntilDue: true,
      proceedIfNoResponse: true,
      proceedMode: 'FINAL_DECIDER_ONLY',
      autoReminders: true,
      reminderAt70Percent: true
    },
    stats: {
      totalStakeholders: 5,
      totalResponded: 3,
      totalComments: 12,
      totalMustChanges: 3,
      totalShouldChanges: 6,
      totalNiceToHave: 3,
      averageResponseTime: 14
    },
    triggersChangeOrder: false,
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
  }
];

/**
 * Mock Review Stakeholders
 */
export const mockStakeholders: ReviewStakeholder[] = [
  {
    id: 'stakeholder-001',
    reviewId: 'review-001',
    projectId: 'project-123',
    userId: 'client-1',
    email: 'jane@client.com',
    name: 'Jane Kowalski',
    company: 'ClientCorp',
    role: 'FINAL_DECIDER',
    isBlocking: true,
    inviteStatus: 'COMMENTED',
    invitedAt: new Date(Date.now() - 46 * 60 * 60 * 1000).toISOString(),
    lastOpenedAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
    lastViewedAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
    lastCommentedAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
    lastActionAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
    remindersSentCount: 0,
    hasApproved: false,
    hasRequestedChanges: false,
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    createdBy: 'pm-1'
  },
  {
    id: 'stakeholder-002',
    reviewId: 'review-001',
    projectId: 'project-123',
    email: 'marketing@client.com',
    name: 'Tom Marketing',
    company: 'ClientCorp',
    role: 'APPROVER',
    isBlocking: true,
    inviteStatus: 'APPROVED',
    invitedAt: new Date(Date.now() - 46 * 60 * 60 * 1000).toISOString(),
    lastOpenedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    lastViewedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    lastActionAt: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
    remindersSentCount: 0,
    hasApproved: true,
    hasRequestedChanges: false,
    respondedAt: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
    responseNote: 'Looks great, ready to go!',
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    createdBy: 'pm-1'
  },
  {
    id: 'stakeholder-003',
    reviewId: 'review-001',
    projectId: 'project-123',
    email: 'endclient@external.com',
    name: 'External Stakeholder',
    role: 'EXTERNAL_GUEST',
    isBlocking: false,
    inviteStatus: 'INVITED',
    invitedAt: new Date(Date.now() - 40 * 60 * 60 * 1000).toISOString(),
    inviteLink: 'https://hitro.app/review/magic/abc123xyz',
    inviteLinkExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    remindersSentCount: 1,
    lastReminderAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    hasApproved: false,
    hasRequestedChanges: false,
    createdAt: new Date(Date.now() - 40 * 60 * 60 * 1000).toISOString(),
    createdBy: 'client-1'
  }
];

/**
 * Mock Timecode Comments
 */
export const mockComments: TimecodeComment[] = [
  {
    id: 'comment-001',
    reviewId: 'review-001',
    versionId: 'review-v1',
    projectId: 'project-123',
    authorId: 'client-1',
    authorName: 'Jane Kowalski',
    authorEmail: 'jane@client.com',
    authorRole: 'FINAL_DECIDER',
    isExternalGuest: false,
    timecode: 15,
    timecodeFormatted: '00:15',
    category: 'COPY',
    severity: 'MUST',
    text: 'Company name should be "ACME Corporation" not "ACME Corp"',
    status: 'OPEN',
    assignedTo: 'talent-editor-1',
    assignedToName: 'Video Editor',
    isConflicting: false,
    createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'comment-002',
    reviewId: 'review-001',
    versionId: 'review-v1',
    projectId: 'project-123',
    authorId: 'client-1',
    authorName: 'Jane Kowalski',
    authorEmail: 'jane@client.com',
    authorRole: 'FINAL_DECIDER',
    isExternalGuest: false,
    timecode: 45,
    timecodeFormatted: '00:45',
    category: 'TIMING',
    severity: 'SHOULD',
    text: 'This section feels a bit slow — can we tighten it by 2-3 seconds?',
    status: 'OPEN',
    assignedTo: 'talent-editor-1',
    assignedToName: 'Video Editor',
    isConflicting: false,
    createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'comment-003',
    reviewId: 'review-001',
    versionId: 'review-v1',
    projectId: 'project-123',
    authorEmail: 'marketing@client.com',
    authorName: 'Tom Marketing',
    authorRole: 'APPROVER',
    isExternalGuest: false,
    timecode: 120,
    timecodeFormatted: '02:00',
    category: 'BRAND',
    severity: 'MUST',
    text: 'Logo needs to be the updated 2024 version (sent via email)',
    status: 'OPEN',
    assignedTo: 'talent-editor-1',
    assignedToName: 'Video Editor',
    isConflicting: false,
    createdAt: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString()
  }
];

/**
 * Mock AI Summary
 */
export const mockAISummary: AIFeedbackSummary = {
  reviewId: 'review-001',
  versionId: 'review-v1',
  mustChanges: [
    {
      category: 'COPY',
      description: 'Update company name to "ACME Corporation" (currently "ACME Corp")',
      timecode: 15,
      mentionedBy: 1
    },
    {
      category: 'BRAND',
      description: 'Replace logo with 2024 version',
      timecode: 120,
      mentionedBy: 1
    },
    {
      category: 'AUDIO',
      description: 'Lower background music volume in first 30 seconds',
      timecode: 10,
      mentionedBy: 2
    }
  ],
  shouldChanges: [
    {
      category: 'TIMING',
      description: 'Tighten middle section (00:45-01:00) by 2-3 seconds',
      timecode: 45,
      mentionedBy: 1
    },
    {
      category: 'STYLE',
      description: 'Consider slightly faster transitions between scenes',
      mentionedBy: 1
    }
  ],
  niceToHave: [
    {
      category: 'STYLE',
      description: 'Add subtle animation to product shot at 01:30'
    }
  ],
  conflicts: [],
  scopeChanges: [],
  overallSentiment: 'POSITIVE',
  readyToApprove: false,
  recommendations: [
    {
      action: 'Wait for final decider approval before proceeding',
      priority: 'HIGH',
      assignTo: 'PM'
    },
    {
      action: 'Address 3 critical "MUST" changes in next version',
      priority: 'CRITICAL',
      assignTo: 'TALENT'
    }
  ],
  generatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
};

/**
 * Mock Risk Alerts
 */
export const mockReviewRisks: ReviewRiskAlert[] = [
  {
    id: 'risk-review-001',
    reviewId: 'review-001',
    versionId: 'review-v1',
    type: 'APPROACHING_DEADLINE',
    severity: 'HIGH',
    title: 'Review Deadline Approaching (12h Remaining)',
    description: '75% of review window has elapsed. 2 key stakeholders haven\'t responded.',
    impact: 'Project timeline at risk if decision delayed beyond deadline',
    suggestedActions: [
      {
        action: 'Send reminder to key stakeholders',
        assignTo: 'PM',
        automated: true,
        ctaLabel: 'Send Reminder Now'
      },
      {
        action: 'Present "Proceed with current feedback" decision',
        assignTo: 'CLIENT',
        automated: false,
        ctaLabel: 'Make Decision'
      }
    ],
    status: 'ACTIVE',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  }
];

/**
 * Mock Proceed Decision Options
 */
export const mockProceedOptions: ProceedDecisionOptions = {
  reviewId: 'review-001',
  versionId: 'review-v1',
  totalStakeholders: 5,
  respondedStakeholders: 3,
  missingStakeholders: [
    {
      name: 'External Stakeholder',
      email: 'endclient@external.com',
      role: 'EXTERNAL_GUEST',
      isBlocking: false
    },
    {
      name: 'Sales Director',
      email: 'sales@client.com',
      role: 'COMMENTER',
      isBlocking: false
    }
  ],
  totalComments: 12,
  mustChanges: 3,
  shouldChanges: 6,
  options: [
    {
      type: 'PROCEED',
      label: 'Proceed with Current Feedback',
      description: 'Continue with the 12 comments we\'ve collected from 3 reviewers',
      impact: 'Project stays on schedule. We\'ll implement the feedback received and move to next version.',
      recommended: true
    },
    {
      type: 'EXTEND',
      label: 'Extend Review Window by 24 Hours',
      description: 'Give remaining reviewers another day to respond',
      impact: 'Delivery timeline shifts by 1 day. May affect final deadline.',
      recommended: false
    },
    {
      type: 'PAUSE',
      label: 'Pause Project Until All Respond',
      description: 'Wait indefinitely for all 5 reviewers',
      impact: 'Timeline at significant risk. May incur additional costs and delay delivery.',
      recommended: false
    }
  ],
  currentDueAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
  hoursRemaining: 12
};

/**
 * Mock Client Dashboard
 */
export const mockClientFeedbackDashboard: ClientFeedbackDashboard = {
  projectId: 'project-123',
  activeReview: {
    versionId: 'review-v1',
    versionNumber: 1,
    status: 'AT_RISK',
    dueAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
    hoursRemaining: 12,
    percentElapsed: 75
  },
  nextAction: {
    type: 'MAKE_DECISION',
    title: 'Decide: Proceed or Wait?',
    description: 'To keep your project on schedule, we need your decision on how to proceed',
    estimatedTime: '2 minutes',
    ctaLabel: 'Make Decision',
    urgent: true
  },
  stakeholdersSummary: {
    total: 5,
    responded: 3,
    pending: 2,
    blocked: 0
  },
  commentsSummary: {
    total: 12,
    must: 3,
    should: 6,
    niceToHave: 3,
    resolved: 0
  },
  aiSummaryAvailable: true,
  lastUpdated: new Date().toISOString()
};

/**
 * Mock PM Dashboard
 */
export const mockPMFeedbackDashboard: PMFeedbackDashboard = {
  projectId: 'project-123',
  allReviews: mockReviewVersions,
  activeRisks: mockReviewRisks,
  allStakeholders: mockStakeholders,
  allComments: mockComments,
  aiSummary: mockAISummary,
  changeOrderDrafts: [],
  nextActions: [
    {
      action: 'Send "proceed decision" modal to client',
      priority: 'CRITICAL',
      deadline: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString()
    },
    {
      action: 'Send reminder to external stakeholder',
      priority: 'MEDIUM'
    }
  ],
  timelineImpact: {
    onTrack: true,
    daysAtRisk: 0
  },
  lastUpdated: new Date().toISOString()
};
