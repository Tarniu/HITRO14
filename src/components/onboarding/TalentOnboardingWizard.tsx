import { useState, useEffect } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { User } from '../../App';
import { showAvailabilitySaveToast } from '../../utils/gamificationToasts'; // NEW: Import XP toast
import { loadOnboardingProgress, clearOnboardingProgress } from '../../services/supabase/talentProfileService'; // NEW: Import progress functions
import { WizardHeader } from './WizardHeader';
import { ProgressStepperEnhanced } from './ProgressStepperEnhanced';
import { WizardFooter } from './WizardFooter';
import { ExitResumeModal } from './ExitResumeModal';
import { ResumeScreen } from './ResumeScreen';
import { AnimatedStepContainer } from './AnimatedStepContainer';
import { SuccessCelebration } from './SuccessCelebration';
import { LoadingSkeleton } from './LoadingSkeleton';
import { ProgressBarEnhanced } from './ProgressBarEnhanced';
import { KeyboardShortcuts } from './KeyboardShortcuts';
import { KeyboardShortcutsTooltip } from './KeyboardShortcutsTooltip';
import { MobileOptimizer } from './MobileOptimizer';
import { WelcomeStep } from './steps/WelcomeStep';
import { RoleSelectionStepEnhanced } from './steps/RoleSelectionStepEnhanced';
import { PersonalInfoStep } from './steps/PersonalInfoStep';
import { SkillsExperienceStep } from './steps/SkillsExperienceStep';
import { RatesMultipliersStep } from './steps/RatesMultipliersStep';
import { PortfolioStep } from './steps/PortfolioStep';
import { GearLogisticsStep } from './steps/GearLogisticsStep'; // NEW: Step 7
import { AvailabilityStepEnhanced } from './steps/AvailabilityStepEnhanced';
import { PaymentLegalStep } from './steps/PaymentLegalStep'; // NEW: Step 9
import { RulesStep } from './steps/RulesStep'; // NEW: Step 10
import { PreferencesStep } from './steps/PreferencesStep';
import { PMApplicationStep } from './steps/PMApplicationStep';
import { VerificationStep } from './steps/VerificationStep';
import { CompleteStep } from './steps/CompleteStep';

interface TalentOnboardingWizardProps {
  user?: User; // NEW: User object from registration/login
  userId: string;
  onComplete: (data: OnboardingData) => void; // UPDATED: Pass onboarding data
  onExit?: () => void;
}

export interface OnboardingData {
  // Step 1: Welcome
  agreedToTerms?: boolean;
  
  // Step 2: Role Selection (Enhanced)
  selectedRole?: string; // Legacy - keep for compatibility
  selectedRoles?: string[]; // NEW: Multiple roles (max 3)
  applyingForPM?: boolean; // NEW: PM application flag
  
  // Step 3: Personal Info (Enhanced)
  fullName?: string; // Legacy - keep for compatibility
  firstName?: string; // NEW: Separated first name
  lastName?: string; // NEW: Separated last name
  stageName?: string; // NEW: Stage/Display name (optional)
  email?: string;
  phone?: string;
  city?: string;
  country?: string;
  languages?: string[]; // NEW: Languages (min 1 required)
  avatar?: string; // NEW: Avatar URL (optional)
  
  // Step 4: Skills & Experience
  experienceLevel?: string;
  skills?: string[];
  
  // Step 4: Skills, Tools & Specialties (Roles removed - see Step 2 selectedRoles)
  selectedTools?: string[]; // NEW: Tools (DaVinci, Premiere, etc.)
  hardwareNotes?: string; // NEW: Hardware setup notes
  selectedSpecialties?: string[]; // NEW: Specialties (Ads, Explainers, etc.)
  skillProofLink?: string; // NEW: Skill proof certificate link
  skillProofNote?: string; // NEW: Skill proof note
  
