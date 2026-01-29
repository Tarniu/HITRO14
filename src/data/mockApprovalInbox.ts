import { ApprovalItem, ProjectGate, InboxSLA } from '../types/approvalInbox';

export const mockApprovalItems: ApprovalItem[] = [
  {
    id: 'appr-1',
    orderId: '1001',
    projectName: 'Corporate Brand Video',
    type: 'payment',
    status: 'pending',
    priority: 'critical',
    title: 'Base Scope Payment',
    reason: 'Project is ready to start. Once paid, your production manager will kick off the pre-production phase.',
    impact: {
      cost: {
        amount: 8500,
        currency: 'PLN',
        breakdown: [
          { label: 'Production day', amount: 6000 },
          { label: 'Equipment', amount: 1500 },
          { label: 'Post-production', amount: 1000 }
        ]
      },
      blocksStart: true
    },
    dueBy: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
    owner: {
      id: 'pm1',
      name: 'Anna Kowalska',
      role: 'pm',
      avatarUrl: 'https://i.pravatar.cc/150?img=5'
    },
    requiredRole: ['billing_approver', 'final_decision_maker'],
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    requiresPayment: true,
    paymentAmount: 8500,
    paymentCurrency: 'PLN',
    autoApproveAfter: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'appr-2',
    orderId: '1001',
    projectName: 'Corporate Brand Video',
    type: 'change_order',
    status: 'pending',
    priority: 'high',
    title: 'Additional Filming Day',
    reason: 'To capture all planned scenes at the premium location, we recommend adding one extra filming day.',
    impact: {
      cost: {
        amount: 3200,
        currency: 'PLN',
        breakdown: [
          { label: 'Crew overtime', amount: 1800 },
          { label: 'Equipment rental', amount: 900 },
          { label: 'Location fee', amount: 500 }
        ]
      },
      time: {
        days: 2,
        description: 'Shifts final delivery by 2 days'
      },
      blocksStart: false,
      affectedScenes: ['Scene 3', 'Scene 7', 'Scene 12']
    },
    dueBy: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
    owner: {
      id: 'pm1',
      name: 'Anna Kowalska',
      role: 'pm'
    },
    requiredRole: ['billing_approver'],
    options: [
      {
        id: 'opt-1',
        label: 'Standard (recommended)',
        description: 'Full day with complete crew',
        cost: 3200,
        currency: 'PLN',
        timeImpact: '+2 days',
        recommended: true
      },
      {
        id: 'opt-2',
        label: 'Lean',
        description: 'Half day with minimal crew',
        cost: 1800,
        currency: 'PLN',
        timeImpact: '+2 days'
      },
      {
        id: 'opt-3',
        label: 'Scope cut',
        description: 'Remove 2 scenes from original plan',
        cost: 0,
        currency: 'PLN',
        timeImpact: '+0 days'
      }
    ],
    attachments: [
      {
        id: 'att-1',
        name: 'Change Order Breakdown.pdf',
        url: '#',
        type: 'pdf'
      }
    ],
    conversationPreview: {
      lastMessage: 'Możemy to omówić na jutrzejszym callu?',
      lastMessageBy: 'PM Anna',
      unreadCount: 2
    },
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    requiresPayment: true
  },
  {
    id: 'appr-3',
    orderId: '1002',
    projectName: 'Product Launch Campaign',
    type: 'licensing',
    status: 'pending',
    priority: 'high',
    title: 'Talent Licensing Rights',
    reason: 'Secure rights for featuring talent faces in social media campaigns for 12 months.',
    impact: {
      cost: {
        amount: 2400,
        currency: 'PLN'
      },
      time: {
        days: 0,
        description: 'No impact on timeline'
      },
      blocksStart: false,
      affectedTalents: ['Maria Nowak', 'Piotr Kowalski']
    },
    dueBy: new Date(Date.now() + 96 * 60 * 60 * 1000).toISOString(), // 4 days
    owner: {
      id: 'pm2',
      name: 'Jan Wiśniewski',
      role: 'pm'
    },
    requiredRole: ['billing_approver', 'final_decision_maker'],
    options: [
      {
        id: 'lic-1',
        label: '12-month social media',
        description: 'Instagram, Facebook, TikTok, LinkedIn',
        cost: 2400,
        currency: 'PLN',
        recommended: true
      },
      {
        id: 'lic-2',
        label: '6-month social media',
        description: 'Instagram, Facebook, TikTok, LinkedIn',
        cost: 1400,
        currency: 'PLN'
      }
    ],
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    requiresPayment: true
  },
  {
    id: 'appr-4',
    orderId: '1001',
    projectName: 'Corporate Brand Video',
    type: 'outcome_plan',
    status: 'pending',
    priority: 'medium',
    title: 'Outcome Plan Approval',
    reason: 'Confirm project KPIs and success metrics before production starts.',
    impact: {
      blocksStart: false
    },
    dueBy: new Date(Date.now() + 120 * 60 * 60 * 1000).toISOString(), // 5 days
    owner: {
      id: 'pm1',
      name: 'Anna Kowalska',
      role: 'pm'
    },
    requiredRole: ['approver', 'final_decision_maker'],
    attachments: [
      {
        id: 'att-2',
        name: 'Outcome Plan v1.2.pdf',
        url: '#',
        type: 'pdf'
      }
    ],
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    requiresPayment: false
  }
];

export const mockProjectGates: ProjectGate[] = [
  {
    id: 'gate-1',
    type: 'payment',
    name: 'Payment Gate',
    description: 'Base scope must be paid before project starts',
    status: 'at_risk',
    blocksProjectStart: true,
    requiredBy: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    relatedApprovalIds: ['appr-1']
  },
  {
    id: 'gate-2',
    type: 'licensing',
    name: 'Licensing Gate',
    description: 'Talent rights must be cleared before filming',
    status: 'waiting',
    blocksProjectStart: false,
    requiredBy: new Date(Date.now() + 96 * 60 * 60 * 1000).toISOString(),
    relatedApprovalIds: ['appr-3']
  },
  {
    id: 'gate-3',
    type: 'outcome',
    name: 'Outcome Plan Gate',
    description: 'Project goals and KPIs confirmed',
    status: 'waiting',
    blocksProjectStart: false,
    requiredBy: new Date(Date.now() + 120 * 60 * 60 * 1000).toISOString(),
    relatedApprovalIds: ['appr-4']
  }
];

export const mockInboxSLA: InboxSLA = {
  pmResponseTime: '<2h w dni robocze',
  nextProjectUpdate: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(), // 6 hours
  projectStatus: 'Pre-production • All on track'
};

// Helper to get pending count
export const getPendingApprovalCount = (items: ApprovalItem[], userId: string): number => {
  return items.filter(item => 
    item.status === 'pending' && 
    (!item.currentApprover || item.currentApprover.userId === userId)
  ).length;
};
