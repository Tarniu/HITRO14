/**
 * Talent Application Types
 * System do zarządzania aplikacjami talentów w Admin Console
 */

export type ApplicationStatus = 'new' | 'in_review' | 'awaiting_talent' | 'approved' | 'rejected';

export type VerificationLevel = 0 | 1 | 2 | 3;

export type RiskFlag = 
  | 'no_portfolio' 
  | 'no_availability' 
  | 'low_rate' 
  | 'identity_pending'
  | 'incomplete_profile'
  | 'suspicious_data';

export type RejectionReason = 
  | 'insufficient_portfolio'
  | 'missing_identity'
  | 'not_matching_standards'
  | 'suspicious_data'
  | 'unrealistic_rate'
  | 'other';

export interface PortfolioLink {
  id: string;
  type: string; // 'vimeo' | 'youtube' | 'website' | 'other'
  url: string;
  title: string;
}

export interface TalentApplication {
  id: string;
  userId: string;
  submittedAt: string;
  status: ApplicationStatus;
  
  // Profile data (from onboarding)
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  avatar?: string;
  
  // Verification
  verificationLevel: VerificationLevel;
  emailVerified: boolean;
  phoneVerified: boolean;
  selfieVerified?: boolean;
  
  // Roles & Skills
  selectedRoles: string[];
  experienceLevel: string;
  skills: string[];
  
  // Portfolio
  portfolioLinks: PortfolioLink[];
  
  // Availability
  availableDays: string[];
  hoursPerWeek: number;
  timezone: string;
  availableOnWeekends: boolean;
  availableOnHolidays: boolean;
  availableAtNight: boolean;
  availableForTravel: boolean;
  travelPreference?: 'local_only' | 'can_travel' | 'prefer_travel';
  
  // Rates & Premiums
  expectedHourlyRate?: string;
  weekendPremiumPercent?: number;
  holidayPremiumPercent?: number;
  nightPremiumPercent?: number;
  travelPremiumPercent?: number;
  
  // PM Application (if applicable)
  applyingForPM: boolean;
  pmYearsExperience?: number;
  pmProjectDescription?: string;
  pmApplicationStatus?: 'pending' | 'approved' | 'rejected';
  pmCommunicationAgreed?: boolean;
  pmAvailabilityAgreed?: boolean;
  
  // Admin decision
  reviewedBy?: string; // admin user ID
  reviewedByName?: string; // admin name
  reviewedAt?: string;
  approvalLevel?: VerificationLevel; // which verification level was granted
  rejectionReason?: RejectionReason;
  rejectionReasonOther?: string; // if reason = 'other'
  internalNotes?: string;
  allowReapplyAfterDays?: number; // 7, 30, or null (never)
  
  // Risk & Quality flags
  riskFlags: RiskFlag[];
  profileCompleteness: number; // 0-100%
  
  // Request Info flow
  requestedInfoAt?: string;
  requestedInfoMessage?: string;
  requestedInfoItems?: string[]; // ['portfolio', 'availability', 'phone_verification', etc.]
}

export interface ApplicationFilters {
  status?: ApplicationStatus[];
  roles?: string[];
  cities?: string[];
  countries?: string[];
  verificationLevels?: VerificationLevel[];
  riskFlags?: RiskFlag[];
  applyingForPM?: boolean;
}

export type ApplicationSort = 
  | 'newest' 
  | 'oldest' 
  | 'highest_potential' 
  | 'highest_risk'
  | 'profile_completeness';

export interface ApprovalDecision {
  applicationId: string;
  approvedBy: string;
  approvedByName: string;
  approvedAt: string;
  approvalLevel: VerificationLevel;
  reviewedPortfolio: boolean;
  reviewedAvailability: boolean;
  internalNotes?: string;
}

export interface RejectionDecision {
  applicationId: string;
  rejectedBy: string;
  rejectedByName: string;
  rejectedAt: string;
  reason: RejectionReason;
  reasonOther?: string;
  allowReapplyAfterDays?: number; // 7, 30, or null (never)
  internalNotes?: string;
}

export interface RequestInfoDecision {
  applicationId: string;
  requestedBy: string;
  requestedByName: string;
  requestedAt: string;
  requestedItems: string[];
  message: string;
}

export interface ApplicationAuditLog {
  id: string;
  applicationId: string;
  userId: string;
  timestamp: string;
  action: 'submitted' | 'approved' | 'rejected' | 'requested_info' | 'resubmitted' | 'status_changed';
  performedBy: string; // user ID
  performedByName: string;
  details: {
    oldStatus?: ApplicationStatus;
    newStatus?: ApplicationStatus;
    approvalLevel?: VerificationLevel;
    rejectionReason?: RejectionReason;
    requestedItems?: string[];
    notes?: string;
  };
}

export interface ApplicationStats {
  total: number;
  new: number;
  inReview: number;
  awaitingTalent: number;
  approved: number;
  rejected: number;
  approvalRate: number; // %
  averageTimeToApprove: number; // hours
  topRejectionReasons: Array<{
    reason: RejectionReason;
    count: number;
  }>;
}
