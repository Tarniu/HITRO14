/**
 * Talent Application Service
 * Zarządzanie aplikacjami talentów - load, filter, approve, reject, request info
 */

import { 
  TalentApplication, 
  ApplicationStatus, 
  ApplicationFilters, 
  ApplicationSort,
  ApprovalDecision,
  RejectionDecision,
  RequestInfoDecision,
  ApplicationAuditLog,
  ApplicationStats,
  RiskFlag,
  VerificationLevel
} from '../types/talentApplication';

/**
 * Wczytanie wszystkich aplikacji talentów z localStorage
 */
export function loadAllApplications(): TalentApplication[] {
  const applications: TalentApplication[] = [];
  
  // Iteruj przez wszystkie klucze localStorage i znajdź onboarding data
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith('onboarding_')) {
      try {
        const data = localStorage.getItem(key);
        if (!data) continue;
        
        const parsed = JSON.parse(data);
        const userId = key.replace('onboarding_', '');
        
        // Sprawdź czy onboarding jest ukończony (step 'complete')
        if (parsed.currentStep === 'complete' && parsed.data) {
          const application = convertOnboardingToApplication(userId, parsed.data, parsed.completedAt);
          applications.push(application);
        }
      } catch (error) {
        console.error('Failed to parse onboarding data:', key, error);
      }
    }
  }
  
  // Dodaj także aplikacje z dedykowanego storage (jeśli istnieją)
  const storedApplications = localStorage.getItem('talent_applications');
  if (storedApplications) {
    try {
      const parsed = JSON.parse(storedApplications);
      // Merge z onboarding data (dedykowany storage ma priorytet)
      parsed.forEach((app: TalentApplication) => {
        const existingIndex = applications.findIndex(a => a.userId === app.userId);
        if (existingIndex !== -1) {
          applications[existingIndex] = app;
        } else {
          applications.push(app);
        }
      });
    } catch (error) {
      console.error('Failed to parse talent applications:', error);
    }
  }
  
  return applications;
}

/**
 * Konwersja danych onboardingu na TalentApplication
 */
function convertOnboardingToApplication(
  userId: string, 
  onboardingData: any,
  completedAt?: string
): TalentApplication {
  // Calculate profile completeness
  const completeness = calculateProfileCompleteness(onboardingData);
  
  // Detect risk flags
  const riskFlags = detectRiskFlags(onboardingData);
  
  // Get existing application data (jeśli była już review)
  const existingApp = getExistingApplicationData(userId);
  
  return {
    id: `app-${userId}`,
    userId: userId,
    submittedAt: completedAt || onboardingData.submittedAt || new Date().toISOString(),
    status: existingApp?.status || 'new',
    
    // Profile
    firstName: onboardingData.firstName || '',
    lastName: onboardingData.lastName || '',
    email: onboardingData.email || '',
    phone: onboardingData.phone || '',
    city: onboardingData.city || '',
    country: onboardingData.country || '',
    avatar: onboardingData.avatar,
    
    // Verification
    verificationLevel: existingApp?.verificationLevel || onboardingData.verificationLevel || 0,
    emailVerified: onboardingData.emailVerified || false,
    phoneVerified: onboardingData.phoneVerified || false,
    selfieVerified: onboardingData.selfieVerified || false,
    
    // Roles & Skills
    selectedRoles: onboardingData.selectedRoles || [],
    experienceLevel: onboardingData.experienceLevel || '',
    skills: onboardingData.skills || [],
    
    // Portfolio
    portfolioLinks: onboardingData.portfolioLinks || [],
    
    // Availability
    availableDays: onboardingData.availableDays || [],
    hoursPerWeek: onboardingData.hoursPerWeek || 0,
    timezone: onboardingData.timezone || '',
    availableOnWeekends: onboardingData.availableOnWeekends || false,
    availableOnHolidays: onboardingData.availableOnHolidays || false,
    availableAtNight: onboardingData.availableAtNight || false,
    availableForTravel: onboardingData.availableForTravel || false,
    travelPreference: onboardingData.travelPreference,
    
    // Rates
    expectedHourlyRate: onboardingData.expectedHourlyRate,
    weekendPremiumPercent: onboardingData.weekendPremiumPercent,
    holidayPremiumPercent: onboardingData.holidayPremiumPercent,
    nightPremiumPercent: onboardingData.nightPremiumPercent,
    travelPremiumPercent: onboardingData.travelPremiumPercent,
    
    // PM Application
    applyingForPM: onboardingData.applyingForPM || false,
    pmYearsExperience: onboardingData.pmYearsExperience,
    pmProjectDescription: onboardingData.pmProjectDescription,
    pmApplicationStatus: onboardingData.pmApplicationStatus || (onboardingData.applyingForPM ? 'pending' : undefined),
    pmCommunicationAgreed: onboardingData.pmCommunicationAgreed,
    pmAvailabilityAgreed: onboardingData.pmAvailabilityAgreed,
    
    // Admin decision (preserve existing)
    reviewedBy: existingApp?.reviewedBy,
    reviewedByName: existingApp?.reviewedByName,
    reviewedAt: existingApp?.reviewedAt,
    approvalLevel: existingApp?.approvalLevel,
    rejectionReason: existingApp?.rejectionReason,
    rejectionReasonOther: existingApp?.rejectionReasonOther,
    internalNotes: existingApp?.internalNotes,
    allowReapplyAfterDays: existingApp?.allowReapplyAfterDays,
    
    // Risk & Quality
    riskFlags: riskFlags,
    profileCompleteness: completeness,
    
    // Request Info
    requestedInfoAt: existingApp?.requestedInfoAt,
    requestedInfoMessage: existingApp?.requestedInfoMessage,
    requestedInfoItems: existingApp?.requestedInfoItems,
  };
}

