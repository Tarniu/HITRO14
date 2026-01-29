import { Order, User, OrderTask } from '../App';

export type TalentDistanceCategory = 'LOCAL' | 'NON_LOCAL';

export type RushTalentSuggestion = {
  talentId: string;
  talentName: string;
  talentEmail: string;
  roles: string[]; // e.g., ['director', 'camera_operator']
  city: string;
  distanceKm: number;
  distanceCategory: TalentDistanceCategory;
  availabilityScore: number; // 0-100, based on how well their availability matches
  matchingRoles: string[]; // roles they can fulfill in this project
  estimatedDayRate: number;
  gearAvailable: string[]; // optional
  isAvailable: boolean; // true if they have availability in required period
  unavailableDates: string[]; // dates they're not available (YYYY-MM-DD)
};

export type RushTalentSuggestions = {
  local: RushTalentSuggestion[]; // ≤ 30km
  nonLocal: RushTalentSuggestion[]; // > 30km
  requiredRoles: string[]; // unique roles needed for this order
  totalRolesNeeded: number;
  coverageScore: number; // 0-100, how well suggested talents cover all roles
};

/**
 * Calculate distance between two locations (simplified)
 * Using Haversine formula for real coordinates
 */
function calculateDistance(
  lat1: number | undefined,
  lon1: number | undefined,
  lat2: number | undefined,
  lon2: number | undefined
): number {
  // If any coordinate is missing, return high distance (non-local)
  if (!lat1 || !lon1 || !lat2 || !lon2) {
    return 100; // Default to non-local
  }

  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

/**
 * Extract location coordinates from order
 */
function getOrderLocationCoords(order: Order): { lat?: number; lng?: number } {
  // Try to get from order location
  // This is simplified - in real app you'd have actual location data
  return {
    lat: undefined,
    lng: undefined
  };
}

/**
 * Extract talent location coordinates
 */
function getTalentLocationCoords(talent: User): { lat?: number; lng?: number } {
  // Check if talent has myLocations
  if (talent.profile?.myLocations && talent.profile.myLocations.length > 0) {
    const primaryLocation = talent.profile.myLocations[0];
    return {
      lat: primaryLocation.lat,
      lng: primaryLocation.lng
    };
  }

  return {
    lat: undefined,
    lng: undefined
  };
}

/**
 * Check if talent is available during required dates
 */
function checkTalentAvailability(
  talent: User,
  requiredDates: string[] // YYYY-MM-DD dates
): { isAvailable: boolean; unavailableDates: string[]; score: number } {
  if (!talent.profile?.availability || talent.profile.availability.length === 0) {
    // No availability data - assume available but with low score
    return {
      isAvailable: true,
      unavailableDates: [],
      score: 50 // Medium score for uncertain availability
    };
  }

  const unavailableDates: string[] = [];
  let availableCount = 0;

  requiredDates.forEach(date => {
    const availability = talent.profile?.availability?.find(a => a.date === date);
    
    if (!availability || !availability.slots || availability.slots.length === 0) {
      unavailableDates.push(date);
    } else {
      availableCount++;
    }
  });

  const isAvailable = unavailableDates.length === 0;
  const score = requiredDates.length > 0 
    ? Math.round((availableCount / requiredDates.length) * 100)
    : 50;

  return {
    isAvailable,
    unavailableDates,
    score
  };
}

/**
 * Extract required roles from order tasks
 */
function getRequiredRoles(order: Order): string[] {
  if (!order.tasks || order.tasks.length === 0) {
    return [];
  }

  const rolesSet = new Set<string>();
  order.tasks.forEach(task => {
    if (task.requiredRoles) {
      task.requiredRoles.forEach(role => rolesSet.add(role));
    }
  });

  return Array.from(rolesSet);
}

/**
 * Get all required dates from order (shoot days + prep + post)
 */
function getRequiredDates(order: Order): string[] {
  if (!order.tasks || order.tasks.length === 0) {
    return [];
  }

  const datesSet = new Set<string>();
  
  order.tasks.forEach(task => {
    // Add scheduled dates
    if (task.scheduledStart) {
      const startDate = task.scheduledStart.split('T')[0]; // Get YYYY-MM-DD
      datesSet.add(startDate);
    }
    if (task.scheduledEnd) {
      const endDate = task.scheduledEnd.split('T')[0];
      datesSet.add(endDate);
    }
  });

  return Array.from(datesSet);
}

/**
 * Get talent roles from their profile
 */
function getTalentRoles(talent: User): string[] {
  const roles: string[] = [];

  // Check profile roles
  if (talent.profile?.roles && talent.profile.roles.length > 0) {
    roles.push(...talent.profile.roles);
  }

  // Fallback: infer from talent "role" field (legacy)
  if (talent.role && !roles.length) {
    const roleMap: Record<string, string[]> = {
      'Videographer': ['camera_operator', 'director'],
      'Photographer': ['photographer', 'director'],
      'Video Editor': ['editor'],
      'Colorist': ['colorist'],
      'Sound Engineer': ['sound_engineer'],
      'Motion Designer': ['motion_designer']
    };

    const mappedRoles = roleMap[talent.role] || [];
    roles.push(...mappedRoles);
  }

  return roles;
}

/**
 * MAIN FUNCTION: Generate rush talent suggestions
 * 
 * @param order - Order that needs rush staffing
 * @param allTalents - All available talents (User[] with type = 'talent')
 * @returns Structured suggestions with local/non-local split
 */
export function generateRushTalentSuggestions(
  order: Order,
  allTalents: User[]
): RushTalentSuggestions {
  // 1. Extract what we need from the order
  const requiredRoles = getRequiredRoles(order);
  const requiredDates = getRequiredDates(order);
  const orderLocation = getOrderLocationCoords(order);

  // 2. Analyze each talent
  const suggestions: RushTalentSuggestion[] = [];

  allTalents.forEach(talent => {
    // Skip non-talents
    if (talent.type !== 'talent') return;

    // Get talent info
    const talentRoles = getTalentRoles(talent);
    const talentLocation = getTalentLocationCoords(talent);
    
    // Calculate distance
    const distanceKm = calculateDistance(
      orderLocation.lat,
      orderLocation.lng,
      talentLocation.lat,
      talentLocation.lng
    );

    // Check which required roles this talent can fulfill
    const matchingRoles = requiredRoles.filter(role => talentRoles.includes(role));
    
    // Skip if talent can't fulfill any required role
    if (matchingRoles.length === 0) return;

    // Check availability
    const availability = checkTalentAvailability(talent, requiredDates);

    // Determine distance category
    const distanceCategory: TalentDistanceCategory = distanceKm <= 30 ? 'LOCAL' : 'NON_LOCAL';

    // Get gear (optional)
    const gearAvailable = talent.profile?.myGear?.map(g => g.type) || [];

    // Estimate day rate (simplified)
    const estimatedDayRate = talent.profile?.dayRate || 500; // Default fallback

    suggestions.push({
      talentId: talent.id,
      talentName: talent.name,
      talentEmail: talent.email,
      roles: talentRoles,
      city: talent.profile?.city || 'Unknown',
      distanceKm: Math.round(distanceKm),
      distanceCategory,
      availabilityScore: availability.score,
      matchingRoles,
      estimatedDayRate,
      gearAvailable,
      isAvailable: availability.isAvailable,
      unavailableDates: availability.unavailableDates
    });
  });

  // 3. Sort and split into local/non-local
  const local = suggestions
    .filter(s => s.distanceCategory === 'LOCAL')
    .sort((a, b) => {
      // Sort by: availability score DESC, then matching roles DESC, then distance ASC
      if (b.availabilityScore !== a.availabilityScore) {
        return b.availabilityScore - a.availabilityScore;
      }
      if (b.matchingRoles.length !== a.matchingRoles.length) {
        return b.matchingRoles.length - a.matchingRoles.length;
      }
      return a.distanceKm - b.distanceKm;
    });

  const nonLocal = suggestions
    .filter(s => s.distanceCategory === 'NON_LOCAL')
    .sort((a, b) => {
      // Same sorting logic
      if (b.availabilityScore !== a.availabilityScore) {
        return b.availabilityScore - a.availabilityScore;
      }
      if (b.matchingRoles.length !== a.matchingRoles.length) {
        return b.matchingRoles.length - a.matchingRoles.length;
      }
      return a.distanceKm - b.distanceKm;
    });

  // 4. Calculate coverage score
  // How many of the required roles can be covered by suggested talents?
  const coveredRoles = new Set<string>();
  suggestions.forEach(s => {
    s.matchingRoles.forEach(role => coveredRoles.add(role));
  });

  const coverageScore = requiredRoles.length > 0
    ? Math.round((coveredRoles.size / requiredRoles.length) * 100)
    : 0;

  return {
    local,
    nonLocal,
    requiredRoles,
    totalRolesNeeded: requiredRoles.length,
    coverageScore
  };
}
