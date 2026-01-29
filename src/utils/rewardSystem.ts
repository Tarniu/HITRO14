/**
 * Reward & Bonus System Utilities
 * Complete system for calculating tiers, benefits and managing rewards
 */

import {
  User,
  TalentRewardTier,
  ClientLoyaltyTier,
  ProducerTier,
  TalentPerformanceStats,
  ClientCollaborationStats,
  ProducerStats,
  ClientBenefits,
  RewardHistoryEntry,
  RewardEventType,
} from '../App';

// ============================================
// TALENT TIER CALCULATION
// ============================================

/**
 * Calculate talent reward tier based on performance stats
 */
export function calculateTalentTier(stats: TalentPerformanceStats): TalentRewardTier {
  const { tasksTotal, tasksDoneOnTime, avgClientRating, avgAdminRating, reliabilityScore } = stats;

  // Need minimum data
  if (tasksTotal < 3) {
    return 'BRONZE';
  }

  const onTimePercent = tasksTotal > 0 ? (tasksDoneOnTime / tasksTotal) * 100 : 0;
  const avgRating = (avgClientRating + avgAdminRating) / 2;

  // ELITE: 95%+ on time, 4.8+ rating, 90+ reliability
  if (onTimePercent >= 95 && avgRating >= 4.8 && reliabilityScore >= 90 && tasksTotal >= 10) {
    return 'ELITE';
  }

  // GOLD: 85%+ on time, 4.5+ rating, 80+ reliability
  if (onTimePercent >= 85 && avgRating >= 4.5 && reliabilityScore >= 80 && tasksTotal >= 5) {
    return 'GOLD';
  }

  // SILVER: 70%+ on time, 4.0+ rating, 70+ reliability
  if (onTimePercent >= 70 && avgRating >= 4.0 && reliabilityScore >= 70) {
    return 'SILVER';
  }

  // BRONZE: default or below thresholds
  return 'BRONZE';
}

/**
 * Get talent tier benefits description
 */
export function getTalentTierBenefits(tier: TalentRewardTier): {
  title: string;
  benefits: string[];
  nextTier?: TalentRewardTier;
  nextTierRequirements?: string;
} {
  switch (tier) {
    case 'ELITE':
      return {
        title: 'Elite Talent',
        benefits: [
          'Always considered for rush/high-priority projects',
          'Preferred for high-budget productions',
          'Premium visibility in Talent Directory',
          'First access to new project opportunities',
          'Guaranteed rate increase considerations',
        ],
      };
    case 'GOLD':
      return {
        title: 'Gold Talent',
        benefits: [
          'Preferred for high-budget projects',
          'Priority in matching algorithm',
          'Featured in Talent Directory',
          'Access to exclusive projects',
        ],
        nextTier: 'ELITE',
        nextTierRequirements: '95%+ on-time delivery, 4.8+ avg rating, 10+ projects',
      };
    case 'SILVER':
      return {
        title: 'Silver Talent',
        benefits: [
          'Preferred for local projects',
          'Higher priority in auto-assignment',
          'Positive profile badge',
        ],
        nextTier: 'GOLD',
        nextTierRequirements: '85%+ on-time delivery, 4.5+ avg rating, 5+ projects',
      };
    case 'BRONZE':
    default:
      return {
        title: 'Bronze Talent',
        benefits: ['Standard matching priority', 'Access to all standard projects'],
        nextTier: 'SILVER',
        nextTierRequirements: '70%+ on-time delivery, 4.0+ avg rating, 3+ projects',
      };
  }
}

/**
 * Check if talent tier should be updated
 */
export function checkTalentTierUpdate(
  currentTier: TalentRewardTier | undefined,
  stats: TalentPerformanceStats
): { shouldUpdate: boolean; newTier?: TalentRewardTier; event?: RewardEventType } {
  const newTier = calculateTalentTier(stats);
  const current = currentTier || 'BRONZE';

  if (newTier === current) {
    return { shouldUpdate: false };
  }

  const tierOrder: TalentRewardTier[] = ['BRONZE', 'SILVER', 'GOLD', 'ELITE'];
  const currentIndex = tierOrder.indexOf(current);
  const newIndex = tierOrder.indexOf(newTier);

  return {
    shouldUpdate: true,
    newTier,
    event: newIndex > currentIndex ? 'TIER_UP' : 'TIER_DOWN',
  };
}