  // Step 5: Portfolio (Enhanced with Social Proof)
  portfolioLinks?: Array<{
    id: string;
    type: 'website' | 'vimeo' | 'youtube' | 'behance' | 'instagram' | 'drive' | 'other';
    url: string;
    title: string;
    // NEW: Enhanced fields
    thumbnail?: string; // Auto-fetched thumbnail
    role?: string; // Role in project (from step 4)
    categories?: string[]; // Ads, Explainer, Shorts, etc.
    isPinned?: boolean; // Pin as best work (max 3)
    status?: 'verified' | 'broken' | 'needs_review'; // Link validation status
    caseStudy?: {
      problem?: string;
      solution?: string;
      result?: string;
    };
  }>;
  
  // Step 6: Availability (Enhanced)
  availableDays?: string[];
  hoursPerWeek?: number; // Auto-calculated
  timezone?: string;
  defaultStartTime?: string; // NEW: Default working hours start
  defaultEndTime?: string; // NEW: Default working hours end
  customHoursEnabled?: boolean; // NEW: Custom hours per day flag
  daySchedules?: Record<string, { enabled: boolean; startTime: string; endTime: string }>; // NEW
  blackoutDates?: string[]; // NEW: Unavailability dates
  weeklySlots?: Array<{ dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6; from: string; to: string }>; // NEW: Profile format compatibility
  exceptions?: Array<{ date: string; type: 'unavailable' | 'limited' | 'available'; from?: string; to?: string; reason?: string }>; // NEW: Availability exceptions
  
  // Premium Days Policy (separated from base availability)
  availableOnWeekends?: boolean; // NEW: Accept weekend jobs (Sat/Sun)
  availableOnHolidays?: boolean; // UPDATED: Accept holiday jobs (PL holidays) - separate from weekends
  weekendPremiumPercent?: number; // NEW: Weekend premium (20, 30, 50, 100)
  holidayPremiumPercent?: number; // NEW: Holiday premium (30, 50, 100, 150)
  availableAtNight?: boolean; // Premium work - night shifts (22:00-06:00)
  nightPremiumPercent?: number; // NEW: Night premium (typically 50%)
  availableForTravel?: boolean; // Premium work - willing to travel for shoots
  travelPremiumPercent?: number; // NEW: Travel premium (typically 50%)
  
  // Step 7: Equipment, Travel & On-site Readiness (NEW)
  gearMode?: 'on_site' | 'remote_only'; // Adaptive mode based on roles
  
  // Equipment (On-site only)
  equipment?: {
    camera?: Array<{
      item: 'camera_body' | 'lenses' | 'tripod' | 'gimbal' | 'monitor' | 'custom';
      level: 'basic' | 'pro' | 'cinema';
      notes?: string; // e.g., "RED Komodo", "Sony FX3"
      customName?: string; // if item === 'custom'
    }>;
    audio?: Array<{
      item: 'lav_mic' | 'shotgun_mic' | 'recorder' | 'wireless_kit' | 'custom';
      level: 'basic' | 'pro';
      notes?: string;
      customName?: string;
    }>;
    light?: Array<{
      item: 'key_light' | 'softbox' | 'stands_grip' | 'practical_kit' | 'custom';
      level: 'basic' | 'pro';
      notes?: string;
      customName?: string;
    }>;
  };
  
  // HITRO Gear Rental (On-site, optional)
  canRentThroughHITRO?: boolean;
  rentalCategories?: ('camera' | 'audio' | 'light')[]; // Categories willing to rent
  rentalPreferredBrands?: string[]; // Preferred brands
  rentalDeliveryOptions?: ('pickup' | 'courier' | 'on_site')[];
  
  // New Pro Inventory System
  inventory?: import('../../utils/gearConstants').GearItem[];
  
