import { useEffect, useState } from 'react';
import { OrderWizardDraft, DraftRecoveryBannerData } from '../types/order-wizard-draft';

export function useDraftRecovery(userId: string) {
  const [recoveryData, setRecoveryData] = useState<DraftRecoveryBannerData | null>(null);
  const [totalDraftsCount, setTotalDraftsCount] = useState<number>(0);
  
  useEffect(() => {
    loadDrafts();
  }, [userId]);
  
  const loadDrafts = () => {
    try {
      const storageKey = `hitro_order_wizard_drafts_${userId}`;
      const draftsJson = localStorage.getItem(storageKey);
      
      if (!draftsJson) {
        setRecoveryData(null);
        setTotalDraftsCount(0);
        return;
      }
      
      const drafts: OrderWizardDraft[] = JSON.parse(draftsJson);
      
      // Filter active, non-expired drafts
      const now = new Date();
      const activeDrafts = drafts.filter(draft => {
        const expiresAt = new Date(draft.expiresAt);
        return draft.status === 'IN_PROGRESS' && expiresAt > now;
      });
      
      // Set total count
      setTotalDraftsCount(activeDrafts.length);
      
      if (activeDrafts.length === 0) {
        setRecoveryData(null);
        return;
      }
      
      // Get most recent draft
      const latestDraft = activeDrafts.sort((a, b) => 
        new Date(b.lastSavedAt).getTime() - new Date(a.lastSavedAt).getTime()
      )[0];
      
      // NOTE: bookingsExpiresAt should already be set by useAutoSave when draft was created
      // We don't override it here - just use what's in the draft
      // If it doesn't exist, that means there were no bookings when user exited wizard
      
      // Calculate time ago
      const lastSavedAt = new Date(latestDraft.lastSavedAt);
      const diffMs = now.getTime() - lastSavedAt.getTime();
      const diffMinutes = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMinutes / 60);
      const diffDays = Math.floor(diffHours / 24);
      
      let timeAgo = '';
      if (diffMinutes < 1) timeAgo = 'właśnie teraz';
      else if (diffMinutes < 60) timeAgo = `${diffMinutes} ${diffMinutes === 1 ? 'minutę' : 'minut'} temu`;
      else if (diffHours < 24) timeAgo = `${diffHours} ${diffHours === 1 ? 'godzinę' : 'godzin'} temu`;
      else timeAgo = `${diffDays} ${diffDays === 1 ? 'dzień' : 'dni'} temu`;
      
      // Calculate expires in
      const expiresAt = new Date(latestDraft.expiresAt);
      const expiresInMs = expiresAt.getTime() - now.getTime();
      const expiresInDays = Math.ceil(expiresInMs / (24 * 60 * 60 * 1000));
      const expiresIn = `za ${expiresInDays} ${expiresInDays === 1 ? 'dzień' : 'dni'}`;
      
      const data: DraftRecoveryBannerData = {
        show: true,
        draft: latestDraft,
        message: activeDrafts.length > 1 
          ? `Ostatnia edycja: ${timeAgo}` 
          : `Ostatnia edycja: ${timeAgo}`,
        details: `Krok ${latestDraft.currentStep}/${latestDraft.totalSteps}: ${latestDraft.preview.stepLabel}`,
        timeAgo,
        expiresIn,
        actions: [
          {
            action: 'RESUME',
            label: 'Wróć do procesu',
            primary: true
          },
          {
            action: 'VIEW_ALL',
            label: 'Zobacz wszystkie'
          },
          {
            action: 'DELETE',
            label: 'Usuń'
          }
        ]
      };
      
      setRecoveryData(data);
    } catch (error) {
      console.error('Error loading drafts:', error);
      setRecoveryData(null);
      setTotalDraftsCount(0);
    }
  };
  
  const resumeDraft = (draftId: string): OrderWizardDraft | null => {
    try {
      const storageKey = `hitro_order_wizard_drafts_${userId}`;
      const draftsJson = localStorage.getItem(storageKey);
      
      if (!draftsJson) return null;
      
      const drafts: OrderWizardDraft[] = JSON.parse(draftsJson);
      const draft = drafts.find(d => d.id === draftId);
      
      return draft || null;
    } catch (error) {
      console.error('Error resuming draft:', error);
      return null;
    }
  };
  
  const deleteDraft = (draftId: string) => {
    try {
      const storageKey = `hitro_order_wizard_drafts_${userId}`;
      const draftsJson = localStorage.getItem(storageKey);
      
      if (!draftsJson) return;
      
      const drafts: OrderWizardDraft[] = JSON.parse(draftsJson);
      const filtered = drafts.filter(d => d.id !== draftId);
      
      localStorage.setItem(storageKey, JSON.stringify(filtered));
      
      // Reload
      loadDrafts();
    } catch (error) {
      console.error('Error deleting draft:', error);
    }
  };
  
  const dismissBanner = () => {
    setRecoveryData(null);
  };
  
  const extendBookingTimer = (draftId: string): boolean => {
    try {
      const storageKey = `hitro_order_wizard_drafts_${userId}`;
      const draftsJson = localStorage.getItem(storageKey);
      
      if (!draftsJson) return false;
      
      const drafts: OrderWizardDraft[] = JSON.parse(draftsJson);
      const draftIndex = drafts.findIndex(d => d.id === draftId);
      
      if (draftIndex === -1) return false;
      
      const draft = drafts[draftIndex];
      const extensionsUsed = draft.bookingExtensionsUsed || 0;
      
      // Check if can extend (max 2 times)
      if (extensionsUsed >= 2) {
        return false;
      }
      
      // Extend by 30 minutes from CURRENT expiration time (or now if expired)
      const now = new Date();
      const currentExpiresAt = draft.bookingsExpiresAt ? new Date(draft.bookingsExpiresAt) : now;
      
      // If already expired, start from now; otherwise extend from current expiration
      const baseTime = currentExpiresAt.getTime() > now.getTime() 
        ? currentExpiresAt.getTime() 
        : now.getTime();
        
      const newExpiresAt = new Date(baseTime + 30 * 60 * 1000);
      
      console.log('🔄 Extending booking timer:', {
        draftId,
        currentExpiresAt: draft.bookingsExpiresAt,
        newExpiresAt: newExpiresAt.toISOString(),
        extensionsUsed: extensionsUsed + 1
      });
      
      draft.bookingsExpiresAt = newExpiresAt.toISOString();
      draft.bookingExtensionsUsed = extensionsUsed + 1;
      draft.lastSavedAt = now.toISOString();
      
      // Save back to localStorage
      drafts[draftIndex] = draft;
      localStorage.setItem(storageKey, JSON.stringify(drafts));
      
      // IMPORTANT: Reload to update UI immediately
      loadDrafts();
      
      return true;
    } catch (error) {
      console.error('Error extending booking timer:', error);
      return false;
    }
  };
  
  return {
    recoveryData,
    totalDraftsCount,
    resumeDraft,
    deleteDraft,
    dismissBanner,
    extendBookingTimer,
    reloadDrafts: loadDrafts
  };
}