// ============================================
// CLIENT TIER CALCULATION
// ============================================

/**
 * Calculate client loyalty tier based on collaboration stats
 */
export function calculateClientTier(stats: ClientCollaborationStats): ClientLoyaltyTier {
  const { projectsCompleted, clientReliabilityScore, totalSpent, avgOnTimeReviewsPercent } = stats;

  // Need minimum data
  if (projectsCompleted === 0) {
    return 'STANDARD';
  }

  // VIP: 5+ projects, high spending, excellent collaboration
  if (projectsCompleted >= 5 && totalSpent >= 50000 && clientReliabilityScore >= 85) {
    return 'VIP';
  }

  // PREMIUM: 3-5 projects, good spending, strong reliability
  if (
    projectsCompleted >= 3 &&
    totalSpent >= 20000 &&
    clientReliabilityScore >= 80 &&
    avgOnTimeReviewsPercent >= 75
  ) {
    return 'PREMIUM';
  }

  // LOYAL: 2+ projects, decent reliability
  if (projectsCompleted >= 2 && clientReliabilityScore >= 70) {
    return 'LOYAL';
  }

  // STANDARD: default
  return 'STANDARD';
}

/**
 * Calculate client benefits based on tier
 */
export function calculateClientBenefits(
  tier: ClientLoyaltyTier,
  stats: ClientCollaborationStats
): ClientBenefits {
  switch (tier) {
    case 'VIP':
      return {
        discountPercentNextProject: 15,
        priorityScheduling: true,
        dedicatedProducer: true,
      };
    case 'PREMIUM':
      return {
        discountPercentNextProject: 10,
        priorityScheduling: true,
        dedicatedProducer: false,
      };
    case 'LOYAL':
      return {
        discountPercentNextProject: 5,
        priorityScheduling: false,
        dedicatedProducer: false,
      };
    case 'STANDARD':
    default:
      return {
        discountPercentNextProject: 0,
        priorityScheduling: false,
        dedicatedProducer: false,
      };
  }
}

/**
 * Get client tier description and benefits
 */
export function getClientTierBenefits(tier: ClientLoyaltyTier, benefits: ClientBenefits): {
  title: string;
  description: string;
  benefitsList: string[];
  nextTier?: ClientLoyaltyTier;
  nextTierRequirements?: string;
} {
  switch (tier) {
    case 'VIP':
      return {
        title: 'VIP Client',
        description: 'Our most valued partner with premium benefits',
        benefitsList: [
          `${benefits.discountPercentNextProject}% discount on all projects`,
          'Priority scheduling and booking',
          'Dedicated producer for all projects',
          'First access to new services',
          'Exclusive consultation hours',
        ],
      };
    case 'PREMIUM':
      return {
        title: 'Premium Client',
        description: 'Valued partner with enhanced benefits',
        benefitsList: [
          `${benefits.discountPercentNextProject}% discount on next project`,
          'Priority scheduling',
          'Fast-track project approvals',
          'Extended support hours',
        ],
        nextTier: 'VIP',
        nextTierRequirements: '5+ completed projects, 50,000+ total spent',
      };
    case 'LOYAL':
      return {
        title: 'Loyal Client',
        description: 'Thank you for your continued trust',
        benefitsList: [
          `${benefits.discountPercentNextProject}% discount on next project`,
          'Recognition badge',
          'Priority support',
        ],
        nextTier: 'PREMIUM',
        nextTierRequirements: '3+ completed projects, strong collaboration score',
      };
    case 'STANDARD':
    default:
      return {
        title: 'Standard Client',
        description: 'Welcome to HITRO',
        benefitsList: ['Access to all standard services', 'Standard support'],
        nextTier: 'LOYAL',
        nextTierRequirements: 'Complete 2 projects successfully',
      };
  }
}

/**
 * Check if client tier should be updated
 */
export function checkClientTierUpdate(
  currentTier: ClientLoyaltyTier | undefined,
  stats: ClientCollaborationStats
): { shouldUpdate: boolean; newTier?: ClientLoyaltyTier; event?: RewardEventType } {
  const newTier = calculateClientTier(stats);
  const current = currentTier || 'STANDARD';

  if (newTier === current) {
    return { shouldUpdate: false };
  }

  const tierOrder: ClientLoyaltyTier[] = ['STANDARD', 'LOYAL', 'PREMIUM', 'VIP'];
  const currentIndex = tierOrder.indexOf(current);
  const newIndex = tierOrder.indexOf(newTier);

  return {
    shouldUpdate: true,
    newTier,
    event: newIndex > currentIndex ? 'TIER_UP' : 'TIER_DOWN',
  };
}

