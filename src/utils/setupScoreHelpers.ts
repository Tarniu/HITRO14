import { OnboardingData } from '../components/onboarding/TalentOnboardingWizard';

export interface SetupScoreItem {
  id: string;
  label: { pl: string; en: string };
  points: number;
  isComplete: boolean;
  actionStep: number; // Step number to navigate to
  actionSection?: string; // Specific section to highlight
}

export interface NextBestAction {
  id: string;
  title: { pl: string; en: string };
  description: { pl: string; en: string };
  priority: 'critical' | 'high' | 'medium' | 'low';
  actionStep: number;
  actionSection?: string; // Specific section to highlight
  actionLabel: { pl: string; en: string };
  isComplete: boolean;
}

export const calculateSetupScore = (data: OnboardingData) => {
  // DEBUG LOGGING
  console.log('[setupScoreHelpers] calculateSetupScore input:', {
    portfolioLinks: data.portfolioLinks,
    portfolioLinksCount: data.portfolioLinks?.length || 0,
    availableDays: data.availableDays?.length || 0,
    weeklySlots: data.weeklySlots?.length || 0,
    hoursPerWeek: data.hoursPerWeek,
    selectedRoles: data.selectedRoles, // NEW: Log selected roles (new format)
    selectedRolesCount: data.selectedRoles?.length || 0,
    rolesWithLevels: data.rolesWithLevels, // LEGACY: Log roles with levels (old format)
    rolesWithLevelsCount: data.rolesWithLevels?.length || 0,
    payoutSetup: data.payoutSetup, // NEW: Log full payout setup
    payoutReady: data.payoutSetup?.payoutReady, // NEW: Log payoutReady flag
    legalConsents: data.legalConsents // NEW: Log legal consents
  });
  
  const items: SetupScoreItem[] = [
    {
      id: 'availability',
      label: { pl: 'Dostępność', en: 'Availability' },
      points: 25,
      // FIXED: Check both old format (availableDays) and new format (weeklySlots)
      isComplete: (
        // Old onboarding format
        (!!data.availableDays && data.availableDays.length > 0 && !!data.hoursPerWeek) ||
        // New profile format with weeklySlots
        (!!data.weeklySlots && data.weeklySlots.length > 0)
      ),
      actionStep: 8,
      actionSection: 'availability-section'
    },
    {
      id: 'portfolio',
      label: { pl: 'Portfolio (3+ linków)', en: 'Portfolio (3+ links)' },
      points: 25,
      isComplete: (data.portfolioLinks?.length || 0) >= 3,
      actionStep: 6,
      actionSection: 'portfolio-list'
    },
    {
      id: 'roles_skills',
      label: { pl: 'Role i umiejętności', en: 'Roles & Skills' },
      points: 15,
      // FIXED: Check selectedRoles instead of rolesWithLevels (after role simplification)
      isComplete: (
        !!data.selectedRoles && data.selectedRoles.length > 0
      ) || (
        // Legacy support for old format
        !!data.rolesWithLevels && data.rolesWithLevels.length > 0 && data.rolesWithLevels.every(r => !!r.level)
      ),
      actionStep: 2, // FIXED: Step 2 is RoleSelectionStep (source of truth)
      actionSection: 'roles-section'
    },
    {
      id: 'rates',
      label: { pl: 'Stawki', en: 'Rates' },
      points: 10,
      isComplete: !!data.expectedHourlyRate || !!data.minDayRate,
      actionStep: 11,
      actionSection: 'rates-section'
    },
    {
      id: 'payout',
      label: { pl: 'Konfiguracja płatności', en: 'Payout Setup' },
      points: 15,
      isComplete: !!data.payoutSetup?.payoutReady,
      actionStep: 9,
      actionSection: 'payout-form'
    },
    {
      id: 'legal',
      label: { pl: 'Zgody prawne', en: 'Legal Consents' },
      points: 5,
      isComplete: !!data.legalConsents?.talentTermsAgreed,
      actionStep: 9,
      actionSection: 'legal-section'
    },
    {
      id: 'verification',
      label: { pl: 'Weryfikacja', en: 'Verification' },
      points: 5,
      isComplete: !!data.emailVerified && !!data.phoneVerified,
      actionStep: 12,
      actionSection: 'verification-section'
    },
  ];
  
  // DEBUG: Log each item completion status
  console.log('[setupScoreHelpers] Items completion status:', items.map(i => ({
    id: i.id,
    label: i.label.en,
    isComplete: i.isComplete,
    points: i.points
  })));

  const totalScore = items.reduce((sum, item) => sum + (item.isComplete ? item.points : 0), 0);
  
  console.log('[setupScoreHelpers] Total score:', totalScore, '/ 100');
  
  return {
    score: totalScore,
    items,
    missingItems: items.filter(i => !i.isComplete),
  };
};

