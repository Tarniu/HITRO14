/**
 * PM LOAD SCORE SERVICE
 * 
 * Calculates PM workload based on project complexity
 * Score: 0-100 → mapped to Capacity Units: 1-5
 */

import { Order } from '../contexts/OrderContext';

export type LoadScoreBreakdown = {
  projectType: number;           // 0-25
  deadline: number;               // 0-25
  teamCoordination: number;       // 0-20
  feedbackApprovals: number;      // 0-20
  missingInputs: number;          // 0-25
  total: number;                  // 0-100 (capped)
  capacityUnits: number;          // 1-5
  details: {
    projectTypeReason: string;
    deadlineReason: string;
    teamCoordinationReason: string;
    feedbackApprovalsReason: string;
    missingInputsReason: string;
  };
};

export type RiskFlag = 
  | 'RUSH' 
  | 'BRIEF_MISSING' 
  | 'ASSETS_MISSING' 
  | 'MANY_APPROVERS' 
  | 'CUSTOM_SCOPE'
  | 'LOCATION_TBD'
  | 'HIGH_COMPLEXITY';

/**
 * Calculate PM Load Score for an order
 */
export function calculateLoadScore(order: Order, authoritativeNow: Date = new Date()): LoadScoreBreakdown {
  let projectType = 0;
  let deadline = 0;
  let teamCoordination = 0;
  let feedbackApprovals = 0;
  let missingInputs = 0;

  const details = {
    projectTypeReason: '',
    deadlineReason: '',
    teamCoordinationReason: '',
    feedbackApprovalsReason: '',
    missingInputsReason: ''
  };

  // ============================================
  // A) PROJECT TYPE & CUSTOMIZATION (0-25)
  // ============================================
  const isPackage = order.packageId !== undefined && order.packageId !== null;
  const hasCustomizations = order.customizations && Object.keys(order.customizations).length > 0;
  const isCustomScope = order.customScope === true || order.briefText?.length > 500;
  const hasUnclearScope = order.scopeRisk === 'HIGH' || order.briefQuality === 'INCOMPLETE';

  if (!isPackage && hasUnclearScope) {
    projectType = 25;
    details.projectTypeReason = 'Custom project z niejasnym scope (wysokie ryzyko zmian)';
  } else if (!isPackage) {
    projectType = 18;
    details.projectTypeReason = 'Custom project (brief + koncepcja od zera)';
  } else if (isPackage && hasCustomizations) {
    projectType = 8;
    details.projectTypeReason = 'Pakiet + lekkie customizacje (copy/ujęcia/struktura)';
  } else {
    projectType = 0;
    details.projectTypeReason = 'Pakiet bez customizacji (zdefiniowany scope)';
  }

  // ============================================
  // B) DEADLINE / RUSH (0-25)
  // ============================================
  const shootDate = order.shootDate ? new Date(order.shootDate) : null;
  const daysToDeadline = shootDate 
    ? Math.ceil((shootDate.getTime() - authoritativeNow.getTime()) / (1000 * 60 * 60 * 24))
    : 999;

  let deadlinePoints = 0;
  if (daysToDeadline <= 1) {
    deadlinePoints = 25;
    details.deadlineReason = `Deadline: ${daysToDeadline} dzień (Ultra rush)`;
  } else if (daysToDeadline <= 3) {
    deadlinePoints = 18;
    details.deadlineReason = `Deadline: ${daysToDeadline} dni (High rush)`;
  } else if (daysToDeadline <= 7) {
    deadlinePoints = 12;
    details.deadlineReason = `Deadline: ${daysToDeadline} dni (Rush)`;
  } else if (daysToDeadline <= 14) {
    deadlinePoints = 6;
    details.deadlineReason = `Deadline: ${daysToDeadline} dni (Tight)`;
  } else {
    deadlinePoints = 0;
    details.deadlineReason = `Deadline: ${daysToDeadline}+ dni (Komfortowy)`;
  }

  // Rush flag (additional +8, but cap at 25)
  const isRush = order.rushDelivery === true || order.tags?.includes('rush');
  if (isRush) {
    deadlinePoints = Math.min(25, deadlinePoints + 8);
    details.deadlineReason += ' + Rush ekspres';
  }

  deadline = deadlinePoints;

  // ============================================
  // C) TEAM COORDINATION (0-20) - liczba ról
  // ============================================
  const uniqueRoles = new Set<string>();
  
  // Zlicz role z talentów
  if (order.selectedTalents) {
    order.selectedTalents.forEach(talent => {
      if (talent.role) uniqueRoles.add(talent.role);
    });
  }

  // Dodaj role z crew requirements
  if (order.crewRequirements) {
    order.crewRequirements.forEach(req => {
      if (req.role) uniqueRoles.add(req.role);
    });
  }

  const roleCount = uniqueRoles.size;
  
  if (roleCount >= 5) {
    teamCoordination = 20;
    details.teamCoordinationReason = `${roleCount} ról/talentów (Duża koordynacja)`;
  } else if (roleCount === 4) {
    teamCoordination = 16;
    details.teamCoordinationReason = `${roleCount} role/talenty`;
  } else if (roleCount === 3) {
    teamCoordination = 12;
    details.teamCoordinationReason = `${roleCount} role/talenty`;
  } else if (roleCount === 2) {
    teamCoordination = 8;
    details.teamCoordinationReason = `${roleCount} role/talenty`;
  } else if (roleCount === 1) {
    teamCoordination = 4;
    details.teamCoordinationReason = `${roleCount} rola/talent`;
  } else {
    teamCoordination = 0;
    details.teamCoordinationReason = 'Brak crew (tylko PM)';
  }

  // ============================================
  // D) FEEDBACK & APPROVALS (0-20)
  // ============================================
  
  // 1) Liczba rund rewizji (0-12)
  const revisionRounds = order.maxRevisionRounds || order.estimatedRevisionRounds || 1;
  let revisionPoints = 0;
  if (revisionRounds >= 3) {
    revisionPoints = 12;
  } else if (revisionRounds === 2) {
    revisionPoints = 8;
  } else {
    revisionPoints = 4;
  }

  // 2) Liczba stakeholderów/approverów (0-8)
  const approvers = order.approvers || order.stakeholders || [];
  const approverCount = approvers.length;
  let approverPoints = 0;
  if (approverCount >= 4) {
    approverPoints = 8;
  } else if (approverCount >= 2) {
    approverPoints = 5;
  } else if (approverCount === 1) {
    approverPoints = 2;
  }

  feedbackApprovals = Math.min(20, revisionPoints + approverPoints);
  details.feedbackApprovalsReason = `${revisionRounds} rundy rewizji + ${approverCount} approverów`;

  // ============================================
  // E) MISSING INPUTS / BLOCKERS (0-25)
  // ============================================
  let missingPoints = 0;
  const missingReasons: string[] = [];

  // Brief niekompletny
  if (order.briefQuality === 'INCOMPLETE' || !order.briefText || order.briefText.length < 100) {
    missingPoints += 8;
    missingReasons.push('Brief niekompletny/brak key messages');
  }

  // Brak brand assets
  if (!order.brandAssets || order.brandAssets.length === 0) {
    missingPoints += 6;
    missingReasons.push('Brak brand assets (logo/fonty)');
  }

  // Lokacja TBD
  if (!order.location || order.location === 'TBD' || order.locationStatus === 'PENDING') {
    missingPoints += 6;
    missingReasons.push('Lokacja nieustalona (TBD)');
  }

  // Brak materiałów klienta
  if (order.clientMaterialsStatus === 'MISSING' || order.requiresClientFootage === true && !order.clientFootageProvided) {
    missingPoints += 6;
    missingReasons.push('Brak materiałów klienta (footage/foto)');
  }

  // Brak decyzji dot. dystrybucji
  if (!order.distributionChannels || order.distributionChannels.length === 0) {
    missingPoints += 4;
    missingReasons.push('Kanały dystrybucji nieustalone');
  }

  // Wymogi prawne/licencyjne
  if (order.legalRequirements === 'PENDING' || order.musicLicensingStatus === 'PENDING') {
    missingPoints += 6;
    missingReasons.push('Wymogi prawne/licencyjne nieustalone');
  }

  missingInputs = Math.min(25, missingPoints);
  details.missingInputsReason = missingReasons.length > 0 
    ? missingReasons.join(', ')
    : 'Wszystkie inputy kompletne';

  // ============================================
  // TOTAL SCORE (cap at 100)
  // ============================================
  const totalUncapped = projectType + deadline + teamCoordination + feedbackApprovals + missingInputs;
  const total = Math.min(100, totalUncapped);

  // ============================================
  // MAPPING TO CAPACITY UNITS (1-5)
  // ============================================
  const capacityUnits = mapScoreToUnits(total);

  return {
    projectType,
    deadline,
    teamCoordination,
    feedbackApprovals,
    missingInputs,
    total,
    capacityUnits,
    details
  };
}

