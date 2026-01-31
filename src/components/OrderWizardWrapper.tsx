import { X } from 'lucide-react';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useUser } from '../contexts/UserContext';
import { OrderWizardV3 } from './OrderWizardV3';
import { PackageCardData } from '../types/PackageCardData';
import { ExitWarningModal } from './order-wizard/ExitWarningModal';
import { DraftManagerModal } from './order-wizard/DraftManagerModal';
import { SessionTimerCards } from './order-wizard/SessionTimerCards';
import { ContactHistoryModal } from './admin/ContactHistoryModal';
import { useAutoSave } from '../hooks/useAutoSave';
import { useExitWarning } from '../hooks/useExitWarning';
import { getMostRecentDraft, deleteDraft } from '../utils/orderDraftManager';
import { stepNumberToName, WizardStepV3 } from '../utils/wizardStepMapping';
import { toast } from 'sonner';

// Import types from App.tsx using relative path
type User = any; // TODO: Import proper User type
type Order = any; // TODO: Import proper Order type

type OrderWizardWrapperProps = {
  user: User;
  onClose: () => void;
  onComplete: (order: Order) => void;
  preselectedPackageId?: string;
  preselectedPackageData?: PackageCardData;
};

export function OrderWizardWrapper({ 
  user, 
  onClose, 
  onComplete, 
  preselectedPackageId, 
  preselectedPackageData 
}: OrderWizardWrapperProps) {
  // Draft recovery state
  const [recoveredDraft, setRecoveredDraft] = useState<{
    draftId: string;
    wizardState: any;
    currentStepName: WizardStepV3;
    currentStep: number;
    createdAt?: string;
    lastSavedAt?: string;
  } | undefined>(undefined);
  const [isDraftLoaded, setIsDraftLoaded] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isDraftManagerOpen, setIsDraftManagerOpen] = useState(false);

  // State for wizard - will be initialized from draft or preselected data
  const [wizardState, setWizardState] = useState<any>({});
  
  // NEW: Store initial draft state for restore on "Exit without saving"
  const [initialDraftSnapshot, setInitialDraftSnapshot] = useState<any | null>(null);

  // Contact history modal state
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactModalEmail, setContactModalEmail] = useState<string | undefined>(undefined);
  const [contactModalUserId, setContactModalUserId] = useState<string | undefined>(undefined);

  // Derived state - get currentStep from wizardState
  const currentStep = wizardState.currentStepNumber || 1;
  
  // Track timestamps for SessionTimerCards
  const [draftCreatedAt, setDraftCreatedAt] = useState<string | undefined>(undefined);
  const [lastSavedAt, setLastSavedAt] = useState<string | undefined>(undefined);

  // Load draft on mount (if exists) and initialize state
  useEffect(() => {
    console.log('🔄 OrderWizardWrapper: Loading draft on mount...');
    
    const draft = getMostRecentDraft(user.id);
    if (draft) {
      console.log('📂 Draft found in localStorage:', {
        draftId: draft.id,
        currentStep: draft.currentStep,
        progressPercentage: draft.progressPercentage,
        wizardStateStepNumber: draft.wizardState?.currentStepNumber,
        wizardStateStepName: draft.wizardState?.currentStepName,
        wizardStateKeys: Object.keys(draft.wizardState || {}),
        fullDraft: draft
      });
      
      // Use currentStepName from wizardState if available, otherwise convert from currentStep number
      const stepName = draft.wizardState?.currentStepName || stepNumberToName(draft.currentStep);
      console.log('📂 Loading recovered draft:', {
        draftId: draft.id,
        draftCurrentStep: draft.currentStep,
        convertedStepName: stepName,
        wizardStateStepName: draft.wizardState?.currentStepName,
        wizardStateStepNumber: draft.wizardState?.currentStepNumber,
        usingStepName: draft.wizardState?.currentStepName ? 'from wizardState' : 'from conversion'
      });
      
      // Set recovered draft data
      setRecoveredDraft({
        draftId: draft.id,
        wizardState: draft.wizardState,
        currentStepName: stepName,
        currentStep: draft.currentStep,
        createdAt: draft.createdAt,
        lastSavedAt: draft.lastSavedAt
      });
      
      // Initialize state from recovered draft
      // IMPORTANT: Ensure wizardState always contains currentStepNumber
      const initializedWizardState = {
        ...(draft.wizardState || {}),
        currentStepNumber: draft.wizardState?.currentStepNumber || draft.currentStep,
        currentStepName: draft.wizardState?.currentStepName || stepName
      };
      
      setWizardState(initializedWizardState);
      
      // NEW: Store snapshot of initial state for "Exit without saving"
      setInitialDraftSnapshot(JSON.parse(JSON.stringify(draft))); // Deep clone
      
      // Set timestamps for SessionTimerCards
      setDraftCreatedAt(draft.createdAt);
      setLastSavedAt(draft.lastSavedAt);
      
      console.log('✅ Initialized state from recovered draft:', {
        currentStep: draft.currentStep,
        currentStepName: stepName,
        wizardStateStepNumber: initializedWizardState.currentStepNumber,
        wizardStateStepName: initializedWizardState.currentStepName,
        wizardStateInitialized: initializedWizardState
      });
      console.log('📸 Initial draft snapshot saved for restore');
    } else {
      // No draft - initialize from preselected data
      console.log('📝 No draft found, initializing from preselected data');
      const now = new Date().toISOString();
      
      setWizardState({
        selectedPackageId: preselectedPackageId,
        selectedPackageName: preselectedPackageData?.title,
        selectedPackagePrice: preselectedPackageData?.price,
        currentStepNumber: 1,  // Initialize with step 1
        currentStepName: 'brand'  // Initialize with first step
      });
      
      // No initial snapshot since there was no draft
      setInitialDraftSnapshot(null);
      
      // Set initial timestamps
      setDraftCreatedAt(now);
      setLastSavedAt(undefined); // No save yet
      
      console.log('✅ Initialized state from preselected data:', {
        preselectedPackageId,
        currentStep: 1,
        currentStepNumber: 1,
        currentStepName: 'brand'
      });
    }
    
    setIsDraftLoaded(true);
    setIsInitializing(false);
  }, []); // Run only on mount - empty deps array
  
  const totalSteps = 15; // OrderWizardV3 has 15 steps: brand, package, goal, brief, productionplan, style, visualstyle, references, datetime, timeline, location, functionality, summary, teamtasks, payment

  // Auto-save hook (pass existing draft ID if recovering)
  // Disable auto-save until draft is loaded to prevent saving with incorrect initial state
  const autoSaveState = useAutoSave(
    wizardState,
    currentStep,
    totalSteps,
    user.id,
    { 
      existingDraftId: recoveredDraft?.draftId,
      enabled: isDraftLoaded  // Only enable after draft is loaded
    },
    { bookingsExpiresAt: wizardState.bookingsExpiresAt } // NEW: Pass booking timer from wizardState
  );

  // Update lastSavedAt when auto-save completes
  useEffect(() => {
    if (autoSaveState.lastSavedAt) {
      setLastSavedAt(autoSaveState.lastSavedAt);
    }
  }, [autoSaveState.lastSavedAt]);

  // Exit warning hook
  const { showWarning, setShowWarning, exitState, handleCloseAttempt } = useExitWarning(
    currentStep,
    totalSteps,
    wizardState,
    autoSaveState.forceSave
  );

  // Handle close with warning
  const handleClose = () => {
    const canClose = handleCloseAttempt();
    if (canClose) {
      onClose();
    }
  };

  // Exit warning actions
  const handleSaveAndExit = async () => {
    console.log('💾 OrderWizardWrapper: Force saving before exit', {
      currentStep,
      wizardStateStepNumber: wizardState.currentStepNumber,
      wizardStateStepName: wizardState.currentStepName
    });
    await autoSaveState.forceSave();
    setShowWarning(false);
    onClose();
  };

  const handleExitWithoutSaving = async () => {
    console.log('🔄 Exit without saving - Restoring initial draft state');
    
    if (initialDraftSnapshot) {
      // There was a draft when we started - RESTORE it instead of deleting
      console.log('📸 Restoring initial draft snapshot:', {
        draftId: initialDraftSnapshot.id,
        currentStep: initialDraftSnapshot.currentStep,
        wizardStateKeys: Object.keys(initialDraftSnapshot.wizardState || {})
      });
      
      // Restore the draft to localStorage
      const storageKey = `hitro_order_wizard_drafts_${user.id}`;
      const stored = localStorage.getItem(storageKey);
      
      if (stored) {
        const drafts = JSON.parse(stored);
        const draftIndex = drafts.findIndex((d: any) => d.id === initialDraftSnapshot.id);
        
        if (draftIndex !== -1) {
          // Replace current draft with snapshot
          drafts[draftIndex] = initialDraftSnapshot;
          localStorage.setItem(storageKey, JSON.stringify(drafts));
          console.log('✅ Draft restored to initial state');
          
          toast.success('Zmiany cofnięte', {
            description: 'Przywrócono poprzedni stan zamówienia',
            duration: 3000
          });
        }
      }
    } else {
      // No initial draft - safe to delete (this was a brand new session)
      console.log('🗑️ No initial draft - clearing new draft');
      await autoSaveState.clearDraft();
      
      toast.info('Draft usunięty', {
        description: 'Nowe zamówienie nie zostało zapisane',
        duration: 3000
      });
    }
    
    setShowWarning(false);
    onClose();
  };

  const handleContinueEditing = () => {
    setShowWarning(false);
  };

  // Draft Manager handlers
  const handleViewAllDrafts = () => {
    setIsDraftManagerOpen(true);
  };

  const handleResumeDraft = (draftId: string) => {
    // Load the selected draft
    const storageKey = `hitro_order_wizard_drafts_${user.id}`;
    const stored = localStorage.getItem(storageKey);
    if (!stored) return;

    const drafts = JSON.parse(stored);
    const draft = drafts.find((d: any) => d.id === draftId);
    
    if (draft) {
      const stepName = draft.wizardState?.currentStepName || stepNumberToName(draft.currentStep);
      
      setRecoveredDraft({
        draftId: draft.id,
        wizardState: draft.wizardState,
        currentStepName: stepName,
        currentStep: draft.currentStep,
        createdAt: draft.createdAt,
        lastSavedAt: draft.lastSavedAt
      });
      
      // IMPORTANT: Ensure wizardState always contains currentStepNumber
      const initializedWizardState = {
        ...(draft.wizardState || {}),
        currentStepNumber: draft.wizardState?.currentStepNumber || draft.currentStep,
        currentStepName: draft.wizardState?.currentStepName || stepName
      };
      
      setWizardState(initializedWizardState);
      setIsDraftManagerOpen(false);
      
      // Set timestamps for SessionTimerCards
      setDraftCreatedAt(draft.createdAt);
      setLastSavedAt(draft.lastSavedAt);
      
      // Force re-render of OrderWizardV3
      setIsDraftLoaded(false);
      setTimeout(() => setIsDraftLoaded(true), 10);
    }
  };

  const handleDeleteDraft = (draftId: string) => {
    deleteDraft(user.id, draftId);
  };

  // Handle state changes from OrderWizardV3 (memoized to prevent infinite loops)
  const handleStateChange = useCallback((state: any) => {
    console.log('🔄 OrderWizardWrapper: State changed from OrderWizardV3:', { 
      stepName: state.currentStepName, 
      stepNumber: state.currentStepNumber,
      packageId: state.selectedPackageId,
      hasProjectGoal: !!state.projectGoal,
      hasTargetAudience: !!state.targetAudience,
      keys: Object.keys(state).length
    });
    console.log('   → Updating wizardState in OrderWizardWrapper');
    setWizardState(state);
    console.log('   → wizardState updated, this should trigger auto-save');
  }, []); // Empty deps - function never changes

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <div className="bg-white rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col shadow-2xl relative">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center">
                <span className="text-white text-xl">⚡</span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Nowe zamówienie</h2>
                <p className="text-sm text-gray-600">Skonfiguruj swój projekt filmowy</p>

                {/* Admin acting on behalf banner */}
                {(() => {
                  const { currentUser } = useUser();
                  if (currentUser && currentUser.type === 'admin' && user && (user as any).type === 'client') {
                    const client = user as any;
                    const email = client?.email;
                    const isUuid = client?.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(client.id);

                    return (
                      <div className="mt-3 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-sm text-yellow-800 rounded">
                        <strong>Uwaga:</strong> Tworzysz zamówienie jako <span className="font-medium">Admin</span> w imieniu klienta: <span className="font-semibold">{client.name}</span>
                        {email && (
                          <div className="mt-2 text-sm text-yellow-900">
                            {isUuid ? (
                              // Registered user -> link to their profile
                              <a href={`/admin/users/${client.id}`} className="underline text-yellow-900">{email}</a>
                            ) : (
                              // Not registered -> open contact history modal
                              <div className="flex flex-col">
                                <div className="text-sm text-yellow-800 mb-1">Użytkownik nie ma zarejestrowanego konta</div>
                                <button onClick={() => { setContactModalEmail(email); setContactModalUserId(undefined); setIsContactModalOpen(true); }} className="underline text-yellow-900">{email}</button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
            </div>
            
            <button
              onClick={handleClose}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden">
            {isDraftLoaded && (
              <OrderWizardV3
                user={user}
                onClose={handleClose}
                onComplete={onComplete}
                preselectedPackageId={preselectedPackageId}
                preselectedPackageData={preselectedPackageData}
                onStateChange={handleStateChange}
                recoveredDraft={recoveredDraft}
                draftCreatedAt={draftCreatedAt}
                lastSavedAt={lastSavedAt}
              />
            )}
          </div>
        </div>
      </div>

      {/* Exit Warning Modal */}
      <ExitWarningModal
        show={showWarning}
        state={exitState}
        onSaveAndExit={handleSaveAndExit}
        onExitWithoutSaving={handleExitWithoutSaving}
        onContinueEditing={handleContinueEditing}
      />

      {/* Draft Manager Modal */}
      <DraftManagerModal
        isOpen={isDraftManagerOpen}
        onClose={() => setIsDraftManagerOpen(false)}
        userId={user.id}
        onResumeDraft={handleResumeDraft}
        onDeleteDraft={handleDeleteDraft}
      />

      {/* Contact History Modal (for non-registered emails) */}
      <ContactHistoryModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        email={contactModalEmail}
        userId={contactModalUserId}
      />
    </>
  );
}