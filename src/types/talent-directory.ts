/**
 * HITRO Talent Directory ("ZnanyLekarz" for Production)
 * 
 * Complete talent database:
 * - Skill verification
 * - Gear inventory
 * - Availability calendar
 * - Reviews & ratings
 * - Client-safe vs Admin views
 * - Crew proposal step
 */

import { TalentRank } from './talent-commitments-extended';

/**
 * Skill Verification Status
 */
export type SkillVerificationStatus = 
  | 'UNVERIFIED'                    // No verification
  | 'SELF_DECLARED'                 // Talent claims skill
  | 'VERIFIED'                      // PM/Admin reviewed
  | 'CERTIFIED';                    // Test + portfolio passed

/**
 * Gear Ownership Type
 */
export type GearOwnershipType = 
  | 'OWNED'                         // Talent owns gear
  | 'RENTAL_AVAILABLE'              // Can arrange rental
  | 'OPERATOR_ONLY';                // Only operates, doesn't provide

/**
 * Gear Category
 */
export type GearCategory = 
  | 'CAMERA'
  | 'LENS'
  | 'AUDIO'
  | 'LIGHTING'
  | 'GRIP'
  | 'OTHER';

/**
 * View Mode
 */
export type ViewMode = 
  | 'CLIENT_SAFE'                   // Limited data for clients
  | 'ADMIN_FULL';                   // Full data for PM/Admin

/**
 * Talent Skill
 */
export interface TalentSkill {
  id: string;
  skillName: string;
  category: string;                 // "Editing", "Camera", "Motion"
  
  // Level
  level: 1 | 2 | 3 | 4 | 5;
  
  // Verification
  verificationStatus: SkillVerificationStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  
  // Evidence
  portfolioLinks?: string[];
  testCompleted?: boolean;
  testScore?: number;
  
  // Visibility
  highlighted: boolean;             // Top 5 skills
}

/**
 * Gear Item
 */
export interface GearItem {
  id: string;
  
  // Item
  name: string;
  category: GearCategory;
  manufacturer?: string;
  model?: string;
  
  // Ownership
  ownershipType: GearOwnershipType;
  
  // Details
  specifications?: string;
  condition?: 'NEW' | 'EXCELLENT' | 'GOOD' | 'FAIR';
  
  // Availability
  availableForProjects: boolean;
  rentalCostPerDay?: number;        // If RENTAL_AVAILABLE
  
  // Notes
  notes?: string;
}

/**
 * Availability Block
 */
export interface AvailabilityBlock {
  id: string;
  talentId: string;
  
  // Time range
  startDate: string;
  endDate: string;
  
  // Type
  type: 'AVAILABLE' | 'BOOKED' | 'UNAVAILABLE';
  
  // If booked
  projectId?: string;
  projectName?: string;
  
  // If unavailable
  reason?: string;                  // "Vacation", "Personal"
  
  // Recurring
  isRecurring: boolean;
  recurringPattern?: string;
}

/**
 * Review Category
 */
export type ReviewCategory = 
  | 'COMMUNICATION'
  | 'TIMELINESS'
  | 'QUALITY';

/**
 * Talent Review
 */
export interface TalentReview {
  id: string;
  
  // Reviewed talent
  talentId: string;
  
  // Project context
  projectId: string;
  projectName: string;
  role: string;
  
  // Reviewer
  reviewedBy: string;
  reviewedByName: string;
  reviewedAt: string;
  
  // Ratings (simple categories, not star ratings)
  ratings: {
    communication: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
    timeliness: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
    quality: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  };
  
  // Comment
  comment?: string;                 // Max 240 characters
  
  // Visibility
  visibleToTalent: boolean;
  visibleToClients: boolean;        // Client-safe reviews only
  
  // Flags
  featured: boolean;                // Show in top 2
}

/**
 * Talent Profile
 */
export interface TalentProfile {
  id: string;
  
  // Basic info
  firstName: string;
  lastName: string;
  displayName: string;              // For client view
  initials: string;                 // For privacy mode
  
  // Avatar
  avatarUrl?: string;
  
  // Contact (admin only)
  email: string;
  phone?: string;
  
  // Role
  primaryRole: string;              // "Camera Operator", "Editor"
  secondaryRoles: string[];
  
  // Location
  city: string;
  country: string;
  
  // Rank
  rank: TalentRank;
  
  // Skills
  skills: TalentSkill[];
  highlightedSkills: TalentSkill[]; // Top 5
  
  // Gear
  gear: GearItem[];
  gearSummary: string;              // "FX3 + G Master + Ronin"
  
