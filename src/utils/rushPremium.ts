/**
 * Rush Premium Calculation
 * 
 * System automatically calculates rush premium based on:
 * 1. Order deadline (urgency)
 * 2. Talent's minimum notice preference
 * 3. Base price
 * 
 * Talent sets ONLY "minimum notice" preference (e.g., <12h, <24h, <48h)
 * System handles ALL pricing logic
 */

export type RushNoticePreference = 12 | 24 | 48 | null;

export interface RushPremiumCalculation {
  // Input
  orderDeadlineHours: number; // Hours until deadline
  talentMinimumNoticeHours: RushNoticePreference; // Talent's preference
  basePrice: number; // Base price before rush
  
  // Output
  isRush: boolean; // Is this a rush order?
  rushMultiplier: number; // Multiplier (1.0 = no rush, 1.3 = 30% premium, etc.)
  rushPremiumAmount: number; // Absolute rush premium (PLN)
  finalPriceWithRush: number; // Base + rush premium
  
  // Breakdown
  breakdown: {
    reason: string; // Human-readable reason
    urgencyLevel: 'NORMAL' | 'RUSH' | 'HIGH_RUSH' | 'ULTRA_RUSH';
    clientPriceMultiplier: number; // Client pays more
    talentPayMultiplier: number; // Talent earns more
  };
}

/**
 * Rush Premium Tiers
 * Based on hours until deadline
 */
const RUSH_TIERS = {
  ULTRA_RUSH: {
    maxHours: 12,
    clientMultiplier: 1.6, // +60% for client
    talentMultiplier: 1.5, // +50% for talent
    description: 'Ultra Rush (<12h)',
  },
  HIGH_RUSH: {
    maxHours: 24,
    clientMultiplier: 1.4, // +40% for client
    talentMultiplier: 1.35, // +35% for talent
    description: 'High Rush (<24h)',
  },
  RUSH: {
    maxHours: 48,
    clientMultiplier: 1.25, // +25% for client
    talentMultiplier: 1.2, // +20% for talent
    description: 'Rush (<48h)',
  },
  NORMAL: {
    maxHours: Infinity,
    clientMultiplier: 1.0,
    talentMultiplier: 1.0,
    description: 'Normal',
  },
} as const;

/**
 * Calculate rush premium for an order
 * 
 * @param orderDeadline - Deadline date/time for order
 * @param talentNoticePreference - Talent's minimum notice preference (hours)
 * @param basePrice - Base price before rush premium
 * @param perspective - 'client' or 'talent' (determines which multiplier to use)
 * @returns Rush premium calculation
 */
export function calculateRushPremium(
  orderDeadline: Date | string,
  talentNoticePreference: RushNoticePreference,
  basePrice: number,
  perspective: 'client' | 'talent' = 'client'
): RushPremiumCalculation {
  // Parse deadline
  const deadline = typeof orderDeadline === 'string' 
    ? new Date(orderDeadline) 
    : orderDeadline;
  
  // Calculate hours until deadline
  const now = new Date();
  const millisecondsUntilDeadline = deadline.getTime() - now.getTime();
  const hoursUntilDeadline = millisecondsUntilDeadline / (1000 * 60 * 60);
  
  // If deadline is in the past, treat as ultra rush
  const orderDeadlineHours = Math.max(0, hoursUntilDeadline);
  
  // Determine urgency tier
  let urgencyLevel: 'NORMAL' | 'RUSH' | 'HIGH_RUSH' | 'ULTRA_RUSH' = 'NORMAL';
  let tier: typeof RUSH_TIERS[keyof typeof RUSH_TIERS] = RUSH_TIERS.NORMAL;
  
  if (orderDeadlineHours <= RUSH_TIERS.ULTRA_RUSH.maxHours) {
    urgencyLevel = 'ULTRA_RUSH';
    tier = RUSH_TIERS.ULTRA_RUSH;
  } else if (orderDeadlineHours <= RUSH_TIERS.HIGH_RUSH.maxHours) {
    urgencyLevel = 'HIGH_RUSH';
    tier = RUSH_TIERS.HIGH_RUSH;
  } else if (orderDeadlineHours <= RUSH_TIERS.RUSH.maxHours) {
    urgencyLevel = 'RUSH';
    tier = RUSH_TIERS.RUSH;
  }
  
  // Check against talent's minimum notice preference
  // If order deadline is shorter than talent's preferred notice, it's definitely a rush
  const isRush = talentNoticePreference !== null && orderDeadlineHours < talentNoticePreference;
  
  // Select appropriate multiplier
  const multiplier = perspective === 'client' 
    ? tier.clientMultiplier 
    : tier.talentMultiplier;
  
  // Calculate rush premium
  const rushPremiumAmount = isRush ? basePrice * (multiplier - 1) : 0;
  const finalPriceWithRush = basePrice + rushPremiumAmount;
  
  // Generate reason
  let reason = tier.description;
  if (isRush && talentNoticePreference) {
    reason += ` (talent prefers ${talentNoticePreference}h+ notice)`;
  }
  
  return {
    orderDeadlineHours,
    talentMinimumNoticeHours: talentNoticePreference,
    basePrice,
    isRush,
    rushMultiplier: multiplier,
    rushPremiumAmount,
    finalPriceWithRush,
    breakdown: {
      reason,
      urgencyLevel,
      clientPriceMultiplier: tier.clientMultiplier,
      talentPayMultiplier: tier.talentMultiplier,
    },
  };
}

/**
 * Calculate rush premium from hours (convenience function)
 * 
 * @param hoursUntilDeadline - Hours until deadline
 * @param talentNoticePreference - Talent's minimum notice preference
 * @param basePrice - Base price before rush
 * @param perspective - 'client' or 'talent'
 * @returns Rush premium calculation
 */
export function calculateRushPremiumFromHours(
  hoursUntilDeadline: number,
  talentNoticePreference: RushNoticePreference,
  basePrice: number,
  perspective: 'client' | 'talent' = 'client'
): RushPremiumCalculation {
  // Create a future deadline date
  const deadline = new Date(Date.now() + hoursUntilDeadline * 60 * 60 * 1000);
  return calculateRushPremium(deadline, talentNoticePreference, basePrice, perspective);
}

/**
 * Get rush tier info for UI display
 */
export function getRushTierInfo(hoursUntilDeadline: number) {
  if (hoursUntilDeadline <= RUSH_TIERS.ULTRA_RUSH.maxHours) {
    return {
      level: 'ULTRA_RUSH' as const,
      ...RUSH_TIERS.ULTRA_RUSH,
      color: 'red',
      urgency: 'Highest',
    };
  } else if (hoursUntilDeadline <= RUSH_TIERS.HIGH_RUSH.maxHours) {
    return {
      level: 'HIGH_RUSH' as const,
      ...RUSH_TIERS.HIGH_RUSH,
      color: 'orange',
      urgency: 'High',
    };
  } else if (hoursUntilDeadline <= RUSH_TIERS.RUSH.maxHours) {
    return {
      level: 'RUSH' as const,
      ...RUSH_TIERS.RUSH,
      color: 'yellow',
      urgency: 'Medium',
    };
  }
  return {
    level: 'NORMAL' as const,
    ...RUSH_TIERS.NORMAL,
    color: 'green',
    urgency: 'Normal',
  };
}

/**
 * Format rush premium for display
 */
export function formatRushPremium(calculation: RushPremiumCalculation): string {
  if (!calculation.isRush) {
    return 'No rush premium';
  }
  
  const percentage = ((calculation.rushMultiplier - 1) * 100).toFixed(0);
  return `+${percentage}% (${calculation.breakdown.reason})`;
}
