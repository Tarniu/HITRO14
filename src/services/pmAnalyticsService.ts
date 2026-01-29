/**
 * PM ANALYTICS SERVICE
 * 
 * Calculates KPIs and metrics for PM acceptance flow:
 * - Decline rate
 * - Average response time
 * - PM performance scoring
 * - Decline reasons breakdown
 * - Historical trends
 */

import { Order, PMAssignmentEvent, PMDeclineReason } from '../types/core';
import { TalentProfile } from '../App';

export type PMAnalyticsKPIs = {
  totalOffersSent: number;
  totalAccepted: number;
  totalDeclined: number;
  totalExpired: number;
  totalPending: number;
  totalAdminInterventions: number;
  
  acceptanceRate: number; // %
  declineRate: number; // %
  expiryRate: number; // %
  
  avgResponseTimeMinutes: number;
  avgAcceptanceTimeMinutes: number;
  avgDeclineTimeMinutes: number;
  
  slaComplianceRate: number; // % of decisions made before deadline
};

export type PMPerformanceMetrics = {
  pmId: string;
  pmName: string;
  pmAvatar?: string;
  
  totalOffersReceived: number;
  totalAccepted: number;
  totalDeclined: number;
  totalExpired: number;
  
  acceptanceRate: number; // %
  declineRate: number; // %
  expiryRate: number; // %
  
  avgResponseTimeMinutes: number;
  reliabilityScore: number; // 0-100 (weighted score)
  
  topDeclineReason?: PMDeclineReason;
  topDeclineReasonCount?: number;
};

export type DeclineReasonBreakdown = {
  reason: PMDeclineReason;
  count: number;
  percentage: number;
  label: string;
};

export type PMTrendDataPoint = {
  date: string; // ISO date (YYYY-MM-DD)
  offersSent: number;
  accepted: number;
  declined: number;
  expired: number;
  acceptanceRate: number;
};

/**
 * Calculate overall PM analytics KPIs
 */
export function calculatePMAnalyticsKPIs(orders: Order[]): PMAnalyticsKPIs {
  // Collect all PM assignment events from all orders
  const allEvents: PMAssignmentEvent[] = [];
  
  orders.forEach(order => {
    if (order.pmAssignmentHistory && order.pmAssignmentHistory.length > 0) {
      allEvents.push(...order.pmAssignmentHistory);
    }
  });

  const totalOffersSent = allEvents.length;
  const acceptedEvents = allEvents.filter(e => e.decision === 'ACCEPTED');
  const declinedEvents = allEvents.filter(e => e.decision === 'REJECTED');
  const expiredEvents = allEvents.filter(e => e.decision === 'EXPIRED');
  const pendingEvents = allEvents.filter(e => e.decision === 'PENDING');

  const totalAccepted = acceptedEvents.length;
  const totalDeclined = declinedEvents.length;
  const totalExpired = expiredEvents.length;
  const totalPending = pendingEvents.length;

  // Count admin interventions (orders with status = FAILED)
  const totalAdminInterventions = orders.filter(
    o => o.productionManagerAssignmentStatus === 'FAILED'
  ).length;

  // Calculate rates
  const acceptanceRate = totalOffersSent > 0 
    ? (totalAccepted / totalOffersSent) * 100 
    : 0;
  const declineRate = totalOffersSent > 0 
    ? (totalDeclined / totalOffersSent) * 100 
    : 0;
  const expiryRate = totalOffersSent > 0 
    ? (totalExpired / totalOffersSent) * 100 
    : 0;

  // Calculate average response times
  const decidedEvents = allEvents.filter(e => 
    e.decision && e.decision !== 'PENDING' && e.decidedAt
  );

  let totalResponseMinutes = 0;
  let slaCompliantCount = 0;

  decidedEvents.forEach(event => {
    if (event.decidedAt && event.offerSentAt) {
      const sentTime = new Date(event.offerSentAt).getTime();
      const decidedTime = new Date(event.decidedAt).getTime();
      const responseMinutes = (decidedTime - sentTime) / (1000 * 60);
      totalResponseMinutes += responseMinutes;

      // Check SLA compliance
      if (event.offerDeadline) {
        const deadlineTime = new Date(event.offerDeadline).getTime();
        if (decidedTime <= deadlineTime) {
          slaCompliantCount++;
        }
      }
    }
  });

  const avgResponseTimeMinutes = decidedEvents.length > 0
    ? totalResponseMinutes / decidedEvents.length
    : 0;

  // Calculate average acceptance/decline times separately
  let totalAcceptanceMinutes = 0;
  acceptedEvents.forEach(event => {
    if (event.decidedAt && event.offerSentAt) {
      const sentTime = new Date(event.offerSentAt).getTime();
      const decidedTime = new Date(event.decidedAt).getTime();
      totalAcceptanceMinutes += (decidedTime - sentTime) / (1000 * 60);
    }
  });

  let totalDeclineMinutes = 0;
  declinedEvents.forEach(event => {
    if (event.decidedAt && event.offerSentAt) {
      const sentTime = new Date(event.offerSentAt).getTime();
      const decidedTime = new Date(event.decidedAt).getTime();
      totalDeclineMinutes += (decidedTime - sentTime) / (1000 * 60);
    }
  });

  const avgAcceptanceTimeMinutes = acceptedEvents.length > 0
    ? totalAcceptanceMinutes / acceptedEvents.length
    : 0;

  const avgDeclineTimeMinutes = declinedEvents.length > 0
    ? totalDeclineMinutes / declinedEvents.length
    : 0;

  const slaComplianceRate = decidedEvents.length > 0
    ? (slaCompliantCount / decidedEvents.length) * 100
    : 0;

  return {
    totalOffersSent,
    totalAccepted,
    totalDeclined,
    totalExpired,
    totalPending,
    totalAdminInterventions,
    
    acceptanceRate,
    declineRate,
    expiryRate,
    
    avgResponseTimeMinutes,
    avgAcceptanceTimeMinutes,
    avgDeclineTimeMinutes,
    
    slaComplianceRate
  };
}

