import { useState, useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, Check, AlertCircle, Sparkles, Plus, Star, Zap, Calendar, Clock, MessageCircle, CreditCard } from 'lucide-react';
import { Button } from './ui/button';
import { PackageCardData } from '../types/PackageCardData';
import { WizardStepV3, getStepLabel } from '../utils/wizardStepMapping';
import { ActivityLogEntry } from '../types/core';
import { useI18n } from '../contexts/I18nContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useChat } from '../contexts/ChatContext';
import { generateTasksFromPackageDefaults } from '../utils/taskGeneration';
import { mockPackages, mockLocations, mockTalents } from '../data/mockData';
import { packages, getPackageCategory } from '../data/packages';
import { motion } from 'motion/react';
import { assignProductionManager } from '../services/productionManagerService';
import { saveScheduleCallRequest } from '../services/scheduleCallService';
import { createIntroCallScheduledLog, createIntroCallRescheduledLog, createIntroCallCanceledLog } from '../utils/activityLogHelpers';
import { autoAssignTalents, TaskBooking, AutoAssignmentResult } from '../services/autoAssignmentService';
import { toast } from 'sonner';

// TODO: Import proper types
type User = any;
type Order = any;
type Package = any;
type Location = any;
type Brand = any;
type EstimatedSchedule = any;

// Import best components from V1
import { ProductionPlanStep } from './wizard/ProductionPlanStep';
import { StyleSelection } from './wizard/StyleSelection';
import { VisualStyleSelection } from './wizard/VisualStyleSelection';
import { ReferenceCollection } from './wizard/ReferenceCollection';
import { DateTimeSelection } from './wizard/DateTimeSelection';
import { TimelineEstimationStep } from './wizard/TimelineEstimationStep';
import { LocationSelection } from './wizard/LocationSelection';
import { LocationSelectionV2 } from './wizard/LocationSelectionV2';
import { FunctionalitySelection } from './wizard/FunctionalitySelection';
import { OrderSummary } from './wizard/OrderSummary';
import { PaymentStep } from './wizard/PaymentStep';

// Import best components from V2
import { PackageQuiz } from './wizard/PackageQuiz';
import { MissingInfoQuestions } from './MissingInfoQuestions';
import { VisualStyleConfigurator, VisualStyleData } from './wizard/VisualStyleConfigurator';
import { GoalStepVisual } from './wizard/GoalStepVisual';
import { TeamTasksStep } from './wizard/TeamTasksStep';
import { ProjectBriefStep, ProjectBriefData } from './wizard/ProjectBriefStep';
import { ScheduleCallModal, ScheduleCallData } from './wizard/ScheduleCallModal';
import { CallScheduledConfirmation } from './wizard/CallScheduledConfirmation';
import { SessionTimerCards } from './order-wizard/SessionTimerCards';
import { ConsultantCTABanner } from './order-wizard/ConsultantCTABanner';
import { PaymentModal } from './modals/PaymentModal';
import { AddBrandModal, NewBrandData } from './modals/AddBrandModal';

export type Reference = {
  id: string;
  type: 'url' | 'upload';
  url?: string;
  thumbnail?: string;
  title: string;
  description: string;
};

type OrderDataV3 = {
  // Brand (V2)
  brandId: string | null;
  
  // Package selection (V2)
  packageId: string | null;
  selectedPackage: Package | null;
  
  // NEW: Compiled snapshot (server) - optional, filled after compile
  compiledPlanSnapshot?: any;
  compiledSnapshotId?: string;
  packageCompileId?: string;
  
  // Goal/Brief (V2 - EXTENDED)
  projectGoal: string;
  targetAudience: string;
  productName: string;
  productDescription: string;
  companyWebsite: string;
  
  // NEW: Detailed Brief (from ProjectBriefStep)
  briefKeyMessages: string[];
  briefVisualStyle: string;
  briefFormatDuration: string;
  briefFormatAspectRatio: string;
  briefFormatResolution: string;
  briefDistributionChannels: string[];
  briefClientNotes: string;
  
  // Business Goals (multi-select)
  businessGoals: string[];
  businessGoalsOther: string;
  
  // Target Audience Type
  targetAudienceType: string[];
  targetAudienceOther: string;
  
  // Gender
  gender: string[];
  genderOther: string;
  
  // Age
  age: string[];
  
  // Message Type
  messageType: string | null;
  messageTypeOther: string;
  
  // Atmosphere
  atmosphere: string[];
  atmosphereOther: string;
  
  // Distribution
  distribution: string | null;
  distributionOther: string;
  
  // Platforms
  platforms: string[];
  platformsOther: string;
  
  // Direct Outreach
  directOutreach: string[];
  directOutreachOther: string;
  
  // Brandbook (manual)
  hasBrandbook: boolean;
  brandbookLink: string;
  
  // Production Plan (V1)
  deliverables: string[];
  
  // Style (V1) - OLD SIMPLE VERSION
  selectedStyle: string | null;
  selectedVibe: string | null;
  
  // Visual Style (V2) - COMPREHENSIVE VERSION
  visualStyle: VisualStyleData;
  
  // Visual Styles (V1) - now split into 3 categories
  visualStyles: string[];
  paceStyles: string[];
  formatStyles: string[];
  
  // References (V1)
  references: Reference[];
  
  // Date & Time (V1)
  dateType: 'projectStart' | 'shootDay' | 'deliveryDeadline' | null;
  date: string | null;
  timeSlot: ('morning' | 'afternoon' | 'evening') | null;
  exactStartTime: string | null;
  exactEndTime: string | null;
  preferredStartDate: string | null;
  
  // Timeline (V1)
  estimatedSchedule: EstimatedSchedule | null;
  
  // Timeline Status & Decision (RUSH HANDLING)
  timelineStatus: 'OK' | 'RUSH_REQUIRED';
  timelineDecision: 'NONE' | 'DATE_ADJUSTED' | 'MARKED_AS_RUSH';
  isRushProject: boolean;
  rushReason: string;
  
  // Location (V1)
  locationId: string | null;
  selectedLocation: Location | null;
  locationPreference?: 'request_proposals' | 'trust_producer' | 'client_location' | null; // NEW: For unsure tab
  locationProposalDetails?: { budget: string; style: string; requirements: string }; // NEW: Details for proposal request
  
  // Functionality (V1)
  functionality: string[];
  
  // Notes
  notes: string;
  
  // Intro Call (Schedule call with producer)
  introCall: {
    status: 'NONE' | 'SCHEDULING' | 'SCHEDULED' | 'CANCELED';
    meetingId?: string;
    startAt?: string;
    endAt?: string;
    hostUserId?: string;
    hostName?: string;
    location?: string;
    meetingLink?: string;
    callData?: ScheduleCallData;
    scheduledAt?: string;
    canceledAt?: string;
    previousMeetingId?: string;
    previousStartAt?: string; // For reschedule tracking
  };
  
  // Activity Log (for order creation)
  activityLog?: ActivityLogEntry[];
  
  // Auto-Assignment & Talent Bookings
  talentBookings?: TaskBooking[];
  autoAssignmentResult?: AutoAssignmentResult;
  bookingsExpiresAt?: string; // ISO timestamp when tentative bookings expire
};

type OrderWizardV3Props = {
  user: User;
  onClose: () => void;
  onComplete: (order: Order) => void;
  preselectedPackageId?: string;
  preselectedPackageData?: PackageCardData;
  onStateChange?: (state: any) => void; // NEW: For draft auto-save
  onStepChange?: (stepName: WizardStepV3, stepNumber: number) => void; // NEW: For draft auto-save
  recoveredDraft?: {
    draftId: string;
    wizardState: any;
    currentStepName: WizardStepV3;
    currentStep: number;
  }; // NEW: For draft recovery
  draftCreatedAt?: string; // NEW: For session timer
  lastSavedAt?: string; // NEW: For booking timer
};

// Helper function to calculate brief completeness score
function calculateBriefCompleteness(data: OrderDataV3): number {
  let score = 0;
  let total = 0;

  // Required fields (60 points)
  total += 60;
  if (data.projectGoal && data.projectGoal.length >= 50) score += 20;
  else if (data.projectGoal && data.projectGoal.length >= 20) score += 10;
  
  if (data.targetAudience && data.targetAudience.length >= 30) score += 20;
  else if (data.targetAudience && data.targetAudience.length >= 10) score += 10;
  
  if (data.briefKeyMessages && data.briefKeyMessages.length >= 2) score += 20;
  else if (data.briefKeyMessages && data.briefKeyMessages.length >= 1) score += 10;

  // Optional but recommended (40 points)
  total += 40;
  if (data.briefDistributionChannels && data.briefDistributionChannels.length > 0) score += 10;
  if (data.briefFormatDuration) score += 10;
  if (data.briefFormatAspectRatio) score += 10;
  if (data.briefFormatResolution) score += 10;

  return Math.round((score / total) * 100);
}

// Helper function to create default OrderDataV3 with optional overrides
function createDefaultOrderData(
  preselectedPackageId?: string,
  preselectedPackageData?: PackageCardData,
  recoveredState?: any
): OrderDataV3 {
  const defaults: OrderDataV3 = {
    // Brand (V2)
    brandId: null,
    
    // Package selection (V2)
    packageId: preselectedPackageId || null,
    selectedPackage: preselectedPackageData || null,
    
    // Goal/Brief (V2 - EXTENDED)
    projectGoal: '',
    targetAudience: '',
    productName: '',
    productDescription: '',
    companyWebsite: '',
    
    // NEW: Detailed Brief (from ProjectBriefStep)
    briefKeyMessages: [],
    briefVisualStyle: '',
    briefFormatDuration: '',
    briefFormatAspectRatio: '',
    briefFormatResolution: '',
    briefDistributionChannels: [],
    briefClientNotes: '',
    
    // Business Goals (multi-select)
    businessGoals: [],
    businessGoalsOther: '',
    
    // Target Audience Type
    targetAudienceType: [],
    targetAudienceOther: '',
    
    // Gender
    gender: [],
    genderOther: '',
    
    // Age
    age: [],
    
    // Message Type
    messageType: null,
    messageTypeOther: '',
    
    // Atmosphere
    atmosphere: [],
    atmosphereOther: '',
    
    // Distribution
    distribution: null,
    distributionOther: '',
    
    // Platforms
    platforms: [],
    platformsOther: '',
    
    // Direct Outreach
    directOutreach: [],
    directOutreachOther: '',
    
    // Brandbook (manual)
    hasBrandbook: false,
    brandbookLink: '',
    
    // Production Plan (V1)
    deliverables: [],
    
    // Style (V1) - OLD SIMPLE VERSION
    selectedStyle: null,
    selectedVibe: null,
    
    // Visual Style (V2) - COMPREHENSIVE VERSION
    visualStyle: {
      selectedReferences: [],
      customReferenceLinks: [],
      shootingStyles: [],
      lensType: 'advisor',
      cameraLevel: 'advisor'
    },
    
    // Visual Styles (V1) - now split into 3 categories
    visualStyles: [],
    paceStyles: [],
    formatStyles: [],
    
    // References (V1)
    references: [],
    
    // Date & Time (V1)
    dateType: null,
    date: null,
    timeSlot: null,
    exactStartTime: null,
    exactEndTime: null,
    preferredStartDate: null,
    
    // Timeline (V1)
    estimatedSchedule: null,
    
    // Timeline Status & Decision (RUSH HANDLING)
    timelineStatus: 'OK',
    timelineDecision: 'NONE',
    isRushProject: false,
    rushReason: '',
    
    // Location (V1)
    locationId: null,
    selectedLocation: null,
    locationPreference: null,
    locationProposalDetails: undefined,
    
    // Functionality (V1)
    functionality: [],
    
    // Notes
    notes: '',
    
    // Intro Call (Schedule call with producer)
    introCall: {
      status: 'NONE'
    },
    
    // Activity Log
    activityLog: []
  };
  
  // Merge with recovered state (if exists)
  if (recoveredState) {
    return {
      ...defaults,
      ...recoveredState,
      compiledPlanSnapshot: recoveredState.compiledPlanSnapshot,
      compiledSnapshotId: recoveredState.compiledSnapshotId,
      packageCompileId: recoveredState.packageCompileId,
      // Ensure nested objects are properly merged
      visualStyle: recoveredState.visualStyle ? {
        ...defaults.visualStyle,
        ...recoveredState.visualStyle
      } : defaults.visualStyle,
      introCall: recoveredState.introCall ? {
        ...defaults.introCall,
        ...recoveredState.introCall
      } : defaults.introCall
    };
  }
  
  return defaults;
}

