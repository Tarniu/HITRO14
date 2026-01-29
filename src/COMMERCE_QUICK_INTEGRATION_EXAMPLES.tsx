/**
 * COMMERCE INTELLIGENCE - Quick Integration Examples
 * Copy-paste ready code snippets
 */

import { ScheduledConsultationCard } from './components/brand/ScheduledConsultationCard';
import { SmartSuggestionsList } from './components/suggestions/SmartSuggestionCard';
import { getSuggestionsForContext } from './services/smartSuggestionsEngine';

// ============================================
// EXAMPLE 1: BrandDetailsModal - Overview Tab
// File: /components/modals/BrandDetailsModal.tsx
// ============================================

function BrandDetailsModalOverviewTab({ brand, language, onBrandUpdate }) {
  // Determine consultation state
  const getConsultationState = () => {
    if (!brand.consultationStatus?.isBooked && !brand.consultationStatus?.isPaid) {
      return 'none';
    }
    if (brand.consultationStatus?.wasNoShow) return 'no_show';
    if (brand.consultationStatus?.isCompleted) return 'completed';
    if (brand.consultationStatus?.isPaid && !brand.consultationStatus?.scheduledDate) {
      return 'paid_unbooked';
    }
    if (brand.consultationStatus?.scheduledDate) return 'scheduled';
    return 'none';
  };

  const state = getConsultationState();

  return (
    <div className="space-y-6">
      {/* Brand completeness info */}
      <div>{/* existing completeness UI */}</div>

      {/* CONSULTATION CARD - REPLACES BANNER WHEN BOOKED */}
      {state === 'none' ? (
        // STATE 1: Show banner CTA (existing component)
        <BrandConsultationBanner
          brandId={brand.id}
          brandName={brand.name}
          language={language}
          onBookingComplete={(booking) => {
            // Update brand with consultation status
            const updatedBrand = {
              ...brand,
              consultationStatus: booking
            };
            onBrandUpdate(updatedBrand);
          }}
        />
      ) : (
        // STATE 2-5: Show scheduled consultation card
        <ScheduledConsultationCard
          brandId={brand.id}
          brandName={brand.name}
          consultationStatus={brand.consultationStatus!}
          language={language}
          onReschedule={() => {
            // Reschedule is handled inside the component
            // It opens ConsultationBookingModal automatically
          }}
          onCancel={() => {
            // Cancel is handled inside the component
            // Shows confirmation and updates status
          }}
          onAddMaterials={() => {
            // Navigate to directory tab
            setActiveTab('directory');
          }}
          onSendQuestions={() => {
            // Open message/chat to specialist
            console.log('Open chat to specialist');
          }}
          onUpdateStatus={(newStatus) => {
            // Update brand with new consultation status
            const updatedBrand = {
              ...brand,
              consultationStatus: newStatus
            };
            onBrandUpdate(updatedBrand);
          }}
        />
      )}

      {/* Rest of overview content */}
    </div>
  );
}

// ============================================
// EXAMPLE 2: Client Dashboard - Smart Suggestions
// File: /components/ClientDashboard.tsx
// ============================================

function ClientDashboardWithSuggestions({ user, orders, language }) {
  const activeOrders = orders.filter(o => 
    o.status !== 'completed' && o.status !== 'cancelled'
  );
  const currentOrder = activeOrders[0];
  const currentBrand = user?.profile?.myBrands?.[0];

  // Get contextual suggestions
  const suggestions = getSuggestionsForContext({
    order: currentOrder,
    brand: currentBrand,
    user: user,
    currentScreen: 'dashboard',
    language: language
  });

  const handleAcceptSuggestion = (suggestionId: string) => {
    const suggestion = suggestions.find(s => s.id === suggestionId);
    if (!suggestion) return;

    // Handle based on action type
    switch (suggestion.ctaAction) {
      case 'book_consultation':
        // Open consultation booking modal
        setShowConsultationModal(true);
        setSelectedBrand(currentBrand);
        break;

      case 'add_service':
        // Add service to current project
        if (currentOrder) {
          addServiceToOrder(currentOrder.id, suggestion);
          toast.success(
            language === 'pl' 
              ? `Dodano ${suggestion.title} do projektu` 
              : `Added ${suggestion.title} to project`
          );
        }
        break;

      case 'reschedule':
        // Open reschedule modal
        setShowRescheduleModal(true);
        setRescheduleContext(suggestion.context);
        break;

      case 'scope_cut':
        // Show scope reduction options
        setShowScopeCutModal(true);
        break;
    }

    // Track acceptance
    trackSuggestionResponse(suggestionId, user.id, 'accepted');
  };

  const handleDismissSuggestion = (suggestionId: string, reason?: string) => {
    // Track dismissal
    trackSuggestionResponse(suggestionId, user.id, 'dismissed', reason);
    
    // Remove from UI (will be filtered out on next render)
    toast.success(
      language === 'pl' 
        ? 'Propozycja ukryta' 
        : 'Suggestion hidden'
    );
  };

  const handleSnoozeSuggestion = (suggestionId: string, until: string) => {
    // Track snooze
    trackSuggestionResponse(suggestionId, user.id, 'snoozed', undefined, until);
    
    toast.success(
      language === 'pl' 
        ? 'Przypomnimy Ci jutro' 
        : 'We\'ll remind you tomorrow'
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Next Best Action Card */}
      {activeOrders.length > 0 && (
        <NextBestActionCard {...nextActionProps} />
      )}

      {/* Smart Suggestions - MAX 2 */}
      {suggestions.length > 0 && (
        <SmartSuggestionsList
          suggestions={suggestions}
          onAccept={handleAcceptSuggestion}
          onDismiss={handleDismissSuggestion}
          onSnooze={handleSnoozeSuggestion}
          language={language}
        />
      )}

      {/* Rest of dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Project cards */}
      </div>
    </div>
  );
}