/**
 * Map Load Score (0-100) to Capacity Units (1-5)
 */
export function mapScoreToUnits(score: number): number {
  if (score <= 20) return 1; // Small / Package
  if (score <= 40) return 2; // Standard
  if (score <= 60) return 3; // Complex
  if (score <= 80) return 4; // High complexity
  return 5; // Enterprise / "one at a time"
}

/**
 * Get unit label for display
 */
export function getUnitLabel(units: number, language: 'pl' | 'en'): string {
  const labels = {
    1: { pl: 'Mały (Package)', en: 'Small (Package)' },
    2: { pl: 'Standard', en: 'Standard' },
    3: { pl: 'Złożony', en: 'Complex' },
    4: { pl: 'Wysoka złożoność', en: 'High Complexity' },
    5: { pl: 'Enterprise (1 na raz)', en: 'Enterprise (one at a time)' }
  };
  return labels[units as keyof typeof labels]?.[language] || `${units} units`;
}

/**
 * Extract risk flags from order and score breakdown
 */
export function extractRiskFlags(order: Order, breakdown: LoadScoreBreakdown): RiskFlag[] {
  const flags: RiskFlag[] = [];

  // Rush
  if (breakdown.deadline >= 12 || order.rushDelivery === true) {
    flags.push('RUSH');
  }

  // Brief missing
  if (order.briefQuality === 'INCOMPLETE' || !order.briefText) {
    flags.push('BRIEF_MISSING');
  }

  // Assets missing
  if (!order.brandAssets || order.brandAssets.length === 0) {
    flags.push('ASSETS_MISSING');
  }

  // Many approvers
  const approverCount = (order.approvers || order.stakeholders || []).length;
  if (approverCount >= 3) {
    flags.push('MANY_APPROVERS');
  }

  // Custom scope
  if (breakdown.projectType >= 18) {
    flags.push('CUSTOM_SCOPE');
  }

  // Location TBD
  if (!order.location || order.location === 'TBD') {
    flags.push('LOCATION_TBD');
  }

  // High complexity
  if (breakdown.capacityUnits >= 4) {
    flags.push('HIGH_COMPLEXITY');
  }

  return flags;
}

