/**
 * HITRO Quote System Types
 * 
 * Quote = Oferta wysyłana do klienta z wariantami, cenami, dopłatami
 * Zastępuje PDF ofertowy linkiem do portalu, gdzie klient wybiera i płaci
 */

// ============================================================================
// QUOTE OBJECT
// ============================================================================

export interface Quote {
  id: string;
  clientId: string;
  brandId?: string;
  projectName: string; // np. "Q&A 4K Production"
  createdByPMId: string;
  createdByPMName: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  
  // Status lifecycle
  status: QuoteStatus;
  validUntil: string; // ISO date - oferta ważna X dni
  
  // Shareable link
  shareableToken: string; // secure token for public access
  publicUrl?: string; // generated URL
  
  // Variants (A/B/C)
  variants: QuoteVariant[];
  defaultVariantId?: string; // recommended variant
  
  // Participants (per-person pricing)
  participants: QuoteParticipant[];
  
  // Add-ons (optional extras)
  addOns: QuoteAddOn[];
  
  // Logistics
  logistics: QuoteLogistics;
  
  // Credits/Perks
  creditsApplied?: QuoteCredit[];
  
  // Deliverables
  deliverables: QuoteDeliverable[];
  deliveryPolicy: DeliveryPolicy;
  
  // Pricing summary
  pricingSummary: QuotePricingSummary;
  
  // Client decision
  selectedVariantId?: string;
  selectedAddOnIds?: string[];
  clientNotes?: string;
  
  // Acceptance
  acceptedAt?: string;
  acceptedByUserId?: string;
  declinedAt?: string;
  declineReason?: string;
  
  // Audit
  viewedAt?: string;
  viewCount: number;
  lastViewedAt?: string;
  
  // Session lock (soft hold)
  sessionLock?: QuoteSessionLock;
  
  // Project link (after acceptance)
  orderId?: string;
  orderCreatedAt?: string;
}

export type QuoteStatus = 
  | 'DRAFT' // PM tworzy ofertę
  | 'SENT' // Link wysłany do klienta
  | 'VIEWED' // Klient otworzył link
  | 'IN_DECISION' // Klient wybiera wariant (session active)
  | 'ACCEPTED' // Klient zaakceptował
  | 'PAID' // Płatność przetworzona
  | 'CONVERTED' // Order utworzony
  | 'EXPIRED' // Oferta wygasła (po validUntil)
  | 'DECLINED'; // Klient odrzucił

// ============================================================================
// VARIANT (Warianty A/B/C)
// ============================================================================

export interface QuoteVariant {
  id: string;
  label: string; // "A", "B", "C" lub custom
  name: {
    pl: string;
    en: string;
  }; // np. "Basic", "Standard", "Premium"
  description: {
    pl: string;
    en: string;
  };
  
  // Pricing
  pricePerPerson: number;
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Deliverables included in this variant
  deliverables: string[]; // IDs from Quote.deliverables
  
  // Features/highlights
  features: {
    pl: string[];
    en: string[];
  };
  
  // Best for...
  bestFor: {
    pl: string;
    en: string;
  };
  
  // Recommended badge
  isRecommended?: boolean;
  
  // Availability
  isAvailable: boolean;
  unavailableReason?: {
    pl: string;
    en: string;
  };
}

// ============================================================================
// PARTICIPANT (Per-person pricing)
// ============================================================================

export interface QuoteParticipant {
  id: string;
  name: string; // np. "Gaweł Zawadzki"
  role?: string; // np. "CEO", "CTO"
  email?: string;
  
  // Variant assignment
  selectedVariantId?: string; // Który wariant wybrany dla tej osoby
  
  // Notes
  notes?: string; // np. "Needs teleprompter"
}

// ============================================================================
// ADD-ONS (Opcjonalne dodatki)
// ============================================================================

export interface QuoteAddOn {
  id: string;
  type: AddOnType;
  name: {
    pl: string;
    en: string;
  };
  description: {
    pl: string;
    en: string;
  };
  
  // Pricing
  price: number;
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Scope
  scope?: {
    pl: string;
    en: string;
  }; // np. "10 shortów po 15-30 sek"
  
  // Selected by client
  isSelected: boolean;
  
  // Availability
  isAvailable: boolean;
}

export type AddOnType = 
  | 'SHORTS_PACKAGE' // Pakiet shortów
  | 'EDITING_EXTRA' // Dodatkowy montaż
  | 'GRAPHICS' // Grafiki, napisy
  | 'MUSIC_LICENSE' // Licencja muzyki
  | 'TELEPROMPTER' // Prompter
  | 'MAKEUP_STYLIST' // Stylista
  | 'TRANSLATION' // Tłumaczenie
  | 'CUSTOM'; // Custom add-on

// ============================================================================
// LOGISTICS
// ============================================================================

export interface QuoteLogistics {
  // Location
  locationType: 'CLIENT_LOCATION' | 'STUDIO' | 'OUTDOOR' | 'TBD';
  locationId?: string; // ID lokacji klienta (jeśli CLIENT_LOCATION)
  locationName?: string;
  locationAddress?: string;
  
  // Studio details (jeśli STUDIO)
  studioName?: string;
  studioCity?: string;
  studioPriceRange?: {
    min: number;
    max: number;
  };
  
