import { useMemo, useState, useCallback } from 'react';
import { User } from '../../App';
import { useI18n } from '../../contexts/I18nContext';
import { calculateGamificationState } from '../../utils/gamificationEngine';
import { LevelCard } from './gamification/LevelCard';
import { ScoreCard } from './gamification/ScoreCard';
import { UnlocksPanel } from './gamification/UnlocksPanel';
import { ShieldCheck, Lock } from 'lucide-react';
import { mockTalents } from '../../data/mockTalents';
import { OnboardingData } from '../onboarding/TalentOnboardingWizard';
import { calculateSetupScore } from '../../utils/setupScoreHelpers';
import { toast } from 'sonner';
import { normalizeToProfileFormat } from '../../utils/availabilityConverter'; // NEW: Import converter

interface TalentPerformanceViewProps {
  user: User;
  onNavigateTo: (tab: string) => void;
}

export function TalentPerformanceView({ user, onNavigateTo }: TalentPerformanceViewProps) {
  const { language } = useI18n();
  const talentProfile = mockTalents.find(t => t.userId === user.id);
  
  // Track which incomplete item was last shown (for sequential guidance)
  const [lastShownItemIndex, setLastShownItemIndex] = useState<number>(-1);

  // Memoize gamification state calculation
  const gamificationState = useMemo(() => {
    // FIXED: Use user.availability instead of talentProfile.availability (mock data)
    // Convert availability to profile format
    const normalizedAvailability = user.availability 
      ? normalizeToProfileFormat(user.availability)
      : { weeklySlots: [], exceptions: [] };
    
    // FIXED: Use user.profile.portfolioLinks instead of talentProfile.portfolioLinks
    console.log('[TalentPerformanceView] Building gamificationState with:', {
      userId: user.id,
      hasAvailability: !!user.availability,
      weeklySlots: normalizedAvailability.weeklySlots.length,
      portfolioLinks: user.profile?.portfolioLinks?.length || 0
    });
    
    // Reconstruct OnboardingData from talent profile (best effort mock)
    const onboardingData: OnboardingData = {
        rolesWithLevels: user.profile?.rolesWithLevels || [], // FIXED: Use user.profile instead of talentProfile
        availableDays: talentProfile?.availability?.days || [],
        weeklySlots: normalizedAvailability.weeklySlots, // NEW: Use converted weeklySlots
        hoursPerWeek: talentProfile?.defaultWorkingHours || 0,
        expectedHourlyRate: talentProfile?.rate || 0,
        portfolioLinks: user.profile?.portfolioLinks || talentProfile?.portfolioLinks || [], // FIXED: Use user.profile first
        payoutSetup: { payoutReady: true, method: 'bank_transfer', taxId: '123' }, // Mock
        legalConsents: { talentTermsAgreed: true, dataProcessingAgreed: true, marketingAgreed: false },
        emailVerified: true,
        phoneVerified: true
    } as unknown as OnboardingData;

    // Raw metrics mock
    const rawMetrics = {
        reliabilityScore: talentProfile?.reliabilityScore || 85,
        // ... add other raw data if available in mockTalents
    };

    return calculateGamificationState(onboardingData, rawMetrics);
  }, [talentProfile, user.profile?.portfolioLinks, user.profile?.rolesWithLevels, user.availability]); // FIXED: Add user.profile.rolesWithLevels as dependency
  
  // Calculate setup score to find incomplete items
  const setupScoreData = useMemo(() => {
    // FIXED: Use user.availability instead of talentProfile.availability (mock data)
    // Convert availability to profile format
    const normalizedAvailability = user.availability 
      ? normalizeToProfileFormat(user.availability)
      : { weeklySlots: [], exceptions: [] };
    
    // FIXED: Use user.profile.portfolioLinks instead of talentProfile.portfolioLinks
    const portfolioLinks = user.profile?.portfolioLinks || talentProfile?.portfolioLinks || [];
    
    console.log('[TalentPerformanceView] Building setupScoreData with:', {
      userId: user.id,
      hasAvailability: !!user.availability,
      weeklySlots: normalizedAvailability.weeklySlots.length,
      portfolioLinks: portfolioLinks.length
    });
    
    const onboardingData: OnboardingData = {
        rolesWithLevels: user.profile?.rolesWithLevels || [],
        availableDays: user.availability?.days || [],
        weeklySlots: normalizedAvailability.weeklySlots, // NEW: Use converted weeklySlots
        hoursPerWeek: user.profile?.hoursPerWeek || talentProfile?.defaultWorkingHours || 0,
        expectedHourlyRate: talentProfile?.rate || 0,
        portfolioLinks: portfolioLinks, // FIXED: Use user.profile first
        payoutSetup: { payoutReady: true, method: 'bank_transfer', taxId: '123' },
        legalConsents: { talentTermsAgreed: true, dataProcessingAgreed: true, marketingAgreed: false },
        emailVerified: true,
        phoneVerified: true
    } as unknown as OnboardingData;
    
    return calculateSetupScore(onboardingData);
  }, [talentProfile, user.profile?.portfolioLinks, user.profile?.rolesWithLevels, user.availability]); // FIXED: Add user.profile.rolesWithLevels as dependency
  
  // Handler for "Improve" button - guides user through incomplete items sequentially
  const handleImproveProfile = useCallback(() => {
    const incompleteItems = setupScoreData.missingItems;
    
    if (incompleteItems.length === 0) {
      toast.success(
        language === 'pl' ? '🎉 Profil w 100% kompletny!' : '🎉 Profile 100% complete!',
        {
          description: language === 'pl' 
            ? 'Wszystkie elementy zostały uzupełnione. Świetna robota!'
            : 'All items completed. Great job!'
        }
      );
      return;
    }
    
    // Find next item to show (cycle through incomplete items)
    const nextIndex = (lastShownItemIndex + 1) % incompleteItems.length;
    const nextItem = incompleteItems[nextIndex];
    setLastShownItemIndex(nextIndex);
    
    // Show progress toast
    const currentPosition = nextIndex + 1;
    const totalIncomplete = incompleteItems.length;
    
    toast.info(
      language === 'pl' 
        ? `📋 Element ${currentPosition}/${totalIncomplete}: ${nextItem.label.pl}`
        : `📋 Item ${currentPosition}/${totalIncomplete}: ${nextItem.label.en}`,
      {
        description: language === 'pl' 
          ? 'Prowadzę Cię do odpowiedniej sekcji...'
          : 'Guiding you to the right section...',
        duration: 2000
      }
    );
    
    // FIXED: Don't call onNavigateTo here - the event handler will do it
    // The event will handle both tab switching and section targeting
    
    // Emit custom event for section targeting
    // Small delay to allow toast to show
    setTimeout(() => {
      const event = new CustomEvent('navigateToSection', {
        detail: { section: nextItem.actionSection }
      });
      window.dispatchEvent(event);
    }, 100); // Reduced delay since we're not waiting for modal anymore
    
  }, [setupScoreData, lastShownItemIndex, language]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            Performance Hub
          </h1>
          <p className="text-gray-500 mt-1 max-w-2xl">
            {language === 'pl' 
              ? 'Twój rozwój przekłada się na lepsze zlecenia. To nie jest ranking publiczny — to narzędzie do dopasowywania ofert.' 
              : 'Your growth leads to better offers. This is not a public ranking — it is an offer matching tool.'}
          </p>
        </div>
        
        {/* Privacy Badge */}
        <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
          <Lock className="w-3 h-3" />
          {language === 'pl' ? 'Wyniki widoczne tylko dla Ciebie i HITRO' : 'Scores visible only to you and HITRO'}
        </div>
      </div>

      {/* Level Card */}
      <LevelCard 
        level={gamificationState.level} 
        progress={gamificationState.nextLevelProgress} 
      />

      {/* Score Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ScoreCard 
          data={gamificationState.setupXP} 
          variant="setup"
          actionLabel={language === 'pl' ? 'Uzupełnij profil' : 'Complete Profile'}
          onAction={handleImproveProfile}
        />
        <ScoreCard 
          data={gamificationState.reliabilityScore} 
          variant="reliability"
          actionLabel={language === 'pl' ? 'Popraw' : 'Improve'}
        />
        <ScoreCard 
          data={gamificationState.qualityScore} 
          variant="quality"
          actionLabel={language === 'pl' ? 'Wskazówki' : 'Tips'}
        />
      </div>

      {/* Unlocks Panel */}
      <UnlocksPanel unlocks={gamificationState.unlocks} />

      {/* Matching Info Footer */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 flex items-start gap-4">
        <div className="p-2 bg-blue-100 rounded-lg text-blue-600 shrink-0">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h4 className="font-bold text-blue-900 text-sm mb-1">
            {language === 'pl' ? 'Jak to wpływa na matching?' : 'How does this affect matching?'}
          </h4>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside opacity-80">
            <li>{language === 'pl' ? 'Wyższa niezawodność (Reliability) zwiększa priorytet ofert.' : 'Higher reliability increases offer priority.'}</li>
            <li>{language === 'pl' ? 'Oferty Rush wymagają Reliability 80+ i dostępności.' : 'Rush eligible requires Reliability 80+ and Availability ready.'}</li>
            <li>{language === 'pl' ? 'Klienci premium wymagają poziomu Pro + zweryfikowanego portfolio.' : 'Higher tier clients requires Pro level + verified portfolio.'}</li>
          </ul>
        </div>
      </div>
      
      {/* Footer Microcopy */}
      <div className="text-center text-xs text-gray-400 mt-8 mb-4">
        {language === 'pl' ? 'Postęp, nie presja. Odblokuj lepsze oferty dzięki konsekwencji.' : 'Progress, not pressure. Unlock better offers with consistency.'}
      </div>

    </div>
  );
}