import { Order, OrderTask, User, RoleName } from '../App';

export type TalentMatch = {
  talent: User;
  role: RoleName;
  matchScore: number;
  distance: number | null;
  isLocal: boolean; // ≤30km
  isAvailable: boolean;
  estimatedTravelCost: number;
  reasons: string[];
};

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Check if talent has the required role
function talentHasRole(talent: User, role: RoleName): boolean {
  // Check from gear
  if (!talent.profile?.myGear) return false;
  
  const roleGearMapping: Record<RoleName, string[]> = {
    camera_operator: ['CAMERA'],
    director: [], // Usually from portfolio/IMDB
    editor: [], // Can be inferred from software or portfolio
    colorist: [],
    sound_engineer: ['AUDIO'],
    photographer: ['CAMERA'],
    motion_designer: [],
    gaffer: ['LIGHT'],
    grip: ['STABILIZER'],
    producer: []
  };
  
  // Director check
  if (role === 'director' && talent.profile?.portfolio?.imdbUrl) {
    return true;
  }
  
  const requiredGear = roleGearMapping[role];
  if (requiredGear.length > 0) {
    return talent.profile.myGear.some(g => requiredGear.includes(g.category));
  }
  
  // Fallback - if no specific gear requirements, consider available
  return true;
}

// Check if talent is available during order dates
function checkAvailability(talent: User, order: Order): boolean {
  // Simplified - check if talent has availability data
  if (!talent.profile?.availability) return true; // Assume available if no data
  
  // Check if there are blocking exceptions during order dates
  const orderStart = order.startDate ? new Date(order.startDate) : new Date();
  const orderEnd = order.deadline ? new Date(order.deadline) : new Date();
  
  if (talent.profile.availability.exceptions) {
    const blocked = talent.profile.availability.exceptions.some(exception => {
      const exceptionDate = new Date(exception.date);
      return (
        !exception.isAvailable &&
        exceptionDate >= orderStart &&
        exceptionDate <= orderEnd
      );
    });
    
    if (blocked) return false;
  }
  
  return true;
}

// Get talent's primary location
function getTalentLocation(talent: User): { lat: number; lng: number } | null {
  // Check profile locations first
  if (talent.profile?.myLocations && talent.profile.myLocations.length > 0) {
    const defaultLoc = talent.profile.myLocations.find(loc => loc.isDefaultShootLocation);
    const loc = defaultLoc || talent.profile.myLocations[0];
    
    // Mock coordinates based on city (in real app, would geocode)
    const cityCoords: Record<string, { lat: number; lng: number }> = {
      'Warsaw': { lat: 52.2297, lng: 21.0122 },
      'Kraków': { lat: 50.0647, lng: 19.9450 },
      'Los Angeles': { lat: 34.0522, lng: -118.2437 },
      'New York': { lat: 40.7128, lng: -74.0060 },
      'London': { lat: 51.5074, lng: -0.1278 }
    };
    
    return cityCoords[loc.city] || null;
  }
  
  // Fallback to personal address
  if (talent.personalAddress?.city) {
    const cityCoords: Record<string, { lat: number; lng: number }> = {
      'Warsaw': { lat: 52.2297, lng: 21.0122 },
      'Kraków': { lat: 50.0647, lng: 19.9450 },
      'Los Angeles': { lat: 34.0522, lng: -118.2437 },
      'New York': { lat: 40.7128, lng: -74.0060 },
      'London': { lat: 51.5074, lng: -0.1278 }
    };
    
    return cityCoords[talent.personalAddress.city] || null;
  }
  
  return null;
}

// Get order's primary location
function getOrderLocation(order: Order): { lat: number; lng: number } | null {
  if (!order.locations || order.locations.length === 0) return null;
  
  const loc = order.locations[0];
  return { lat: loc.lat, lng: loc.lng };
}

