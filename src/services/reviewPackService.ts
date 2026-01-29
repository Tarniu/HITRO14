/**
 * REVIEW PACK SERVICE - Zarządzanie Review Packs i SLA
 * 
 * Obsługuje:
 * - Tworzenie i wysyłanie review packs
 * - Zarządzanie SLA i automatyczne przypomnienia
 * - Eskalacje po przekroczeniu deadline
 * - Client extension requests
 * - PM "Continue Without Full Feedback" decisions
 * - Audit trail dla wszystkich decyzji
 */

import { ReviewPack, ReviewPackStatus, ReviewerStatus, ReviewDecision, Order, OrderTask, User } from '../types/core';
import { toast } from 'sonner';

/**
 * Tworzy nowy Review Pack
 */
export function createReviewPack(
  orderId: string,
  taskId: string,
  creatorUser: User,
  approvalOwnerId: string,
  approvalOwnerName: string,
  options: {
    title: string;
    description?: string;
    fileUrl?: string;
    fileType?: 'VIDEO' | 'IMAGE' | 'PDF' | 'LINK' | 'OTHER';
    thumbnailUrl?: string;
    slaHours?: number;
    versionId?: string;
    additionalReviewers?: { userId: string; userName: string; userAvatar?: string }[];
    questions?: Array<{
      question: string;
      type: 'YES_NO' | 'RATING' | 'TEXT' | 'MULTIPLE_CHOICE';
      required: boolean;
      options?: string[];
    }>;
  }
): ReviewPack {
  const now = new Date();
  const slaHours = options.slaHours || 48; // Default 48h
  const dueAt = new Date(now.getTime() + slaHours * 60 * 60 * 1000);

  const reviewPack: ReviewPack = {
    id: `rp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    orderId,
    taskId,
    versionId: options.versionId,
    
    // Content
    title: options.title,
    description: options.description,
    fileUrl: options.fileUrl,
    fileType: options.fileType,
    thumbnailUrl: options.thumbnailUrl,
    
    // Creator
    createdBy: creatorUser.id,
    createdByName: creatorUser.name,
    createdByRole: creatorUser.type === 'admin' ? 'ADMIN' : 'PM',
    createdAt: now.toISOString(),
    
    // Status
    status: 'DRAFT',
    
    // SLA
    slaHours,
    dueAt: dueAt.toISOString(),
    
    // Approval Owner
    approvalOwnerId,
    approvalOwnerName,
    approvalOwnerRole: 'APPROVAL_OWNER',
    
    // Additional Reviewers
    reviewers: (options.additionalReviewers || []).map(r => ({
      userId: r.userId,
      userName: r.userName,
      userAvatar: r.userAvatar,
      role: 'REVIEWER',
      status: 'PENDING' as ReviewerStatus,
    })),
    
    // Questions
    questions: (options.questions || []).map((q, idx) => ({
      id: `q_${idx}`,
      question: q.question,
      type: q.type,
      required: q.required,
      options: q.options,
      answers: [],
    })),
    
    // Comments & Decisions
    comments: [],
    decisionHistory: [],
    
    // Grace Policy
    gracePolicy: 'AUTO_ESCALATE', // Default: eskaluj po przekroczeniu
    
    updatedAt: now.toISOString(),
  };

  console.log('✅ Created Review Pack:', reviewPack.id, reviewPack.title);
  return reviewPack;
}

/**
 * Wysyła Review Pack do reviewerów
 */
export function sendReviewPack(reviewPack: ReviewPack): ReviewPack {
  const now = new Date();
  
  const updatedPack: ReviewPack = {
    ...reviewPack,
    status: 'SENT',
    sentAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  console.log('📧 Sent Review Pack:', reviewPack.id, 'to', reviewPack.approvalOwnerName);
  
  // TODO: Backend should send email/notification to approval owner
  // TODO: Backend should send notification to additional reviewers
  
  return updatedPack;
}

/**
 * Sprawdza status SLA i zwraca stan review pack
 */
export function checkReviewPackSLA(reviewPack: ReviewPack): {
  status: 'ON_TIME' | 'DUE_SOON' | 'OVERDUE' | 'EXPIRED';
  hoursRemaining: number;
  percentage: number; // 0-100, ile czasu pozostało
} {
  const now = new Date();
  const dueAt = new Date(reviewPack.dueAt);
  const sentAt = reviewPack.sentAt ? new Date(reviewPack.sentAt) : new Date(reviewPack.createdAt);
  
  const totalTime = dueAt.getTime() - sentAt.getTime();
  const timeElapsed = now.getTime() - sentAt.getTime();
  const timeRemaining = dueAt.getTime() - now.getTime();
  
  const hoursRemaining = timeRemaining / (1000 * 60 * 60);
  const percentage = Math.max(0, Math.min(100, (timeRemaining / totalTime) * 100));
  
  let status: 'ON_TIME' | 'DUE_SOON' | 'OVERDUE' | 'EXPIRED' = 'ON_TIME';
  
  if (reviewPack.status === 'EXPIRED') {
    status = 'EXPIRED';
  } else if (hoursRemaining < 0) {
    status = 'OVERDUE';
  } else if (hoursRemaining < 24) {
    status = 'DUE_SOON';
  }
  
  return {
    status,
    hoursRemaining,
    percentage,
  };
}

/**
 * Automatyczne przypomnienia dla Review Pack
 */
export function checkReviewPackReminders(reviewPack: ReviewPack, currentUser: User): void {
  if (reviewPack.status !== 'SENT' && reviewPack.status !== 'IN_REVIEW') {
    return; // Tylko dla wysłanych review packs
  }
  
  const sla = checkReviewPackSLA(reviewPack);
  
  // Przypomnienie 24h przed deadline
  if (sla.hoursRemaining > 0 && sla.hoursRemaining <= 24 && sla.hoursRemaining > 23) {
    if (currentUser.id === reviewPack.approvalOwnerId) {
      toast.warning('⏰ Review kończy się za 24h', {
        description: `"${reviewPack.title}" wymaga Twojej decyzji do jutra.`,
        duration: 8000,
      });
    }
  }
  
  // Przypomnienie w dniu deadline
  if (sla.hoursRemaining > 0 && sla.hoursRemaining <= 4) {
    if (currentUser.id === reviewPack.approvalOwnerId) {
      toast.error('🚨 Review kończy się dziś!', {
        description: `"${reviewPack.title}" - ostatnie ${Math.round(sla.hoursRemaining)}h na decyzję.`,
        duration: 10000,
      });
    }
  }
  
  // Po przekroczeniu deadline
  if (sla.status === 'OVERDUE') {
    if (currentUser.id === reviewPack.approvalOwnerId) {
      toast.error('❌ Review przekroczył deadline', {
        description: `"${reviewPack.title}" - projekt jest teraz opóźniony.`,
        duration: 10000,
      });
    }
  }
}

/**
 * Eskaluje Review Pack po przekroczeniu SLA
 */
export function escalateReviewPack(
  reviewPack: ReviewPack,
  escalateTo: string // PM lub Admin userId
): ReviewPack {
  const now = new Date();
  
  const updatedPack: ReviewPack = {
    ...reviewPack,
    status: 'EXPIRED',
    escalatedAt: now.toISOString(),
    escalatedTo,
    updatedAt: now.toISOString(),
  };

  console.log('🚨 Escalated Review Pack:', reviewPack.id, 'to', escalateTo);
  
  // TODO: Backend should notify PM/Admin
  // TODO: Backend should update related task to BLOCKED status
  
  return updatedPack;
}

/**
 * Client prosi o więcej czasu
 */
export function requestReviewExtension(
  reviewPack: ReviewPack,
  reason: string,
  proposedDueAt: string
): ReviewPack {
  const now = new Date();
  
  const updatedPack: ReviewPack = {
    ...reviewPack,
    extensionRequested: true,
    extensionRequestedAt: now.toISOString(),
    extensionReason: reason,
    extensionProposedDueAt: proposedDueAt,
    extensionStatus: 'PENDING',
    updatedAt: now.toISOString(),
  };

  console.log('⏱️ Extension requested for Review Pack:', reviewPack.id, 'until', proposedDueAt);
  
  // TODO: Backend should notify PM
  
  return updatedPack;
}

/**
 * PM odpowiada na prośbę o przedłużenie
 */
export function respondToExtensionRequest(
  reviewPack: ReviewPack,
  approved: boolean,
  pmUserId: string,
  pmUserName: string,
  newDueAt?: string
): ReviewPack {
  const now = new Date();
  
  let updatedPack: ReviewPack = {
    ...reviewPack,
    extensionStatus: approved ? 'APPROVED' : 'REJECTED',
    updatedAt: now.toISOString(),
  };

  if (approved && newDueAt) {
    updatedPack = {
      ...updatedPack,
      dueAt: newDueAt,
    };
    
    // Add decision to history
    const decision: ReviewDecision = {
      id: `dec_${Date.now()}`,
      decidedBy: pmUserId,
      decidedByName: pmUserName,
      decision: 'EXTEND_DEADLINE',
      notes: `Extension approved: ${reviewPack.extensionReason}`,
      timestamp: now.toISOString(),
      newETA: newDueAt,
    };
    
    updatedPack.decisionHistory = [...updatedPack.decisionHistory, decision];
    
    console.log('✅ Extension approved for Review Pack:', reviewPack.id, 'new due:', newDueAt);
  } else {
    console.log('❌ Extension rejected for Review Pack:', reviewPack.id);
  }
  
  return updatedPack;
}

/**
 * PM decyduje "Kontynuuj mimo braku pełnego feedbacku"
 */
export function continueWithoutFullFeedback(
  reviewPack: ReviewPack,
  pmUserId: string,
  pmUserName: string,
  mode: 'WITH_CURRENT_FEEDBACK' | 'WITH_ASSUMPTIONS',
  assumptions?: string
): ReviewPack {
  const now = new Date();
  
  const decision: ReviewDecision = {
    id: `dec_${Date.now()}`,
    decidedBy: pmUserId,
    decidedByName: pmUserName,
    decision: 'CONTINUE_WITHOUT_FULL_FEEDBACK',
    notes: mode === 'WITH_CURRENT_FEEDBACK' 
      ? 'Kontynuujemy z obecnym feedbackiem'
      : 'Kontynuujemy z założeniami PM',
    timestamp: now.toISOString(),
    continueMode: mode,
    assumptions,
  };

  const updatedPack: ReviewPack = {
    ...reviewPack,
    status: 'APPROVED', // Traktujemy jako approved
    completedAt: now.toISOString(),
    decisionHistory: [...reviewPack.decisionHistory, decision],
    updatedAt: now.toISOString(),
  };

  console.log('⚡ Continue without full feedback:', reviewPack.id, mode);
  
  // TODO: Backend should:
  // 1. Update related task to IN_PROGRESS or next state
  // 2. Log this decision in audit trail
  // 3. Notify client of decision
  // 4. Update order timeline/forecast
  
  return updatedPack;
}

/**
 * Approval Owner zatwierdza Review Pack
 */
export function approveReviewPack(
  reviewPack: ReviewPack,
  approverId: string,
  approverName: string,
  notes?: string
): ReviewPack {
  const now = new Date();
  
  const decision: ReviewDecision = {
    id: `dec_${Date.now()}`,
    decidedBy: approverId,
    decidedByName: approverName,
    decision: 'APPROVED',
    notes,
    timestamp: now.toISOString(),
  };

  const updatedPack: ReviewPack = {
    ...reviewPack,
    status: 'APPROVED',
    completedAt: now.toISOString(),
    decisionHistory: [...reviewPack.decisionHistory, decision],
    updatedAt: now.toISOString(),
  };

  console.log('✅ Review Pack approved:', reviewPack.id, 'by', approverName);
  
  // TODO: Backend should:
  // 1. Update related task to next state
  // 2. Notify PM
  // 3. Update order timeline
  
  return updatedPack;
}

/**
 * Approval Owner prosi o zmiany
 */
export function requestChanges(
  reviewPack: ReviewPack,
  requesterId: string,
  requesterName: string,
  notes: string
): ReviewPack {
  const now = new Date();
  
  const decision: ReviewDecision = {
    id: `dec_${Date.now()}`,
    decidedBy: requesterId,
    decidedByName: requesterName,
    decision: 'CHANGES_REQUESTED',
    notes,
    timestamp: now.toISOString(),
  };

  const updatedPack: ReviewPack = {
    ...reviewPack,
    status: 'CHANGES_REQUESTED',
    completedAt: now.toISOString(),
    decisionHistory: [...reviewPack.decisionHistory, decision],
    updatedAt: now.toISOString(),
  };

  console.log('🔄 Changes requested for Review Pack:', reviewPack.id, 'by', requesterName);
  
  // TODO: Backend should:
  // 1. Update related task back to IN_PROGRESS or appropriate state
  // 2. Notify PM and talent
  // 3. Update order timeline with potential delay
  
  return updatedPack;
}

/**
 * Pobiera wszystkie Review Packs dla zamówienia
 */
export function getReviewPacksForOrder(
  orderId: string,
  allReviewPacks: ReviewPack[]
): ReviewPack[] {
  return allReviewPacks.filter(rp => rp.orderId === orderId);
}

/**
 * Pobiera Review Packs wymagające akcji od użytkownika
 */
export function getReviewPacksRequiringAction(
  userId: string,
  allReviewPacks: ReviewPack[]
): ReviewPack[] {
  return allReviewPacks.filter(rp => {
    // Approval owner i status SENT/IN_REVIEW
    if (rp.approvalOwnerId === userId && (rp.status === 'SENT' || rp.status === 'IN_REVIEW')) {
      return true;
    }
    
    // Reviewer który jeszcze nie odpowiedział
    const reviewer = rp.reviewers.find(r => r.userId === userId && r.status === 'PENDING');
    if (reviewer) {
      return true;
    }
    
    return false;
  });
}

/**
 * Formatuje czas pozostały do deadline
 */
export function formatTimeRemaining(hoursRemaining: number): string {
  if (hoursRemaining < 0) {
    const hoursOverdue = Math.abs(hoursRemaining);
    if (hoursOverdue < 24) {
      return `${Math.round(hoursOverdue)}h temu`;
    } else {
      const daysOverdue = Math.floor(hoursOverdue / 24);
      return `${daysOverdue} ${daysOverdue === 1 ? 'dzień' : 'dni'} temu`;
    }
  } else if (hoursRemaining < 1) {
    const minutesRemaining = Math.round(hoursRemaining * 60);
    return `${minutesRemaining} min`;
  } else if (hoursRemaining < 24) {
    return `${Math.round(hoursRemaining)}h`;
  } else {
    const daysRemaining = Math.floor(hoursRemaining / 24);
    const extraHours = Math.round(hoursRemaining % 24);
    if (extraHours > 0) {
      return `${daysRemaining}d ${extraHours}h`;
    }
    return `${daysRemaining} ${daysRemaining === 1 ? 'dzień' : 'dni'}`;
  }
}

/**
 * Aktualizuje task na podstawie statusu Review Pack
 */
export function updateTaskFromReviewPack(
  task: OrderTask,
  reviewPack: ReviewPack
): OrderTask {
  const updatedTask = { ...task };

  switch (reviewPack.status) {
    case 'APPROVED':
      updatedTask.status = 'completed';
      updatedTask.state = 'DONE';
      updatedTask.actualEndDate = reviewPack.completedAt;
      break;
      
    case 'CHANGES_REQUESTED':
      updatedTask.status = 'in_progress';
      updatedTask.state = 'IN_PROGRESS';
      break;
      
    case 'EXPIRED':
      updatedTask.status = 'blocked';
      updatedTask.state = 'BLOCKED';
      break;
      
    case 'SENT':
    case 'IN_REVIEW':
      updatedTask.status = 'waiting_for_client';
      updatedTask.state = 'WAITING_ON_CLIENT';
      break;
  }

  return updatedTask;
}