/**
 * Calculate profile completeness (0-100%)
 */
function calculateProfileCompleteness(data: any): number {
  let score = 0;
  const weights = {
    firstName: 5,
    lastName: 5,
    email: 5,
    phone: 5,
    city: 5,
    country: 5,
    selectedRoles: 10,
    skills: 10,
    portfolioLinks: 15,
    availableDays: 10,
    hoursPerWeek: 5,
    timezone: 5,
    experienceLevel: 10,
    emailVerified: 5,
    phoneVerified: 5,
  };
  
  if (data.firstName) score += weights.firstName;
  if (data.lastName) score += weights.lastName;
  if (data.email) score += weights.email;
  if (data.phone) score += weights.phone;
  if (data.city) score += weights.city;
  if (data.country) score += weights.country;
  if (data.selectedRoles?.length > 0) score += weights.selectedRoles;
  if (data.skills?.length > 0) score += weights.skills;
  if (data.portfolioLinks?.length > 0) score += weights.portfolioLinks;
  if (data.availableDays?.length > 0) score += weights.availableDays;
  if (data.hoursPerWeek > 0) score += weights.hoursPerWeek;
  if (data.timezone) score += weights.timezone;
  if (data.experienceLevel) score += weights.experienceLevel;
  if (data.emailVerified) score += weights.emailVerified;
  if (data.phoneVerified) score += weights.phoneVerified;
  
  return Math.min(100, score);
}

/**
 * Detect risk flags
 */
function detectRiskFlags(data: any): RiskFlag[] {
  const flags: RiskFlag[] = [];
  
  if (!data.portfolioLinks || data.portfolioLinks.length === 0) {
    flags.push('no_portfolio');
  }
  
  if (!data.availableDays || data.availableDays.length === 0) {
    flags.push('no_availability');
  }
  
  if (data.expectedHourlyRate && Number(data.expectedHourlyRate) < 32) {
    flags.push('low_rate');
  }
  
  if (!data.emailVerified || !data.phoneVerified) {
    flags.push('identity_pending');
  }
  
  const completeness = calculateProfileCompleteness(data);
  if (completeness < 60) {
    flags.push('incomplete_profile');
  }
  
  return flags;
}

/**
 * Get existing application data from dedicated storage
 */
function getExistingApplicationData(userId: string): Partial<TalentApplication> | null {
  const storedApplications = localStorage.getItem('talent_applications');
  if (!storedApplications) return null;
  
  try {
    const applications = JSON.parse(storedApplications);
    return applications.find((app: TalentApplication) => app.userId === userId) || null;
  } catch {
    return null;
  }
}

/**
 * Save application to dedicated storage
 */
function saveApplication(application: TalentApplication): void {
  const storedApplications = localStorage.getItem('talent_applications');
  let applications: TalentApplication[] = [];
  
  if (storedApplications) {
    try {
      applications = JSON.parse(storedApplications);
    } catch {
      applications = [];
    }
  }
  
  // Update or add
  const existingIndex = applications.findIndex(a => a.userId === application.userId);
  if (existingIndex !== -1) {
    applications[existingIndex] = application;
  } else {
    applications.push(application);
  }
  
  localStorage.setItem('talent_applications', JSON.stringify(applications));
}