/**
 * Calculate individual PM performance metrics
 */
export function calculatePMPerformanceMetrics(
  orders: Order[],
  talents: TalentProfile[]
): PMPerformanceMetrics[] {
  // Group events by PM
  const pmEventsMap = new Map<string, PMAssignmentEvent[]>();

  orders.forEach(order => {
    if (order.pmAssignmentHistory && order.pmAssignmentHistory.length > 0) {
      order.pmAssignmentHistory.forEach(event => {
        const pmId = event.talentId;
        if (!pmEventsMap.has(pmId)) {
          pmEventsMap.set(pmId, []);
        }
        pmEventsMap.get(pmId)!.push(event);
      });
    }
  });

  // Calculate metrics for each PM
  const metricsArray: PMPerformanceMetrics[] = [];

  pmEventsMap.forEach((events, pmId) => {
    const talent = talents.find(t => t.userId === pmId);
    const pmName = events[0]?.talentName || 'Unknown PM';
    const pmAvatar = talent?.avatar;

    const totalOffersReceived = events.length;
    const acceptedEvents = events.filter(e => e.decision === 'ACCEPTED');
    const declinedEvents = events.filter(e => e.decision === 'REJECTED');
    const expiredEvents = events.filter(e => e.decision === 'EXPIRED');

    const totalAccepted = acceptedEvents.length;
    const totalDeclined = declinedEvents.length;
    const totalExpired = expiredEvents.length;

    const acceptanceRate = totalOffersReceived > 0
      ? (totalAccepted / totalOffersReceived) * 100
      : 0;
    const declineRate = totalOffersReceived > 0
      ? (totalDeclined / totalOffersReceived) * 100
      : 0;
    const expiryRate = totalOffersReceived > 0
      ? (totalExpired / totalOffersReceived) * 100
      : 0;

    // Calculate avg response time
    const decidedEvents = events.filter(e => 
      e.decision && e.decision !== 'PENDING' && e.decidedAt
    );

    let totalResponseMinutes = 0;
    decidedEvents.forEach(event => {
      if (event.decidedAt && event.offerSentAt) {
        const sentTime = new Date(event.offerSentAt).getTime();
        const decidedTime = new Date(event.decidedAt).getTime();
        totalResponseMinutes += (decidedTime - sentTime) / (1000 * 60);
      }
    });

    const avgResponseTimeMinutes = decidedEvents.length > 0
      ? totalResponseMinutes / decidedEvents.length
      : 0;

    // Calculate reliability score (0-100)
    // Formula: (acceptance_rate * 0.5) + ((100 - expiry_rate) * 0.3) + (fast_response_bonus * 0.2)
    const fastResponseBonus = avgResponseTimeMinutes > 0 && avgResponseTimeMinutes < 60
      ? 100 - (avgResponseTimeMinutes / 60) * 50 // Faster = higher score
      : 50;

    const reliabilityScore = Math.round(
      (acceptanceRate * 0.5) + 
      ((100 - expiryRate) * 0.3) + 
      (fastResponseBonus * 0.2)
    );

    // Find top decline reason
    const declineReasonCounts = new Map<PMDeclineReason, number>();
    declinedEvents.forEach(event => {
      if (event.declineReason) {
        const count = declineReasonCounts.get(event.declineReason) || 0;
        declineReasonCounts.set(event.declineReason, count + 1);
      }
    });

    let topDeclineReason: PMDeclineReason | undefined;
    let topDeclineReasonCount = 0;
    declineReasonCounts.forEach((count, reason) => {
      if (count > topDeclineReasonCount) {
        topDeclineReason = reason;
        topDeclineReasonCount = count;
      }
    });

    metricsArray.push({
      pmId,
      pmName,
      pmAvatar,
      totalOffersReceived,
      totalAccepted,
      totalDeclined,
      totalExpired,
      acceptanceRate,
      declineRate,
      expiryRate,
      avgResponseTimeMinutes,
      reliabilityScore,
      topDeclineReason,
      topDeclineReasonCount
    });
  });

  // Sort by reliability score (highest first)
  return metricsArray.sort((a, b) => b.reliabilityScore - a.reliabilityScore);
}

