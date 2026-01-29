import { TalentProfile } from '../App';
import { TalentMatchCheck, TalentMatchingDiagnostics } from '../types/talentMatching';
import { parseDateFromLocal } from './dateUtils';

type MatchingCriteria = {
  role?: string;
  date?: string;
  timeSlot?: 'morning' | 'afternoon' | 'evening';
  locationLat?: number;
  locationLng?: number;
  locationName?: string;
  maxBudget?: number;
  requiredSkills?: string[];
  vibe?: string;
  style?: string;
};

// Haversine formula to calculate distance between two lat/lng points
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Normalize role names for matching
function normalizeRole(role: string): string {
  return role.toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[\/\-]/g, '_')
    .replace(/_+/g, '_');
}

// Check if talent has required role
function hasRole(talent: TalentProfile, requiredRole: string): boolean {
  const normalizedRequired = normalizeRole(requiredRole);
  
  // Check in skills array
  for (const skill of talent.skills) {
    const normalizedSkill = normalizeRole(skill);
    if (normalizedSkill.includes(normalizedRequired) || normalizedRequired.includes(normalizedSkill)) {
      return true;
    }
  }
  
  // Check in role field
  const normalizedTalentRole = normalizeRole(talent.role);
  if (normalizedTalentRole.includes(normalizedRequired) || normalizedRequired.includes(normalizedTalentRole)) {
    return true;
  }
  
  // Special case: if talent has "all roles" or "multi-disciplinary"
  if (normalizedTalentRole.includes('multi') || normalizedTalentRole.includes('all_roles')) {
    return true;
  }
  
  return false;
}

// Check if talent is available on specific date and time slot
function isAvailable(talent: TalentProfile, date: string, timeSlot?: string): boolean {
  if (!date) return true; // If no date specified, assume available
  
  // Normalize the date to YYYY-MM-DD format (in case it has time component)
  const targetDateString = date.split('T')[0];
  
  // NEW: Check new flexible availability system
  const dayAvailability = talent.availability?.find(a => {
    const availDateString = a.date.split('T')[0];
    return availDateString === targetDateString;
  });
  
  if (!dayAvailability) {
    return false; // No availability entry for this date
  }
  
  // Check if it's a day off
  if (dayAvailability.isDayOff) {
    return false;
  }
  
  // Check if there are any time blocks
  if (!dayAvailability.blocks || dayAvailability.blocks.length === 0) {
    return false;
  }
  
  // If timeSlot is specified, convert it to time range and check overlap
  if (timeSlot) {
    const slotRanges = {
      morning: { start: '06:00', end: '12:00' },
      afternoon: { start: '12:00', end: '18:00' },
      evening: { start: '18:00', end: '23:59' }
    };
    
    const requestedRange = slotRanges[timeSlot];
    
    // Check if any talent block overlaps with requested slot
    const hasOverlap = dayAvailability.blocks.some(block => {
      return blocksOverlap(block, requestedRange);
    });
    
    if (!hasOverlap) {
      return false;
    }
  }
  
  return true;
}

// Helper function to check if two time blocks overlap
function blocksOverlap(
  block1: { start: string; end: string },
  block2: { start: string; end: string }
): boolean {
  const [start1Hour, start1Min] = block1.start.split(':').map(Number);
  const [end1Hour, end1Min] = block1.end.split(':').map(Number);
  const [start2Hour, start2Min] = block2.start.split(':').map(Number);
  const [end2Hour, end2Min] = block2.end.split(':').map(Number);
  
  const start1 = start1Hour * 60 + start1Min;
  const end1 = end1Hour * 60 + end1Min;
  const start2 = start2Hour * 60 + start2Min;
  const end2 = end2Hour * 60 + end2Min;
  
  return (start1 < end2 && end1 > start2);
}

// Check if talent can reach the location
function matchesLocation(talent: TalentProfile, locationLat?: number, locationLng?: number): { matches: boolean; distance?: number } {
  if (locationLat === undefined || locationLng === undefined) {
    return { matches: true }; // No location requirement
  }
  
  const distance = calculateDistance(
    talent.location.lat,
    talent.location.lng,
    locationLat,
    locationLng
  );
  
  const matches = distance <= talent.maxDistance;
  return { matches, distance };
}

// Check if talent's rate is within budget
function matchesBudget(talent: TalentProfile, maxBudget?: number): boolean {
  if (maxBudget === undefined) return true;
  return talent.rate <= maxBudget;
}