  // Availability
  availabilityBlocks: AvailabilityBlock[];
  currentlyAvailable: boolean;
  nextAvailableDate?: string;
  
  // Reviews & Ratings
  reviews: TalentReview[];
  overallRating: {
    communication: number;          // 0-100
    timeliness: number;
    quality: number;
    average: number;
  };
  
  // Performance metrics (admin only)
  metrics?: {
    reliabilityScore: number;
    onTimeRate: number;
    reworkRate: number;
    responsiveness: number;
    projectsCompleted: number;
    noShowCount: number;
    withdrawalCount: number;
  };
  
  // Internal notes (admin only)
  internalNotes?: string;
  
  // Certifications
  certifications: string[];
  
  // Portfolio
  portfolioUrl?: string;
  
  // Preferences
  preferredProjectTypes: string[];
  minimumRate?: number;
  currency?: 'PLN' | 'USD' | 'EUR';
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Talent Profile (Client-Safe View)
 */
export interface TalentProfileClientSafe {
  id: string;
  
  // Display name (or initials)
  displayName: string;
  initials: string;
  
  // Avatar
  avatarUrl?: string;
  
  // Role
  primaryRole: string;
  
  // Verified badge
  rank: TalentRank;
  rankDisplay: string;              // "Certified by HITRO"
  
  // Top skills (max 5)
  highlightedSkills: Array<{
    skillName: string;
    level: number;
    verified: boolean;
  }>;
  
  // Gear summary
  gearSummary: string;
  
  // Availability (high-level)
  availabilityStatus: 'AVAILABLE' | 'LIMITED' | 'BOOKED';
  availabilityMessage: string;      // "Available in project window"
  
  // Rating (overall, no details)
  overallRating: number;            // 0-100
  
  // Featured reviews (max 2, client-safe only)
  featuredReviews: Array<{
    projectName: string;
    comment: string;
    date: string;
  }>;
}

/**
 * Talent Directory Filter
 */
export interface TalentDirectoryFilter {
  // Role
  roles?: string[];
  
  // Skills
  requiredSkills?: Array<{
    skillName: string;
    minLevel: number;
  }>;
  
  // Availability
  availableFrom?: string;
  availableUntil?: string;
  
  // Gear
  requiredGear?: GearCategory[];
  
  // Performance
  minReliabilityScore?: number;
  minOnTimeRate?: number;
  
  // Location
  cities?: string[];
  
  // Rank
  minRank?: TalentRank;
  
  // Search
  searchQuery?: string;
}

/**
 * Talent Directory Sort
 */
export type TalentDirectorySort = 
  | 'BEST_MATCH'                    // Algorithm-based
  | 'RELIABILITY_DESC'              // Highest reliability first
  | 'RATING_DESC'                   // Highest rating first
  | 'AVAILABILITY_FIRST'            // Available now first
  | 'ALPHABETICAL';                 // A-Z

/**
 * Talent Directory Result
 */
export interface TalentDirectoryResult {
  talents: TalentProfile[] | TalentProfileClientSafe[];
  
  // Pagination
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
  
  // Filters applied
  filtersApplied: TalentDirectoryFilter;
  sortApplied: TalentDirectorySort;
}

/**
 * Gear Gap Detection
 */
export interface GearGapDetection {
  projectId: string;
  
  // Required gear (from brief/plan)
  requiredGear: Array<{
    category: GearCategory;
    itemName: string;
    quantity: number;
  }>;
  
  // Covered by crew
  coveredByCrewGear: Array<{
    category: GearCategory;
    itemName: string;
    quantity: number;
    providedBy: string;             // Talent ID/name
  }>;
  
  // Gaps
  gaps: Array<{
    category: GearCategory;
    itemName: string;
    quantityNeeded: number;
    
    // Rental option
    rentalOption?: {
      vendorName: string;
      itemName: string;
      costPerDay: number;
      currency: string;
      availability: string;
      contactInfo?: string;
    };
  }>;
  
  // Summary
  hasGaps: boolean;
  totalRentalCost?: number;
  
  // Logistics
  gearRunner?: {
    assignedTo: string;             // "PM" or talent ID
    pickupTime: string;
    deliveryLocation: string;
    returnTime: string;
  };
}

/**
 * Crew Proposal (Step between 10-11 in Order Wizard)
 */
export interface CrewProposal {
  projectId: string;
  