export const getNextBestActions = (data: OnboardingData): NextBestAction[] => {
  const actions: NextBestAction[] = [];

  // 1. Payout (Critical)
  if (!data.payoutSetup?.payoutReady) {
    actions.push({
      id: 'payout',
      title: { pl: 'Uzupełnij dane do wypłat', en: 'Setup payout details' },
      description: { pl: 'Bez tego nie będziemy mogli wypłacić Ci środków.', en: 'We cannot pay you without this.' },
      priority: 'critical',
      actionStep: 9,
      actionSection: 'payout-form',
      actionLabel: { pl: 'Uzupełnij teraz', en: 'Setup now' },
      isComplete: false,
    });
  }

  // 2. Availability (High)
  // FIXED: Check both old format (availableDays) and new format (weeklySlots)
  const hasAvailability = (
    (!!data.availableDays && data.availableDays.length > 0) ||
    (!!data.weeklySlots && data.weeklySlots.length > 0)
  );
  
  if (!hasAvailability) {
    actions.push({
      id: 'availability',
      title: { pl: 'Ustaw godziny pracy', en: 'Set working hours' },
      description: { pl: 'Klienci muszą wiedzieć, kiedy jesteś dostępny.', en: 'Clients need to know when you are available.' },
      priority: 'high',
      actionStep: 8,
      actionSection: 'availability-section',
      actionLabel: { pl: 'Ustaw dostępność', en: 'Set availability' },
      isComplete: false,
    });
  }

  // 3. Portfolio (Medium)
  if ((data.portfolioLinks?.length || 0) < 3) {
    actions.push({
      id: 'portfolio',
      title: { pl: 'Dodaj więcej linków do portfolio', en: 'Add more portfolio links' },
      description: { pl: 'Profile z 3+ linkami są częściej wybierane.', en: 'Profiles with 3+ links get hired more often.' },
      priority: 'medium',
      actionStep: 6,
      actionSection: 'portfolio-list',
      actionLabel: { pl: 'Dodaj linki', en: 'Add links' },
      isComplete: false,
    });
  }

  // 4. Verification (Low)
  if (!data.emailVerified || !data.phoneVerified) {
    actions.push({
      id: 'verification',
      title: { pl: 'Zweryfikuj kontakt', en: 'Verify contact info' },
      description: { pl: 'Zwiększ zaufanie klientów.', en: 'Increase client trust.' },
      priority: 'low',
      actionStep: 12,
      actionSection: 'verification-section',
      actionLabel: { pl: 'Weryfikuj', en: 'Verify' },
      isComplete: false,
    });
  }

  // If everything is good
  if (actions.length === 0) {
    actions.push({
      id: 'ready',
      title: { pl: 'Czekaj na pierwszą ofertę', en: 'Wait for first offer' },
      description: { pl: 'Wszystko gotowe! Włącz powiadomienia.', en: 'All set! Turn on notifications.' },
      priority: 'low',
      actionStep: 13, // Stay here
      actionLabel: { pl: 'Gotowe', en: 'Done' },
      isComplete: true,
    });
  }

  return actions.slice(0, 3); // Max 3 actions
};

export const getActivationStatus = (score: number, missingCritical: boolean = false) => {
  if (missingCritical) return { label: { pl: 'Wymaga jednej akcji', en: 'Needs one action' }, color: 'red' };
  
  if (score >= 90) return { label: { pl: 'Aktywny', en: 'Active' }, color: 'green' };
  if (score >= 70) return { label: { pl: 'Prawie gotowy', en: 'Almost ready' }, color: 'blue' };
  if (score >= 50) return { label: { pl: 'Wymaga uwagi', en: 'Needs attention' }, color: 'amber' };
  return { label: { pl: 'Niekompletny', en: 'Incomplete' }, color: 'red' };
};