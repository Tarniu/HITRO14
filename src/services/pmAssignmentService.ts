/**
 * PM ASSIGNMENT SERVICE
 * 
 * Auto-assign PM based on capacity, skills, and availability
 */

import { Order } from '../types/core';
import { TalentProfile } from '../types/userProfile';
import { 
  calculateLoadScore, 
  calculateCurrentCapacity, 
  canAcceptProject,
  getMaxUnitsForPreference
} from './pmLoadScoreService';

export type PMAssignmentResult = {
  success: boolean;
  assignedPM?: TalentProfile;
  reason?: string;
  requiresAdminTriage?: boolean;
  availablePMsCount?: number;
  recommendedActions?: Array<{
    type: 'ASSIGN_SECOND_PM' | 'ASSIGN_MENTOR' | 'OVERRIDE_CAPACITY' | 'REPLAN_TIMELINE' | 'HIRE_PM';
    label: string;
    description: string;
  }>;
};

/**
 * Auto-assign PM to order based on capacity and competency
 */
export function autoAssignPM(
  order: Order,
  availablePMs: TalentProfile[],
  activeOrders: Order[]
): PMAssignmentResult {
  // 1. Calculate load score for project
  const loadScore = calculateLoadScore(order);
  const projectUnits = loadScore.capacityUnits;

  console.log('🔍 Auto-assigning PM for order:', {
    orderId: order.id,
    orderNumber: order.orderNumber,
    loadScore: loadScore.total,
    capacityUnits: projectUnits
  });

  // 2. Filter PMs by available capacity
  const pmsWithCapacity = availablePMs.filter(pm => {
    const capacity = calculateCurrentCapacity(pm.userId, activeOrders);
    const maxUnits = pm.pmMaxUnits || getMaxUnitsForPreference(pm.pmCapacityPreference || 'BALANCED');
    const check = canAcceptProject(capacity.currentUnits, projectUnits, maxUnits);
    
    console.log(`  👤 ${pm.firstName} ${pm.lastName}: ${capacity.currentUnits}/${maxUnits} units → ${check.canAccept ? '✅' : '❌'}`);
    
    return check.canAccept;
  });

  console.log(`  📊 PMs with capacity: ${pmsWithCapacity.length}/${availablePMs.length}`);

  if (pmsWithCapacity.length === 0) {
    console.log('  ⚠️ No PM with available capacity → ESCALATE TO ADMIN');
    
    // ESCALATE TO ADMIN TRIAGE
    return {
      success: false,
      reason: 'NO_PM_WITH_CAPACITY',
      requiresAdminTriage: true,
      availablePMsCount: 0,
      recommendedActions: [
        {
          type: 'ASSIGN_SECOND_PM',
          label: 'Assign second PM (shared responsibility)',
          description: 'Split workload between 2 PMs for high-complexity project'
        },
        {
          type: 'ASSIGN_MENTOR',
          label: 'Assign senior PM as mentor',
          description: 'Junior PM with senior oversight to handle capacity'
        },
        {
          type: 'OVERRIDE_CAPACITY',
          label: 'Override capacity limit',
          description: 'Assign to PM with highest reliability despite capacity'
        },
        {
          type: 'REPLAN_TIMELINE',
          label: 'Extend timeline / reduce scope',
          description: 'Negotiate with client to reduce project complexity'
        },
        {
          type: 'HIRE_PM',
          label: 'Hire new PM',
          description: `Team at ${Math.round((availablePMs.length * 6) / (projectUnits + availablePMs.length * 6) * 100)}% saturation - consider expanding team`
        }
      ]
    };
  }

  // 3. Filter by competency (skills/tags matching)
  const competentPMs = pmsWithCapacity.filter(pm => hasRequiredSkills(pm, order));

  console.log(`  ✅ Competent PMs: ${competentPMs.length}/${pmsWithCapacity.length}`);

  if (competentPMs.length === 0) {
    console.log('  ⚠️ No PM with required skills → Using all PMs with capacity');
    // Fallback: use all PMs with capacity (skill match optional)
  }

  const candidatePMs = competentPMs.length > 0 ? competentPMs : pmsWithCapacity;

  // 4. Sort by workload + responsiveness
  const sortedPMs = candidatePMs.sort((a, b) => {
    const capacityA = calculateCurrentCapacity(a.userId, activeOrders);
    const capacityB = calculateCurrentCapacity(b.userId, activeOrders);
    
    // Primary: lowest current units
    if (capacityA.currentUnits !== capacityB.currentUnits) {
      return capacityA.currentUnits - capacityB.currentUnits;
    }
    
    // Secondary: best reliability score
    const reliabilityA = a.reliabilityMetrics?.overallScore || 50;
    const reliabilityB = b.reliabilityMetrics?.overallScore || 50;
    
    if (reliabilityA !== reliabilityB) {
      return reliabilityB - reliabilityA; // Higher is better
    }
    
    // Tertiary: preference (BALANCED > AGGRESSIVE > CONSERVATIVE)
    const prefScoreA = getPrefScore(a.pmCapacityPreference || 'BALANCED');
    const prefScoreB = getPrefScore(b.pmCapacityPreference || 'BALANCED');
    
    return prefScoreB - prefScoreA;
  });

  const bestPM = sortedPMs[0];

  console.log(`  🎯 Selected PM: ${bestPM.firstName} ${bestPM.lastName}`);

  return {
    success: true,
    assignedPM: bestPM,
    reason: 'AUTO_ASSIGNED',
    availablePMsCount: candidatePMs.length
  };
}

