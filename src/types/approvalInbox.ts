// Client Approval Inbox types for HITRO

export type ApprovalItemType = 
  | 'payment' 
  | 'change_order' 
  | 'licensing' 
  | 'outcome_plan' 
  | 'brief_lock' 
  | 'consultation' 
  | 'contract';

export type ApprovalItemStatus = 
  | 'pending' 
  | 'approved' 
  | 'rejected' 
  | 'paid' 
  | 'delegated' 
  | 'waiting_on_others';

export type ApprovalItemPriority = 'critical' | 'high' | 'medium' | 'low';

export type PaymentMethod = 'card' | 'debit' | 'invoice_14' | 'transfer';

export type ProjectGateType = 'payment' | 'licensing' | 'outcome';

export type ProjectGate = {
  id: string;
  type: ProjectGateType;
  name: string;
  description: string;
  status: 'ready' | 'waiting' | 'at_risk';
  blocksProjectStart: boolean;
  requiredBy?: string;
  relatedApprovalIds: string[];
};

export type ApprovalOption = {
  id: string;
  label: string;
  description: string;
  cost?: number;
  currency?: string;
  timeImpact?: string;
  recommended?: boolean;
};

export type ApprovalImpact = {
  cost?: {
    amount: number;
    currency: string;
    breakdown?: { label: string; amount: number }[];
  };
  time?: {
    days: number;
    description: string;
  };
  blocksStart: boolean;
  affectedScenes?: string[];
  affectedTalents?: string[];
};

export type ApprovalItem = {
  id: string;
  orderId: string;
  projectName: string;
  type: ApprovalItemType;
  status: ApprovalItemStatus;
  priority: ApprovalItemPriority;
  title: string;
  reason: string; // 1-sentence explanation, no legal tone
  impact: ApprovalImpact;
  dueBy?: string;
  owner: {
    id: string;
    name: string;
    role: 'pm' | 'admin' | 'talent';
    avatarUrl?: string;
  };
  requiredRole?: string[]; // Which team member roles can approve this
  currentApprover?: {
    userId: string;
    name: string;
    role: string;
  };
  options?: ApprovalOption[]; // If there are variants (Standard/Lean/Premium)
  attachments?: {
    id: string;
    name: string;
    url: string;
    type: 'pdf' | 'doc' | 'image' | 'link';
  }[];
  conversationPreview?: {
    lastMessage: string;
    lastMessageBy: string;
    unreadCount: number;
  };
  createdAt: string;
  updatedAt: string;
  requiresPayment: boolean;
  paymentAmount?: number;
  paymentCurrency?: string;
  autoApproveAfter?: string; // ISO date when auto-approve kicks in
};

export type ApprovalDecision = {
  id: string;
  approvalItemId: string;
  decidedBy: string;
  decidedAt: string;
  decision: 'approved' | 'rejected' | 'delegated';
  selectedOptionId?: string;
  comment?: string;
  paymentMethod?: PaymentMethod;
  paymentTransactionId?: string;
  delegatedTo?: string;
};

export type ApprovalConversation = {
  id: string;
  approvalItemId: string;
  messages: {
    id: string;
    userId: string;
    userName: string;
    userRole: string;
    message: string;
    timestamp: string;
    isInternal: boolean; // PM/Admin only messages
  }[];
};

export type InboxFilter = 'all' | 'needs_my_action' | 'waiting_on_others' | 'completed';

export type InboxSLA = {
  pmResponseTime: string; // e.g., "<2h w dni robocze"
  nextProjectUpdate?: string; // ISO date
  projectStatus: string;
};

// Helper functions
export const getApprovalItemBadgeColor = (type: ApprovalItemType): string => {
  const colors: Record<ApprovalItemType, string> = {
    payment: 'bg-green-100 text-green-800',
    change_order: 'bg-blue-100 text-blue-800',
    licensing: 'bg-purple-100 text-purple-800',
    outcome_plan: 'bg-amber-100 text-amber-800',
    brief_lock: 'bg-orange-100 text-orange-800',
    consultation: 'bg-pink-100 text-pink-800',
    contract: 'bg-gray-100 text-gray-800'
  };
  return colors[type];
};

export const getApprovalItemTypeLabel = (type: ApprovalItemType, language: 'pl' | 'en'): string => {
  const labels: Record<ApprovalItemType, { pl: string; en: string }> = {
    payment: { pl: 'Płatność', en: 'Payment' },
    change_order: { pl: 'Change Order', en: 'Change Order' },
    licensing: { pl: 'Licencje', en: 'Licensing' },
    outcome_plan: { pl: 'Outcome Plan', en: 'Outcome Plan' },
    brief_lock: { pl: 'Brief Lock', en: 'Brief Lock' },
    consultation: { pl: 'Konsultacja', en: 'Consultation' },
    contract: { pl: 'Umowa', en: 'Contract' }
  };
  return labels[type][language];
};

export const getPriorityIcon = (priority: ApprovalItemPriority): string => {
  if (priority === 'critical') return '🔴';
  if (priority === 'high') return '🟠';
  if (priority === 'medium') return '🟡';
  return '🟢';
};

export const canUserApproveItem = (item: ApprovalItem, userRole: string): boolean => {
  if (!item.requiredRole || item.requiredRole.length === 0) return true;
  return item.requiredRole.includes(userRole);
};

export const sortApprovalItems = (items: ApprovalItem[]): ApprovalItem[] => {
  return [...items].sort((a, b) => {
    // 1. Critical blocking items first
    if (a.impact.blocksStart && !b.impact.blocksStart) return -1;
    if (!a.impact.blocksStart && b.impact.blocksStart) return 1;

    // 2. Priority
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const aPrio = priorityOrder[a.priority];
    const bPrio = priorityOrder[b.priority];
    if (aPrio !== bPrio) return aPrio - bPrio;

    // 3. Due date (closest first)
    if (a.dueBy && b.dueBy) {
      return new Date(a.dueBy).getTime() - new Date(b.dueBy).getTime();
    }
    if (a.dueBy && !b.dueBy) return -1;
    if (!a.dueBy && b.dueBy) return 1;

    // 4. Most recent first
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
};