/**
 * Main function: Match talents with full diagnostics
 */
export function matchTalentsWithDiagnostics(
  allTalents: TalentProfile[],
  criteria: MatchingCriteria,
  orderId: string
): TalentMatchingDiagnostics {
  
  console.log('🔍 Starting talent matching diagnostics for order:', orderId);
  console.log('📋 Criteria:', criteria);
  console.log('👥 Total talents in system:', allTalents.length);
  
  // Check each talent
  const allChecks: TalentMatchCheck[] = allTalents.map(talent => {
    const reasons: string[] = [];
    const warnings: string[] = [];
    const details: TalentMatchCheck['details'] = {};
    let score = 100;
    
    console.log(`\n🧪 Checking talent: ${talent.name} (${talent.userId})`);
    
    // 1. Role check
    if (criteria.role) {
      const roleMatch = hasRole(talent, criteria.role);
      details.roleMatch = roleMatch;
      
      if (!roleMatch) {
        reasons.push(`Brak wymaganej roli: "${criteria.role}". Talent ma role: ${talent.skills.join(', ')}`);
        score -= 100; // Critical - without role, talent cannot do the job
        console.log(`  ❌ Role: FAILED - needed "${criteria.role}", has: ${talent.skills.join(', ')}`);
      } else {
        console.log(`  ✅ Role: PASSED - has "${criteria.role}"`);
      }
    }
    
    // 2. Availability check
    if (criteria.date) {
      const availabilityMatch = isAvailable(talent, criteria.date, criteria.timeSlot);
      details.availabilityMatch = availabilityMatch;
      
      if (!availabilityMatch) {
        const timeInfo = criteria.timeSlot ? ` (slot: ${criteria.timeSlot})` : '';
        reasons.push(`Brak dostępności w dniu: ${criteria.date}${timeInfo}`);
        score -= 100; // Critical
        console.log(`  ❌ Availability: FAILED - not available on ${criteria.date} ${timeInfo}`);
      } else {
        console.log(`  ✅ Availability: PASSED - available on ${criteria.date}`);
      }
    }
    
    // 3. Location check
    if (criteria.locationLat !== undefined && criteria.locationLng !== undefined) {
      const { matches: locationMatch, distance } = matchesLocation(
        talent,
        criteria.locationLat,
        criteria.locationLng
      );
      details.locationMatch = locationMatch;
      details.distanceKm = distance;
      
      if (!locationMatch && distance !== undefined) {
        reasons.push(
          `Lokalizacja poza zasięgiem: talent w ${talent.location.address}, ` +
          `zamówienie w ${criteria.locationName || 'nieznana lokalizacja'}, ` +
          `dystans: ${distance.toFixed(1)} km, max zasięg: ${talent.maxDistance} km`
        );
        score -= 80;
        console.log(`  ❌ Location: FAILED - distance ${distance.toFixed(1)}km > max ${talent.maxDistance}km`);
      } else if (locationMatch && distance !== undefined) {
        if (distance > 50) {
          warnings.push(`Długa podróż: ${distance.toFixed(1)} km`);
          score -= 10;
          console.log(`  ⚠️ Location: PASSED with warning - long travel ${distance.toFixed(1)}km`);
        } else {
          console.log(`  ✅ Location: PASSED - distance ${distance.toFixed(1)}km within range`);
        }
      }
    }
    
    // 4. Budget check
    if (criteria.maxBudget) {
      const budgetMatch = matchesBudget(talent, criteria.maxBudget);
      details.budgetMatch = budgetMatch;
      
      if (!budgetMatch) {
        reasons.push(
          `Stawka talentu przekracza budżet: ${talent.rate} PLN/h > ${criteria.maxBudget} PLN/h`
        );
        score -= 50;
        console.log(`  ❌ Budget: FAILED - rate ${talent.rate} > budget ${criteria.maxBudget}`);
      } else {
        console.log(`  ✅ Budget: PASSED - rate ${talent.rate} within budget ${criteria.maxBudget}`);
      }
    }
    
    // 5. Skills match (optional - gives bonus points)
    if (criteria.requiredSkills && criteria.requiredSkills.length > 0) {
      const matchedSkills = criteria.requiredSkills.filter(reqSkill => 
        talent.skills.some(tSkill => 
          normalizeRole(tSkill).includes(normalizeRole(reqSkill)) ||
          normalizeRole(reqSkill).includes(normalizeRole(tSkill))
        )
      );
      
      details.skillsMatch = matchedSkills.length === criteria.requiredSkills.length;
      
      if (matchedSkills.length < criteria.requiredSkills.length) {
        const missingSkills = criteria.requiredSkills.filter(reqSkill => 
          !talent.skills.some(tSkill => 
            normalizeRole(tSkill).includes(normalizeRole(reqSkill))
          )
        );
        warnings.push(`Brak niektórych umiejętności: ${missingSkills.join(', ')}`);
        score -= 15;
        console.log(`  ⚠️ Skills: PARTIAL - missing: ${missingSkills.join(', ')}`);
      } else {
        console.log(`  ✅ Skills: FULL MATCH`);
      }
    }
    
    // 6. Vibe/Style match (optional - gives bonus points)
    if (criteria.vibe || criteria.style) {
      // This is more subjective - could be based on tags, past work, etc.
      // For now, just a placeholder
      details.vibeMatch = true;
      warnings.push('Vibe/Style match not yet implemented - assumed compatible');
      console.log(`  ⚠️ Vibe/Style: Not implemented yet`);
    }
    
    const passed = reasons.length === 0 && score > 0;
    
    console.log(`  📊 Final score: ${score}, Passed: ${passed}`);
    console.log(`  📝 Reasons: ${reasons.length > 0 ? reasons.join('; ') : 'None'}`);
    console.log(`  ⚠️  Warnings: ${warnings.length > 0 ? warnings.join('; ') : 'None'}`);
    
    return {
      talentId: talent.id,
      talentEmail: talent.userId, // Using userId as email identifier
      talentName: talent.name,
      passed,
      score: Math.max(0, score),
      reasons,
      warnings,
      details
    };
  });
  
  // Get passed talents (score > 0 and no blocking reasons)
  const passedTalents = allChecks.filter(check => check.passed);
  
  // Sort by score (best first)
  passedTalents.sort((a, b) => b.score - a.score);
  
  const bestMatch = passedTalents.length > 0 ? passedTalents[0] : undefined;
  
  let finalDecision: 'SUCCESS' | 'NO_TALENT_FOUND' | 'NEEDS_REVIEW' = 'NO_TALENT_FOUND';
  let overallMessage = '';
  
  if (passedTalents.length === 0) {
    finalDecision = 'NO_TALENT_FOUND';
    overallMessage = `Brak talentów spełniających kryteria. Sprawdzono ${allChecks.length} talentów - żaden nie przeszedł wszystkich warunków.`;
    console.log('\n❌ FINAL DECISION: NO_TALENT_FOUND');
  } else if (passedTalents.length === 1) {
    finalDecision = 'SUCCESS';
    overallMessage = `Znaleziono 1 talent spełniający kryteria: ${bestMatch!.talentName} (score: ${bestMatch!.score})`;
    console.log(`\n✅ FINAL DECISION: SUCCESS - ${bestMatch!.talentName}`);
  } else {
    finalDecision = 'SUCCESS';
    overallMessage = `Znaleziono ${passedTalents.length} talentów spełniających kryteria. Najlepszy match: ${bestMatch!.talentName} (score: ${bestMatch!.score})`;
    console.log(`\n✅ FINAL DECISION: SUCCESS - ${passedTalents.length} talents found, best: ${bestMatch!.talentName}`);
  }
  
  const diagnostics: TalentMatchingDiagnostics = {
    orderId,
    timestamp: new Date().toISOString(),
    requestedCriteria: criteria,
    allTalentsChecked: allChecks,
    passedTalents,
    bestMatch,
    finalDecision,
    overallMessage
  };
  
  console.log('\n📊 Diagnostics complete:', diagnostics);
  
  return diagnostics;
}

/**
 * Simple function to get best talent (for backward compatibility)
 */
export function findBestTalent(
  allTalents: TalentProfile[],
  criteria: MatchingCriteria,
  orderId: string
): { talent: TalentProfile | null; diagnostics: TalentMatchingDiagnostics } {
  const diagnostics = matchTalentsWithDiagnostics(allTalents, criteria, orderId);
  
  const bestMatch = diagnostics.bestMatch;
  const talent = bestMatch 
    ? allTalents.find(t => t.id === bestMatch.talentId) || null
    : null;
  
  return { talent, diagnostics };
}