// Calculate match score for talent
function calculateMatchScore(
  talent: User,
  role: RoleName,
  order: Order,
  distance: number | null
): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];
  
  // Has required role
  if (talentHasRole(talent, role)) {
    score += 40;
    reasons.push('Has required role');
  }
  
  // Distance score
  if (distance !== null) {
    if (distance <= 30) {
      score += 30;
      reasons.push('Local (≤30km)');
    } else if (distance <= 100) {
      score += 15;
      reasons.push('Regional (≤100km)');
    } else {
      score += 5;
      reasons.push(`${Math.round(distance)}km away`);
    }
  }
  
  // Availability
  if (checkAvailability(talent, order)) {
    score += 20;
    reasons.push('Available');
  }
  
  // Profile completeness
  let completeness = 0;
  if (talent.profile?.bio) completeness += 1;
  if (talent.profile?.myGear && talent.profile.myGear.length > 0) completeness += 1;
  if (talent.profile?.portfolio?.showreelUrl) completeness += 1;
  if (talent.phoneNumber) completeness += 1;
  
  score += completeness * 2.5; // Max 10 points
  if (completeness >= 3) {
    reasons.push('Verified profile');
  }
  
  return { score, reasons };
}

// Calculate estimated travel cost
function calculateTravelCost(distance: number | null): number {
  if (distance === null || distance <= 30) return 0;
  
  // Simple calculation: 0.5 USD per km for distance > 30km
  return Math.round((distance - 30) * 0.5);
}

/**
 * Find suggested talents for a specific role in an order
 */
export function findSuggestedTalents(
  role: RoleName,
  order: Order,
  allTalents: User[]
): TalentMatch[] {
  const orderLocation = getOrderLocation(order);
  const matches: TalentMatch[] = [];
  
  for (const talent of allTalents) {
    const talentLocation = getTalentLocation(talent);
    
    let distance: number | null = null;
    if (orderLocation && talentLocation) {
      distance = calculateDistance(
        orderLocation.lat,
        orderLocation.lng,
        talentLocation.lat,
        talentLocation.lng
      );
    }
    
    const { score, reasons } = calculateMatchScore(talent, role, order, distance);
    const isLocal = distance !== null && distance <= 30;
    const isAvailable = checkAvailability(talent, order);
    const estimatedTravelCost = calculateTravelCost(distance);
    
    matches.push({
      talent,
      role,
      matchScore: score,
      distance,
      isLocal,
      isAvailable,
      estimatedTravelCost,
      reasons
    });
  }
  
  // Sort by match score descending
  return matches.sort((a, b) => b.matchScore - a.matchScore);
}

/**
 * Find suggested talents for all required roles in an order
 */
export function findAllSuggestedTalents(
  order: Order,
  allTalents: User[]
): Record<RoleName, TalentMatch[]> {
  const result: Record<string, TalentMatch[]> = {};
  
  if (!order.tasks || order.tasks.length === 0) return result as Record<RoleName, TalentMatch[]>;
  
  // Collect all required roles from tasks
  const requiredRoles = new Set<RoleName>();
  order.tasks.forEach(task => {
    task.requiredRoles?.forEach(role => requiredRoles.add(role));
  });
  
  // Find matches for each role
  for (const role of requiredRoles) {
    result[role] = findSuggestedTalents(role, order, allTalents);
  }
  
  return result as Record<RoleName, TalentMatch[]>;
}

/**
 * Get summary statistics for talent matching
 */
export function getTalentMatchingSummary(
  order: Order,
  allMatches: Record<RoleName, TalentMatch[]>
): {
  totalRoles: number;
  totalTasks: number;
  assignedTalents: number;
  unassignedRoles: number;
  localTalentsAvailable: number;
  avgMatchScore: number;
} {
  const totalRoles = Object.keys(allMatches).length;
  const totalTasks = order.tasks?.length || 0;
  
  // Count assigned talents
  const assignedTalentIds = new Set<string>();
  order.tasks?.forEach(task => {
    task.assignments.forEach(assignment => {
      assignedTalentIds.add(assignment.talentId);
    });
  });
  
  // Count local talents
  let localTalentsAvailable = 0;
  let totalScore = 0;
  let matchCount = 0;
  
  Object.values(allMatches).forEach(matches => {
    matches.forEach(match => {
      if (match.isLocal) localTalentsAvailable++;
      totalScore += match.matchScore;
      matchCount++;
    });
  });
  
  return {
    totalRoles,
    totalTasks,
    assignedTalents: assignedTalentIds.size,
    unassignedRoles: totalRoles - assignedTalentIds.size,
    localTalentsAvailable,
    avgMatchScore: matchCount > 0 ? totalScore / matchCount : 0
  };
}