  // Proposed crew
  proposedCrew: Array<{
    role: string;
    talentId: string;
    talent: TalentProfileClientSafe;
    
    // Match info
    matchScore: number;
    matchReasons: string[];
    
    // Availability
    availableInWindow: boolean;
    availabilityNotes?: string;
  }>;
  
  // Gear & rental
  gearCoverage: GearGapDetection;
  
  // Status
  status: 'PROPOSED' | 'ACCEPTED' | 'CHANGE_REQUESTED' | 'FINALIZED';
  
  // Client actions
  clientAcceptedAt?: string;
  clientRequestedChangeAt?: string;
  clientChangePreferences?: {
    role: string;
    reason: string;
    preferences: string;
  };
  
  createdAt: string;
  updatedAt: string;
}

/**
 * Crew Proposal Step Data (for Wizard)
 */
export interface CrewProposalStepData {
  projectId: string;
  projectType: string;
  
  // Header
  title: string;
  description: string;
  
  // Proposed crew
  crewProposal: CrewProposal;
  
  // Can client request change
  canRequestChange: boolean;
  changeRequestMessage: string;
  
  // CTAs
  primaryCTA: {
    label: string;
    action: 'ACCEPT_CREW';
  };
  
  secondaryCTA: {
    label: string;
    action: 'REQUEST_CHANGE';
  };
}

/**
 * Request Crew Change
 */
export interface RequestCrewChange {
  proposalId: string;
  
  // Change request
  role: string;
  reason: string;
  preferences?: string;
  
  // PM actions
  pmActions: Array<{
    action: 'ASSIGN_DIFFERENT_TALENT' | 'EXPLAIN_CHOICE' | 'SCHEDULE_CALL';
    label: string;
    description: string;
  }>;
}

/**
 * Talent Admin Actions
 */
export interface TalentAdminActions {
  talentId: string;
  
  // Available actions
  actions: Array<{
    action: 
      | 'INVITE_TO_PROJECT'
      | 'SWAP_INTO_ROLE'
      | 'REQUEST_GEAR_RENTAL'
      | 'BOOK_MENTOR_SESSION'
      | 'VIEW_INTERNAL_NOTES'
      | 'EDIT_PROFILE'
      | 'VERIFY_SKILL'
      | 'ADJUST_RANK';
    
    label: string;
    icon: string;
    enabled: boolean;
    disabledReason?: string;
  }>;
}

/**
 * Skill Verification Request
 */
export interface SkillVerificationRequest {
  id: string;
  
  // Talent & skill
  talentId: string;
  skillId: string;
  skillName: string;
  currentLevel: number;
  
  // Request
  requestedBy: string;              // Talent or PM
  requestedAt: string;
  
  // Evidence
  portfolioLinks: string[];
  testResults?: {
    testName: string;
    score: number;
    passedAt: string;
  };
  
  // Review
  reviewedBy?: string;
  reviewedAt?: string;
  decision?: 'APPROVED' | 'DENIED' | 'NEEDS_MORE_EVIDENCE';
  
  // New status
  newVerificationStatus?: SkillVerificationStatus;
  
  // Notes
  reviewerNotes?: string;
}

/**
 * Talent Search Result
 */
export interface TalentSearchResult {
  talent: TalentProfile | TalentProfileClientSafe;
  
  // Match info
  matchScore: number;
  matchReasons: string[];
  
  // Availability
  available: boolean;
  availabilityMessage: string;
  
  // Flags
  recommended: boolean;
  featured: boolean;
}

/**
 * Premium Branding Copy
 */
export const PREMIUM_BRANDING_COPY = {
  // Instead of "Premium User"
  clientTiers: {
    STANDARD: 'Partner',
    PREMIUM: 'Priority Care',
    ENTERPRISE: 'Concierge Support'
  },
  
  // Talent ranks (already defined in talent-commitments-extended.ts)
  talentRanks: {
    VERIFIED: 'Verified',
    CERTIFIED: 'Certified',
    ELITE_CREW: 'Elite Crew',
    TRUSTED_PARTNER: 'Trusted Partner'
  },
  
  // Messaging tone
  tone: {
    respectful: 'You are important',
    collaborative: 'We work together',
    premium: 'White-glove service',
    noBadging: 'No visible hierarchies to clients'
  }
};

/**
 * Review Form Data
 */
export interface ReviewFormData {
  projectId: string;
  talentId: string;
  role: string;
  
  // Categories (not star ratings)
  ratings: {
    communication: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
    timeliness: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
    quality: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  };
  
  // Comment
  comment: string;                  // Max 240 characters
  
  // Visibility
  makePublic: boolean;              // Show to other clients
}
