/**
 * HITRO v1.0.0 "Concierge" — Gear & Logistics Helpers
 * Adaptive logic, validation, and cost impact calculations
 */

import type { OnboardingData } from '../components/onboarding/TalentOnboardingWizard';
import { 
  ON_SITE_ROLES, 
  EQUIPMENT_ITEMS, 
  GEAR_LEVELS, 
  GEAR_BRANDS, 
  TRAVEL_RADIUS_PRESETS 
} from './gearConstants';

export { 
  EQUIPMENT_ITEMS, 
  GEAR_LEVELS, 
  GEAR_BRANDS, 
  TRAVEL_RADIUS_PRESETS 
};

export type GearMode = 'on_site' | 'remote_only';

/**
 * Determine gear mode based on selected roles
 */
export function determineGearMode(selectedRoles?: string[]): GearMode {
  if (!selectedRoles || selectedRoles.length === 0) {
    return 'remote_only'; // Default to remote if no roles
  }

  // Check if ANY role is on-site
  const hasOnSiteRole = selectedRoles.some((roleId) =>
    ON_SITE_ROLES.includes(roleId.toLowerCase())
  );

  return hasOnSiteRole ? 'on_site' : 'remote_only';
}

/**
 * Check if talent has at least one on-site role
 */
export function hasOnSiteRole(selectedRoles?: string[]): boolean {
  return determineGearMode(selectedRoles) === 'on_site';
}

/**
 * Validate gear & logistics data
 */
export function validateGearLogistics(data: OnboardingData): {
  isValid: boolean;
  canProceed: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  const gearMode = data.gearMode || determineGearMode(data.selectedRoles);

  // ON-SITE MODE VALIDATION
  if (gearMode === 'on_site') {
    // Hard requirement: Travel radius must be set
    if (data.travelRadiusKm === undefined || data.travelRadiusKm === null) {
      errors.push('Travel radius is required for on-site work');
    }

    // Hard requirement: Must confirm ability to work on client site
    if (!data.onSiteReadiness?.canWorkOnClientSite) {
      errors.push('You must confirm ability to work on client site');
    }

    // Soft warning: No equipment selected
    const hasEquipment = 
      (data.equipment?.camera && data.equipment.camera.length > 0) ||
      (data.equipment?.audio && data.equipment.audio.length > 0) ||
      (data.equipment?.light && data.equipment.light.length > 0) ||
      (data.inventory && data.inventory.length > 0);

    if (!hasEquipment && !data.canRentThroughHITRO) {
      warnings.push('No equipment listed - we\'ll match projects where gear is provided');
    }

    // Soft warning: Travel radius = 0
    if (data.travelRadiusKm === 0) {
      warnings.push('0 km radius - you\'ll only see projects at your base location');
    }

    // Soft warning: No driving license + no car
    if (!data.hasDrivingLicense && !data.hasCarAccess) {
      warnings.push('No driving license/car - this may limit project opportunities');
    }
  }

  // REMOTE-ONLY MODE VALIDATION
  if (gearMode === 'remote_only') {
    // Soft recommendation: Set up remote readiness
    if (!data.remoteReadiness?.hasFastInternet) {
      warnings.push('Consider confirming fast internet for better project matching');
    }
  }

  return {
    isValid: errors.length === 0,
    canProceed: errors.length === 0, // Hard gate for on-site requirements
    errors,
    warnings,
  };
}

/**
 * Calculate cost impact for client (estimate)
 */