// ============================================
// PRODUCER TIER CALCULATION
// ============================================

/**
 * Calculate producer/admin tier based on performance stats
 */
export function calculateProducerTier(stats: ProducerStats): ProducerTier {
  const { projectsManagedTotal, projectsOnTimePercent, avgProjectMargin, avgClientSatisfaction } = stats;

  // Need minimum data
  if (projectsManagedTotal < 3) {
    return 'JUNIOR';
  }

  // LEAD: 20+ projects, 85%+ on time, 30%+ margin, 4.5+ satisfaction
  if (
    projectsManagedTotal >= 20 &&
    projectsOnTimePercent >= 85 &&
    avgProjectMargin >= 30 &&
    avgClientSatisfaction >= 4.5
  ) {
    return 'LEAD';
  }

  // SENIOR: 10+ projects, 80%+ on time, 25%+ margin, 4.0+ satisfaction
  if (
    projectsManagedTotal >= 10 &&
    projectsOnTimePercent >= 80 &&
    avgProjectMargin >= 25 &&
    avgClientSatisfaction >= 4.0
  ) {
    return 'SENIOR';
  }

  // REGULAR: 3+ projects, 70%+ on time
  if (projectsManagedTotal >= 3 && projectsOnTimePercent >= 70) {
    return 'REGULAR';
  }

  // JUNIOR: default
  return 'JUNIOR';
}

/**
 * Get producer tier description
 */
export function getProducerTierDescription(tier: ProducerTier): {
  title: string;
  description: string;
  nextTier?: ProducerTier;
  nextTierRequirements?: string;
} {
  switch (tier) {
    case 'LEAD':
      return {
        title: 'Lead Producer',
        description: 'Top-tier production management with exceptional results',
      };
    case 'SENIOR':
      return {
        title: 'Senior Producer',
        description: 'Experienced producer with proven track record',
        nextTier: 'LEAD',
        nextTierRequirements: '20+ projects, 85%+ on-time, 30%+ margin',
      };
    case 'REGULAR':
      return {
        title: 'Producer',
        description: 'Solid production management skills',
        nextTier: 'SENIOR',
        nextTierRequirements: '10+ projects, 80%+ on-time, 25%+ margin',
      };
    case 'JUNIOR':
    default:
      return {
        title: 'Junior Producer',
        description: 'Building production experience',
        nextTier: 'REGULAR',
        nextTierRequirements: '3+ projects, 70%+ on-time delivery',
      };
  }
}

// ============================================
// REWARD EVENTS & HISTORY
// ============================================

/**
 * Create a reward history entry
 */
export function createRewardEvent(
  type: RewardEventType,
  description: string,
  details?: any
): RewardHistoryEntry {
  return {
    id: `reward_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type,
    date: new Date().toISOString(),
    description,
    details,
  };
}

/**
 * Generate tier up event description
 */
export function generateTierUpDescription(
  userType: 'talent' | 'client' | 'admin',
  newTier: TalentRewardTier | ClientLoyaltyTier | ProducerTier
): string {
  switch (userType) {
    case 'talent':
      return `Congratulations! You've been promoted to ${newTier} Talent tier for excellent performance.`;
    case 'client':
      return `You've reached ${newTier} Client status! Thank you for your continued partnership.`;
    case 'admin':
      return `You've been promoted to ${newTier} Producer for exceptional project management.`;
    default:
      return `Tier upgraded to ${newTier}`;
  }
}

/**
 * Check for achievement unlocks (e.g., X tasks in a row on time)
 */
