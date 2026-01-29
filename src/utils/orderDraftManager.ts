/**
 * Order Draft Manager
 * 
 * Utilities for loading and managing order wizard drafts
 */

import { OrderWizardDraft } from '../types/order-wizard-draft';

const DEFAULT_STORAGE_KEY = 'hitro_order_wizard_drafts';

/**
 * Get all drafts for a specific user
 */
export function getDraftsForUser(userId: string, storageKey: string = DEFAULT_STORAGE_KEY): OrderWizardDraft[] {
  try {
    const key = `${storageKey}_${userId}`;
    const draftsJson = localStorage.getItem(key);
    if (!draftsJson) return [];
    
    const drafts: OrderWizardDraft[] = JSON.parse(draftsJson);
    
    // Filter out expired drafts
    const now = new Date();
    const validDrafts = drafts.filter(draft => {
      const expiresAt = new Date(draft.expiresAt);
      return expiresAt > now;
    });
    
    // If we filtered any, save back to storage
    if (validDrafts.length !== drafts.length) {
      localStorage.setItem(key, JSON.stringify(validDrafts));
    }
    
    return validDrafts;
  } catch (error) {
    console.error('Failed to load drafts:', error);
    return [];
  }
}

/**
 * Get the most recent draft for a user
 */
export function getMostRecentDraft(userId: string, storageKey: string = DEFAULT_STORAGE_KEY): OrderWizardDraft | null {
  const drafts = getDraftsForUser(userId, storageKey);
  if (drafts.length === 0) return null;
  
  // Sort by lastSavedAt descending
  drafts.sort((a, b) => new Date(b.lastSavedAt).getTime() - new Date(a.lastSavedAt).getTime());
  
  return drafts[0];
}

/**
 * Get a specific draft by ID
 */
export function getDraftById(
  userId: string, 
  draftId: string, 
  storageKey: string = DEFAULT_STORAGE_KEY
): OrderWizardDraft | null {
  const drafts = getDraftsForUser(userId, storageKey);
  return drafts.find(d => d.id === draftId) || null;
}

/**
 * Delete a specific draft
 */
export function deleteDraft(
  userId: string, 
  draftId: string, 
  storageKey: string = DEFAULT_STORAGE_KEY
): void {
  try {
    const key = `${storageKey}_${userId}`;
    const drafts = getDraftsForUser(userId, storageKey);
    const filtered = drafts.filter(d => d.id !== draftId);
    localStorage.setItem(key, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to delete draft:', error);
  }
}

/**
 * Delete all drafts for a user
 */
export function deleteAllDrafts(userId: string, storageKey: string = DEFAULT_STORAGE_KEY): void {
  try {
    const key = `${storageKey}_${userId}`;
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Failed to delete all drafts:', error);
  }
}