export function calculateCostImpact(data: OnboardingData): {
  hasCosts: boolean;
  estimatedCosts: Array<{ type: string; amount: string; description: string }>;
} {
  const costs: Array<{ type: string; amount: string; description: string }> = [];

  // Travel costs
  if (data.travelRadiusKm && data.travelRadiusKm > 25) {
    const kmRate = 0.7; // 0.70 PLN/km (standard Polish rate)
    const estimatedDistance = data.travelRadiusKm;
    const roundTripCost = estimatedDistance * 2 * kmRate;
    
    costs.push({
      type: 'Mileage',
      amount: `~${Math.round(roundTripCost)} PLN`,
      description: `Round trip (${estimatedDistance * 2} km × ${kmRate} PLN/km)`,
    });
  }

  // Overnight costs
  if (data.travelPreferences?.okWithOvernights) {
    costs.push({
      type: 'Overnight',
      amount: '~200-400 PLN',
      description: 'Per night (hotel + per diem)',
    });
  }

  // Gear rental costs (if enabled)
  if (data.canRentThroughHITRO) {
    let rentalCostLow = 0;
    let rentalCostHigh = 0;

    // Use Inventory if available
    if (data.inventory && data.inventory.length > 0) {
      const rentableItems = data.inventory.filter(i => i.isForRent && i.rentalPricePerDay);
      if (rentableItems.length > 0) {
         const totalDaily = rentableItems.reduce((acc, item) => acc + (item.rentalPricePerDay || 0), 0);
         rentalCostLow = totalDaily;
         rentalCostHigh = totalDaily;
      }
    } 
    // Fallback to legacy categories if no inventory
    else if (data.rentalCategories && data.rentalCategories.length > 0) {
       const categoryCount = data.rentalCategories.length;
       rentalCostLow = categoryCount * 300;
       rentalCostHigh = categoryCount * 800;
    }

    if (rentalCostLow > 0 || rentalCostHigh > 0) {
       costs.push({
         type: 'Gear rental',
         amount: rentalCostLow === rentalCostHigh 
            ? `~${rentalCostLow} PLN/day` 
            : `~${rentalCostLow}-${rentalCostHigh} PLN/day`,
         description: 'Estimated rental fees',
       });
    }
  }

  return {
    hasCosts: costs.length > 0,
    estimatedCosts: costs,
  };
}

/**
 * Get XP reward for completing gear & logistics
 */
export function getGearLogisticsXP(data: OnboardingData): number {
  const gearMode = data.gearMode || determineGearMode(data.rolesWithLevels);

  // Base XP for completing the step
  let xp = 10;

  // Bonus for on-site with equipment listed
  if (gearMode === 'on_site') {
    const hasEquipment = 
      (data.equipment?.camera && data.equipment.camera.length > 0) ||
      (data.equipment?.audio && data.equipment.audio.length > 0) ||
      (data.equipment?.light && data.equipment.light.length > 0) ||
      (data.inventory && data.inventory.length > 0);

    if (hasEquipment) {
      xp += 5; // +5 XP for listing equipment
    }
    
    // EXTRA XP for >3 inventory items
    if (data.inventory && data.inventory.length >= 3) {
      xp += 5;
    }
    
    // EXTRA XP for enabling rental
    if (data.canRentThroughHITRO) {
      xp += 5;
    }
  }

  return xp;
}

/**
 * Get badge text based on gear mode
 */
export function getGearModeBadge(gearMode: GearMode, language: 'pl' | 'en'): {
  text: string;
  color: string;
} {
  if (gearMode === 'on_site') {
    return {
      text: language === 'pl' ? 'On-site setup' : 'On-site setup',
      color: 'bg-blue-100 text-blue-700 border-blue-300',
    };
  } else {
    return {
      text: language === 'pl' ? 'Remote-first setup' : 'Remote-first setup',
      color: 'bg-purple-100 text-purple-700 border-purple-300',
    };
  }
}

/**
 * Get recommended travel radius based on city size
 */
export function getRecommendedTravelRadius(city?: string): number {
  if (!city) return 25; // Default
  
  const cityLower = city.toLowerCase();

  // Large cities: smaller radius (dense area)
  if (['warszawa', 'warsaw', 'kraków', 'krakow', 'wrocław', 'wroclaw', 'poznań', 'poznan', 'gdańsk', 'gdansk'].includes(cityLower)) {
    return 25;
  }

  // Medium cities: medium radius
  if (['łódź', 'lodz', 'katowice', 'lublin', 'bydgoszcz', 'szczecin'].includes(cityLower)) {
    return 50;
  }

  // Smaller cities: larger radius
  return 100;
}
