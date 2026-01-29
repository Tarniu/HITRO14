import { OnboardingData } from '../components/onboarding/TalentOnboardingWizard';
import { calculateSetupScore } from './setupScoreHelpers';

export type TalentLevel = 'Starter' | 'Pro' | 'Elite';

export interface ScoreBreakdown {
  score: number; // 0-100
  label: string;
  subMetrics: {
    label: string;
    value: string;
    status: 'good' | 'neutral' | 'bad';
  }[];
  streak?: {
    count: number;
    label: string;
  };
  tips: string[];
}

export interface UnlockItem {
  id: string;
  title: string;
  description: string;
  isUnlocked: boolean;
  requirement: string;
}

export interface GamificationState {
  level: TalentLevel;
  nextLevelProgress: number; // 0-100 to next level
  setupXP: ScoreBreakdown;
  reliabilityScore: ScoreBreakdown;
  qualityScore: ScoreBreakdown;
  unlocks: UnlockItem[];
}

// Mock logic - in production this would come from backend calculations
export const calculateGamificationState = (
  onboardingData: OnboardingData,
  rawMetrics: any // Replace with real metrics type
): GamificationState => {
  
  // DEBUG LOGGING
  console.log('[gamificationEngine] calculateGamificationState called with:', {
    portfolioLinks: onboardingData.portfolioLinks,
    portfolioLinksCount: onboardingData.portfolioLinks?.length || 0,
    availableDays: onboardingData.availableDays?.length || 0,
    weeklySlots: onboardingData.weeklySlots?.length || 0,
    rolesWithLevels: onboardingData.rolesWithLevels, // NEW: Log roles
    rolesWithLevelsCount: onboardingData.rolesWithLevels?.length || 0 // NEW: Log count
  });
  
  // 1. Setup XP
  const setupResult = calculateSetupScore(onboardingData);
  
  // DEBUG: Log setup result
  console.log('[gamificationEngine] Setup Score Result:', {
    score: setupResult.score,
    missingItemsCount: setupResult.missingItems.length,
    missingItems: setupResult.missingItems.map(i => i.label.en)
  });
  
  const setupXP: ScoreBreakdown = {
    score: setupResult.score,
    label: 'Setup XP',
    subMetrics: setupResult.items.map(i => ({
      label: i.label.en, // defaulting to EN for logic, UI handles translation
      value: i.isComplete ? 'Done' : 'Pending',
      status: i.isComplete ? 'good' : 'neutral'
    })),
    tips: setupResult.missingItems.map(i => i.label.en)
  };

  // 2. Reliability Score (Mock logic)
  // Assuming rawMetrics has { punctuality, sla, noShows }
  const reliabilityScoreValue = rawMetrics.reliabilityScore || 85;
  const reliabilityScore: ScoreBreakdown = {
    score: reliabilityScoreValue,
    label: 'Reliability',
    subMetrics: [
      { label: 'Response SLA', value: '92%', status: 'good' },
      { label: 'On-time delivery', value: '88%', status: 'neutral' },
      { label: 'No-show', value: '0 incidents', status: 'good' }
    ],
    streak: {
      count: 3,
      label: 'SLA streak'
    },
    tips: [
      'Respond to new offers within 60 minutes.',
      'Mark tasks as done immediately upon completion.'
    ]
  };

  // 3. Quality Score (Mock logic)
  const qualityScoreValue = 78; // Mock
  const qualityScore: ScoreBreakdown = {
    score: qualityScoreValue,
    label: 'Quality',
    subMetrics: [
      { label: 'First-pass approval', value: '64%', status: 'neutral' },
      { label: 'Revision rate', value: '1.2x', status: 'good' },
      { label: 'Defect rate', value: 'Low', status: 'good' }
    ],
    tips: [
      'Check requirements twice before submitting.',
      'Review the style guide for this client.'
    ]
  };

  // 4. Level Calculation
  // Starter: Default
  // Pro: Setup > 90, Reliability > 80, Quality > 70
  // Elite: Setup 100, Reliability > 90, Quality > 85
  
  let level: TalentLevel = 'Starter';
  let nextLevelProgress = 0;

  const avgScore = (setupXP.score + reliabilityScore.score + qualityScore.score) / 3;

  if (setupXP.score === 100 && reliabilityScore.score > 90 && qualityScore.score > 85) {
    level = 'Elite';
    nextLevelProgress = 100; // Max level
  } else if (setupXP.score > 90 && reliabilityScore.score > 80 && qualityScore.score > 70) {
    level = 'Pro';
    // Progress to Elite (simplified calc)
    nextLevelProgress = Math.min(100, ((avgScore - 70) / (90 - 70)) * 100);
  } else {
    level = 'Starter';
    // Progress to Pro
    nextLevelProgress = Math.min(100, (avgScore / 70) * 100);
  }

  // 5. Unlocks
  const unlocks: UnlockItem[] = [
    {
      id: 'priority_offers',
      title: 'Priority Offers',
      description: 'See new briefs 2 hours before others.',
      isUnlocked: reliabilityScore.score >= 80,
      requirement: 'Requires Reliability 80+'
    },
    {
      id: 'rush_eligible',
      title: 'Rush Eligible',
      description: 'Access to high-paying urgent tasks (+50% rate).',
      isUnlocked: reliabilityScore.score >= 80 && setupXP.score === 100,
      requirement: 'Reliability 80+ & Setup 100%'
    },
    {
      id: 'higher_tier',
      title: 'Higher Tier Clients',
      description: 'Access to enterprise & premium brand briefs.',
      isUnlocked: level === 'Pro' || level === 'Elite',
      requirement: 'Requires Pro Level'
    },
    {
      id: 'fast_payout',
      title: 'Faster Payouts',
      description: 'Payments processed in 3 days instead of 14.',
      isUnlocked: level === 'Elite',
      requirement: 'Requires Elite Level'
    }
  ];

  return {
    level,
    nextLevelProgress,
    setupXP,
    reliabilityScore,
    qualityScore,
    unlocks
  };
};