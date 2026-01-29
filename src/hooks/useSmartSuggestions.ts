/**
 * useSmartSuggestions Hook
 * 
 * Zarządza Smart Suggestions - fetch, tracking, accept/dismiss/snooze
 */

import { useState, useEffect, useMemo } from 'react';
import { 
  SuggestionOffer, 
  getSuggestionsForContext,
  SuggestionStatus 
} from '../services/smartSuggestionsEngine';
import { Order, User } from '../App';
import { Brand } from '../types/userProfile';

type SuggestionTracking = {
  suggestionId: string;
  status: SuggestionStatus;
  shownAt: string;
  respondedAt?: string;
  snoozedUntil?: string;
  dismissReason?: string;
};

// In-memory store (replace with DB/localStorage in production)
const trackingStore = new Map<string, SuggestionTracking>();

function getTrackingKey(suggestionId: string, userId: string): string {
  return `${suggestionId}_${userId}`;
}

function shouldShowSuggestion(
  suggestionId: string, 
  userId: string
): boolean {
  const key = getTrackingKey(suggestionId, userId);
  const tracking = trackingStore.get(key);
  
  if (!tracking) return true; // Never shown
  
  // Don't show if hidden forever
  if (tracking.status === 'hidden') return false;
  
  // Don't show if accepted
  if (tracking.status === 'accepted') return false;
  
  // Check snooze expiry
  if (tracking.status === 'snoozed' && tracking.snoozedUntil) {
    const snoozeExpiry = new Date(tracking.snoozedUntil);
    if (snoozeExpiry > new Date()) {
      return false; // Still snoozed
    }
  }
  
  // Don't show same suggestion more than once per 24h if dismissed
  if (tracking.shownAt && tracking.status === 'dismissed') {
    const lastShown = new Date(tracking.shownAt);
    const hoursSince = (Date.now() - lastShown.getTime()) / (1000 * 60 * 60);
    if (hoursSince < 24) {
      return false;
    }
  }
  
  return true;
}

export function useSmartSuggestions(config: {
  order?: Order;
  brand?: Brand;
  user?: User;
  currentScreen?: string;
  language?: 'pl' | 'en';
  enabled?: boolean;
}) {
  const { order, brand, user, currentScreen, language = 'pl', enabled = true } = config;
  
  const [suggestions, setSuggestions] = useState<SuggestionOffer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Fetch suggestions
  useEffect(() => {
    if (!enabled || !user) {
      setSuggestions([]);
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Get raw suggestions from engine
      const rawSuggestions = getSuggestionsForContext({
        order,
        brand,
        user,
        currentScreen,
        language
      });
      
      // Filter based on tracking
      const filtered = rawSuggestions.filter(s => 
        shouldShowSuggestion(s.id, user.id)
      );
      
      // Track that we showed these suggestions
      filtered.forEach(s => {
        const key = getTrackingKey(s.id, user.id);
        if (!trackingStore.has(key)) {
          trackingStore.set(key, {
            suggestionId: s.id,
            status: 'pending',
            shownAt: new Date().toISOString()
          });
        }
      });
      
      setSuggestions(filtered);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }, [order?.id, brand?.id, user?.id, currentScreen, language, enabled]);
  
  // Accept suggestion
  const acceptSuggestion = (suggestionId: string) => {
    if (!user) return;
    
    const key = getTrackingKey(suggestionId, user.id);
    trackingStore.set(key, {
      ...(trackingStore.get(key) || { suggestionId, shownAt: new Date().toISOString() }),
      status: 'accepted',
      respondedAt: new Date().toISOString()
    });
    
    // Remove from UI
    setSuggestions(prev => prev.filter(s => s.id !== suggestionId));
  };
  
  // Dismiss suggestion
  const dismissSuggestion = (suggestionId: string, reason?: string) => {
    if (!user) return;
    
    const key = getTrackingKey(suggestionId, user.id);
    const status: SuggestionStatus = reason === 'hide_forever' ? 'hidden' : 'dismissed';
    
    trackingStore.set(key, {
      ...(trackingStore.get(key) || { suggestionId, shownAt: new Date().toISOString() }),
      status,
      respondedAt: new Date().toISOString(),
      dismissReason: reason
    });
    
    // Remove from UI
    setSuggestions(prev => prev.filter(s => s.id !== suggestionId));
  };
  
  // Snooze suggestion
  const snoozeSuggestion = (suggestionId: string, until: string) => {
    if (!user) return;
    
    const key = getTrackingKey(suggestionId, user.id);
    trackingStore.set(key, {
      ...(trackingStore.get(key) || { suggestionId, shownAt: new Date().toISOString() }),
      status: 'snoozed',
      respondedAt: new Date().toISOString(),
      snoozedUntil: until
    });
    
    // Remove from UI
    setSuggestions(prev => prev.filter(s => s.id !== suggestionId));
  };
  
  return {
    suggestions,
    isLoading,
    hasSuggestions: suggestions.length > 0,
    acceptSuggestion,
    dismissSuggestion,
    snoozeSuggestion
  };
}