  // Travel & Mobility
  travelRadiusKm?: number; // 0-200 km
  cityBase?: string; // Readonly from step 3
  hasDrivingLicense?: boolean;
  hasCarAccess?: boolean;
  travelPreferences?: {
    okWithEarlyMornings?: boolean;
    okWithNightReturns?: boolean;
    okWithOvernights?: boolean;
  };
  
  // On-Site Readiness (On-site only)
  onSiteReadiness?: {
    canWorkOnClientSite?: boolean; // REQUIRED for on-site
    canBringGearAndSetup?: boolean;
    canFollowSafetyRules?: boolean;
    canBePunctual?: boolean;
    wardrobeRequirements?: boolean; // For Talent/Actor
  };
  
  // Remote Readiness (Remote-only)
  remoteReadiness?: {
    hasFastInternet?: boolean;
    hasBackupStorage?: boolean;
    hasWorkingHours?: boolean;
    deliverySpeedPreference?: 'normal' | 'fast' | 'rush';
    canTravelOccasionally?: boolean;
  };
  
  // Step 8: Payment & Legal (NEW)
  payoutSetup?: {
    // Settlement type
    settlementType?: 'b2b' | 'uod' | 'other';
    
    // B2B data
    companyName?: string;
    nip?: string; // Tax ID (PL)
    companyAddress?: string;
    invoiceEmail?: string;
    vatStatus?: 'vat_payer' | 'vat_exempt';
    
    // UoD data
    fullLegalName?: string;
    pesel?: string; // PL personal ID
    personalAddress?: string;
    
    // Payout method
    payoutMethod?: 'bank_transfer' | 'wise' | 'paypal' | 'stripe';
    iban?: string;
    swiftBic?: string; // Optional for international
    
    // Status
    payoutReady?: boolean; // true if all required fields filled + validated
  };
  
  legalConsents?: {
    talentTermsAgreed?: boolean; // REQUIRED
    privacyPolicyAgreed?: boolean; // REQUIRED
    payoutTermsAgreed?: boolean; // REQUIRED
    ndaAgreed?: boolean; // Optional (if required per project)
    licensingAcknowledged?: boolean; // REQUIRED
    agreedAt?: string; // ISO timestamp
  };
  
  // Step 10: Rules of the Game (NEW)
  rulesOfTheGame?: {
    rulesAccepted?: boolean; // REQUIRED - must be true to proceed
    acceptedAt?: string; // ISO timestamp
    viewedRules?: string[]; // Track which rule drawers were opened (optional analytics)
  };
  
  // Step 11: Preferences (Enhanced)
  preferredProjectTypes?: string[];
  preferredWorkTypes?: string[]; // remote, on_location, hybrid
  expectedHourlyRate?: number; // NEW: Optional hourly rate (simplified from complex rate system)
  minDayRate?: string; // Legacy - keep for compatibility
  willingToTravel?: boolean; // Travel preference (local vs can travel)
  travelPreference?: 'local_only' | 'can_travel' | 'prefer_travel'; // NEW: More nuanced travel preference
  workPolicyTemplate?: 'employment' | 'b2b' | 'custom'; // NEW: Policy template for surcharges
  
  // Step 8: Verification (Enhanced)
  verificationLevel?: number; // NEW: 0-3
  emailVerified?: boolean; // NEW
  phoneVerified?: boolean; // NEW
  selfieVerified?: boolean; // NEW
  yearsOfExperience?: number; // DEPRECATED: Not collected in onboarding (use experienceLevel from Step 4)
  education?: string; // NEW
  certifications?: string[]; // NEW
  
  // PM Application (if applyingForPM = true)
  pmYearsExperience?: number; // NEW
  pmCommunicationAgreed?: boolean; // NEW
  pmAvailabilityAgreed?: boolean; // NEW
  pmProjectDescription?: string; // NEW: "Opisz jak prowadzisz projekt"
  pmApplicationStatus?: 'pending' | 'approved' | 'rejected'; // NEW
  
  // Future steps
  [key: string]: any;
}