/**
 * Calculate decline reasons breakdown
 */
export function calculateDeclineReasonsBreakdown(
  orders: Order[],
  language: 'pl' | 'en' = 'pl'
): DeclineReasonBreakdown[] {
  // Collect all decline events
  const declineEvents: PMAssignmentEvent[] = [];
  
  orders.forEach(order => {
    if (order.pmAssignmentHistory && order.pmAssignmentHistory.length > 0) {
      const declined = order.pmAssignmentHistory.filter(e => e.decision === 'REJECTED');
      declineEvents.push(...declined);
    }
  });

  const totalDeclines = declineEvents.length;

  // Count by reason
  const reasonCounts = new Map<PMDeclineReason, number>();
  declineEvents.forEach(event => {
    if (event.declineReason) {
      const count = reasonCounts.get(event.declineReason) || 0;
      reasonCounts.set(event.declineReason, count + 1);
    }
  });

  // Create breakdown
  const breakdown: DeclineReasonBreakdown[] = [];
  
  const reasonLabels: Record<PMDeclineReason, { pl: string; en: string }> = {
    'TIME_UNAVAILABLE': { 
      pl: 'Brak dostępności czasowej', 
      en: 'Time unavailable' 
    },
    'PROJECT_CONFLICT': { 
      pl: 'Konflikt z innym projektem', 
      en: 'Project conflict' 
    },
    'DEADLINE_TOO_SHORT': { 
      pl: 'Za krótki deadline / rush', 
      en: 'Deadline too short / rush' 
    },
    'BUDGET_TOO_LOW': { 
      pl: 'Budżet zbyt niski', 
      en: 'Budget too low' 
    },
    'SCOPE_UNCLEAR': { 
      pl: 'Niejasny scope / brak info', 
      en: 'Unclear scope / missing info' 
    },
    'OTHER': { 
      pl: 'Inny powód', 
      en: 'Other reason' 
    }
  };

  reasonCounts.forEach((count, reason) => {
    const percentage = totalDeclines > 0 ? (count / totalDeclines) * 100 : 0;
    breakdown.push({
      reason,
      count,
      percentage,
      label: reasonLabels[reason]?.[language] || reason
    });
  });

  // Sort by count (highest first)
  return breakdown.sort((a, b) => b.count - a.count);
}

/**
 * Calculate historical trends (last 30 days)
 */
export function calculatePMTrends(
  orders: Order[],
  days: number = 30
): PMTrendDataPoint[] {
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - days);

  // Initialize data points for each day
  const dataPoints = new Map<string, PMTrendDataPoint>();
  
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    const dateKey = date.toISOString().split('T')[0]; // YYYY-MM-DD
    
    dataPoints.set(dateKey, {
      date: dateKey,
      offersSent: 0,
      accepted: 0,
      declined: 0,
      expired: 0,
      acceptanceRate: 0
    });
  }

  // Aggregate events by day
  orders.forEach(order => {
    if (order.pmAssignmentHistory && order.pmAssignmentHistory.length > 0) {
      order.pmAssignmentHistory.forEach(event => {
        if (event.offerSentAt) {
          const eventDate = new Date(event.offerSentAt);
          if (eventDate >= startDate && eventDate <= now) {
            const dateKey = eventDate.toISOString().split('T')[0];
            const dataPoint = dataPoints.get(dateKey);
            
            if (dataPoint) {
              dataPoint.offersSent++;
              
              if (event.decision === 'ACCEPTED') {
                dataPoint.accepted++;
              } else if (event.decision === 'REJECTED') {
                dataPoint.declined++;
              } else if (event.decision === 'EXPIRED') {
                dataPoint.expired++;
              }
            }
          }
        }
      });
    }
  });

  // Calculate acceptance rates
  dataPoints.forEach(dataPoint => {
    if (dataPoint.offersSent > 0) {
      dataPoint.acceptanceRate = (dataPoint.accepted / dataPoint.offersSent) * 100;
    }
  });

  // Convert to array and sort by date
  return Array.from(dataPoints.values()).sort((a, b) => 
    a.date.localeCompare(b.date)
  );
}

/**
 * Get orders requiring admin intervention
 */
export function getOrdersRequiringAdminIntervention(orders: Order[]): Order[] {
  return orders.filter(order => 
    order.productionManagerAssignmentStatus === 'FAILED'
  ).sort((a, b) => {
    // Sort by creation date (oldest first - most urgent)
    const dateA = new Date(a.createdAt || 0).getTime();
    const dateB = new Date(b.createdAt || 0).getTime();
    return dateA - dateB;
  });
}

/**
 * Format time in minutes to human-readable
 */
export function formatResponseTime(minutes: number, language: 'pl' | 'en' = 'pl'): string {
  if (minutes < 60) {
    return language === 'pl' 
      ? `${Math.round(minutes)} min`
      : `${Math.round(minutes)} min`;
  }
  
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  
  if (language === 'pl') {
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  } else {
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  }
}
