import { useEffect, useState, useCallback } from 'react';
import { ExitWarningState } from '../types/order-wizard-draft';

export function useExitWarning(
  currentStep: number,
  totalSteps: number,
  wizardState: any,
  onSave: () => Promise<void>
) {
  const [showWarning, setShowWarning] = useState(false);
  const [exitState, setExitState] = useState<ExitWarningState>({
    show: false,
    reason: 'CLOSE_BUTTON',
    currentStep: 0,
    totalSteps: 0,
    progressPercentage: 0,
    hasUnsavedChanges: false,
    actions: []
  });
  
  // Handle close button attempt
  const handleCloseAttempt = useCallback(() => {
    if (currentStep >= 3) {
      const progressPercentage = Math.round((currentStep / totalSteps) * 100);
      
      setExitState({
        show: true,
        reason: 'CLOSE_BUTTON',
        currentStep,
        totalSteps,
        progressPercentage,
        hasUnsavedChanges: true,
        lastSavedAt: new Date().toISOString(),
        actions: [
          {
            action: 'SAVE_AND_EXIT',
            label: 'Zapisz i wyjdź',
            description: 'Zapisz postęp i zamknij',
            recommended: true
          },
          {
            action: 'CONTINUE_EDITING',
            label: 'Kontynuuj edycję',
            description: 'Wróć do formularza'
          },
          {
            action: 'EXIT_WITHOUT_SAVING',
            label: 'Wyjdź bez zapisywania',
            description: 'Utracisz postęp'
          }
        ]
      });
      
      setShowWarning(true);
      return false; // Prevent close
    }
    return true; // Allow close
  }, [currentStep, totalSteps]);
  
  // Handle browser back
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (currentStep >= 3) {
        e.preventDefault();
        
        const progressPercentage = Math.round((currentStep / totalSteps) * 100);
        
        setExitState({
          show: true,
          reason: 'BACK_BUTTON',
          currentStep,
          totalSteps,
          progressPercentage,
          hasUnsavedChanges: true,
          actions: [
            {
              action: 'SAVE_AND_EXIT',
              label: 'Zapisz i wyjdź',
              recommended: true
            },
            {
              action: 'CONTINUE_EDITING',
              label: 'Kontynuuj edycję'
            },
            {
              action: 'EXIT_WITHOUT_SAVING',
              label: 'Wyjdź bez zapisywania'
            }
          ]
        });
        
        setShowWarning(true);
      }
    };
    
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentStep, totalSteps]);
  
  // Handle refresh/unload
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (currentStep >= 3) {
        e.preventDefault();
        e.returnValue = '';
        
        // Auto-save silently before user decides
        onSave();
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [currentStep, onSave]);
  
  return {
    showWarning,
    setShowWarning,
    exitState,
    setExitState,
    handleCloseAttempt
  };
}