/**
 * Get risk flag label
 */
export function getRiskFlagLabel(flag: RiskFlag, language: 'pl' | 'en'): string {
  const labels: Record<RiskFlag, { pl: string; en: string }> = {
    'RUSH': { pl: 'Rush', en: 'Rush' },
    'BRIEF_MISSING': { pl: 'Brak briefu', en: 'Brief missing' },
    'ASSETS_MISSING': { pl: 'Brak assetów', en: 'Assets missing' },
    'MANY_APPROVERS': { pl: 'Wielu approverów', en: 'Many approvers' },
    'CUSTOM_SCOPE': { pl: 'Custom scope', en: 'Custom scope' },
    'LOCATION_TBD': { pl: 'Lokacja TBD', en: 'Location TBD' },
    'HIGH_COMPLEXITY': { pl: 'Wysoka złożoność', en: 'High complexity' }
  };
  return labels[flag]?.[language] || flag;
}

/**
 * Get risk flag color
 */
export function getRiskFlagColor(flag: RiskFlag): string {
  const colors: Record<RiskFlag, string> = {
    'RUSH': 'bg-red-100 text-red-700 border-red-300',
    'BRIEF_MISSING': 'bg-orange-100 text-orange-700 border-orange-300',
    'ASSETS_MISSING': 'bg-yellow-100 text-yellow-700 border-yellow-300',
    'MANY_APPROVERS': 'bg-purple-100 text-purple-700 border-purple-300',
    'CUSTOM_SCOPE': 'bg-blue-100 text-blue-700 border-blue-300',
    'LOCATION_TBD': 'bg-amber-100 text-amber-700 border-amber-300',
    'HIGH_COMPLEXITY': 'bg-pink-100 text-pink-700 border-pink-300'
  };
  return colors[flag] || 'bg-gray-100 text-gray-700 border-gray-300';
}

/**
 * Calculate PM's current capacity usage
 */
export function calculateCurrentCapacity(
  pmId: string,
  activeOrders: Order[]
): {
  currentUnits: number;
  activeProjectCount: number;
  projects: Array<{ orderId: string; orderNumber: string; units: number }>;
} {
  const pmOrders = activeOrders.filter(order => 
    order.productionManagerId === pmId &&
    (order.status === 'PENDING' || order.status === 'IN_PROGRESS' || order.status === 'IN_PRODUCTION')
  );

  let totalUnits = 0;
  const projects: Array<{ orderId: string; orderNumber: string; units: number }> = [];

  pmOrders.forEach(order => {
    const breakdown = calculateLoadScore(order);
    totalUnits += breakdown.capacityUnits;
    projects.push({
      orderId: order.id,
      orderNumber: order.orderNumber || order.id.slice(0, 8),
      units: breakdown.capacityUnits
    });
  });

  return {
    currentUnits: totalUnits,
    activeProjectCount: pmOrders.length,
    projects
  };
}

/**
 * Check if PM can accept project based on capacity
 */
export function canAcceptProject(
  currentUnits: number,
  projectUnits: number,
  maxUnits: number
): {
  canAccept: boolean;
  reason?: string;
  afterAcceptance: number;
} {
  const afterAcceptance = currentUnits + projectUnits;
  
  if (afterAcceptance <= maxUnits) {
    return {
      canAccept: true,
      afterAcceptance
    };
  }

  return {
    canAccept: false,
    reason: `Przekroczenie limitu: ${afterAcceptance}/${maxUnits} units`,
    afterAcceptance
  };
}

/**
 * Get PM max units based on preference
 */
export function getMaxUnitsForPreference(preference: 'CONSERVATIVE' | 'BALANCED' | 'AGGRESSIVE'): number {
  const mapping = {
    'CONSERVATIVE': 5,
    'BALANCED': 6,
    'AGGRESSIVE': 8
  };
  return mapping[preference] || 6;
}