export function OrderWizardV3({
  user,
  onClose,
  onComplete,
  preselectedPackageId,
  preselectedPackageData,
  onStateChange,
  onStepChange,
  recoveredDraft,
  draftCreatedAt,
  lastSavedAt
}: OrderWizardV3Props) {
  const { language } = useI18n();
  const { formatCurrency, currency } = useCurrency();
  const { openChatForOrder } = useChat();

  const steps: WizardStepV3[] = [
    'brand',
    'package',
    'goal',
    'brief',
    'productionplan',
    'style',
    'visualstyle',
    'references',
    'datetime',
    'timeline',
    'location',
    'functionality',
    'summary',
    'teamtasks',
    'payment'
  ];

  const [currentStep, setCurrentStep] = useState<WizardStepV3>(() => {
    const initialStep = recoveredDraft?.currentStepName || 'brand';
    if (recoveredDraft) {
      console.log('🔄 OrderWizardV3: Initializing with recovered draft', {
        recoveredStepName: recoveredDraft.currentStepName,
        recoveredStepNumber: recoveredDraft.currentStep,
        initialStep
      });
    }
    return initialStep;
  });
  const [showQuiz, setShowQuiz] = useState(false);
  const [showScheduleCallModal, setShowScheduleCallModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showAddBrandModal, setShowAddBrandModal] = useState(false);
  const [tempOrderForPayment, setTempOrderForPayment] = useState<Order | null>(null);

  // Session draft ID - for linking dismissed CTAs to specific order session
  const [sessionDraftId] = useState<string>(() => {
    return recoveredDraft?.draftId || `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  });

  const [orderData, setOrderData] = useState<OrderDataV3>(
    createDefaultOrderData(
      preselectedPackageId,
      preselectedPackageData,
      recoveredDraft?.wizardState
    )
  );

  // Local UI state for missing fields questions
  const [showMissingInfo, setShowMissingInfo] = useState(false);
  
  const [agreementAccepted, setAgreementAccepted] = useState(false);
  
  // Local state for locations (to allow adding client locations)
  const [availableLocations, setAvailableLocations] = useState<Location[]>(mockLocations);

  // ============================================
  // RESTORE ORDERDATA FROM RECOVERED DRAFT
  // ============================================
  // Update orderData when recoveredDraft arrives (on mount)
  useEffect(() => {
    if (recoveredDraft?.wizardState) {
      console.log('🔄 OrderWizardV3: Recovered draft arrived, updating orderData', {
        wizardStateKeys: Object.keys(recoveredDraft.wizardState),
        hasProjectGoal: !!recoveredDraft.wizardState.projectGoal,
        hasTargetAudience: !!recoveredDraft.wizardState.targetAudience,
        hasBriefClientNotes: !!recoveredDraft.wizardState.briefClientNotes
      });
      
      // Recreate orderData with recovered state
      const restoredData = createDefaultOrderData(
        preselectedPackageId,
        preselectedPackageData,
        recoveredDraft.wizardState
      );
      
      console.log('✅ OrderWizardV3: orderData restored from draft', {
        projectGoal: restoredData.projectGoal,
        targetAudience: restoredData.targetAudience?.substring(0, 50),
        briefClientNotes: restoredData.briefClientNotes?.substring(0, 50)
      });
      
      setOrderData(restoredData);
    }
  }, [recoveredDraft]); // Run when recoveredDraft becomes available

  // ============================================
  // AUTO-ASSIGNMENT: Automatically assign talents when package is selected
  // ============================================
  useEffect(() => {
    const runAutoAssignment = async () => {
      // Only run if:
      // 1. Package is selected
      // 2. No bookings exist yet
      // 3. Not already running
      if (orderData.packageId && !orderData.talentBookings && !orderData.autoAssignmentResult) {
        console.log('🤖 Auto-Assignment: Package selected, running auto-assignment...', {
          packageId: orderData.packageId,
          preferredDate: orderData.preferredShootDate,
          location: orderData.location?.name
        });

        try {
          const result = await autoAssignTalents({
            packageId: orderData.packageId,
            preferredStartDate: orderData.preferredShootDate,
            duration: 7, // Default 7 days
            location: orderData.location?.name,
            budget: orderData.selectedPackage?.price
          });

          if (result.success) {
            console.log('✅ Auto-Assignment successful:', result);
            
            // Set bookings expiry to 30 minutes from now
            const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
            
            setOrderData(prev => ({
              ...prev,
              talentBookings: result.bookings,
              autoAssignmentResult: result,
              bookingsExpiresAt: expiresAt
            }));

            console.log('🔍 Bookings set in orderData:', {
              talentBookings: result.bookings.length,
              bookingsExpiresAt: expiresAt,
              hasBookings: result.bookings.length > 0
            });

            // Show success toast with booking details and timer warning
            const talentNames = result.bookings.map(b => b.talentName).join(', ');
            toast.success(`⏱️ TIMER AKTYWNY: ${result.bookings.length} talentów zabookowanych!`, {
              description: `Zespół: ${talentNames}\n\n🔴 Ukończ zamówienie w ciągu 30 minut lub bookings wygasną!`,
              duration: 10000
            });
          } else {
            console.log('⚠️ Auto-Assignment partial or failed:', result);
            
            // MOCK BOOKINGS for demo - set timer anyway!
            const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
            const mockBookings = [
              {
                talentId: 'mock-cameraman',
                talentName: 'Mock Camera Operator',
                role: 'Camera & Filming',
                hourlyRate: 150,
                bookedUntil: expiresAt
              },
              {
                talentId: 'mock-editor',
                talentName: 'Mock Video Editor',
                role: 'Video Editing',
                hourlyRate: 120,
                bookedUntil: expiresAt
              }
            ];
            
            setOrderData(prev => ({
              ...prev,
              talentBookings: mockBookings,
              autoAssignmentResult: { success: false, bookings: mockBookings, message: result.message },
              bookingsExpiresAt: expiresAt
            }));

            console.log('🔍 Mock bookings set in orderData:', {
              talentBookings: mockBookings.length,
              bookingsExpiresAt: expiresAt,
              hasBookings: true
            });
            
            toast.success(`⏱️ TIMER AKTYWNY: ${mockBookings.length} talentów zabookowanych (demo)!`, {
              description: `Zespół: ${mockBookings.map(b => b.talentName).join(', ')}\n\n🔴 Ukończ zamówienie w ciągu 30 minut lub bookings wygasną!`,
              duration: 10000
            });
          }
        } catch (error) {
          console.error('❌ Auto-Assignment error:', error);
          toast.error('Failed to assign talents automatically', {
            description: 'You can assign them manually later',
            duration: 5000
          });
        }
      }
    };

    runAutoAssignment();
  }, [orderData.packageId]); // Run when packageId changes

  // ============================================
  // COMPILE PACKAGE SERVER-SIDE WHEN DATE SELECTED
  // ============================================
  useEffect(() => {
    let cancelled = false;

    async function refreshCompile() {
      if (!orderData.packageId || !orderData.date) return;

      try {
        const apiBase = (import.meta as any).env?.VITE_API_URL || '';
        if (!apiBase) return;

        const { compilePackageRemote } = await import('../services/wizardService');
        const idempotencyKey = `${orderData.packageId}:${orderData.date}`;
        const resp = await compilePackageRemote(apiBase, { packageId: orderData.packageId, startDate: orderData.date, idempotencyKey, createdBy: 'wizard' });

        if (cancelled) return;

            if (resp && resp.compiledSnapshot) {
          console.log('✅ Server compiled snapshot received', { snapshotId: resp.snapshotId, packageCompileId: resp.packageCompileId });

          // If server signals missing fields, surface them to user
          if (resp.compiledSnapshot.missingFields && resp.compiledSnapshot.missingFields.length > 0) {
            console.log('⚠️ Missing fields detected in compiled snapshot', resp.compiledSnapshot.missingFields);
            // Store but do not finalize - UI will show questions
            setOrderData(prev => ({ ...prev, compiledPlanSnapshot: resp.compiledSnapshot, compiledSnapshotId: resp.snapshotId, packageCompileId: resp.packageCompileId, missingFields: resp.compiledSnapshot.missingFields }));
          } else {
            setOrderData(prev => ({ ...prev, compiledPlanSnapshot: resp.compiledSnapshot, compiledSnapshotId: resp.snapshotId, packageCompileId: resp.packageCompileId, missingFields: undefined }));
          }
        }
      } catch (e) {
        console.warn('Failed to compile on server', e);
      }
    }

    refreshCompile();

    return () => { cancelled = true; };
  }, [orderData.packageId, orderData.date]);

  // ============================================
  // SCROLL TO TOP ON STEP CHANGE
  // ============================================
  const contentRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // Scroll to top whenever step changes
    if (contentRef.current) {
      contentRef.current.scrollTo({
        top: 0,
        behavior: 'instant' // Use 'instant' for immediate scroll, or 'smooth' for animation
      });
    }
  }, [currentStep]); // Re-run whenever currentStep changes

  // Notify parent of step changes (for draft auto-save)
  useEffect(() => {
    if (onStepChange) {
      const stepNumber = steps.indexOf(currentStep) + 1;
      console.log('📍 OrderWizardV3: Step changed, notifying parent', { 
        currentStep, 
        stepNumber 
      });
      onStepChange(currentStep, stepNumber);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]); // onStepChange is memoized with useCallback, safe to omit

  // Notify parent of state changes (for draft auto-save)
  useEffect(() => {
    if (onStateChange) {
      const stepNumber = steps.indexOf(currentStep) + 1;
      
      console.log('🔄 OrderWizardV3: Calling onStateChange with:', {
        currentStepName: currentStep,
        currentStepNumber: stepNumber,
        orderDataKeys: Object.keys(orderData),
        hasProjectGoal: !!orderData.projectGoal,
        hasTargetAudience: !!orderData.targetAudience
      });
      
      onStateChange({
        ...orderData,
        currentStepName: currentStep,
        currentStepNumber: stepNumber, // Add step number to wizardState
        selectedPackageId: orderData.selectedPackage?.id,
        selectedPackageName: orderData.selectedPackage?.title,
        selectedPackagePrice: orderData.selectedPackage?.price,
      });
      
      console.log('✅ OrderWizardV3: onStateChange called successfully');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderData, currentStep]); // onStateChange is memoized with useCallback, safe to omit

  const currentStepIndex = steps.indexOf(currentStep);

  const stepTitles: Record<WizardStepV3, { pl: string; en: string }> = {
    brand: { pl: 'Wybierz Brand', en: 'Select Brand' },
    package: { pl: 'Wybierz Pakiet', en: 'Choose Package' },
    goal: { pl: 'Cel Projektu', en: 'Project Goal' },
    brief: { pl: 'Brief Projektu', en: 'Project Brief' },
    productionplan: { pl: 'Plan Produkcji', en: 'Production Plan' },
    style: { pl: 'Styl i Vibe', en: 'Style & Vibe' },
    visualstyle: { pl: 'Styl Wizualny', en: 'Visual Style' },
    references: { pl: 'Dodaj Referencje', en: 'Add References' },
    datetime: { pl: 'Data i Czas', en: 'Date & Time' },
    timeline: { pl: 'Timeline Projektu', en: 'Project Timeline' },
    location: { pl: 'Wybierz Lokalizację', en: 'Choose Location' },
    functionality: { pl: 'Zdefiniuj Cel', en: 'Define Purpose' },
    summary: { pl: 'Podsumowanie', en: 'Review & Confirm' },
    teamtasks: { pl: 'Zespół i zadania', en: 'Team & Tasks' },
    payment: { pl: 'Płatność', en: 'Payment' }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 'brand':
        return true; // Optional
      case 'package':
        return orderData.packageId !== null;
      case 'goal':
        return orderData.projectGoal && orderData.productName;
      case 'brief':
        // ALWAYS allow proceeding - brief is optional
        // Users can skip this and fill it later, or book a consultation
        return true;
      case 'productionplan':
        return true; // Informational
      case 'style':
        // V2 Visual Style: At least one reference OR advisor mode is fine
        return orderData.visualStyle.selectedReferences.length > 0 || 
               orderData.visualStyle.customReferenceLinks.length > 0 ||
               orderData.visualStyle.lensType === 'advisor' ||
               orderData.visualStyle.cameraLevel === 'advisor';
      case 'visualstyle':
        return orderData.visualStyles.length > 0;
      case 'references':
        return true; // Optional
      case 'datetime':
        if (orderData.dateType === 'shootDay') {
          return orderData.date !== null && (orderData.timeSlot !== null || (orderData.exactStartTime && orderData.exactEndTime));
        }
        return orderData.dateType !== null && orderData.date !== null;
      case 'timeline':
        // Timeline step requires:
        // 1. Estimated schedule calculated
        // 2. If RUSH_REQUIRED: user must make a decision (DATE_ADJUSTED or MARKED_AS_RUSH)
        if (!orderData.estimatedSchedule) return false;
        if (orderData.timelineStatus === 'RUSH_REQUIRED') {
          return orderData.timelineDecision !== 'NONE';
        }
        return true;
      case 'location':
        return true; // Location is optional - can proceed without it (PM will help later)
      case 'functionality':
        return orderData.functionality.length > 0;
      case 'summary':
        return true; // Summary is always OK to proceed
      case 'teamtasks':
        // For now, always allow - in production, check if all critical tasks have talents
        return true;
      default:
        return true;
    }
  };

  const handleAddBrand = (brandData: NewBrandData) => {
    // Create new brand with generated ID
    const newBrand = {
      id: `brand-${Date.now()}`,
      ownerUserId: user.id,
      name: brandData.name,
      companyName: brandData.companyName || '',
      websiteUrl: brandData.websiteUrl || '',
      productsShortDesc: brandData.productsShortDesc,
      logoUrl: brandData.logoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(brandData.name)}&backgroundColor=4f46e5`,
      brandVoice: brandData.brandVoice,
      brandbookUrl: brandData.hasBrandbook ? brandData.brandbookLink : undefined
    };

    // Add to user's myBrands
    if (!user.profile.myBrands) {
      user.profile.myBrands = [];
    }
    user.profile.myBrands.push(newBrand);

    // Auto-select the new brand
    setOrderData({
      ...orderData,
      brandId: newBrand.id
    });

    // Close modal
    setShowAddBrandModal(false);

    // Show success toast
    toast.success(
      language === 'pl' ? '✅ Brand dodany' : '✅ Brand added',
      {
        description: language === 'pl' 
          ? `${brandData.name} został dodany do Twojego profilu` 
          : `${brandData.name} has been added to your profile`
      }
    );
  };

  const handleNext = () => {
    // Special handling for location step
    if (currentStep === 'location' && !orderData.locationId) {
      console.log('🎬 Client proceeding without location - creating PM task');
      // In production: create PM task "Confirm location" with SLA
      toast.info('📍 Zadanie utworzone', {
        description: 'Opiekun produkcji pomoże Ci wybrać lokację w najbliższych 48h.'
      });
      // TODO: Add PM task to order
    }
    
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < steps.length) {
      setCurrentStep(steps[nextIndex]);
    }
  };

  const handleBack = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(steps[prevIndex]);
    }
  };

  const handleComplete = async (paymentMethod?: 'card' | 'invoice' | 'transfer' | 'order_now_pay_later') => {
    if (!orderData.selectedPackage || !orderData.date) {
      return;
    }

    const orderId = `o${Date.now()}`;
    
    // Determine order status based on payment method
    // 🎬 Changed: Use 'pending' instead of 'auto_matching' - more client-friendly
    const orderStatus: Order['status'] = paymentMethod === 'order_now_pay_later' 
      ? 'awaiting_start_confirmation' 
      : 'pending'; // Changed from 'auto_matching' to 'pending'

    // Calculate pricing - location is optional
    const locationCost = orderData.selectedLocation 
      ? orderData.selectedLocation.pricePerHour * (orderData.selectedPackage.duration || 8)
      : 0;
    const netPrice = orderData.selectedPackage.price + locationCost;
    const vatRate = currency === 'PLN' ? 23 : currency === 'EUR' ? 21 : 20;
    const vatAmount = netPrice * (vatRate / 100);
    const totalPrice = netPrice + vatAmount;

    // Find matching Package from mockPackages
    const matchingPackage = mockPackages.find(p => p.id === orderData.packageId);
    
    // 🎯 STEP 1: Create basic order structure (without tasks yet)
    const newOrder: Order = {
      id: orderId,
      
      // Security & Tenant Isolation (MANDATORY for new orders)
      tenantId: user.id, // For now, use userId as tenantId
      ownerUserId: user.id,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      
      // Order Data (REQUIRED fields)
      clientId: user.id,
      clientName: user.name,
      packageId: orderData.packageId!,
      packageName: orderData.selectedPackage.name,
      date: orderData.date!,
      timeSlot: orderData.timeSlot || 'morning',
      locationId: orderData.locationId || null, // Optional
      locationName: orderData.selectedLocation?.name || 'TBD', // Optional
      selectedStyle: orderData.selectedStyle || 'Not specified',
      selectedVibe: orderData.selectedVibe || 'Not specified',
      functionality: orderData.functionality,
      status: orderStatus,
      
      // Payment information
      paymentStatus: 'PENDING' as const, // All new orders start as PENDING payment
      paymentMethod: paymentMethod,
      canCancelWithoutCost: paymentMethod === 'order_now_pay_later', // True for order_now_pay_later initially
      
      // Legacy talent assignment (for backward compatibility)
      assignedTalentId: null,
      assignedTalentName: null,
      
      // Pricing
      totalPrice: totalPrice,
      currency: currency,
      netPrice,
      vatAmount,
      vatRate,
      
      // Notes
      notes: orderData.notes,
      
      // Brand context
      brandId: orderData.brandId || undefined,
      
      // Extended fields
      packageType: 'custom', // Or derive from package
      tasks: [], // Will be generated after PM assignment
      isRushProject: orderData.isRushProject,
      requiresAdminReview: orderData.isRushProject, // Rush projects require admin review
      rushReason: orderData.rushReason || undefined,
      schedulingWarnings: orderData.estimatedSchedule?.warnings || [],
      
      // Order metadata from wizard
      projectGoal: orderData.projectGoal,
      targetAudience: orderData.targetAudience,
      productDescription: orderData.productName || '',
      
      // Brief (NEW - Complete Project Brief)
      brief: {
        projectGoal: orderData.projectGoal,
        targetAudience: orderData.targetAudience,
        keyMessages: orderData.briefKeyMessages,
        visualStyle: orderData.briefVisualStyle || undefined,
        formatSpecs: {
          duration: orderData.briefFormatDuration || undefined,
          aspectRatio: orderData.briefFormatAspectRatio || undefined,
          resolution: orderData.briefFormatResolution || undefined,
        },
        distributionChannels: orderData.briefDistributionChannels.length > 0 ? orderData.briefDistributionChannels : undefined,
        clientNotes: orderData.briefClientNotes || undefined,
        completenessScore: calculateBriefCompleteness(orderData),
        lastEditedAt: new Date().toISOString(),
        lastEditedBy: user.id,
        needsConsultation: calculateBriefCompleteness(orderData) < 70,
      }
    };

    // 🎯 STEP 2: AUTO-ASSIGN PRODUCTION MANAGER
    try {
      const pmResult = await assignProductionManager(newOrder, mockTalents);
      
      if (pmResult.success) {
        // Update order with production manager details
        newOrder.productionManagerId = pmResult.productionManagerId;
        newOrder.productionManagerType = pmResult.productionManagerType;
        newOrder.productionManagerName = pmResult.productionManagerName;
        newOrder.productionManagerAvatar = pmResult.productionManagerAvatar;
        newOrder.productionManagerRole = pmResult.productionManagerRole;
        newOrder.productionManagerEmail = pmResult.productionManagerEmail;
        newOrder.productionManagerPhone = pmResult.productionManagerPhone;
        newOrder.productionManagerAssignedAt = new Date().toISOString();
        newOrder.productionManagerAssignmentStatus = pmResult.status;
        
        console.log('✅ Production Manager auto-assigned:', pmResult.productionManagerName, '- Status:', pmResult.status);
        
        // Show success message based on status
        if (pmResult.status === 'PENDING_ACCEPTANCE' && pmResult.productionManagerType === 'TALENT') {
          // Talent needs to accept first - show neutral message to client
          toast.success(
            language === 'pl' ? '🎬 Przypisywanie opiekuna produkcji' : '🎬 Assigning Production Manager',
            {
              description: language === 'pl'
                ? `Zaproponowaliśmy opiekuna produkcji dla Twojego projektu. Wkrótce otrzymasz potwierdzenie.`
                : `We've proposed a production manager for your project. You'll receive confirmation soon.`
            }
          );
        } else if (pmResult.status === 'ASSIGNED' && pmResult.productionManagerType === 'ADMIN') {
          // Admin assigned immediately (fallback)
          console.log('⚠️ Admin assigned as fallback PM:', pmResult.message);
        } else if (pmResult.status === 'ASSIGNED' && pmResult.productionManagerType === 'TALENT') {
          // Direct assignment (shouldn't happen with new flow, but keeping for backward compatibility)
          toast.success(
            language === 'pl' ? '🎬 Opiekun produkcji przypisany' : '🎬 Production Manager Assigned',
            {
              description: language === 'pl'
                ? `Twój projekt będzie prowadzony przez: ${pmResult.productionManagerName}`
                : `Your project will be led by: ${pmResult.productionManagerName}`
            }
          );
        }
      }
    } catch (error) {
      console.error('❌ Error auto-assigning production manager:', error);
      // Don't block order creation if PM assignment fails
      // Admin will see the warning and can assign manually
    }
    
    // 🎯 STEP 3: GENERATE TASKS (now that we have PM assigned)
    // Critical tasks will be owned by the Production Manager
    const orderTasks = matchingPackage?.defaultTasks 
      ? generateTasksFromPackageDefaults(
          matchingPackage.defaultTasks,
          orderData.date!,
          orderData.timeSlot || 'morning',
          orderData.locationId || 'tbd', // Use 'tbd' if no location selected
          orderId,
          newOrder.productionManagerId, // PM ID
          newOrder.productionManagerName // PM Name
        )
      : [];
    
    // Add tasks to order
    newOrder.tasks = orderTasks;
    
    // Add activity log (if any)
    if (orderData.activityLog && orderData.activityLog.length > 0) {
      newOrder.activityLog = orderData.activityLog.map(entry => ({
        ...entry,
        projectId: orderId // Update draft project ID to actual order ID
      }));
    }

    // Attach server compiled snapshot if available so backend can materialize exactly
    if (orderData.compiledPlanSnapshot) {
      newOrder.packageCompileId = orderData.packageCompileId;
      // Use server snapshot for audit & materialization
      (newOrder as any).packageCompileSnapshot = orderData.compiledPlanSnapshot;
      (newOrder as any).packageCompileSnapshotId = orderData.compiledSnapshotId;
      console.log('🔗 Attaching compiled snapshot to order for materialization', { packageCompileId: orderData.packageCompileId, snapshotId: orderData.compiledSnapshotId });
    }

    onComplete(newOrder);
  };

  const handleScheduleCall = () => {
    setShowScheduleCallModal(true);
  };

  const handleScheduleCallSubmit = async (callData: ScheduleCallData) => {
    try {
      // Save call request to database
      const result = await saveScheduleCallRequest(
        user.id,
        user.name,
        user.email,
        {
          packageId: orderData.packageId || '',
          packageName: orderData.selectedPackage?.name || '',
          estimatedBudget: orderData.selectedPackage && orderData.selectedLocation
            ? (() => {
                const locationCost = orderData.selectedLocation.pricePerHour * (orderData.selectedPackage.duration || 8);
                const netPrice = orderData.selectedPackage.price + locationCost;
                const vatRate = currency === 'PLN' ? 23 : currency === 'EUR' ? 21 : 20;
                const vatAmount = netPrice * (vatRate / 100);
                return formatCurrency(netPrice + vatAmount);
              })()
            : formatCurrency(0),
          preferredStartDate: orderData.date || undefined,
          projectGoal: orderData.projectGoal || undefined,
          targetAudience: orderData.targetAudience || undefined
        },
        callData
      );

      if (result.success) {
        console.log('📞 Call request saved with ID:', result.requestId);
        
        // Calculate start and end times based on time slot
        const callDate = new Date(callData.preferredDate);
        if (callData.preferredTimeSlot === 'morning') {
          callDate.setHours(10, 0, 0);
        } else if (callData.preferredTimeSlot === 'afternoon') {
          callDate.setHours(14, 0, 0);
        } else {
          callDate.setHours(18, 0, 0);
        }
        
        const endDate = new Date(callDate);
        endDate.setMinutes(endDate.getMinutes() + 30);
        
        // Check if this is a reschedule or new schedule
        const isReschedule = orderData.introCall.status === 'SCHEDULING' && orderData.introCall.startAt;
        
        // Create activity log entry
        const activityLog = orderData.activityLog || [];
        const logEntry = isReschedule
          ? createIntroCallRescheduledLog(
              'draft', // Project ID will be set when order is created
              user.id,
              user.name,
              orderData.introCall.startAt!,
              callDate.toISOString(),
              callData.preferredTimeSlot || 'morning'
            )
          : createIntroCallScheduledLog(
              'draft',
              user.id,
              user.name,
              callDate.toISOString(),
              callData.preferredTimeSlot || 'morning',
              callData.callType || 'video'
            );
        
        // Update orderData with intro call info
        setOrderData({
          ...orderData,
          introCall: {
            status: 'SCHEDULED',
            meetingId: result.requestId,
            startAt: callDate.toISOString(),
            endAt: endDate.toISOString(),
            location: callData.callType || 'video',
            callData: callData,
            scheduledAt: new Date().toISOString(),
            previousStartAt: isReschedule ? orderData.introCall.startAt : undefined
          },
          activityLog: [...activityLog, logEntry]
        });
        
        toast.success(
          language === 'pl' ? '✓ Rozmowa została umówiona' : '✓ Call scheduled',
          {
            description: language === 'pl'
              ? 'Otrzymasz wkrótce email z potwierdzeniem'
              : 'You\'ll receive a confirmation email shortly'
          }
        );

        // Don't close modal immediately - let success screen show
        // Modal will close itself after user clicks "Done"
      }
    } catch (error) {
      console.error('Error scheduling call:', error);
      toast.error(
        language === 'pl' ? 'Błąd podczas umawiania rozmowy' : 'Error scheduling call',
        {
          description: language === 'pl'
            ? 'Spróbuj ponownie lub skontaktuj się z nami'
            : 'Please try again or contact us'
        }
      );
    }
  };

  const handleReschedule = () => {
    // Reset status to allow rescheduling
    setOrderData({
      ...orderData,
      introCall: {
        ...orderData.introCall,
        status: 'SCHEDULING',
      }
    });
    setShowScheduleCallModal(true);
  };

  // Helper function to prepare temporary order for payment modal
  const prepareTempOrderForPayment = (paymentMethod?: 'card' | 'invoice' | 'transfer' | 'order_now_pay_later') => {
    if (!orderData.selectedPackage) return null;
    
    const orderId = `o${Date.now()}`;
    const locationCost = orderData.selectedLocation 
      ? orderData.selectedLocation.pricePerHour * (orderData.selectedPackage.duration || 8)
      : 0;
    const netPrice = orderData.selectedPackage.price + locationCost;
    const vatRate = currency === 'PLN' ? 23 : currency === 'EUR' ? 21 : 20;
    const vatAmount = netPrice * (vatRate / 100);
    const totalPrice = netPrice + vatAmount;

    const tempOrder: Partial<Order> = {
      id: orderId,
      clientId: user.id,
      clientName: user.name,
      packageId: orderData.packageId!,
      packageName: orderData.selectedPackage.name,
      totalPrice: totalPrice,
      currency: currency,
      netPrice,
      vatAmount,
      vatRate,
      paymentStatus: 'PENDING',
      status: 'pending' as const,
      paymentMethod: paymentMethod // Store selected payment method
    };

    return tempOrder as Order;
  };

  const handleCancelCall = () => {
    if (!confirm(language === 'pl' 
      ? 'Czy na pewno chcesz anulować umówioną rozmowę?' 
      : 'Are you sure you want to cancel the scheduled call?')) {
      return;
    }

    // Create activity log entry
    const activityLog = orderData.activityLog || [];
    const logEntry = createIntroCallCanceledLog(
      'draft',
      user.id,
      user.name,
      orderData.introCall.startAt || new Date().toISOString()
    );

    setOrderData({
      ...orderData,
      introCall: {
        status: 'CANCELED',
        canceledAt: new Date().toISOString(),
        previousMeetingId: orderData.introCall.meetingId,
        previousStartAt: orderData.introCall.startAt
      },
      activityLog: [...activityLog, logEntry]
    });

    toast.success(
      language === 'pl' ? 'Rozmowa została anulowana' : 'Call canceled',
      {
        description: language === 'pl'
          ? 'Możesz umówić nowy termin w dowolnym momencie'
          : 'You can schedule a new time anytime'
      }
    );
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Progress bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        {/* Booking Timer - shows only when talents are booked */}
        <SessionTimerCards
          draftCreatedAt={draftCreatedAt}
          lastSavedAt={lastSavedAt}
          bookingDurationMinutes={30}
          hasBookings={!!orderData.talentBookings && orderData.talentBookings.length > 0}
          bookingsExpiresAt={orderData.bookingsExpiresAt}
        />
        
        {/* Consultant CTA Banner - always visible on every step */}
        <ConsultantCTABanner 
          onScheduleCall={handleScheduleCall}
          userId={user.id}
          draftId={sessionDraftId}
        />
        
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl text-gray-900">
            {stepTitles[currentStep]?.[language] || getStepLabel(currentStepIndex + 1, language)}
          </h2>
          <span className="text-sm text-gray-600">
            {currentStepIndex + 1} / {steps.length}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Content */}
      <div ref={contentRef} className="flex-1 overflow-y-auto px-6 py-8">
        {/* STEP: Brand (V2 Style - My Brands) */}
        {currentStep === 'brand' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div>
              <h3 className="text-xl text-gray-900 mb-3">
                {language === 'pl' ? 'Wybierz brand z Twojego profilu' : 'Select brand from your profile'}
              </h3>

              {/* "No specific brand" option - ALWAYS shown */}
              <button
                onClick={() => {
                  setOrderData({
                    ...orderData,
                    brandId: null
                  });
                }}
                className={`w-full mb-4 p-4 border-2 rounded-lg transition-all text-left flex items-center gap-3 ${
                  orderData.brandId === null
                    ? 'border-gray-400 bg-gray-50 ring-2 ring-gray-300'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-6 h-6 text-gray-500" />
                </div>
                <div className="flex-1">
                  <p className="text-gray-900 mb-1">
                    {language === 'pl' ? 'Brak konkretnego brandu' : 'No specific brand'}
                  </p>
                  <p className="text-xs text-gray-600">
                    {language === 'pl' 
                      ? 'Kontynuuj bez wyboru brandu - zdefiniujemy styl później'
                      : 'Continue without selecting a brand - we\'ll define the style later'}
                  </p>
                </div>
                {orderData.brandId === null && <Check className="w-5 h-5 text-gray-600 flex-shrink-0" />}
              </button>

              {user.profile?.myBrands && user.profile.myBrands.length > 0 ? (
                <>
                  <p className="text-sm text-gray-600 mb-4">
                    {language === 'pl'
                      ? 'Lub wybierz jeden z istniejących brandów:'
                      : 'Or select one of your existing brands:'}
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {user.profile.myBrands.map((brand) => {
                      const isSelected = orderData.brandId === brand.id;
                      return (
                        <button
                          key={brand.id}
                          onClick={() => {
                            setOrderData({
                              ...orderData,
                              brandId: brand.id
                            });
                          }}
                          className={`p-4 border-2 rounded-lg transition-all text-left ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-50'
                              : 'border-gray-200 hover:border-indigo-300'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            {brand.logoUrl ? (
                              <img
                                src={brand.logoUrl}
                                alt={brand.name}
                                className="w-12 h-12 object-contain rounded"
                              />
                            ) : (
                              <div className="w-12 h-12 bg-indigo-100 rounded flex items-center justify-center flex-shrink-0">
                                <span className="text-lg text-indigo-600">
                                  {brand.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-gray-900 mb-1">{brand.name}</p>
                              {brand.companyName && (
                                <p className="text-xs text-gray-600">{brand.companyName}</p>
                              )}
                              {brand.productsShortDesc && (
                                <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                                  {brand.productsShortDesc}
                                </p>
                              )}
                            </div>
                            {isSelected && <Check className="w-5 h-5 text-indigo-600 flex-shrink-0" />}
                          </div>
                        </button>
                      );
                    })}
                    
                    {/* Add New Brand Button */}
                    <button
                      onClick={() => setShowAddBrandModal(true)}
                      className="p-4 border-2 border-dashed border-gray-300 rounded-lg transition-all text-left hover:border-indigo-400 hover:bg-indigo-50/50 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-100 transition-colors">
                          <Plus className="w-6 h-6 text-gray-400 group-hover:text-indigo-600 transition-colors" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-gray-700 group-hover:text-indigo-600 transition-colors">
                            {language === 'pl' ? 'Dodaj nowy brand' : 'Add new brand'}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {language === 'pl' ? 'Stwórz profil dla nowego projektu' : 'Create profile for new project'}
                          </p>
                        </div>
                      </div>
                    </button>
                  </div>
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600">
                      {language === 'pl'
                        ? '💡 Jeśli wybierzesz brand z profilu, automatycznie użyjemy jego brandbooka i wytycznych.'
                        : '💡 If you select a brand from your profile, we\'ll automatically use its brandbook and guidelines.'}
                    </p>
                  </div>
                </>
              ) : (
                <div className="p-6 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Sparkles className="w-6 h-6 text-indigo-600" />
                    </div>
                    <p className="text-gray-900 mb-2">
                      {language === 'pl' 
                        ? 'Nie masz jeszcze żadnych brandów w profilu' 
                        : 'You don\'t have any brands in your profile yet'}
                    </p>
                    <p className="text-sm text-gray-600 mb-4">
                      {language === 'pl'
                        ? 'Możesz kontynuować bez brandu lub dodać brand w panelu "My Brands".'
                        : 'You can continue without a brand or add one in the "My Brands" panel.'}
                    </p>
                    <button
                      onClick={() => {
                        alert(language === 'pl' 
                          ? 'Przejdź do Settings → My Brands, aby dodać swój brand' 
                          : 'Go to Settings → My Brands to add your brand');
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      {language === 'pl' ? 'Dodaj brand w My Brands' : 'Add brand in My Brands'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP: Package (V2 Style - Apple cards) */}
        {currentStep === 'package' && (
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <h3 className="text-3xl text-gray-900 mb-3">
                {language === 'pl' ? 'Wybierz pakiet filmowy' : 'Choose your video package'}
              </h3>
              <p className="text-gray-600 mb-3">
                {language === 'pl' 
                  ? 'Albo skorzystaj z quizu, żeby znaleźć idealny pakiet dla Ciebie' 
                  : 'Or use the quiz to find the perfect package for you'}
              </p>
              
              <div className="flex flex-col items-center gap-4">
                {/* Active bookings indicator */}
                {orderData.talentBookings && orderData.talentBookings.length > 0 && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full text-sm text-blue-700">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                    {language === 'pl' 
                      ? `✓ ${orderData.talentBookings.length} talentów zabookowanych - timer aktywny` 
                      : `✓ ${orderData.talentBookings.length} talents booked - timer active`}
                  </div>
                )}
                <button
                  onClick={() => setShowQuiz(!showQuiz)}
                  className="px-6 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors"
                >
                  {showQuiz 
                    ? (language === 'pl' ? '← Wróć do pakietów' : '← Back to packages')
                    : (language === 'pl' ? '🎯 Pomóż mi wybrać (quiz)' : '🎯 Help me choose (quiz)')}
                </button>
              </div>
            </div>

            {showQuiz ? (
              <PackageQuiz
                onResult={(category) => {
                  const categoryPackages = packages.filter(p => getPackageCategory(p.id) === category);
                  if (categoryPackages.length > 0) {
                    setOrderData({
                      ...orderData,
                      packageId: categoryPackages[0].id,
                      selectedPackage: categoryPackages[0]
                    });
                  }
                  setShowQuiz(false);
                }}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {packages.map((pkg) => {
                  const isSelected = orderData.packageId === pkg.id;
                  
                  // Map package data to enhanced display data
                  const packageCategory = getPackageCategory(pkg.id);
                  const isBestseller = pkg.id === 'saas-explainer-90s';
                  const isPremium = packageCategory === 'enterprise';
                  const isExpress = pkg.duration < 1;
                  
                  // Cover images mapping
                  const coverImages: Record<string, string> = {
                    'saas-explainer-90s': 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800',
                    'saas-product-demo-2min': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
                    'saas-feature-announcement': 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800',
                    'saas-customer-testimonial': 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800',
                    'saas-social-starter': 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=800',
                    'saas-content-sprint': 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800',
                    'saas-brand-campaign': 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800',
                    'saas-event-recap': 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
                  };
                  
                  const coverImage = coverImages[pkg.id] || 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800';
                  
                  // Taglines mapping
                  const taglines: Record<string, string> = {
                    'saas-explainer-90s': language === 'pl' 
                      ? 'Twój produkt wyjaśniony lepiej niż jakikolwiek pitch deck.'
                      : 'Your product explained better than any pitch deck.',
                    'saas-product-demo-2min': language === 'pl'
                      ? 'Pokaż produkt w akcji. Zwiększ konwersję na demo.'
                      : 'Show your product in action. Increase demo conversions.',
                    'saas-feature-announcement': language === 'pl'
                      ? 'Wypuść feature z hukiem. Social-first approach.'
                      : 'Launch features with a bang. Social-first approach.',
                    'saas-customer-testimonial': language === 'pl'
                      ? 'Prawdziwi klienci, prawdziwe wyniki. Social proof działa.'
                      : 'Real customers, real results. Social proof works.',
                    'saas-social-starter': language === 'pl'
                      ? 'Pięć filmów w jeden dzień. Content na cały miesiąc.'
                      : 'Five videos in one day. A month of content.',
                    'saas-content-sprint': language === 'pl'
                      ? '10 filmów w tydzień. Zdominuj LinkedIn i Twitter.'
                      : '10 videos in one week. Dominate LinkedIn and Twitter.',
                    'saas-brand-campaign': language === 'pl'
                      ? 'Full-production brand story. Opowiedz historię firmy.'
                      : 'Full-production brand story. Tell your company story.',
                    'saas-event-recap': language === 'pl'
                      ? 'Webinar, event, or conference? Turn it into snackable content.'
                      : 'Webinar, event, or conference? Turn it into snackable content.',
                  };
                  
                  const tagline = taglines[pkg.id] || pkg.description;
                  
                  // Estimated duration mapping
                  const estimatedDurations: Record<string, string> = {
                    'saas-explainer-90s': language === 'pl' ? '7-10 dni' : '7-10 days',
                    'saas-product-demo-2min': language === 'pl' ? '3-5 dni' : '3-5 days',
                    'saas-feature-announcement': language === 'pl' ? '2-3 dni' : '2-3 days',
                    'saas-customer-testimonial': language === 'pl' ? '10-14 dni' : '10-14 days',
                    'saas-social-starter': language === 'pl' ? '5-7 dni' : '5-7 days',
                    'saas-content-sprint': language === 'pl' ? '7-10 dni' : '7-10 days',
                    'saas-brand-campaign': language === 'pl' ? '21-30 dni' : '21-30 days',
                    'saas-event-recap': language === 'pl' ? '3-5 dni' : '3-5 days',
                  };
                  
                  const estimatedDuration = estimatedDurations[pkg.id] || `${Math.ceil(pkg.duration * 7)}-${Math.ceil(pkg.duration * 10)} ${language === 'pl' ? 'dni' : 'days'}`;
                  
                  return (
                    <div
                      key={pkg.id}
                      className={`group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all border-2 ${
                        isSelected
                          ? 'border-indigo-600 ring-2 ring-indigo-300'
                          : 'border-gray-200 hover:border-indigo-300'
                      }`}
                    >
                      {/* Cover Image */}
                      <div className="relative aspect-video overflow-hidden">
                        <img 
                          src={coverImage} 
                          alt={pkg.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        
                        {/* Labels */}
                        <div className="absolute top-4 left-4 flex flex-col gap-2">
                          {isBestseller && (
                            <div className="px-3 py-1 bg-orange-500 text-white text-xs rounded-full flex items-center gap-1">
                              <Star className="w-3 h-3" />
                              {language === 'pl' ? 'Bestseller' : 'Bestseller'}
                            </div>
                          )}
                          {isPremium && (
                            <div className="px-3 py-1 bg-purple-600 text-white text-xs rounded-full flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              {language === 'pl' ? 'Premium' : 'Premium'}
                            </div>
                          )}
                          {isExpress && (
                            <div className="px-3 py-1 bg-green-500 text-white text-xs rounded-full flex items-center gap-1">
                              <Zap className="w-3 h-3" />
                              {language === 'pl' ? 'Express' : 'Express'}
                            </div>
                          )}
                        </div>

                        {/* Price overlay */}
                        <div className="absolute bottom-4 right-4">
                          <div className="px-4 py-2 bg-white/90 backdrop-blur rounded-lg">
                            <p className="text-xs text-gray-600">{language === 'pl' ? 'od' : 'from'}</p>
                            <p className="text-xl text-gray-900">{formatCurrency(pkg.price)}</p>
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-6">
                        <h3 className="text-xl text-gray-900 mb-2">{pkg.name}</h3>
                        <p className="text-sm text-indigo-600 mb-3 italic">{tagline}</p>
                        <p className="text-sm text-gray-600 mb-4">{pkg.description}</p>

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-3 mb-4">
                          <div className="flex items-center gap-2 text-sm text-gray-700">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-500">{language === 'pl' ? 'Produkcja' : 'Production'}</p>
                              <p className="text-xs">{estimatedDuration}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-700">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-500">{language === 'pl' ? 'Dni produkcji' : 'Production days'}</p>
                              <p className="text-xs">{pkg.duration} {language === 'pl' ? 'dni' : 'days'}</p>
                            </div>
                          </div>
                        </div>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {pkg.styles.slice(0, 3).map((tag) => (
                            <span key={tag} className="px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>

                        {/* Select button */}
                        <button
                          onClick={() => {
                            setOrderData({
                              ...orderData,
                              packageId: pkg.id,
                              selectedPackage: pkg
                            });
                          }}
                          className={`w-full px-4 py-3 rounded-lg transition-all flex items-center justify-center gap-2 ${
                            isSelected
                              ? 'bg-indigo-600 text-white shadow-lg'
                              : 'bg-gray-100 text-gray-700 hover:bg-indigo-50 hover:text-indigo-700'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-5 h-5" />
                              {language === 'pl' ? 'Wybrany' : 'Selected'}
                            </>
                          ) : (
                            <>
                              {language === 'pl' ? 'Wybierz pakiet' : 'Select package'}
                              <ChevronRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* STEP: Goal (V2 Style - Brief questions - VISUALIZED) */}
        {currentStep === 'goal' && (
          <GoalStepVisual
            language={language}
            orderData={orderData}
            onUpdate={(updates) => setOrderData({ ...orderData, ...updates })}
          />
        )}

        {/* STEP: Brief (NEW - Detailed Project Brief) */}
        {currentStep === 'brief' && (
          <ProjectBriefStep
            data={{
              projectGoal: orderData.projectGoal,
              targetAudience: orderData.targetAudience,
              keyMessages: orderData.briefKeyMessages,
              visualStyle: orderData.briefVisualStyle,
              formatDuration: orderData.briefFormatDuration,
              formatAspectRatio: orderData.briefFormatAspectRatio,
              formatResolution: orderData.briefFormatResolution,
              distributionChannels: orderData.briefDistributionChannels,
              clientNotes: orderData.briefClientNotes,
            }}
            onChange={(updates) => {
              setOrderData({
                ...orderData,
                projectGoal: updates.projectGoal ?? orderData.projectGoal,
                targetAudience: updates.targetAudience ?? orderData.targetAudience,
                briefKeyMessages: updates.keyMessages ?? orderData.briefKeyMessages,
                briefVisualStyle: updates.visualStyle ?? orderData.briefVisualStyle,
                briefFormatDuration: updates.formatDuration ?? orderData.briefFormatDuration,
                briefFormatAspectRatio: updates.formatAspectRatio ?? orderData.briefFormatAspectRatio,
                briefFormatResolution: updates.formatResolution ?? orderData.briefFormatResolution,
                briefDistributionChannels: updates.distributionChannels ?? orderData.briefDistributionChannels,
                briefClientNotes: updates.clientNotes ?? orderData.briefClientNotes,
              });
            }}
          />
        )}

        {/* OLD GOAL STEP - COMMENTED OUT */}
        {false && currentStep === 'goal' && (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Info box */}
            <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
              <h4 className="text-blue-900 mb-2">
                {language === 'pl' ? 'Nie masz jeszcze dopietego briefu?' : 'Don\'t have a complete brief yet?'}
              </h4>
              <p className="text-sm text-blue-800">
                {language === 'pl'
                  ? 'To normalne. Na tym etapie wystarczy ogólna wizja. Pomagamy zamienić to w konkretny scenariusz. Szczegóły dopracujemy razem.'
                  : 'That\'s normal. At this stage, a general vision is enough. We help turn it into a concrete scenario. We\'ll refine the details together.'}
              </p>
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Co chcesz osiągnąć tym filmem?' : 'What do you want to achieve with this video?'}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                {[
                  { id: 'trials', label: language === 'pl' ? 'Zwiększyć triale' : 'Increase trials' },
                  { id: 'demos', label: language === 'pl' ? 'Zwiększyć demo requests' : 'Increase demo requests' },
                  { id: 'feature', label: language === 'pl' ? 'Wytłumaczyć feature' : 'Explain feature' },
                  { id: 'trust', label: language === 'pl' ? 'Zbudowa�� trust' : 'Build trust' }
                ].map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => setOrderData({ ...orderData, projectGoal: goal.label })}
                    className={`p-3 border-2 rounded-lg transition-all text-left ${
                      orderData.projectGoal === goal.label
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    {goal.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={orderData.projectGoal}
                onChange={(e) => setOrderData({ ...orderData, projectGoal: e.target.value })}
                placeholder={language === 'pl' ? 'Lub wpisz własny cel...' : 'Or enter your own goal...'}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Kto ma oglądać ten film?' : 'Who should watch this video?'}
              </label>
              <textarea
                value={orderData.targetAudience}
                onChange={(e) => setOrderData({ ...orderData, targetAudience: e.target.value })}
                placeholder={language === 'pl' ? 'np. Founderzy SaaS, CTO, marketing managerowie...' : 'e.g. SaaS founders, CTOs, marketing managers...'}
                rows={3}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Nazwa produktu' : 'Product name'}
              </label>
              <input
                type="text"
                value={orderData.productName}
                onChange={(e) => setOrderData({ ...orderData, productName: e.target.value })}
                placeholder={language === 'pl' ? 'np. SuperApp' : 'e.g. SuperApp'}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Opis produktu' : 'Product description'}
              </label>
              <textarea
                value={orderData.productDescription}
                onChange={(e) => setOrderData({ ...orderData, productDescription: e.target.value })}
                placeholder={language === 'pl' ? 'np. SuperApp to narzędzie do zarządzania projektami...' : 'e.g. SuperApp is a project management tool...'}
                rows={3}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Strona internetowa firmy' : 'Company website'}
              </label>
              <input
                type="text"
                value={orderData.companyWebsite}
                onChange={(e) => setOrderData({ ...orderData, companyWebsite: e.target.value })}
                placeholder={language === 'pl' ? 'np. https://superapp.com' : 'e.g. https://superapp.com'}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Cele biznesowe' : 'Business goals'}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                {[
                  { id: 'increaseRevenue', label: language === 'pl' ? 'Zwiększyć przychody' : 'Increase revenue' },
                  { id: 'improveCustomerSatisfaction', label: language === 'pl' ? 'Poprawić zadowolenie klientów' : 'Improve customer satisfaction' },
                  { id: 'expandMarket', label: language === 'pl' ? 'Rozwinąć rynek' : 'Expand market' },
                  { id: 'increaseBrandAwareness', label: language === 'pl' ? 'Zwiększyć świadomość marki' : 'Increase brand awareness' }
                ].map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => {
                      const newGoals = orderData.businessGoals.includes(goal.label)
                        ? orderData.businessGoals.filter(g => g !== goal.label)
                        : [...orderData.businessGoals, goal.label];
                      setOrderData({ ...orderData, businessGoals: newGoals });
                    }}
                    className={`p-3 border-2 rounded-lg transition-all text-left ${
                      orderData.businessGoals.includes(goal.label)
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    {goal.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={orderData.businessGoalsOther}
                onChange={(e) => setOrderData({ ...orderData, businessGoalsOther: e.target.value })}
                placeholder={language === 'pl' ? 'Lub wpisz własny cel...' : 'Or enter your own goal...'}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Typ odbiorców' : 'Target audience type'}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                {[
                  { id: 'developers', label: language === 'pl' ? 'Deweloperzy' : 'Developers' },
                  { id: 'managers', label: language === 'pl' ? 'Menedżerowie' : 'Managers' },
                  { id: 'investors', label: language === 'pl' ? 'Inwestorzy' : 'Investors' },
                  { id: 'partners', label: language === 'pl' ? 'Partnerzy' : 'Partners' }
                ].map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => {
                      const newGoals = orderData.targetAudienceType.includes(goal.label)
                        ? orderData.targetAudienceType.filter(g => g !== goal.label)
                        : [...orderData.targetAudienceType, goal.label];
                      setOrderData({ ...orderData, targetAudienceType: newGoals });
                    }}
                    className={`p-3 border-2 rounded-lg transition-all text-left ${
                      orderData.targetAudienceType.includes(goal.label)
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    {goal.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={orderData.targetAudienceOther}
                onChange={(e) => setOrderData({ ...orderData, targetAudienceOther: e.target.value })}
                placeholder={language === 'pl' ? 'Lub wpisz własny cel...' : 'Or enter your own goal...'}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Płeć' : 'Gender'}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                {[
                  { id: 'male', label: language === 'pl' ? 'Mężczyźni' : 'Men' },
                  { id: 'female', label: language === 'pl' ? 'Kobiety' : 'Women' },
                  { id: 'nonBinary', label: language === 'pl' ? 'Inne' : 'Non-binary' }
                ].map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => {
                      const newGoals = orderData.gender.includes(goal.label)
                        ? orderData.gender.filter(g => g !== goal.label)
                        : [...orderData.gender, goal.label];
                      setOrderData({ ...orderData, gender: newGoals });
                    }}
                    className={`p-3 border-2 rounded-lg transition-all text-left ${
                      orderData.gender.includes(goal.label)
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    {goal.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={orderData.genderOther}
                onChange={(e) => setOrderData({ ...orderData, genderOther: e.target.value })}
                placeholder={language === 'pl' ? 'Lub wpisz własny cel...' : 'Or enter your own goal...'}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Wiek' : 'Age'}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                {[
                  { id: '18-24', label: '18-24' },
                  { id: '25-34', label: '25-34' },
                  { id: '35-44', label: '35-44' },
                  { id: '45-54', label: '45-54' },
                  { id: '55+', label: '55+' }
                ].map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => {
                      const newGoals = orderData.age.includes(goal.label)
                        ? orderData.age.filter(g => g !== goal.label)
                        : [...orderData.age, goal.label];
                      setOrderData({ ...orderData, age: newGoals });
                    }}
                    className={`p-3 border-2 rounded-lg transition-all text-left ${
                      orderData.age.includes(goal.label)
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    {goal.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Typ wiadomości' : 'Message type'}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                {[
                  { id: 'informative', label: language === 'pl' ? 'Informacyjny' : 'Informative' },
                  { id: 'persuasive', label: language === 'pl' ? 'Perswazyjny' : 'Persuasive' },
                  { id: 'entertaining', label: language === 'pl' ? 'Rozrywkowy' : 'Entertaining' },
                  { id: 'educational', label: language === 'pl' ? 'Edukacyjny' : 'Educational' }
                ].map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => setOrderData({ ...orderData, messageType: goal.label })}
                    className={`p-3 border-2 rounded-lg transition-all text-left ${
                      orderData.messageType === goal.label
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    {goal.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={orderData.messageTypeOther}
                onChange={(e) => setOrderData({ ...orderData, messageTypeOther: e.target.value })}
                placeholder={language === 'pl' ? 'Lub wpisz własny cel...' : 'Or enter your own goal...'}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Atmosfera' : 'Atmosphere'}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                {[
                  { id: 'professional', label: language === 'pl' ? 'Profesjonalny' : 'Professional' },
                  { id: 'casual', label: language === 'pl' ? 'Kasualny' : 'Casual' },
                  { id: 'modern', label: language === 'pl' ? 'Moderny' : 'Modern' },
                  { id: 'classic', label: language === 'pl' ? 'Klasyczny' : 'Classic' }
                ].map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => {
                      const newGoals = orderData.atmosphere.includes(goal.label)
                        ? orderData.atmosphere.filter(g => g !== goal.label)
                        : [...orderData.atmosphere, goal.label];
                      setOrderData({ ...orderData, atmosphere: newGoals });
                    }}
                    className={`p-3 border-2 rounded-lg transition-all text-left ${
                      orderData.atmosphere.includes(goal.label)
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    {goal.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={orderData.atmosphereOther}
                onChange={(e) => setOrderData({ ...orderData, atmosphereOther: e.target.value })}
                placeholder={language === 'pl' ? 'Lub wpisz własny cel...' : 'Or enter your own goal...'}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Dystrybucja' : 'Distribution'}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                {[
                  { id: 'email', label: language === 'pl' ? 'E-mail' : 'Email' },
                  { id: 'socialMedia', label: language === 'pl' ? 'Media społecznościowe' : 'Social media' },
                  { id: 'website', label: language === 'pl' ? 'Strona internetowa' : 'Website' },
                  { id: 'events', label: language === 'pl' ? 'Wydarzenia' : 'Events' }
                ].map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => setOrderData({ ...orderData, distribution: goal.label })}
                    className={`p-3 border-2 rounded-lg transition-all text-left ${
                      orderData.distribution === goal.label
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    {goal.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={orderData.distributionOther}
                onChange={(e) => setOrderData({ ...orderData, distributionOther: e.target.value })}
                placeholder={language === 'pl' ? 'Lub wpisz własny cel...' : 'Or enter your own goal...'}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Platformy' : 'Platforms'}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                {[
                  { id: 'linkedin', label: 'LinkedIn' },
                  { id: 'twitter', label: 'Twitter' },
                  { id: 'facebook', label: 'Facebook' },
                  { id: 'instagram', label: 'Instagram' },
                  { id: 'youtube', label: 'YouTube' }
                ].map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => {
                      const newGoals = orderData.platforms.includes(goal.label)
                        ? orderData.platforms.filter(g => g !== goal.label)
                        : [...orderData.platforms, goal.label];
                      setOrderData({ ...orderData, platforms: newGoals });
                    }}
                    className={`p-3 border-2 rounded-lg transition-all text-left ${
                      orderData.platforms.includes(goal.label)
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    {goal.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={orderData.platformsOther}
                onChange={(e) => setOrderData({ ...orderData, platformsOther: e.target.value })}
                placeholder={language === 'pl' ? 'Lub wpisz własny cel...' : 'Or enter your own goal...'}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-lg text-gray-900 mb-2">
                {language === 'pl' ? 'Bezpośrednie podejście' : 'Direct outreach'}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                {[
                  { id: 'emailCampaigns', label: language === 'pl' ? 'Kampanie e-mailowe' : 'Email campaigns' },
                  { id: 'webinars', label: language === 'pl' ? 'Webinary' : 'Webinars' },
                  { id: 'liveEvents', label: language === 'pl' ? 'Wydarzenia na żywo' : 'Live events' },
                  { id: 'coldCalls', label: language === 'pl' ? 'Zimne połączenia' : 'Cold calls' }
                ].map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => {
                      const newGoals = orderData.directOutreach.includes(goal.label)
                        ? orderData.directOutreach.filter(g => g !== goal.label)
                        : [...orderData.directOutreach, goal.label];
                      setOrderData({ ...orderData, directOutreach: newGoals });
                    }}
                    className={`p-3 border-2 rounded-lg transition-all text-left ${
                      orderData.directOutreach.includes(goal.label)
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    {goal.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={orderData.directOutreachOther}
                onChange={(e) => setOrderData({ ...orderData, directOutreachOther: e.target.value })}
                placeholder={language === 'pl' ? 'Lub wpisz własny cel...' : 'Or enter your own goal...'}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>
        )} 
        {/* END OLD GOAL STEP */}

        {/* STEP: Production Plan (V1) */}
        {currentStep === 'productionplan' && orderData.selectedPackage && (
          <ProductionPlanStep
            selectedPackage={
              mockPackages.find(p => p.id === orderData.selectedPackage?.id) ||
              {
                id: orderData.selectedPackage.id,
                name: orderData.selectedPackage.name,
                price: orderData.selectedPackage.price,
                description: orderData.selectedPackage.description,
                duration: orderData.selectedPackage.duration || 8,
                type: 'video',
                deliverables: orderData.selectedPackage.whatYouGet || [],
                styles: [],
                vibes: [],
                defaultLocationIds: [],
                defaultTasks: []
              }
            }
            startDate={orderData.date || undefined}
          />
        )}

        {/* STEP: Style (V2 - Visual Style Configurator from Wizard V2) */}
        {currentStep === 'style' && (
          <div className="max-w-5xl mx-auto">
            <VisualStyleConfigurator
              value={orderData.visualStyle}
              onChange={(visualStyle) => setOrderData({ ...orderData, visualStyle })}
            />
          </div>
        )}

        {/* STEP: Visual Style (V1) */}
        {currentStep === 'visualstyle' && (
          <VisualStyleSelection
            package={
              mockPackages.find(p => p.id === orderData.selectedPackage?.id) ||
              {
                id: orderData.selectedPackage?.id || 'default',
                name: orderData.selectedPackage?.name || 'Default Package',
                price: orderData.selectedPackage?.price || 0,
                description: orderData.selectedPackage?.description || '',
                duration: orderData.selectedPackage?.duration || 8,
                type: 'video',
                deliverables: orderData.selectedPackage?.whatYouGet || [],
                styles: [],
                vibes: [],
                defaultLocationIds: [],
                defaultTasks: []
              }
            }
            visualStyles={orderData.visualStyles}
            paceStyles={orderData.paceStyles}
            formatStyles={orderData.formatStyles}
            onToggleVisualStyle={(style) => {
              const newStyles = orderData.visualStyles.includes(style)
                ? orderData.visualStyles.filter(s => s !== style)
                : [...orderData.visualStyles, style];
              setOrderData({ ...orderData, visualStyles: newStyles });
            }}
            onTogglePaceStyle={(style) => {
              const newStyles = orderData.paceStyles.includes(style)
                ? orderData.paceStyles.filter(s => s !== style)
                : [...orderData.paceStyles, style];
              setOrderData({ ...orderData, paceStyles: newStyles });
            }}
            onToggleFormatStyle={(style) => {
              const newStyles = orderData.formatStyles.includes(style)
                ? orderData.formatStyles.filter(s => s !== style)
                : [...orderData.formatStyles, style];
              setOrderData({ ...orderData, formatStyles: newStyles });
            }}
          />
        )}

        {/* STEP: References (V1) */}
        {currentStep === 'references' && (
          <ReferenceCollection
            references={orderData.references}
            onAddReference={(reference) => setOrderData({ ...orderData, references: [...orderData.references, reference] })}
            onRemoveReference={(id) => setOrderData({ ...orderData, references: orderData.references.filter(r => r.id !== id) })}
          />
        )}

        {/* STEP: DateTime (V1) */}
        {currentStep === 'datetime' && (
          <DateTimeSelection
            selectedDateType={orderData.dateType}
            selectedDate={orderData.date}
            selectedTimeSlot={orderData.timeSlot}
            onSelectDateType={(type) => setOrderData({ ...orderData, dateType: type })}
            onSelectDate={(date) => {
              // Auto-set timeSlot to 'morning' for projectStart and deliveryDeadline
              // (they don't require timeSlot selection, but we need a default for timeline calculation)
              const autoTimeSlot = (orderData.dateType === 'projectStart' || orderData.dateType === 'deliveryDeadline')
                ? 'morning'
                : orderData.timeSlot;
              setOrderData({ ...orderData, date, timeSlot: autoTimeSlot });
            }}
            onSelectTimeSlot={(slot) => setOrderData({ ...orderData, timeSlot: slot })}
            exactStartTime={orderData.exactStartTime}
            exactEndTime={orderData.exactEndTime}
            onSetExactTime={(start, end) => setOrderData({ ...orderData, exactStartTime: start, exactEndTime: end })}
            selectedPackage={
              mockPackages.find(p => p.id === orderData.selectedPackage?.id) ||
              {
                id: orderData.selectedPackage?.id || 'default',
                name: orderData.selectedPackage?.name || 'Default Package',
                price: orderData.selectedPackage?.price || 0,
                description: orderData.selectedPackage?.description || '',
                duration: orderData.selectedPackage?.duration || 8,
                type: 'video',
                deliverables: orderData.selectedPackage?.whatYouGet || [],
                styles: [],
                vibes: [],
                defaultLocationIds: [],
                defaultTasks: []
              }
            }
            projectStartDate={orderData.dateType === 'projectStart' ? orderData.date : null}
            shootDayDate={orderData.dateType === 'shootDay' ? orderData.date : null}
          />
        )}

        {/* STEP: Timeline (V1) */}
        {currentStep === 'timeline' && orderData.selectedPackage && (
          <TimelineEstimationStep
            selectedPackage={
              packages.find(p => p.id === orderData.selectedPackage?.id) ||
              orderData.selectedPackage
            }
            selectedLocation={orderData.selectedLocation}
            talents={mockTalents}
            dateType={orderData.dateType}
            selectedDate={orderData.date}
            timeSlot={orderData.timeSlot}
            onTimelineCalculated={(schedule) => {
              // Only update if schedule is different to prevent infinite loop
              if (!orderData.estimatedSchedule || 
                  orderData.estimatedSchedule.deliveryDate !== schedule.deliveryDate ||
                  orderData.estimatedSchedule.totalDays !== schedule.totalDays) {
                
                // Check if there are warnings -> RUSH_REQUIRED
                const hasWarnings = schedule.warnings && schedule.warnings.length > 0;
                const newTimelineStatus: 'OK' | 'RUSH_REQUIRED' = hasWarnings ? 'RUSH_REQUIRED' : 'OK';
                
                // Reset decision when schedule changes
                setOrderData({ 
                  ...orderData, 
                  estimatedSchedule: schedule,
                  timelineStatus: newTimelineStatus,
                  timelineDecision: 'NONE', // Reset decision
                  isRushProject: false,
                  rushReason: ''
                });
              }
            }}
            onGoBackToDateSelection={() => {
              // Go back to datetime step
              setCurrentStep('datetime');
            }}
            onSubmitAsRush={() => {
              // Mark project as rush
              const rushReason = orderData.estimatedSchedule?.warnings?.map(w => w.message).join('; ') || 'Zbyt krótki termin realizacji';
              
              setOrderData({
                ...orderData,
                timelineStatus: 'RUSH_REQUIRED',
                timelineDecision: 'MARKED_AS_RUSH',
                isRushProject: true,
                rushReason
              });
            }}
          />
        )}

        {/* STEP: Location (V2) */}
        {currentStep === 'location' && (
          <LocationSelectionV2
            locations={availableLocations}
            selectedLocationId={orderData.locationId}
            locationPreference={orderData.locationPreference}
            date={orderData.date || new Date().toISOString().split('T')[0]}
            timeSlot={orderData.timeSlot || 'morning'}
            packageType={orderData.selectedPackage?.type === 'photo' ? 'photo' : 'video'}
            user={user}
            onSelect={(location) => setOrderData({ ...orderData, locationId: location.id, selectedLocation: location, locationPreference: null })}
            onRequestProposals={(details) => {
              console.log('Client requested location proposals:', details);
              setOrderData({ 
                ...orderData, 
                locationPreference: 'request_proposals',
                locationProposalDetails: details,
                locationId: null,
                selectedLocation: null
              });
              toast.success('✅ Prośba zapisana', {
                description: 'Zostanie wysłana po złożeniu zamówienia. Twój opiekun zaproponuje 3 najlepsze lokacje w ciągu 24h.'
              });
            }}
            onTrustProducer={() => {
              console.log('Client trusts producer to choose location');
              setOrderData({ 
                ...orderData, 
                locationPreference: 'trust_producer',
                locationId: null,
                selectedLocation: null
              });
              toast.success('✅ Wybór zapisany', {
                description: 'Zostanie potwierdzony po złożeniu zamówienia. Opiekun dobierze lokację i poprosi Cię o zatwierdzenie.'
              });
            }}
            onAddClientLocation={(newLocation) => {
              console.log('Client added location:', newLocation);
              // Create complete location object
              const newLoc = {
                ...newLocation,
                id: newLocation.id || `client-${Date.now()}`,
                lat: 51.1079,
                lng: 17.0385,
                pricePerHour: 0,
                capacity: 10,
                amenities: ['Private', 'Client location'],
                images: newLocation.images || [], // Use provided images or empty array
                availability: []
              } as Location;
              
              // Add to available locations state
              setAvailableLocations(prev => [...prev, newLoc]);
              
              // Auto-select the new location
              setOrderData({ 
                ...orderData, 
                locationId: newLoc.id,
                selectedLocation: newLoc,
                locationPreference: 'client_location'
              });
              
              toast.success('✅ Lokacja dodana i wybrana', {
                description: 'Twoja lokacja została zapisana. Opiekun skontaktuje się w sprawie szczegółów.'
              });
            }}
          />
        )}

        {/* STEP: Functionality (V1) */}
        {currentStep === 'functionality' && (
          <FunctionalitySelection
            selectedFunctionality={orderData.functionality}
            notes={orderData.notes}
            onToggleFunctionality={(func) => {
              const newFuncs = orderData.functionality.includes(func)
                ? orderData.functionality.filter(f => f !== func)
                : [...orderData.functionality, func];
              setOrderData({ ...orderData, functionality: newFuncs });
            }}
            onNotesChange={(notes) => setOrderData({ ...orderData, notes })}
          />
        )}

        {/* STEP: Summary (V1) */}
        {currentStep === 'summary' && orderData.selectedPackage && (() => {
          // Show missing info questions if present
          if (orderData.missingFields && orderData.missingFields.length > 0 && !showMissingInfo) {
            return (
              <div className="space-y-6">
                <div className="p-4 bg-yellow-50 rounded border border-yellow-200">
                  <p className="text-sm text-yellow-800">Potrzebujemy kilku dodatkowych informacji, aby finalnie sprawdzić dostępność i zaplanować projekt.</p>
                  <div className="mt-3">
                    <button className="px-3 py-1 bg-yellow-600 text-white rounded" onClick={() => setShowMissingInfo(true)}>Uzupełnij brakujące informacje</button>
                  </div>
                </div>

                <div>
                  <OrderSummary
                    orderData={{
                      selectedBrand: user.profile?.myBrands?.find(b => b.id === orderData.brandId) || null,
                      packageId: orderData.packageId,
                      selectedPackage: mockPackages.find(p => p.id === orderData.packageId) || orderData.selectedPackage,
                      compiledSnapshotId: orderData.compiledSnapshotId,
                      compiledPlanSnapshot: orderData.compiledPlanSnapshot || undefined,
                      selectedStyle: orderData.selectedStyle,
                      date: orderData.date,
                      timeSlot: orderData.timeSlot,
                      selectedLocation: orderData.selectedLocation,
                      functionality: orderData.functionality,
                      notes: orderData.notes,
                      estimatedSchedule: orderData.estimatedSchedule,
                      isRushProject: orderData.isRushProject,
                      rushReason: orderData.rushReason
                    }}
                    talents={mockTalents}
                  />
                </div>
              </div>
            );
          }
          // Find full package data from mockPackages to get defaultTasks
          const fullPackage = mockPackages.find(p => p.id === orderData.packageId);
          
          return (
            <div className="space-y-6">
              <OrderSummary
                orderData={{
                  selectedBrand: user.profile?.myBrands?.find(b => b.id === orderData.brandId) || null,
                  packageId: orderData.packageId,
                  selectedPackage: fullPackage || {
                    id: orderData.selectedPackage.id,
                    name: orderData.selectedPackage.name,
                    price: orderData.selectedPackage.price,
                    description: orderData.selectedPackage.description,
                    duration: orderData.selectedPackage.duration || 8,
                    defaultTasks: orderData.selectedPackage.defaultTasks || []
                  },
                  compiledSnapshotId: orderData.compiledSnapshotId,
                  compiledPlanSnapshot: orderData.compiledPlanSnapshot || undefined,
                selectedStyle: orderData.selectedStyle,
                selectedVibe: orderData.selectedVibe,
                visualStyles: orderData.visualStyles,
                references: orderData.references,
                dateType: orderData.dateType,
                date: orderData.date,
                timeSlot: orderData.timeSlot,
                preferredStartDate: orderData.preferredStartDate,
                estimatedSchedule: orderData.estimatedSchedule,
                locationId: orderData.locationId,
                selectedLocation: orderData.selectedLocation,
                functionality: orderData.functionality,
                notes: orderData.notes,
                isRushProject: orderData.isRushProject,
                rushReason: orderData.rushReason
              }}
              talents={mockTalents}
            />

            {/* Additional notes (editable before final decision) */}
            <div className="max-w-4xl mx-auto">
              <label className="block text-sm text-gray-700 mb-2">
                {language === 'pl' ? 'Dodatkowe uwagi (opcjonalnie)' : 'Additional notes (optional)'}
              </label>
              <textarea
                value={orderData.notes}
                onChange={(e) => setOrderData({ ...orderData, notes: e.target.value })}
                rows={4}
                placeholder={language === 'pl' 
                  ? 'Jakieś dodatkowe informacje, które chcesz nam przekazać...'
                  : 'Any additional information you want to share...'}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none"
              />
            </div>

            {/* TWO CTAs - Schedule call OR Continue to order */}
            {orderData.introCall.status === 'SCHEDULED' && orderData.introCall.startAt ? (
              <CallScheduledConfirmation
                startAt={orderData.introCall.startAt}
                location={orderData.introCall.location}
                onReschedule={handleReschedule}
                onCancel={handleCancelCall}
                onPlaceOrder={handleNext}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
                {/* Schedule call */}
                <button
                onClick={handleScheduleCall}
                className="p-6 border-3 border-blue-600 rounded-xl hover:bg-blue-50 transition-all text-left"
              >
                <div className="flex items-center gap-3 mb-3">
                  <MessageCircle className="w-6 h-6 text-blue-600" />
                  <h4 className="text-xl text-blue-900">
                    {language === 'pl' ? 'Umów rozmowę' : 'Schedule a call'}
                  </h4>
                </div>
                <p className="text-sm text-gray-700 mb-3">
                  {language === 'pl'
                    ? 'Jeśli wolisz najpierw porozmawiać i upewnić się, że to właściwy kierunek – zostaw projekt w tym kształcie i umów call z producentem.'
                    : 'If you prefer to talk first and make sure it\'s the right direction – save the project as is and schedule a call with a producer.'}
                </p>
                <p className="text-xs text-gray-600">
                  {language === 'pl' ? '✓ To wciąż nie jest zobowiązanie do zakupu' : '✓ This is still not a purchase commitment'}
                </p>
              </button>

              {/* Continue to order */}
              <button
                onClick={handleNext}
                className="p-6 bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-all text-left"
              >
                <div className="flex items-center gap-3 mb-3">
                  <Check className="w-6 h-6 text-white" />
                  <h4 className="text-xl text-white">
                    {language === 'pl' ? 'Kontynuuj zamówienie' : 'Continue to order'}
                  </h4>
                </div>
                <p className="text-sm text-indigo-100 mb-3">
                  {language === 'pl'
                    ? 'Przejdź dalej do weryfikacji zespołu i finalizacji zamówienia.'
                    : 'Continue to team verification and order finalization.'}
                </p>
                <p className="text-xs text-indigo-200">
                  {language === 'pl' ? '✓ Rozpoczniemy w ciągu 48h' : '✓ We\'ll start within 48h'}
                </p>
              </button>
              </div>
            )}
          </div>
          );
        })()}

        {/* STEP: Team & Tasks */}
        {currentStep === 'teamtasks' && orderData.selectedPackage && (() => {
          // Generate tasks for preview
          const matchingPackage = mockPackages.find(p => p.id === orderData.packageId);
          const previewTasks = matchingPackage?.defaultTasks && orderData.date
            ? generateTasksFromPackageDefaults(
                matchingPackage.defaultTasks,
                orderData.date,
                orderData.timeSlot || 'morning',
                orderData.locationId || 'tbd', // Use 'tbd' if no location selected yet
                'preview'
              )
            : [];

          const previewOrder: Partial<Order> = {
            tasks: previewTasks,
            isRush: orderData.isRushProject,
            status: 'draft'
          };

          return (
            <TeamTasksStep
              order={previewOrder}
              user={user}
              onRequestChange={(request) => {
                // In production, send to admin/producer
                console.log('Change request:', request);
                alert('Prośba o zmianę została wysłana do producenta. Skontaktujemy się z Tobą wkrótce.');
              }}
              onOpenChat={() => {
                // Open chat for this order with PM
                console.log('Opening chat for order:', previewOrder.id);
                
                // Check if order has a PM assigned
                if (previewOrder.productionManagerId) {
                  // Open chat using ChatContext
                  openChatForOrder(previewOrder.id);
                  toast.success('💬 Otwarto chat z producentem', {
                    description: `Możesz teraz rozmawiać z ${previewOrder.productionManagerName || 'producentem'}.`
                  });
                } else {
                  toast.warning('⚠️ Producent jeszcze nie przypisany', {
                    description: 'Producent zostanie przypisany automatycznie po ukończeniu konfiguracji zamówienia.'
                  });
                }
              }}
            />
          );
        })()}

        {/* STEP: Payment */}
        {currentStep === 'payment' && orderData.selectedPackage && (
          <PaymentStep
            totalAmount={(() => {
              const locationCost = orderData.selectedLocation 
                ? orderData.selectedLocation.pricePerHour * (orderData.selectedPackage.duration || 8)
                : 0;
              const netPrice = orderData.selectedPackage.price + locationCost;
              const vatRate = currency === 'PLN' ? 23 : currency === 'EUR' ? 21 : 20;
              const vatAmount = netPrice * (vatRate / 100);
              return netPrice + vatAmount;
            })()}
            packageName={orderData.selectedPackage.name}
            language={language}
            onPaymentComplete={(method) => {
              // Open PaymentModal when user clicks "Proceed to Payment" in PaymentStep
              const tempOrder = prepareTempOrderForPayment(method);
              if (tempOrder) {
                setTempOrderForPayment(tempOrder);
                setShowPaymentModal(true);
              }
            }}
            agreementAccepted={agreementAccepted}
            onAgreementChange={setAgreementAccepted}
          />
        )}
      </div>

      {/* Footer navigation */}
      <div className="bg-white border-t border-gray-200 px-6 py-4 flex items-center justify-between">
        <button
          onClick={currentStepIndex === 0 ? onClose : handleBack}
          className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          {currentStepIndex === 0 ? (
            <>
              <X className="w-5 h-5" />
              {language === 'pl' ? 'Anuluj' : 'Cancel'}
            </>
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" />
              {language === 'pl' ? 'Wstecz' : 'Back'}
            </>
          )}
        </button>

        {/* Hide footer button on payment and summary steps - they have their own buttons */}
        {currentStep !== 'payment' && currentStep !== 'summary' && (
          <div className="flex flex-col gap-3">
            {/* Inline Warning for location step when no location selected */}
            {currentStep === 'location' && !orderData.locationId && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm text-amber-900">
                      <strong>Lokacja nie jest potwierdzona.</strong> Opiekun produkcji wróci do Ciebie z propozycjami. 
                      To może wpłynąć na termin i ostateczne koszty.
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              {!canProceed() && (
                <span className="flex items-center gap-2 text-sm text-amber-600 mr-4">
                  <AlertCircle className="w-4 h-4" />
                  {language === 'pl' ? 'Uzupełnij wymagane pola' : 'Complete required fields'}
                </span>
              )}
              
              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
                  canProceed()
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {language === 'pl' ? 'Dalej' : 'Next'}
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Schedule Call Modal */}
      <ScheduleCallModal
        isOpen={showScheduleCallModal}
        onClose={() => setShowScheduleCallModal(false)}
        onSubmit={handleScheduleCallSubmit}
        projectSummary={{
          packageName: orderData.selectedPackage?.name || '',
          estimatedBudget: orderData.selectedPackage && orderData.selectedLocation
            ? (() => {
                const locationCost = orderData.selectedLocation.pricePerHour * (orderData.selectedPackage.duration || 8);
                const netPrice = orderData.selectedPackage.price + locationCost;
                const vatRate = currency === 'PLN' ? 23 : currency === 'EUR' ? 21 : 20;
                const vatAmount = netPrice * (vatRate / 100);
                return formatCurrency(netPrice + vatAmount);
              })()
            : formatCurrency(0),
          preferredStartDate: orderData.date ? new Date(orderData.date).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }) : undefined
        }}
        isReschedule={orderData.introCall?.status === 'SCHEDULING'}
        initialData={orderData.introCall?.callData}
      />

      {/* Payment Modal */}
      {tempOrderForPayment && (
        <PaymentModal
          isOpen={showPaymentModal}
          order={tempOrderForPayment}
          onClose={() => {
            setShowPaymentModal(false);
            setTempOrderForPayment(null);
            // Go back to previous step if user closes modal without paying
            handleBack();
          }}
          onPaymentComplete={(orderId, paymentMethod) => {
            // Call the original handleComplete with payment method
            // This will create the order and call onComplete which opens OrderDetailView
            handleComplete(paymentMethod);
            setShowPaymentModal(false);
            setTempOrderForPayment(null);
          }}
        />
      )}

      {/* Add Brand Modal */}
      <AddBrandModal
        isOpen={showAddBrandModal}
        onClose={() => setShowAddBrandModal(false)}
        onSave={handleAddBrand}
        language={language}
      />
    </div>
  );
}