/**
 * MENTOR SESSION SERVICE
 * 
 * Zarządzanie sesjami mentoringowymi - tworzenie, zatwierdzanie, zakończenie
 */

import { MentorSession, MentorSessionStatus, Order, OrderTask, MentorTopic } from '../types/core';
import { requiresClientApproval } from './mentorMatchingService';

// Create mentor session request
export function createMentorSessionRequest(params: {
  orderId: string;
  taskId: string;
  menteeTalentId: string;
  menteeTalentName: string;
  menteeTalentAvatar?: string;
  mentorTalentId: string;
  mentorTalentName: string;
  mentorTalentAvatar?: string;
  durationMinutes: 30 | 60 | 120;
  topic: string;
  problemDescription: string;
  rateInternal: number;
  confidenceScore: number;
  order: Order;
  existingSessionsCount: number;
}): MentorSession {
  const totalInternalCost = (params.rateInternal / 60) * params.durationMinutes;
  
  // Check if requires client approval
  const approvalCheck = requiresClientApproval(
    totalInternalCost,
    params.order,
    params.existingSessionsCount
  );
  
  // Decide if client is charged or HITRO sponsors
  const isClientCharged = approvalCheck.required;
  const priceToClient = isClientCharged ? Math.round(totalInternalCost * 1.3) : undefined; // 30% markup if client charged
  
  const session: MentorSession = {
    id: `mentor_session_${Date.now()}`,
    orderId: params.orderId,
    taskId: params.taskId,
    
    menteeTalentId: params.menteeTalentId,
    menteeTalentName: params.menteeTalentName,
    menteeTalentAvatar: params.menteeTalentAvatar,
    
    mentorTalentId: params.mentorTalentId,
    mentorTalentName: params.mentorTalentName,
    mentorTalentAvatar: params.mentorTalentAvatar,
    
    durationMinutes: params.durationMinutes,
    topic: params.topic,
    problemDescription: params.problemDescription,
    
    rateInternal: params.rateInternal,
    totalInternalCost: Math.round(totalInternalCost),
    priceToClient,
    isClientCharged,
    isSponsoredByHitro: !isClientCharged,
    
    status: 'PROPOSED',
    requiresClientApproval: approvalCheck.required,
    
    taskConfidenceBeforeSession: params.confidenceScore,
    
    proposedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  return session;
}

// PM approves session
export function approveMentorSessionByPM(
  session: MentorSession,
  pmUserId: string
): MentorSession {
  const updated: MentorSession = {
    ...session,
    status: session.requiresClientApproval ? 'APPROVED_BY_PM' : 'SCHEDULED',
    pmApprovedBy: pmUserId,
    pmApprovedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  // If no client approval needed, generate meeting link
  if (!session.requiresClientApproval) {
    updated.meetingLink = generateMeetingLink();
    updated.meetingPlatform = 'GOOGLE_MEET';
  }
  
  return updated;
}

// Client approves session (if required)
export function approveMentorSessionByClient(
  session: MentorSession,
  clientUserId: string
): MentorSession {
  return {
    ...session,
    status: 'SCHEDULED',
    clientApprovedBy: clientUserId,
    clientApprovedAt: new Date().toISOString(),
    meetingLink: generateMeetingLink(),
    meetingPlatform: 'GOOGLE_MEET',
    updatedAt: new Date().toISOString()
  };
}

// Schedule session
export function scheduleMentorSession(
  session: MentorSession,
  scheduledDateTime: string
): MentorSession {
  return {
    ...session,
    scheduledAt: scheduledDateTime,
    updatedAt: new Date().toISOString()
  };
}

// Complete session
export function completeMentorSession(
  session: MentorSession,
  params: {
    mentorNotes: string;
    mentorRecommendations: string;
    taskConfidenceAfterSession: number;
  }
): MentorSession {
  const confidenceIncrease = params.taskConfidenceAfterSession - (session.taskConfidenceBeforeSession || 0);
  const taskRiskReduction = Math.max(0, confidenceIncrease);
  
  return {
    ...session,
    status: 'COMPLETED',
    completedAt: new Date().toISOString(),
    mentorNotes: params.mentorNotes,
    mentorRecommendations: params.mentorRecommendations,
    taskConfidenceAfterSession: params.taskConfidenceAfterSession,
    taskRiskReduction,
    updatedAt: new Date().toISOString()
  };
}

// Mentee submits feedback
export function submitMenteeFeedback(
  session: MentorSession,
  feedback: string,
  rating: number
): MentorSession {
  return {
    ...session,
    menteeFeedback: feedback,
    sessionRating: rating,
    updatedAt: new Date().toISOString()
  };
}

// Cancel session
export function cancelMentorSession(
  session: MentorSession,
  canceledBy: string,
  cancelReason: string
): MentorSession {
  return {
    ...session,
    status: 'CANCELED',
    canceledAt: new Date().toISOString(),
    canceledBy,
    cancelReason,
    updatedAt: new Date().toISOString()
  };
}

// Update task with mentor session results
export function updateTaskAfterMentoring(
  task: OrderTask,
  session: MentorSession
): OrderTask {
  return {
    ...task,
    // Update confidence if session improved it
    ...(session.taskConfidenceAfterSession && {
      notes: `${task.notes || ''}\n\n✅ Sesja mentoringowa z ${session.mentorTalentName} (${new Date(session.completedAt!).toLocaleDateString()}):\n${session.mentorRecommendations || 'Brak szczegółów.'}`
    }),
    // Remove help flag if confidence improved significantly
    ...(session.taskConfidenceAfterSession && session.taskConfidenceAfterSession >= 70 && {
      // needsHelp: false - would need to extend OrderTask type
    }),
    updatedAt: new Date().toISOString()
  };
}

// Helper: Generate meeting link (mock)
function generateMeetingLink(): string {
  const meetingId = Math.random().toString(36).substring(7);
  return `https://meet.google.com/mentor-${meetingId}`;
}

// Format session duration
export function formatSessionDuration(minutes: number): string {
  if (minutes === 30) return '30 min';
  if (minutes === 60) return '1 godzina';
  if (minutes === 120) return '2 godziny';
  return `${minutes} min`;
}

// Format session status
export function formatSessionStatus(status: MentorSessionStatus): string {
  const labels: Record<MentorSessionStatus, string> = {
    PROPOSED: 'Zaproponowana',
    APPROVED_BY_PM: 'Zatwierdzona przez PM',
    APPROVED_BY_CLIENT_IF_REQUIRED: 'Zatwierdzona przez klienta',
    SCHEDULED: 'Zaplanowana',
    COMPLETED: 'Zakończona',
    CANCELED: 'Anulowana'
  };
  
  return labels[status] || status;
}

// Get session color (for UI)
export function getSessionStatusColor(status: MentorSessionStatus): string {
  switch (status) {
    case 'PROPOSED':
      return 'bg-yellow-100 text-yellow-800';
    case 'APPROVED_BY_PM':
      return 'bg-blue-100 text-blue-800';
    case 'APPROVED_BY_CLIENT_IF_REQUIRED':
      return 'bg-indigo-100 text-indigo-800';
    case 'SCHEDULED':
      return 'bg-green-100 text-green-800';
    case 'COMPLETED':
      return 'bg-gray-100 text-gray-800';
    case 'CANCELED':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

// Calculate mentoring ROI for analytics
export function calculateMentoringROI(
  session: MentorSession,
  task: OrderTask
): {
  confidenceIncrease: number;
  riskReduction: number;
  costPerConfidencePoint: number;
  worthIt: boolean;
} {
  const confidenceIncrease = (session.taskConfidenceAfterSession || 0) - (session.taskConfidenceBeforeSession || 0);
  const riskReduction = session.taskRiskReduction || 0;
  const cost = session.totalInternalCost;
  const costPerConfidencePoint = confidenceIncrease > 0 ? cost / confidenceIncrease : 0;
  
  // Heuristic: worth it if confidence increased by >20 points OR risk reduced by >15%
  const worthIt = confidenceIncrease >= 20 || riskReduction >= 15;
  
  return {
    confidenceIncrease,
    riskReduction,
    costPerConfidencePoint,
    worthIt
  };
}
