import { useEffect, useRef, useState, useCallback } from 'react';
import { OrderWizardDraft, AutoSaveHookState, DraftAutoSaveConfig } from '../types/order-wizard-draft';
import { getStepLabel as getStepLabelUtil } from '../utils/wizardStepMapping';

const DEFAULT_CONFIG: DraftAutoSaveConfig = {
  enabled: true,
  intervalMs: 0, // Instant save - no delay
  storageKey: 'hitro_order_wizard_drafts',
  maxDraftsPerUser: 5,
  expirationDays: 30
};

export function useAutoSave(
  wizardState: any,
  currentStep: number,
  totalSteps: number,
  userId: string,
  config?: Partial<DraftAutoSaveConfig>,
  orderData?: { bookingsExpiresAt?: string } // NEW: Pass booking timer from orderData
): AutoSaveHookState {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  
  const [saveState, setSaveState] = useState<AutoSaveHookState>({
    isSaving: false,
    lastSavedAt: undefined,
    error: undefined,
    currentDraftId: undefined,
    forceSave: async () => {},
    clearDraft: async () => {},
    saveIndicator: {
      show: false,
      message: '',
      icon: '',
      color: ''
    }
  });
  
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedStateRef = useRef<string>('');
  const isMountedRef = useRef(true);
  const initializationCompleteRef = useRef(false);
  const stateChangeCountRef = useRef(0);
  
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);
  
  // Save function
  const saveDraft = async () => {
    if (!isMountedRef.current) return;
    
    setSaveState(prev => ({
      ...prev,
      isSaving: true,
      saveIndicator: {
        show: true,
        message: 'Saving...',
        icon: 'loader',
        color: 'blue'
      }
    }));
    
    try {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + finalConfig.expirationDays * 24 * 60 * 60 * 1000);
      
      // Use currentStepNumber from wizardState if available (more reliable), otherwise fallback to parameter
      const actualCurrentStep = wizardState.currentStepNumber || currentStep;
      
      console.log('💾 Auto-save: Saving draft', {
        currentStepParam: currentStep,
        wizardStateStepNumber: wizardState.currentStepNumber,
        wizardStateStepName: wizardState.currentStepName,
        actualCurrentStep,
        wizardStateKeys: Object.keys(wizardState),
        fullWizardState: wizardState
      });
      
      console.log('💾 💾 💾 CRITICAL: actualCurrentStep =', actualCurrentStep, 'wizardState.currentStepNumber =', wizardState.currentStepNumber, 'currentStep param =', currentStep);
      
      const draft: OrderWizardDraft = {
        id: finalConfig.existingDraftId || saveState.currentDraftId || `draft-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId,
        userName: 'User', // TODO: Get from context
        createdAt: (finalConfig.existingDraftId || saveState.currentDraftId) ? 
          (JSON.parse(localStorage.getItem(`${finalConfig.storageKey}_${userId}`) || '[]')
            .find((d: OrderWizardDraft) => d.id === (finalConfig.existingDraftId || saveState.currentDraftId))?.createdAt || now.toISOString())
          : now.toISOString(),
        lastSavedAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
        // NEW: Smart booking timer logic
        // If main timer > 10 min → shorten to 10 min (penalty for exiting)
        // If main timer <= 10 min → inherit (don't make it longer)
        bookingsExpiresAt: orderData?.bookingsExpiresAt 
          ? (() => {
              const mainExpiresAt = new Date(orderData.bookingsExpiresAt);
              const tenMinutesFromNow = new Date(now.getTime() + 10 * 60 * 1000);
              
              // Use whichever is SHORTER (min of the two)
              const draftExpiresAt = mainExpiresAt < tenMinutesFromNow 
                ? mainExpiresAt 
                : tenMinutesFromNow;
              
              return draftExpiresAt.toISOString();
            })()
          : undefined,
        bookingExtensionsUsed: undefined, // Will be set when user extends timer
        currentStep: actualCurrentStep,
        totalSteps,
        progressPercentage: Math.round((actualCurrentStep / totalSteps) * 100),
        wizardState,
        preview: {
          packageName: wizardState.selectedPackageName || 'Nowe zamówienie',
          deliveryDate: wizardState.deliveryDate,
          budget: wizardState.budget,
          currency: wizardState.currency || 'PLN',
          stepLabel: getStepLabelUtil(actualCurrentStep)
        },
        status: 'IN_PROGRESS',
        version: 1
      };
      
      // Save to localStorage
      const storageKey = `${finalConfig.storageKey}_${userId}`;
      const existingDrafts: OrderWizardDraft[] = JSON.parse(localStorage.getItem(storageKey) || '[]');
      
      // Update or add
      const draftIndex = existingDrafts.findIndex((d: OrderWizardDraft) => d.id === draft.id);
      if (draftIndex >= 0) {
        existingDrafts[draftIndex] = draft;
      } else {
        existingDrafts.push(draft);
      }
      
      // Limit to max drafts
      if (existingDrafts.length > finalConfig.maxDraftsPerUser) {
        existingDrafts.sort((a: OrderWizardDraft, b: OrderWizardDraft) => 
          new Date(b.lastSavedAt).getTime() - new Date(a.lastSavedAt).getTime()
        );
        existingDrafts.splice(finalConfig.maxDraftsPerUser);
      }
      
      localStorage.setItem(storageKey, JSON.stringify(existingDrafts));
      
      console.log('✅ Auto-save: Draft saved successfully', {
        draftId: draft.id,
        currentStep: draft.currentStep,
        wizardStateStepNumber: wizardState.currentStepNumber,
        wizardStateStepName: wizardState.currentStepName,
        SAVED_TO_LOCALSTORAGE: {
          currentStep: draft.currentStep,
          progressPercentage: draft.progressPercentage,
          wizardState: {
            currentStepNumber: draft.wizardState.currentStepNumber,
            currentStepName: draft.wizardState.currentStepName
          }
        }
      });
      
      // Update state - use only wizardState for consistency
      lastSavedStateRef.current = JSON.stringify(wizardState);
      
      if (!isMountedRef.current) return;
      
      setSaveState(prev => ({
        ...prev,
        isSaving: false,
        lastSavedAt: now.toISOString(),
        currentDraftId: draft.id,
        error: undefined,
        saveIndicator: {
          show: false, // Don't show "Saved" notification
          message: '',
          icon: '',
          color: ''
        }
      }));
      
      // No need to hide indicator - it's already hidden
      
    } catch (error) {
      console.error('Auto-save failed:', error);
      
      if (!isMountedRef.current) return;
      
      setSaveState(prev => ({
        ...prev,
        isSaving: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        saveIndicator: {
          show: true,
          message: 'Save failed',
          icon: 'alert',
          color: 'red'
        }
      }));
    }
  };
  
  // Auto-save every 3 seconds (if state changed)
  useEffect(() => {
    if (!finalConfig.enabled) return;
    
    // Get current step from wizardState (more reliable than parameter)
    const currentStepFromState = wizardState.currentStepNumber || currentStep;
    
    if (currentStepFromState === 0) return;
    
    // Use ONLY wizardState for comparison (it already contains currentStepNumber)
    const currentStateStr = JSON.stringify(wizardState);
    
    // Increment state change counter
    stateChangeCountRef.current++;
    
    // Skip first 3 state changes (initialization phase)
    // This prevents saving during initial mount and data restoration
    if (stateChangeCountRef.current <= 3) {
      console.log('🔍 Auto-save: Skipping save during initialization', {
        stateChangeCount: stateChangeCountRef.current,
        currentStepFromState,
        wizardStateStepName: wizardState.currentStepName
      });
      lastSavedStateRef.current = currentStateStr; // Update ref to prevent saving later
      return;
    }
    
    console.log('🔍 Auto-save: Checking if state changed', {
      currentStepParam: currentStep,
      currentStepFromState,
      wizardStateStepNumber: wizardState.currentStepNumber,
      wizardStateStepName: wizardState.currentStepName,
      enabled: finalConfig.enabled,
      hasChanged: currentStateStr !== lastSavedStateRef.current,
      stateChangeCount: stateChangeCountRef.current
    });
    
    // Check if state changed
    if (currentStateStr === lastSavedStateRef.current) {
      console.log('⏭️ Auto-save: State unchanged, skipping save');
      return; // No change, skip save
    }
    
    console.log('⏱️ Auto-save: State changed, scheduling save in', finalConfig.intervalMs, 'ms');
    
    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    // Schedule save
    saveTimeoutRef.current = setTimeout(() => {
      console.log('💾 Auto-save: Timeout elapsed, saving now...');
      saveDraft();
    }, finalConfig.intervalMs);
    
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [wizardState]); // Only depend on wizardState, not currentStep
  
  // Force save (manual trigger) - use ref to always have latest version
  const forceSaveRef = useRef<() => Promise<void>>();
  forceSaveRef.current = async () => {
    console.log('🚀 forceSave called - executing saveDraft immediately');
    await saveDraft();
  };
  
  const forceSave = useCallback(async () => {
    if (forceSaveRef.current) {
      await forceSaveRef.current();
    }
  }, []);
  
  // Clear draft
  const clearDraftRef = useRef<() => Promise<void>>();
  clearDraftRef.current = async () => {
    if (!saveState.currentDraftId) return;
    
    const storageKey = `${finalConfig.storageKey}_${userId}`;
    const existingDrafts: OrderWizardDraft[] = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const filtered = existingDrafts.filter((d: OrderWizardDraft) => d.id !== saveState.currentDraftId);
    localStorage.setItem(storageKey, JSON.stringify(filtered));
    
    setSaveState(prev => ({
      ...prev,
      currentDraftId: undefined,
      lastSavedAt: undefined
    }));
  };
  
  const clearDraft = useCallback(async () => {
    if (clearDraftRef.current) {
      await clearDraftRef.current();
    }
  }, []);
  
  // Update methods in state
  useEffect(() => {
    setSaveState(prev => ({
      ...prev,
      forceSave,
      clearDraft
    }));
  }, [forceSave, clearDraft]);
  
  return saveState;
}