/**
 * Check if PM has required skills for order
 */
function hasRequiredSkills(pm: TalentProfile, order: Order): boolean {
  // Check if PM has production_management skill
  const hasPMSkill = pm.skills?.some(skill => 
    skill.skill.toLowerCase().includes('production') || 
    skill.skill.toLowerCase().includes('project management')
  );

  if (!hasPMSkill) return false;

  // Check if order has specific skill requirements (tags)
  if (!order.tags || order.tags.length === 0) {
    return true; // No specific requirements
  }

  // Match PM skills/roles with order tags
  const pmSkillTags = [
    ...(pm.skills?.map(s => s.skill.toLowerCase()) || []),
    ...(pm.roles?.map(r => r.toLowerCase()) || [])
  ];

  const matchCount = order.tags.filter(tag => 
    pmSkillTags.some(skill => skill.includes(tag.toLowerCase()))
  ).length;

  // Require at least 50% tag match if tags specified
  const matchPercentage = (matchCount / order.tags.length) * 100;
  return matchPercentage >= 50;
}

/**
 * Get preference score for sorting (higher is better for availability)
 */
function getPrefScore(pref: 'CONSERVATIVE' | 'BALANCED' | 'AGGRESSIVE'): number {
  return {
    'CONSERVATIVE': 1,
    'BALANCED': 2,
    'AGGRESSIVE': 3
  }[pref];
}

/**
 * Recommend PM pool size based on current demand
 */
export function recommendPMPoolSize(
  currentPMs: TalentProfile[],
  activeOrders: Order[],
  avgOrdersPerWeek: number
): {
  currentSize: number;
  recommendedSize: number;
  reason: string;
  avgSaturation: number;
} {
  const currentSize = currentPMs.length;
  
  // Calculate average saturation
  let totalSaturation = 0;
  currentPMs.forEach(pm => {
    const capacity = calculateCurrentCapacity(pm.userId, activeOrders);
    const maxUnits = pm.pmMaxUnits || getMaxUnitsForPreference(pm.pmCapacityPreference || 'BALANCED');
    const saturation = maxUnits > 0 ? (capacity.currentUnits / maxUnits) * 100 : 0;
    totalSaturation += saturation;
  });
  
  const avgSaturation = currentSize > 0 ? totalSaturation / currentSize : 0;

  let recommendedSize = currentSize;
  let reason = 'Current team size is optimal';

  // If avg saturation > 80%, recommend hiring
  if (avgSaturation > 80) {
    const additionalPMs = Math.ceil(currentSize * 0.25); // +25%
    recommendedSize = currentSize + additionalPMs;
    reason = `High saturation (${avgSaturation.toFixed(0)}%) - recommend hiring ${additionalPMs} more PM(s)`;
  } 
  // If avg saturation < 40%, potentially overstaffed
  else if (avgSaturation < 40 && currentSize > 3) {
    const reductionPMs = Math.floor(currentSize * 0.15); // -15%
    recommendedSize = currentSize - reductionPMs;
    reason = `Low saturation (${avgSaturation.toFixed(0)}%) - team may be overstaffed by ${reductionPMs} PM(s)`;
  }

  return {
    currentSize,
    recommendedSize,
    reason,
    avgSaturation
  };
}

/**
 * Find PM by ID from list
 */
export function findPMById(pmId: string, allPMs: TalentProfile[]): TalentProfile | undefined {
  return allPMs.find(pm => pm.userId === pmId);
}

/**
 * Check if PM can accept specific order (capacity + skills)
 */
export function canPMAcceptOrder(
  pm: TalentProfile,
  order: Order,
  activeOrders: Order[]
): {
  canAccept: boolean;
  reason?: string;
  capacityCheck: ReturnType<typeof canAcceptProject>;
  skillsMatch: boolean;
} {
  const loadScore = calculateLoadScore(order);
  const capacity = calculateCurrentCapacity(pm.userId, activeOrders);
  const maxUnits = pm.pmMaxUnits || getMaxUnitsForPreference(pm.pmCapacityPreference || 'BALANCED');
  
  const capacityCheck = canAcceptProject(capacity.currentUnits, loadScore.capacityUnits, maxUnits);
  const skillsMatch = hasRequiredSkills(pm, order);

  if (!capacityCheck.canAccept) {
    return {
      canAccept: false,
      reason: 'CAPACITY_EXCEEDED',
      capacityCheck,
      skillsMatch
    };
  }

  if (!skillsMatch) {
    return {
      canAccept: false,
      reason: 'SKILL_MISMATCH',
      capacityCheck,
      skillsMatch
    };
  }

  return {
    canAccept: true,
    capacityCheck,
    skillsMatch
  };
}