  // Scheduling
  sameDay: boolean; // Wszyscy tego samego dnia?
  separateDayFeePerPerson?: number; // Dopłata za osobny dzień
  
  // Travel/Setup
  travelRequired: boolean;
  travelFee?: number;
  setupFee?: number;
  
  // Proposed dates (soft hold)
  proposedDates?: string[]; // ISO dates
  selectedDate?: string; // Client-selected date
  
  // Total logistics cost
  totalLogisticsCost: number;
}

// ============================================================================
// CREDITS & PERKS
// ============================================================================

export interface QuoteCredit {
  id: string;
  type: 'FREE_SESSION' | 'DISCOUNT_PERCENT' | 'DISCOUNT_FIXED' | 'BONUS_MINUTES';
  name: {
    pl: string;
    en: string;
  };
  description: {
    pl: string;
    en: string;
  };
  
  // Value
  value: number; // % lub PLN lub minuty
  appliedTo?: string; // Variant ID lub Add-on ID
  
  // Metadata
  reason?: string; // "Consultant no-show compensation"
  grantedByUserId?: string;
  grantedAt: string;
  expiresAt?: string;
}

// ============================================================================
// DELIVERABLES
// ============================================================================

export interface QuoteDeliverable {
  id: string;
  name: {
    pl: string;
    en: string;
  };
  description: {
    pl: string;
    en: string;
  };
  
  // File specs
  fileFormat?: string; // "MP4", "MOV", "PNG"
  resolution?: string; // "4K", "1080p"
  duration?: string; // "15-30 sec", "2-5 min"
  
  // Included in variants
  includedInVariants: string[]; // Variant IDs
  
  // Delivery
  deliveryMethod: 'CLOUD_LINK' | 'PHYSICAL_DRIVE' | 'EMAIL';
  estimatedDeliveryDays: number; // Po zakończeniu produkcji
}

export interface DeliveryPolicy {
  downloadWindowDays: number; // np. 15 dni
  cloudProvider: string; // "Google Drive", "Dropbox"
  fileRetentionDays: number; // Jak długo trzymamy pliki
  redeliveryFee?: number; // Opłata za ponowne wysłanie (po wygaśnięciu)
  instructions: {
    pl: string;
    en: string;
  };
}

// ============================================================================
// PRICING SUMMARY
// ============================================================================

export interface QuotePricingSummary {
  // Base (variants × participants)
  baseSubtotal: number;
  
  // Add-ons
  addOnsSubtotal: number;
  
  // Logistics
  logisticsSubtotal: number;
  
  // Credits
  creditsDiscount: number;
  
  // Subtotal
  subtotal: number;
  
  // Tax
  vatRate?: number; // 23% in Poland
  vatAmount?: number;
  
  // Total
  total: number;
  currency: 'PLN' | 'USD' | 'EUR';
  
  // Breakdown (line items)
  lineItems: QuoteLineItem[];
}

export interface QuoteLineItem {
  id: string;
  type: 'VARIANT' | 'ADD_ON' | 'LOGISTICS' | 'CREDIT' | 'TAX';
  label: {
    pl: string;
    en: string;
  };
  description?: {
    pl: string;
    en: string;
  };
  quantity?: number;
  unitPrice?: number;
  totalPrice: number;
  isDiscount?: boolean; // Dla credits
}

// ============================================================================
// SESSION LOCK (Soft Hold)
// ============================================================================

export interface QuoteSessionLock {
  sessionId: string;
  userId: string;
  lockedAt: string; // ISO
  expiresAt: string; // ISO (locked + 30-60 min)
  isActive: boolean;
  
  // Locked slots
  lockedSlots?: {
    date: string;
    timeSlot: string;
    resourceId?: string; // Studio, talent, etc.
  }[];
}

// ============================================================================
// QUOTE EVENTS (Audit Trail)
// ============================================================================

export interface QuoteEvent {
  id: string;
  quoteId: string;
  type: QuoteEventType;
  userId?: string;
  userName?: string;
  timestamp: string; // ISO
  metadata?: Record<string, any>;
}

export type QuoteEventType = 
  | 'CREATED'
  | 'UPDATED'
  | 'SENT'
  | 'VIEWED'
  | 'VARIANT_SELECTED'
  | 'ADDON_TOGGLED'
  | 'LOCATION_SELECTED'
  | 'SESSION_STARTED'
  | 'SESSION_EXPIRED'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'PAID'
  | 'ORDER_CREATED'
  | 'EXPIRED';

// ============================================================================
// HELPERS / UTILITIES
// ============================================================================

export interface QuoteVariantComparison {
  variantA: QuoteVariant;
  variantB: QuoteVariant;
  variantC: QuoteVariant;
  
  // Comparison matrix
  featureComparison: {
    feature: string;
    variantA: boolean | string;
    variantB: boolean | string;
    variantC: boolean | string;
  }[];
}

export interface QuoteStatistics {
  totalQuotes: number;
  sentQuotes: number;
  viewedQuotes: number;
  acceptedQuotes: number;
  declinedQuotes: number;
  expiredQuotes: number;
  conversionRate: number; // accepted / sent
  avgTimeToDecision: number; // hours
  avgQuoteValue: number;
}
