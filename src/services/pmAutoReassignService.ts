/**
 * PM AUTO-REASSIGN SERVICE
 * 
 * Handles automatic reassignment of projects when:
 * - PM declines the offer
 * - PM offer expires (SLA timeout)
 * - 3x reject → escalate to admin
 */

import { Order, PMAssignmentEvent, PMDeclineReason } from '../types/core';
import { TalentProfile } from '../App';
import { createPMAssignmentEvent, calculatePMOfferDeadline } from '../utils/pmSLAUtils';
import { sendPMOfferNotification, sendPMOfferExpiredNotification, sendAdminEscalationNotification } from './pmNotificationService';

const MAX_REJECTION_COUNT = 3; // After 3 rejects, escalate to admin

/**
 * Auto-reassign PM after decline or timeout
 * 
 * @param order - Order to reassign
 * @param allTalents - All available talents
 * @param excludePMIds - PM IDs to exclude (already rejected)
 * @param reason - Reason for reassignment (REJECTED or EXPIRED)
 * @returns Updated order or null if escalation required
 */
export async function autoReassignProductionManager(
  order: Order,
  allTalents: TalentProfile[],
  excludePMIds: string[] = [],
  reason: 'REJECTED' | 'EXPIRED'
): Promise<{
  success: boolean;
  order?: Order;
  requiresAdminIntervention?: boolean;
  nextPM?: {
    id: string;
    name: string;
    email: string;
  };
  error?: string;
}> {
  try {
    console.log(`🔄 [Auto-Reassign] Starting for order ${order.orderNumber}...`);
    console.log(`   Excluding PMs: ${excludePMIds.join(', ')}`);
    console.log(`   Reason: ${reason}`);

    // Count how many times this project was rejected
    const rejectionCount = order.pmAssignmentHistory?.filter(
      e => e.decision === 'REJECTED' || e.decision === 'EXPIRED'
    ).length || 0;

    console.log(`   Rejection/Expiry count: ${rejectionCount}`);

    // If 3+ rejections, escalate to admin
    if (rejectionCount >= MAX_REJECTION_COUNT) {
      console.log(`🚨 [Auto-Reassign] ${rejectionCount} rejections/expiries - ESCALATING TO ADMIN`);
      
      // Update order status
      order.productionManagerAssignmentStatus = 'FAILED';
      order.productionManagerId = undefined;
      order.productionManagerType = undefined;
      order.productionManagerName = undefined;
      order.productionManagerAvatar = undefined;
      order.productionManagerRole = undefined;
      order.productionManagerEmail = undefined;
      order.productionManagerPhone = undefined;
      order.pmOfferSentAt = undefined;
      order.pmOfferDeadline = undefined;
      order.pmOfferTimezone = undefined;

      // Send admin notification
      sendAdminEscalationNotification(
        order,
        'admin@hitro.app', // TODO: Get from config
        rejectionCount
      );

      return {
        success: false,
        requiresAdminIntervention: true,
        error: `Project rejected ${rejectionCount} times - manual intervention required`
      };
    }

    // Find next best candidate (exclude previous rejects)
    const candidates = allTalents.filter(talent => {
      // Must be a production manager
      if (!talent.roles?.includes('PRODUCTION_MANAGER')) return false;
      
      // Must be certified
      if (!talent.certifications?.includes('production_management')) return false;
      
      // Must not be in exclude list
      if (excludePMIds.includes(talent.userId)) return false;
      
      // Check availability (simplified)
      // TODO: More sophisticated availability check
      const maxProjects = 5;
      if ((talent.currentActiveManagedProjects || 0) >= maxProjects) return false;
      
      return true;
    });

    console.log(`   Found ${candidates.length} eligible candidates`);

    if (candidates.length === 0) {
      console.log(`❌ [Auto-Reassign] No candidates available - ESCALATING TO ADMIN`);
      
      // Update order status
      order.productionManagerAssignmentStatus = 'FAILED';
      
      // Send admin notification
      sendAdminEscalationNotification(
        order,
        'admin@hitro.app',
        rejectionCount + 1
      );

      return {
        success: false,
        requiresAdminIntervention: true,
        error: 'No available production managers - manual intervention required'
      };
    }

    // Sort candidates by score (same logic as initial assignment)
    const sorted = candidates.sort((a, b) => {
      // Primary: Active projects (fewer is better)
      const projectsDiff = (a.currentActiveManagedProjects || 0) - (b.currentActiveManagedProjects || 0);
      if (projectsDiff !== 0) return projectsDiff;

      // Secondary: Reliability score (higher is better)
      const scoreDiff = (b.reliabilityScore || 0) - (a.reliabilityScore || 0);
      if (scoreDiff !== 0) return scoreDiff;

      // Tertiary: Rating (higher is better)
      return (b.rating || 0) - (a.rating || 0);
    });

    const nextPM = sorted[0];
    
    console.log(`✅ [Auto-Reassign] Selected: ${nextPM.name}`);

    // Calculate new SLA
    const now = new Date();
    const sentAt = now.toISOString();
    const timezone = 'Europe/Warsaw'; // TODO: Get from PM profile
    const deadline = calculatePMOfferDeadline(sentAt, timezone);

    // Update order with new PM (PENDING_ACCEPTANCE)
    order.productionManagerId = nextPM.userId;
    order.productionManagerType = 'TALENT';
    order.productionManagerName = nextPM.name;
    order.productionManagerAvatar = nextPM.avatar;
    order.productionManagerRole = 'Opiekun produkcji';
    order.productionManagerEmail = nextPM.email;
    order.productionManagerPhone = nextPM.phone;
    order.productionManagerAssignmentStatus = 'PENDING_ACCEPTANCE';
    order.pmOfferSentAt = sentAt;
    order.pmOfferDeadline = deadline;
    order.pmOfferTimezone = timezone;

    // Create new assignment history event
    const newEvent = createPMAssignmentEvent(
      nextPM.userId,
      nextPM.name,
      sentAt,
      deadline
    );

    // Add to history (keep previous events)
    if (!order.pmAssignmentHistory) {
      order.pmAssignmentHistory = [];
    }
    order.pmAssignmentHistory.push(newEvent);

    // Send notification to new PM
    sendPMOfferNotification(
      order,
      nextPM.userId,
      nextPM.name,
      nextPM.email || 'pm@example.com'
    );

    console.log(`✅ [Auto-Reassign] Complete - offered to ${nextPM.name} (deadline: ${new Date(deadline).toLocaleString('pl-PL')})`);

    return {
      success: true,
      order,
      nextPM: {
        id: nextPM.userId,
        name: nextPM.name,
        email: nextPM.email || 'pm@example.com'
      }
    };

  } catch (error) {
    console.error('❌ [Auto-Reassign] Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Handle PM decline (update history + auto-reassign)
 */
export async function handlePMDecline(
  order: Order,
  allTalents: TalentProfile[],
  declineReason: PMDeclineReason,
  declineReasonText?: string,
  declineSuggestion?: string
): Promise<{
  success: boolean;
  order?: Order;
  requiresAdminIntervention?: boolean;
  nextPM?: { id: string; name: string; email: string };
}> {
  try {
    console.log(`📝 [PM Decline] Handling decline for ${order.orderNumber}...`);

    // Update current PM's assignment event in history
    if (order.pmAssignmentHistory && order.pmAssignmentHistory.length > 0) {
      const currentEvent = order.pmAssignmentHistory[order.pmAssignmentHistory.length - 1];
      currentEvent.decision = 'REJECTED';
      currentEvent.decidedAt = new Date().toISOString();
      currentEvent.declineReason = declineReason;
      currentEvent.declineReasonText = declineReasonText;
      currentEvent.declineSuggestion = declineSuggestion;
    }

    // Get list of all PMs who already rejected
    const excludePMIds = order.pmAssignmentHistory
      ?.filter(e => e.decision === 'REJECTED' || e.decision === 'EXPIRED')
      .map(e => e.talentId) || [];

    // Auto-reassign to next candidate
    const result = await autoReassignProductionManager(
      order,
      allTalents,
      excludePMIds,
      'REJECTED'
    );

    return result;

  } catch (error) {
    console.error('❌ [PM Decline] Error:', error);
    return {
      success: false,
      order
    };
  }
}

/**
 * Handle PM offer expiry (SLA timeout)
 */
export async function handlePMOfferExpiry(
  order: Order,
  allTalents: TalentProfile[]
): Promise<{
  success: boolean;
  order?: Order;
  requiresAdminIntervention?: boolean;
  nextPM?: { id: string; name: string; email: string };
}> {
  try {
    console.log(`⏰ [PM Expiry] Handling expiry for ${order.orderNumber}...`);

    // Update current PM's assignment event in history
    if (order.pmAssignmentHistory && order.pmAssignmentHistory.length > 0) {
      const currentEvent = order.pmAssignmentHistory[order.pmAssignmentHistory.length - 1];
      currentEvent.decision = 'EXPIRED';
      currentEvent.decidedAt = new Date().toISOString();
    }

    // Send expired notification to PM who didn't respond
    if (order.productionManagerId && order.productionManagerName && order.productionManagerEmail) {
      sendPMOfferExpiredNotification(
        order,
        order.productionManagerId,
        order.productionManagerName,
        order.productionManagerEmail
      );
    }

    // Get list of all PMs who already rejected or expired
    const excludePMIds = order.pmAssignmentHistory
      ?.filter(e => e.decision === 'REJECTED' || e.decision === 'EXPIRED')
      .map(e => e.talentId) || [];

    // Auto-reassign to next candidate
    const result = await autoReassignProductionManager(
      order,
      allTalents,
      excludePMIds,
      'EXPIRED'
    );

    return result;

  } catch (error) {
    console.error('❌ [PM Expiry] Error:', error);
    return {
      success: false,
      order
    };
  }
}

/**
 * Handle PM acceptance (finalize assignment)
 */
export function handlePMAcceptance(order: Order): Order {
  console.log(`✅ [PM Accept] Finalizing acceptance for ${order.orderNumber}...`);

  // Update status to ACCEPTED
  order.productionManagerAssignmentStatus = 'ACCEPTED';

  // Update current PM's assignment event in history
  if (order.pmAssignmentHistory && order.pmAssignmentHistory.length > 0) {
    const currentEvent = order.pmAssignmentHistory[order.pmAssignmentHistory.length - 1];
    currentEvent.decision = 'ACCEPTED';
    currentEvent.decidedAt = new Date().toISOString();
  }

  // Clear SLA fields (no longer needed)
  // Keep them for analytics
  // order.pmOfferSentAt = undefined;
  // order.pmOfferDeadline = undefined;

  console.log(`✅ [PM Accept] Complete - ${order.productionManagerName} accepted ${order.orderNumber}`);

  return order;
}
