// Types for talent matching diagnostics

export type TalentMatchCheck = {
  talentId: string;
  talentEmail: string;
  talentName: string;
  passed: boolean;
  score: number;
  reasons: string[];        // Powody odrzucenia, jeśli passed = false
  warnings: string[];       // Ostrzeżenia, jeśli częściowo nieidealny match
  details: {
    roleMatch?: boolean;
    availabilityMatch?: boolean;
    locationMatch?: boolean;
    budgetMatch?: boolean;
    equipmentMatch?: boolean;
    skillsMatch?: boolean;
    vibeMatch?: boolean;
    distanceKm?: number;
  };
};

export type TalentMatchingDiagnostics = {
  orderId: string;
  timestamp: string;
  requestedCriteria: {
    role?: string;
    date?: string;
    timeSlot?: string;
    location?: string;
    locationLat?: number;
    locationLng?: number;
    budget?: number;
    requiredSkills?: string[];
    vibe?: string;
    style?: string;
  };
  allTalentsChecked: TalentMatchCheck[];
  passedTalents: TalentMatchCheck[];
  bestMatch?: TalentMatchCheck;
  finalDecision: 'SUCCESS' | 'NO_TALENT_FOUND' | 'NEEDS_REVIEW';
  overallMessage: string;
};