/**
 * Filter applications
 */
export function filterApplications(
  applications: TalentApplication[],
  filters: ApplicationFilters
): TalentApplication[] {
  return applications.filter(app => {
    if (filters.status && !filters.status.includes(app.status)) return false;
    if (filters.roles && !filters.roles.some(role => app.selectedRoles.includes(role))) return false;
    if (filters.cities && !filters.cities.includes(app.city)) return false;
    if (filters.countries && !filters.countries.includes(app.country)) return false;
    if (filters.verificationLevels && !filters.verificationLevels.includes(app.verificationLevel)) return false;
    if (filters.riskFlags && !filters.riskFlags.some(flag => app.riskFlags.includes(flag))) return false;
    if (filters.applyingForPM !== undefined && app.applyingForPM !== filters.applyingForPM) return false;
    
    return true;
  });
}

/**
 * Sort applications
 */
export function sortApplications(
  applications: TalentApplication[],
  sort: ApplicationSort
): TalentApplication[] {
  const sorted = [...applications];
  
  switch (sort) {
    case 'newest':
      sorted.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
      break;
    case 'oldest':
      sorted.sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime());
      break;
    case 'highest_potential':
      sorted.sort((a, b) => b.profileCompleteness - a.profileCompleteness);
      break;
    case 'highest_risk':
      sorted.sort((a, b) => b.riskFlags.length - a.riskFlags.length);
      break;
    case 'profile_completeness':
      sorted.sort((a, b) => b.profileCompleteness - a.profileCompleteness);
      break;
  }
  
  return sorted;
}

/**
 * Approve application
 */
export function approveApplication(decision: ApprovalDecision): void {
  const applications = loadAllApplications();
  const app = applications.find(a => a.id === decision.applicationId);
  
  if (!app) {
    throw new Error('Application not found');
  }
  
  app.status = 'approved';
  app.reviewedBy = decision.approvedBy;
  app.reviewedByName = decision.approvedByName;
  app.reviewedAt = decision.approvedAt;
  app.approvalLevel = decision.approvalLevel;
  app.verificationLevel = decision.approvalLevel;
  app.internalNotes = decision.internalNotes;
  
  saveApplication(app);
  logAuditEvent({
    id: `audit-${Date.now()}`,
    applicationId: app.id,
    userId: app.userId,
    timestamp: decision.approvedAt,
    action: 'approved',
    performedBy: decision.approvedBy,
    performedByName: decision.approvedByName,
    details: {
      oldStatus: 'new',
      newStatus: 'approved',
      approvalLevel: decision.approvalLevel,
      notes: decision.internalNotes,
    }
  });
  
  // TODO: Update user's hasCompletedOnboarding in UserContext
  // TODO: Send notification to talent
}

/**
 * Reject application
 */
export function rejectApplication(decision: RejectionDecision): void {
  const applications = loadAllApplications();
  const app = applications.find(a => a.id === decision.applicationId);
  
  if (!app) {
    throw new Error('Application not found');
  }
  
  app.status = 'rejected';
  app.reviewedBy = decision.rejectedBy;
  app.reviewedByName = decision.rejectedByName;
  app.reviewedAt = decision.rejectedAt;
  app.rejectionReason = decision.reason;
  app.rejectionReasonOther = decision.reasonOther;
  app.allowReapplyAfterDays = decision.allowReapplyAfterDays;
  app.internalNotes = decision.internalNotes;
  
  saveApplication(app);
  logAuditEvent({
    id: `audit-${Date.now()}`,
    applicationId: app.id,
    userId: app.userId,
    timestamp: decision.rejectedAt,
    action: 'rejected',
    performedBy: decision.rejectedBy,
    performedByName: decision.rejectedByName,
    details: {
      oldStatus: app.status,
      newStatus: 'rejected',
      rejectionReason: decision.reason,
      notes: decision.internalNotes,
    }
  });
  
  // TODO: Send notification to talent (optional)
}

/**
 * Request more info from talent
 */