export function checkAchievements(user: User): RewardHistoryEntry[] {
  const newAchievements: RewardHistoryEntry[] = [];

  // Talent achievements
  if (user.type === 'talent' && user.performanceStats) {
    const { tasksTotal, tasksDoneOnTime } = user.performanceStats;

    // Perfect record badge
    if (tasksTotal >= 5 && tasksDoneOnTime === tasksTotal) {
      const hasAchievement = user.rewardHistory?.some(
        (h) => h.type === 'BADGE_GAINED' && h.details?.badge === 'PERFECT_RECORD'
      );
      if (!hasAchievement) {
        newAchievements.push(
          createRewardEvent(
            'BADGE_GAINED',
            'Earned "Perfect Record" badge - 100% on-time delivery!',
            { badge: 'PERFECT_RECORD' }
          )
        );
      }
    }

    // Speed demon badge (consistently fast delivery)
    if (user.performanceStats.avgLatenessHours < -2 && tasksTotal >= 10) {
      const hasAchievement = user.rewardHistory?.some(
        (h) => h.type === 'BADGE_GAINED' && h.details?.badge === 'SPEED_DEMON'
      );
      if (!hasAchievement) {
        newAchievements.push(
          createRewardEvent(
            'BADGE_GAINED',
            'Earned "Speed Demon" badge - Consistently early delivery!',
            { badge: 'SPEED_DEMON' }
          )
        );
      }
    }
  }

  // Client achievements
  if (user.type === 'client' && user.collaborationStats) {
    const { projectsCompleted } = user.collaborationStats;

    // First project milestone
    if (projectsCompleted === 1) {
      newAchievements.push(
        createRewardEvent('BONUS_UNLOCKED', 'Completed your first project!', {
          milestone: 'FIRST_PROJECT',
        })
      );
    }

    // 10 projects milestone
    if (projectsCompleted === 10) {
      newAchievements.push(
        createRewardEvent('BADGE_GAINED', 'Earned "Veteran Partner" badge - 10 projects completed!', {
          badge: 'VETERAN_PARTNER',
        })
      );
    }
  }

  return newAchievements;
}

/**
 * Apply client discount to order price
 */
export function applyClientDiscount(
  basePrice: number,
  clientTier: ClientLoyaltyTier | undefined,
  clientBenefits: ClientBenefits | undefined
): { finalPrice: number; discountAmount: number; discountPercent: number } {
  const discountPercent = clientBenefits?.discountPercentNextProject || 0;

  if (discountPercent === 0) {
    return { finalPrice: basePrice, discountAmount: 0, discountPercent: 0 };
  }

  const discountAmount = (basePrice * discountPercent) / 100;
  const finalPrice = basePrice - discountAmount;

  return { finalPrice, discountAmount, discountPercent };
}

/**
 * Get talent matching priority boost based on tier
 */
export function getTalentMatchingBoost(tier: TalentRewardTier | undefined): number {
  switch (tier) {
    case 'ELITE':
      return 20; // +20 points in matching score
    case 'GOLD':
      return 15;
    case 'SILVER':
      return 10;
    case 'BRONZE':
    default:
      return 0;
  }
}

/**
 * Should prefer talent for rush/high-priority projects
 */
export function shouldPreferForRushProjects(tier: TalentRewardTier | undefined): boolean {
  return tier === 'ELITE';
}

/**
 * Should prefer talent for high-budget projects
 */
export function shouldPreferForHighBudget(tier: TalentRewardTier | undefined): boolean {
  return tier === 'GOLD' || tier === 'ELITE';
}

/**
 * Get visual color for tier badge
 */
export function getTierColor(
  tier: TalentRewardTier | ClientLoyaltyTier | ProducerTier | undefined
): string {
  switch (tier) {
    case 'ELITE':
    case 'VIP':
    case 'LEAD':
      return 'purple';
    case 'GOLD':
    case 'PREMIUM':
    case 'SENIOR':
      return 'yellow';
    case 'SILVER':
    case 'LOYAL':
    case 'REGULAR':
      return 'blue';
    case 'BRONZE':
    case 'STANDARD':
    case 'JUNIOR':
    default:
      return 'gray';
  }
}

/**
 * Get tier icon emoji
 */
export function getTierIcon(tier: TalentRewardTier | ClientLoyaltyTier | ProducerTier | undefined): string {
  switch (tier) {
    case 'ELITE':
    case 'VIP':
    case 'LEAD':
      return '👑';
    case 'GOLD':
    case 'PREMIUM':
    case 'SENIOR':
      return '⭐';
    case 'SILVER':
    case 'LOYAL':
    case 'REGULAR':
      return '🥈';
    case 'BRONZE':
    case 'STANDARD':
    case 'JUNIOR':
    default:
      return '🥉';
  }
}
