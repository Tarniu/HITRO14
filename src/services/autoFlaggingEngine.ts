/**
 * Automated Flagging Engine
 * Automatically detect and flag suspicious or high-risk talent applications
 */

import { TalentApplication, RiskFlag } from '../types/talentApplication';

export interface FlagRule {
  id: string;
  name: string;
  description: string;
  flag: RiskFlag;
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
  check: (app: TalentApplication) => boolean;
  recommendation?: string;
}

export const FLAG_RULES: FlagRule[] = [
  // Portfolio Rules
  {
    id: 'no-portfolio',
    name: 'No Portfolio',
    description: 'Application has no portfolio links',
    flag: 'no_portfolio',
    severity: 'high',
    enabled: true,
    check: (app) => !app.portfolioLinks || app.portfolioLinks.length === 0,
    recommendation: 'Request portfolio before approval'
  },
  
  // Availability Rules
  {
    id: 'no-availability',
    name: 'No Availability',
    description: 'Talent has not specified any available days',
    flag: 'no_availability',
    severity: 'high',
    enabled: true,
    check: (app) => !app.availableDays || app.availableDays.length === 0,
    recommendation: 'Request availability schedule'
  },
  
  {
    id: 'low-hours-per-week',
    name: 'Very Low Hours',
    description: 'Less than 10 hours per week available',
    flag: 'no_availability',
    severity: 'medium',
    enabled: true,
    check: (app) => app.hoursPerWeek < 10,
    recommendation: 'Verify if talent can commit to projects'
  },
  
  // Rate Rules
  {
    id: 'rate-below-minimum',
    name: 'Rate Below Minimum Wage',
    description: 'Hourly rate is below Polish minimum wage (32 PLN/h)',
    flag: 'low_rate',
    severity: 'critical',
    enabled: true,
    check: (app) => {
      if (!app.expectedHourlyRate) return false;
      const rate = Number(app.expectedHourlyRate);
      return !isNaN(rate) && rate < 32;
    },
    recommendation: 'Reject or request rate correction'
  },
  
  {
    id: 'rate-suspiciously-high',
    name: 'Suspiciously High Rate',
    description: 'Hourly rate is above 500 PLN/h (suspicious for most roles)',
    flag: 'suspicious_data',
    severity: 'medium',
    enabled: true,
    check: (app) => {
      if (!app.expectedHourlyRate) return false;
      const rate = Number(app.expectedHourlyRate);
      return !isNaN(rate) && rate > 500;
    },
    recommendation: 'Verify rate with talent'
  },
  
  // Verification Rules
  {
    id: 'email-not-verified',
    name: 'Email Not Verified',
    description: 'Email address has not been verified',
    flag: 'identity_pending',
    severity: 'high',
    enabled: true,
    check: (app) => !app.emailVerified,
    recommendation: 'Request email verification before approval'
  },
  
  {
    id: 'phone-not-verified',
    name: 'Phone Not Verified',
    description: 'Phone number has not been verified',
    flag: 'identity_pending',
    severity: 'high',
    enabled: true,
    check: (app) => !app.phoneVerified,
    recommendation: 'Request phone verification before approval'
  },
  
  // Profile Completeness Rules
  {
    id: 'profile-very-incomplete',
    name: 'Very Incomplete Profile',
    description: 'Profile completeness is below 40%',
    flag: 'incomplete_profile',
    severity: 'critical',
    enabled: true,
    check: (app) => app.profileCompleteness < 40,
    recommendation: 'Request profile completion before review'
  },
  
  {
    id: 'profile-incomplete',
    name: 'Incomplete Profile',
    description: 'Profile completeness is below 60%',
    flag: 'incomplete_profile',
    severity: 'medium',
    enabled: true,
    check: (app) => app.profileCompleteness >= 40 && app.profileCompleteness < 60,
    recommendation: 'Consider requesting more information'
  },
  
  // Skills & Experience Rules
  {
    id: 'no-skills',
    name: 'No Skills Listed',
    description: 'Talent has not listed any skills',
    flag: 'incomplete_profile',
    severity: 'medium',
    enabled: true,
    check: (app) => !app.skills || app.skills.length === 0,
    recommendation: 'Request skills list'
  },
  
  {
    id: 'no-roles',
    name: 'No Roles Selected',
    description: 'Talent has not selected any roles',
    flag: 'incomplete_profile',
    severity: 'critical',
    enabled: true,
    check: (app) => !app.selectedRoles || app.selectedRoles.length === 0,
    recommendation: 'Cannot proceed without role selection'
  },
  
  // PM Application Rules
  {
    id: 'pm-no-experience',
    name: 'PM: No Experience',
    description: 'Applying for PM with 0 years of experience',
    flag: 'suspicious_data',
    severity: 'high',
    enabled: true,
    check: (app) => app.applyingForPM && (!app.pmYearsExperience || app.pmYearsExperience === 0),
    recommendation: 'Reject PM application or request trial with mentor'
  },
  
  {
    id: 'pm-low-experience',
    name: 'PM: Low Experience',
    description: 'Applying for PM with less than 2 years of experience',
    flag: 'suspicious_data',
    severity: 'medium',
    enabled: true,
    check: (app) => app.applyingForPM && app.pmYearsExperience !== undefined && app.pmYearsExperience < 2,
    recommendation: 'Consider trial with mentor'
  },
  
  {
    id: 'pm-no-description',
    name: 'PM: No Project Description',
    description: 'PM application without project approach description',
    flag: 'incomplete_profile',
    severity: 'high',
    enabled: true,
    check: (app) => app.applyingForPM && (!app.pmProjectDescription || app.pmProjectDescription.length < 50),
    recommendation: 'Request detailed project approach'
  },
  
  {
    id: 'pm-no-agreements',
    name: 'PM: Missing Agreements',
    description: 'PM has not agreed to communication or availability requirements',
    flag: 'suspicious_data',
    severity: 'high',
    enabled: true,
    check: (app) => app.applyingForPM && (!app.pmCommunicationAgreed || !app.pmAvailabilityAgreed),
    recommendation: 'Cannot approve PM without agreements'
  },
  
  // Data Consistency Rules
  {
    id: 'weekends-premium-mismatch',
    name: 'Weekend Premium Without Availability',
    description: 'Has weekend premium but not marked as available on weekends',
    flag: 'suspicious_data',
    severity: 'low',
    enabled: true,
    check: (app) => (app.weekendPremiumPercent && app.weekendPremiumPercent > 0) && !app.availableOnWeekends,
    recommendation: 'Verify availability settings'
  },
  
  {
    id: 'holidays-premium-mismatch',
    name: 'Holiday Premium Without Availability',
    description: 'Has holiday premium but not marked as available on holidays',
    flag: 'suspicious_data',
    severity: 'low',
    enabled: true,
    check: (app) => (app.holidayPremiumPercent && app.holidayPremiumPercent > 0) && !app.availableOnHolidays,
    recommendation: 'Verify availability settings'
  },
  
  {
    id: 'night-premium-mismatch',
    name: 'Night Premium Without Availability',
    description: 'Has night premium but not marked as available at night',
    flag: 'suspicious_data',
    severity: 'low',
    enabled: true,
    check: (app) => (app.nightPremiumPercent && app.nightPremiumPercent > 0) && !app.availableAtNight,
    recommendation: 'Verify availability settings'
  },
  
  {
    id: 'travel-premium-mismatch',
    name: 'Travel Premium Without Availability',
    description: 'Has travel premium but not marked as available for travel',
    flag: 'suspicious_data',
    severity: 'low',
    enabled: true,
    check: (app) => (app.travelPremiumPercent && app.travelPremiumPercent > 0) && !app.availableForTravel,
    recommendation: 'Verify availability settings'
  },
  
  // Contact Info Rules
  {
    id: 'invalid-email-format',
    name: 'Invalid Email Format',
    description: 'Email does not appear to be in valid format',
    flag: 'suspicious_data',
    severity: 'critical',
    enabled: true,
    check: (app) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return !emailRegex.test(app.email);
    },
    recommendation: 'Request valid email address'
  },
  
  {
    id: 'suspicious-email-domain',
    name: 'Suspicious Email Domain',
    description: 'Email uses temporary/disposable email domain',
    flag: 'suspicious_data',
    severity: 'high',
    enabled: true,
    check: (app) => {
      const suspiciousDomains = ['tempmail', 'guerrillamail', '10minutemail', 'throwaway', 'mailinator'];
      return suspiciousDomains.some(domain => app.email.toLowerCase().includes(domain));
    },
    recommendation: 'Request professional email address'
  },
];