// ============================================
// EXAMPLE 3: Order Detail View - Contextual Suggestions
// File: /components/OrderDetailView.tsx
// ============================================

function OrderDetailViewWithSuggestions({ order, language }) {
  // Get contextual suggestions for this specific order
  const suggestions = getSuggestionsForContext({
    order: order,
    currentScreen: 'order_detail',
    language: language
  });

  return (
    <div className="space-y-8">
      {/* Order Header */}
      <div>
        <h1 className="text-2xl text-gray-900">{order.packageName}</h1>
        <p className="text-gray-600">{order.locationName}</p>
      </div>

      {/* Production Manager Note */}
      {order.productionManagerId && (
        <ProductionManagerNote {...pmNoteProps} />
      )}

      {/* Contextual Suggestions */}
      {suggestions.length > 0 && (
        <SmartSuggestionsList
          suggestions={suggestions}
          onAccept={(suggestionId) => {
            // Handle suggestion acceptance
            const suggestion = suggestions.find(s => s.id === suggestionId);
            if (suggestion?.ctaAction === 'add_service') {
              addServiceToOrder(order.id, suggestion);
            }
          }}
          onDismiss={(suggestionId, reason) => {
            trackSuggestionResponse(suggestionId, order.clientId, 'dismissed', reason);
          }}
          onSnooze={(suggestionId, until) => {
            trackSuggestionResponse(suggestionId, order.clientId, 'snoozed', undefined, until);
          }}
          language={language}
        />
      )}

      {/* Order Timeline */}
      <OrderTimelineView order={order} />

      {/* Tasks */}
      <div>{/* Tasks list */}</div>
    </div>
  );
}

// ============================================
// EXAMPLE 4: Brief Tab - Preproduction Suggestions
// File: /components/order-tabs/BriefTab.tsx
// ============================================