export function requestMoreInfo(decision: RequestInfoDecision): void {
  const applications = loadAllApplications();
  const app = applications.find(a => a.id === decision.applicationId);
  
  if (!app) {
    throw new Error('Application not found');
  }
  
  app.status = 'awaiting_talent';
  app.requestedInfoAt = decision.requestedAt;
  app.requestedInfoMessage = decision.message;
  app.requestedInfoItems = decision.requestedItems;
  
  saveApplication(app);
  logAuditEvent({
    id: `audit-${Date.now()}`,
    applicationId: app.id,
    userId: app.userId,
    timestamp: decision.requestedAt,
    action: 'requested_info',
    performedBy: decision.requestedBy,
    performedByName: decision.requestedByName,
    details: {
      oldStatus: app.status,
      newStatus: 'awaiting_talent',
      requestedItems: decision.requestedItems,
      notes: decision.message,
    }
  });
  
  // TODO: Send notification to talent
}

/**
 * Update application status
 */
export function updateApplicationStatus(applicationId: string, status: ApplicationStatus): void {
  const applications = loadAllApplications();
  const app = applications.find(a => a.id === applicationId);
  
  if (!app) {
    throw new Error('Application not found');
  }
  
  const oldStatus = app.status;
  app.status = status;
  saveApplication(app);
  
  logAuditEvent({
    id: `audit-${Date.now()}`,
    applicationId: app.id,
    userId: app.userId,
    timestamp: new Date().toISOString(),
    action: 'status_changed',
    performedBy: 'system',
    performedByName: 'System',
    details: {
      oldStatus,
      newStatus: status,
    }
  });
}

/**
 * Get application by ID
 */
export function getApplicationById(applicationId: string): TalentApplication | null {
  const applications = loadAllApplications();
  return applications.find(a => a.id === applicationId) || null;
}

/**
 * Get application by user ID
 */
export function getApplicationByUserId(userId: string): TalentApplication | null {
  const applications = loadAllApplications();
  return applications.find(a => a.userId === userId) || null;
}

/**
 * Get application statistics
 */
export function getApplicationStats(): ApplicationStats {
  const applications = loadAllApplications();
  
  const total = applications.length;
  const newCount = applications.filter(a => a.status === 'new').length;
  const inReview = applications.filter(a => a.status === 'in_review').length;
  const awaitingTalent = applications.filter(a => a.status === 'awaiting_talent').length;
  const approved = applications.filter(a => a.status === 'approved').length;
  const rejected = applications.filter(a => a.status === 'rejected').length;
  
  const approvalRate = total > 0 ? (approved / total) * 100 : 0;
  
  // Calculate average time to approve
  const approvedApps = applications.filter(a => a.status === 'approved' && a.reviewedAt);
  const totalTime = approvedApps.reduce((sum, app) => {
    const submitted = new Date(app.submittedAt).getTime();
    const reviewed = new Date(app.reviewedAt!).getTime();
    return sum + (reviewed - submitted);
  }, 0);
  const averageTimeToApprove = approvedApps.length > 0 ? totalTime / approvedApps.length / (1000 * 60 * 60) : 0; // hours
  
  // Top rejection reasons
  const rejectionReasonCounts: Record<string, number> = {};
  applications.filter(a => a.status === 'rejected' && a.rejectionReason).forEach(app => {
    rejectionReasonCounts[app.rejectionReason!] = (rejectionReasonCounts[app.rejectionReason!] || 0) + 1;
  });
  const topRejectionReasons = Object.entries(rejectionReasonCounts)
    .map(([reason, count]) => ({ reason: reason as any, count }))
    .sort((a, b) => b.count - a.count);
  
  return {
    total,
    new: newCount,
    inReview,
    awaitingTalent,
    approved,
    rejected,
    approvalRate,
    averageTimeToApprove,
    topRejectionReasons,
  };
}

/**
 * Log audit event
 */
function logAuditEvent(event: ApplicationAuditLog): void {
  const logs = localStorage.getItem('talent_application_audit_logs');
  let auditLogs: ApplicationAuditLog[] = [];
  
  if (logs) {
    try {
      auditLogs = JSON.parse(logs);
    } catch {
      auditLogs = [];
    }
  }
  
  auditLogs.push(event);
  localStorage.setItem('talent_application_audit_logs', JSON.stringify(auditLogs));
}

/**
 * Get audit logs for application
 */
export function getAuditLogs(applicationId?: string): ApplicationAuditLog[] {
  const logs = localStorage.getItem('talent_application_audit_logs');
  if (!logs) return [];
  
  try {
    const auditLogs: ApplicationAuditLog[] = JSON.parse(logs);
    if (applicationId) {
      return auditLogs.filter(log => log.applicationId === applicationId);
    }
    return auditLogs;
  } catch {
    return [];
  }
}