export interface FlagResult {
  flag: RiskFlag;
  severity: 'low' | 'medium' | 'high' | 'critical';
  ruleId: string;
  ruleName: string;
  description: string;
  recommendation?: string;
}

/**
 * Run all flagging rules on an application
 */
export function runAutoFlagging(application: TalentApplication): FlagResult[] {
  const results: FlagResult[] = [];
  
  FLAG_RULES.forEach(rule => {
    if (!rule.enabled) return;
    
    try {
      if (rule.check(application)) {
        results.push({
          flag: rule.flag,
          severity: rule.severity,
          ruleId: rule.id,
          ruleName: rule.name,
          description: rule.description,
          recommendation: rule.recommendation,
        });
      }
    } catch (error) {
      console.error(`Error running flag rule ${rule.id}:`, error);
    }
  });
  
  return results;
}

/**
 * Get unique flags from flag results
 */
export function getUniqueFlagsFromResults(results: FlagResult[]): RiskFlag[] {
  const uniqueFlags = new Set<RiskFlag>();
  results.forEach(result => uniqueFlags.add(result.flag));
  return Array.from(uniqueFlags);
}

/**
 * Get severity score for an application based on flags
 */
export function calculateSeverityScore(results: FlagResult[]): number {
  const severityWeights = {
    low: 1,
    medium: 2,
    high: 3,
    critical: 5,
  };
  
  return results.reduce((score, result) => {
    return score + severityWeights[result.severity];
  }, 0);
}