function BriefTabWithSuggestions({ order, brief, language }) {
  // Suggestions specifically for brief completion
  const suggestions = getSuggestionsForContext({
    order: order,
    currentScreen: 'brief',
    language: language
  });

  // Will typically show "Brief consultation" if brief < 70%

  return (
    <div className="space-y-6">
      {/* Brief Completeness Score */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg text-gray-900">
            {language === 'pl' ? 'Kompletność briefu' : 'Brief completeness'}
          </h3>
          <span className="text-2xl font-bold text-indigo-600">
            {brief?.completenessScore || 0}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-indigo-600 h-2 rounded-full transition-all"
            style={{ width: `${brief?.completenessScore || 0}%` }}
          />
        </div>
      </div>

      {/* Suggestions - if brief incomplete */}
      {suggestions.length > 0 && (
        <SmartSuggestionsList
          suggestions={suggestions}
          onAccept={(suggestionId) => {
            const suggestion = suggestions.find(s => s.id === suggestionId);
            if (suggestion?.ctaAction === 'book_consultation') {
              // Open brief consultation booking
              setShowBriefConsultationModal(true);
            }
          }}
          onDismiss={(suggestionId, reason) => {
            trackSuggestionResponse(suggestionId, order.clientId, 'dismissed', reason);
          }}
          onSnooze={(suggestionId, until) => {
            trackSuggestionResponse(suggestionId, order.clientId, 'snoozed', undefined, until);
          }}
          language={language}
        />
      )}

      {/* Brief Editor */}
      <BriefEditor brief={brief} onUpdate={handleUpdateBrief} />
    </div>
  );
}

// ============================================
// EXAMPLE 5: Tracking Helper Functions
// File: /services/suggestionTracking.ts (NEW)
// ============================================

type SuggestionStatus = 'pending' | 'accepted' | 'dismissed' | 'snoozed' | 'hidden';

type SuggestionTracking = {
  suggestionId: string;
  userId: string;
  projectId?: string;
  brandId?: string;
  status: SuggestionStatus;
  shownAt: string;
  respondedAt?: string;
  snoozedUntil?: string;
  dismissReason?: string;
};

// In-memory storage (replace with DB in production)
const suggestionTrackingStore: Map<string, SuggestionTracking> = new Map();

function getTrackingKey(suggestionId: string, userId: string): string {
  return `${suggestionId}_${userId}`;
}

export function trackSuggestionShown(
  suggestionId: string, 
  userId: string, 
  context?: { projectId?: string; brandId?: string }
) {
  const key = getTrackingKey(suggestionId, userId);
  
  suggestionTrackingStore.set(key, {
    suggestionId,
    userId,
    projectId: context?.projectId,
    brandId: context?.brandId,
    status: 'pending',
    shownAt: new Date().toISOString()
  });
}

export function trackSuggestionResponse(
  suggestionId: string,
  userId: string,
  status: SuggestionStatus,
  dismissReason?: string,
  snoozedUntil?: string
) {
  const key = getTrackingKey(suggestionId, userId);
  const existing = suggestionTrackingStore.get(key);
  
  if (existing) {
    suggestionTrackingStore.set(key, {
      ...existing,
      status,
      respondedAt: new Date().toISOString(),
      dismissReason,
      snoozedUntil
    });
  }
}

export function shouldShowSuggestion(suggestionId: string, userId: string): boolean {
  const key = getTrackingKey(suggestionId, userId);
  const tracking = suggestionTrackingStore.get(key);
  
  if (!tracking) return true; // Never shown before
  
  // Don't show if hidden forever
  if (tracking.status === 'hidden') return false;
  
  // Don't show if accepted (already purchased)
  if (tracking.status === 'accepted') return false;
  
  // Check snooze expiry
  if (tracking.status === 'snoozed' && tracking.snoozedUntil) {
    const snoozeExpiry = new Date(tracking.snoozedUntil);
    if (snoozeExpiry > new Date()) {
      return false; // Still snoozed
    }
  }
  
  // Don't show same suggestion more than once per 24h
  if (tracking.shownAt) {
    const lastShown = new Date(tracking.shownAt);
    const hoursSinceShown = (Date.now() - lastShown.getTime()) / (1000 * 60 * 60);
    if (hoursSinceShown < 24 && tracking.status === 'dismissed') {
      return false;
    }
  }
  
  return true;
}

// Filter suggestions based on tracking
export function filterSuggestionsWithTracking(
  suggestions: SuggestionOffer[],
  userId: string
): SuggestionOffer[] {
  return suggestions.filter(s => shouldShowSuggestion(s.id, userId));
}

// ============================================
// EXAMPLE 6: Add Service to Order Handler
// File: /services/orderService.ts (EXTEND EXISTING)
// ============================================

function addServiceToOrder(orderId: string, suggestion: SuggestionOffer) {
  // Find the order
  const order = orders.find(o => o.id === orderId);
  if (!order) return;

  // Create additional fee based on suggestion
  const newFee: AdditionalFee = {
    id: `fee_${Date.now()}`,
    description: suggestion.title,
    amount: suggestion.price || 0,
    status: 'PENDING_APPROVAL',
    addedAt: new Date().toISOString(),
    addedBy: 'SYSTEM',
    addedByName: 'HITRO Suggestions',
    reason: suggestion.reason,
    category: 'UPSELL',
    metadata: {
      suggestionId: suggestion.id,
      suggestionType: suggestion.type
    }
  };

  // Add to order financials
  if (!order.financials) {
    order.financials = {
      basePrice: order.totalPrice,
      additionalFees: []
    };
  }

  order.financials.additionalFees?.push(newFee);

  // Notify client
  toast.success(
    `Added ${suggestion.title} to project. Awaiting your approval.`
  );

  // Save order
  updateOrder(order);
}

// ============================================
// EXAMPLE 7: Type Definitions (Add to Brand type)
// File: /types/userProfile.ts (EXTEND)
// ============================================

export type ConsultationStatus = {
  isBooked: boolean;
  type?: 'short' | 'full';
  scheduledDate?: string; // "poniedziałek, 6 stycznia 2025"
  scheduledTime?: string; // "10:00"
  isPaid?: boolean;
  isCompleted?: boolean;
  wasNoShow?: boolean;
  brandId?: string;
  brandName?: string;
  specialistName?: string;
  specialistAvatar?: string;
  specialistRole?: string;
  summary?: string; // Post-consultation summary
  recommendations?: string[]; // List of recommendations
  completedAt?: string; // ISO datetime
  noShowAt?: string; // ISO datetime
};

export type Brand = {
  // ... existing fields
  id: string;
  name: string;
  logo?: string;
  description?: string;
  brandVoice?: BrandVoice;
  directory?: BrandDirectory;
  
  // NEW: Consultation status
  consultationStatus?: ConsultationStatus;
};

export {};