const TOTAL_STEPS = 13; // Welcome, Role, Personal Info, Skills, Rates & Multipliers, Portfolio, Gear & Logistics, Availability, Payment & Legal, Rules of the Game, Preferences, Verification, Complete

export function TalentOnboardingWizard({ user, userId, onComplete, onExit }: TalentOnboardingWizardProps) {
  const { language } = useI18n();
  const [currentStep, setCurrentStep] = useState(1);
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({});
  const [showExitModal, setShowExitModal] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessCelebration, setShowSuccessCelebration] = useState(false);
  const [highlightSection, setHighlightSection] = useState<string | null>(null);

  // Load saved progress from localStorage using service function
  useEffect(() => {
    const savedProgress = loadOnboardingProgress(userId);
    
    if (savedProgress && Object.keys(savedProgress).length > 0) {
      console.log('[Onboarding] Resuming from saved progress:', savedProgress);
      setOnboardingData(savedProgress);
      // Resume from last active step if saved
      if ((savedProgress as any).lastStep) {
        setCurrentStep((savedProgress as any).lastStep);
      }
      setHasStarted(true);
    } else if (user) {
      // No saved data - pre-fill from user object
      const prefillData: Partial<OnboardingData> = {};
      if (user.firstName) prefillData.firstName = user.firstName;
      if (user.lastName) prefillData.lastName = user.lastName;
      if (user.email) prefillData.email = user.email;
      if (user.phoneNumber) prefillData.phone = user.phoneNumber;
      if (user.firstName && user.lastName) {
        prefillData.fullName = `${user.firstName} ${user.lastName}`;
      }
      setOnboardingData(prefillData);
    }
  }, [userId, user]);

  // Autosave to localStorage whenever data changes
  useEffect(() => {
    if (Object.keys(onboardingData).length > 0 || currentStep > 1) {
      localStorage.setItem(`onboarding_${userId}`, JSON.stringify({
        data: onboardingData,
        currentStep,
        lastSaved: new Date().toISOString(),
      }));
    }
  }, [onboardingData, currentStep, userId]);

  const handleGoToStep = (step: number, sectionId?: string) => {
    setCurrentStep(step);
    if (sectionId) {
      setHighlightSection(sectionId);
      // Auto-clear highlight after 3 seconds
      setTimeout(() => {
        setHighlightSection(null);
      }, 3000);
    }
  };

  const handleNext = () => {
    // NEW: Show +20 XP toast when leaving Availability step (now step 8)
    if (currentStep === 8) {
      showAvailabilitySaveToast(language);
    }
    
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    console.log('🎯 ONBOARDING COMPLETE - Starting cleanup...');
    
    // Clear onboarding progress from both storage methods
    localStorage.removeItem(`onboarding_${userId}`);
    clearOnboardingProgress(userId);
    console.log('🗑️  Cleared onboarding data from localStorage');
    
    // Call parent completion handler (this saves user data)
    onComplete(onboardingData);
    console.log('✅ onComplete() called - user data should be saved now');
    
    // CRITICAL: Add small delay to ensure localStorage write completes
    // before showing success modal (which might trigger navigation/unmount)
    setTimeout(() => {
      console.log('🎉 Showing success celebration modal');
      setShowSuccessCelebration(true);
    }, 100); // 100ms delay to ensure localStorage write completes
  };

  const handleExitClick = () => {
    setShowExitModal(true);
  };

  const handleConfirmExit = () => {
    setShowExitModal(false);
    if (onExit) {
      onExit();
    }
  };

  const handleContinueSetup = () => {
    setShowExitModal(false);
  };

  const handleStartOver = () => {
    setCurrentStep(1);
    setOnboardingData({});
    localStorage.removeItem(`onboarding_${userId}`);
    clearOnboardingProgress(userId);
    setHasStarted(false);
  };

  const handleContinue = () => {
    setHasStarted(false);
  };

  const updateStepData = (stepData: Partial<OnboardingData>) => {
    setOnboardingData(prev => ({ ...prev, ...stepData }));
  };

  // Show resume screen if returning user
  if (hasStarted && currentStep > 1) {
    return (
      <ResumeScreen
        currentStep={currentStep}
        totalSteps={TOTAL_STEPS}
        onContinue={handleContinue}
        onStartOver={handleStartOver}
      />
    );
  }

  const stepConfig = [
    { number: 1, name: language === 'pl' ? 'Witaj' : 'Welcome' },
    { number: 2, name: language === 'pl' ? 'Rola' : 'Role' },
    { number: 3, name: language === 'pl' ? 'Informacje osobiste' : 'Personal Info' },
    { number: 4, name: language === 'pl' ? 'Umiejętności i doświadczenie' : 'Skills & Experience' },
    { number: 5, name: language === 'pl' ? 'Stawki i mnożniki' : 'Rates & Multipliers' },
    { number: 6, name: language === 'pl' ? 'Portfolio' : 'Portfolio' },
    { number: 7, name: language === 'pl' ? 'Sprzęt i logistyka' : 'Gear & Logistics' },
    { number: 8, name: language === 'pl' ? 'Dostępność' : 'Availability' },
    { number: 9, name: language === 'pl' ? 'Płatność i prawo' : 'Payment & Legal' },
    { number: 10, name: language === 'pl' ? 'Reguły gry' : 'Rules of the Game' },
    { number: 11, name: language === 'pl' ? 'Preferencje' : 'Preferences' },
    { number: 12, name: language === 'pl' ? 'Weryfikacja' : 'Verification' },
    { number: 13, name: language === 'pl' ? 'Gotowe' : 'Complete' },
  ];

  const canGoNext = () => {
    switch (currentStep) {
      case 1:
        return true; // Welcome step always allows next
      case 2:
        return !!onboardingData.selectedRoles && onboardingData.selectedRoles.length > 0; // At least one role must be selected
      case 3:
        // Personal info: firstName, lastName, email, phone, city, country, languages (min 1)
        return (
          !!onboardingData.firstName && 
          !!onboardingData.lastName && 
          !!onboardingData.email && 
          !!onboardingData.phone && 
          !!onboardingData.city && 
          !!onboardingData.country &&
          !!onboardingData.languages &&
          onboardingData.languages.length > 0
        );
      case 4:
        // Skills: Step 4 has no hard requirements (tools and specialties are optional)
        // Roles are validated in Step 2
        return true;
      case 5:
        return true; // Rates & Multipliers is optional
      case 6:
        return true; // Portfolio is optional
      case 7:
        return true; // Gear & Logistics is optional
      case 8:
        return !!onboardingData.availableDays && !!onboardingData.hoursPerWeek && !!onboardingData.timezone; // Availability must be filled
      case 9:
        return true; // Payment & Legal is optional - all fields can be completed later
      case 10:
        return !!onboardingData.rulesOfTheGame?.rulesAccepted; // Rules of the Game must be accepted
      case 11:
        return !!onboardingData.preferredProjectTypes && !!onboardingData.preferredWorkTypes; // Preferences must be filled (hourly rate is optional)
      case 12:
        return true; // Verification is optional - all fields can be completed later
      case 13:
        return false; // Last step, should complete instead
      default:
        return false;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-gray-50 to-gray-100 overflow-y-auto">
      {/* Mobile Optimizer */}
      <MobileOptimizer />
      
      {/* Keyboard Shortcuts */}
      <KeyboardShortcuts
        onNext={handleNext}
        onBack={handleBack}
        onExit={handleExitClick}
        canGoNext={canGoNext()}
        canGoBack={currentStep > 1}
      />
      
      {/* Header */}
      <WizardHeader 
        onExitClick={handleExitClick} 
        userName={
          onboardingData.firstName && onboardingData.lastName
            ? `${onboardingData.firstName} ${onboardingData.lastName}`
            : onboardingData.fullName || user?.name
        }
        userEmail={onboardingData.email || user?.email}
      />

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-32">
        {/* Progress Stepper */}
        <div className="mb-8">
          <ProgressStepperEnhanced
            steps={stepConfig}
            currentStep={currentStep}
            totalSteps={TOTAL_STEPS}
          />
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 md:p-10">
          {isLoading ? (
            <div className="flex items-center justify-center h-[500px]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">
                  {language === 'pl' ? 'Ładowanie...' : 'Loading...'}
                </p>
              </div>
            </div>
          ) : (
            <>
              {currentStep === 1 && (
                <WelcomeStep
                  data={onboardingData}
                  onUpdate={updateStepData}
                  onNext={handleNext}
                />
              )}
              {currentStep === 2 && (
                <RoleSelectionStepEnhanced
                  data={onboardingData}
                  onUpdate={updateStepData}
                  onNext={handleNext}
                />
              )}
              {currentStep === 3 && (
                <PersonalInfoStep
                  data={onboardingData}
                  onUpdate={updateStepData}
                  onNext={handleNext}
                />
              )}
              {currentStep === 4 && (
                <SkillsExperienceStep
                  data={onboardingData}
                  onUpdate={updateStepData}
                  onNext={handleNext}
                />
              )}
              {currentStep === 5 && (
                <RatesMultipliersStep
                  data={onboardingData}
                  onUpdate={updateStepData}
                  onNext={handleNext}
                />
              )}
              {currentStep === 6 && (
                <PortfolioStep
                  data={onboardingData}
                  onUpdate={updateStepData}
                  onNext={handleNext}
                  highlightSection={highlightSection}
                />
              )}
              {currentStep === 7 && (
                <GearLogisticsStep
                  data={onboardingData}
                  onUpdate={updateStepData}
                  onNext={handleNext}
                />
              )}
              {currentStep === 8 && (
                <AvailabilityStepEnhanced
                  data={onboardingData}
                  onUpdate={updateStepData}
                  onNext={handleNext}
                  highlightSection={highlightSection}
                />
              )}
              {currentStep === 9 && (
                <PaymentLegalStep
                  data={onboardingData}
                  onUpdate={updateStepData}
                  onNext={handleNext}
                  highlightSection={highlightSection}
                />
              )}
              {currentStep === 10 && (
                <RulesStep
                  data={onboardingData}
                  onUpdate={updateStepData}
                  onNext={handleNext}
                />
              )}
              {currentStep === 11 && (
                <PreferencesStep
                  data={onboardingData}
                  onUpdate={updateStepData}
                  onNext={handleNext}
                />
              )}
              {currentStep === 12 && (
                <VerificationStep
                  data={onboardingData}
                  onUpdate={updateStepData}
                  onNext={handleNext}
                  onGoToStep={handleGoToStep}
                  userId={userId}
                />
              )}
              {currentStep === 13 && (
                <CompleteStep
                  data={onboardingData}
                  onComplete={handleComplete}
                  onGoToStep={handleGoToStep}
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Footer Navigation */}
      <WizardFooter
        currentStep={currentStep}
        totalSteps={TOTAL_STEPS}
        canGoNext={canGoNext()}
        onBack={handleBack}
        onNext={handleNext}
        onComplete={handleComplete}
      />

      {/* Exit Modal */}
      <ExitResumeModal
        open={showExitModal}
        onClose={handleContinueSetup}
        onConfirm={handleConfirmExit}
      />

      {/* Success Celebration */}
      <SuccessCelebration
        visible={showSuccessCelebration}
        onComplete={() => setShowSuccessCelebration(false)}
      />
      
      {/* Keyboard Shortcuts Tooltip */}
      <KeyboardShortcutsTooltip />
    </div>
  );
}