/**
 * Get risk level based on severity score
 */
export function getRiskLevel(severityScore: number): 'low' | 'medium' | 'high' | 'critical' {
  if (severityScore >= 10) return 'critical';
  if (severityScore >= 6) return 'high';
  if (severityScore >= 3) return 'medium';
  return 'low';
}

/**
 * Get auto-approval eligibility
 */
export function getAutoApprovalEligibility(application: TalentApplication): {
  eligible: boolean;
  blockingReasons: string[];
} {
  const results = runAutoFlagging(application);
  const criticalFlags = results.filter(r => r.severity === 'critical');
  const highFlags = results.filter(r => r.severity === 'high');
  
  const blockingReasons: string[] = [];
  
  // Critical flags block auto-approval
  if (criticalFlags.length > 0) {
    criticalFlags.forEach(flag => {
      blockingReasons.push(flag.description);
    });
  }
  
  // More than 2 high severity flags also block auto-approval
  if (highFlags.length > 2) {
    blockingReasons.push(`Too many high-severity issues (${highFlags.length})`);
  }
  
  // Profile completeness below 70% blocks auto-approval
  if (application.profileCompleteness < 70) {
    blockingReasons.push('Profile completeness below 70%');
  }
  
  return {
    eligible: blockingReasons.length === 0,
    blockingReasons,
  };
}

/**
 * Get recommended action for an application
 */
export function getRecommendedAction(application: TalentApplication): {
  action: 'auto_approve' | 'manual_review' | 'request_info' | 'reject';
  reason: string;
  priority: 'low' | 'medium' | 'high';
} {
  const results = runAutoFlagging(application);
  const severityScore = calculateSeverityScore(results);
  const riskLevel = getRiskLevel(severityScore);
  const autoApproval = getAutoApprovalEligibility(application);
  
  // Critical risk = reject
  if (riskLevel === 'critical') {
    return {
      action: 'reject',
      reason: 'Critical issues detected: ' + results.filter(r => r.severity === 'critical').map(r => r.description).join(', '),
      priority: 'high',
    };
  }
  
  // High risk = manual review
  if (riskLevel === 'high') {
    return {
      action: 'manual_review',
      reason: 'High risk flags detected: ' + results.filter(r => r.severity === 'high').map(r => r.description).join(', '),
      priority: 'high',
    };
  }
  
  // Missing info = request info
  if (results.some(r => r.flag === 'incomplete_profile' || r.flag === 'no_portfolio' || r.flag === 'no_availability')) {
    return {
      action: 'request_info',
      reason: 'Missing information: ' + results.filter(r => ['incomplete_profile', 'no_portfolio', 'no_availability'].includes(r.flag)).map(r => r.description).join(', '),
      priority: 'medium',
    };
  }
  
  // Low risk + high completeness = auto approve
  if (autoApproval.eligible && application.profileCompleteness >= 85) {
    return {
      action: 'auto_approve',
      reason: 'No blocking issues, profile complete',
      priority: 'low',
    };
  }
  
  // Default = manual review
  return {
    action: 'manual_review',
    reason: 'Standard review required',
    priority: 'medium',
  };
}
