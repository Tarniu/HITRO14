/**
 * HITRO CORE TYPES - UNIFIED DATA MODEL
 * 
 * Wszystkie typy w jednym miejscu dla spójności całej aplikacji
 */

// ============================================================================
// USER & ROLES
// ============================================================================

export type UserType = 'client' | 'talent' | 'admin';

// View Mode for order details and tabs
export type ViewMode = 'client' | 'admin' | 'talent' | 'production_manager';

export type User = {
  id: string;
  email: string;
  type: UserType;
  name: string;
  profilePicture?: string;
  phone?: string;
  timeZone?: string;
  language?: 'pl' | 'en';
  notificationPreferences?: {
    email: boolean;
    inApp: boolean;
    whatsapp: boolean;
  };
  // Onboarding flags (for talents)
  hasCompletedOnboarding?: boolean;
  onboardingCompletedAt?: string;
};

// ============================================================================
// PROJECT / ORDER (UNIFIED)
// ============================================================================

export type ProjectStatus =
  | 'draft' // Szkic (wizard nie ukończony)
  | 'pending_payment' // Czeka na płatność
  | 'confirmed' // Potwierdzony, nie rozpoczęty
  | 'in_progress' // W trakcie realizacji
  | 'paused' // Wstrzymany
  | 'delayed' // Opóźniony
  | 'completed' // Ukończony
  | 'cancelled' // Anulowany
  | 'archived'; // Zarchiwizowany

export type ProductionStage =
  | 'preprod' // Pre-produkcja
  | 'production' // Produkcja (zdjęcia)
  | 'postprod' // Post-produkcja
  | 'delivery' // Dostawa
  | 'completed'; // Ukończony

// NEW: Production Manager Assignment Status
export type ProductionManagerAssignmentStatus =
  | 'PENDING' // Czekamy na automatyczne przypisanie
  | 'PENDING_ACCEPTANCE' // Opiekun został zaproponowany, czeka na akceptację
  | 'ACCEPTED' // Opiekun zaakceptował projekt
  | 'REJECTED' // Opiekun odrzucił projekt
  | 'ASSIGNED' // Kierownik produkcji przypisany (legacy/ręczne przypisanie przez admina)
  | 'FAILED'; // Auto-assign się nie udał, wymagana ręczna decyzja

// NEW: PM Decline Reason (structured)
export type PMDeclineReason =
  | 'UNAVAILABLE' // Brak dostępności czasowej
  | 'CONFLICT' // Konflikt z innym projektem
  | 'SKILL_MISMATCH' // Brak kompetencji do typu projektu
  | 'DEADLINE_TOO_SHORT' // Za krótki deadline / rush
  | 'CLIENT_ISSUE' // Klient/problem formalny (brief/asset/legal)
  | 'OTHER'; // Inne (z opisem)

// NEW: PM Assignment Event (history tracking)
export type PMAssignmentEvent = {
  talentId: string;
  talentName: string;
  offeredAt: string; // ISO timestamp
  decidedAt?: string; // ISO timestamp
  decision: 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
  declineReason?: PMDeclineReason;
  declineReasonText?: string; // Dodatkowy opis
  declineSuggestion?: string; // "Co zrobić dalej"
  slaDeadline: string; // ISO timestamp
};

// NEW: PM Compensation - SUCCESS FEES SYSTEM

export type SuccessFeeType = 
  | 'ON_TIME_DELIVERY'        // +10-15% if delivered on time
  | 'SLA_COMMUNICATION'       // +5-10% if SLA met
  | 'QUALITY_LOW_CHAOS'       // +5-15% if low revisions + no defects
  | 'CLIENT_SATISFACTION';    // +0-10% if NPS/CSAT high

export type SuccessFee = {
  type: SuccessFeeType;
  basePercentage: number;        // % of base fee (e.g., 10%)
  maxAmount: number;             // maximum PLN amount
  earnedPercentage?: number;     // actual earned (0-basePercentage)
  earnedAmount?: number;         // calculated PLN amount
  status: 'PENDING' | 'EARNED' | 'PARTIAL' | 'MISSED';
  reason?: string;               // why earned/missed/partial
  evaluatedAt?: string;          // ISO timestamp
  triggers: {
    condition: string;           // human-readable condition
    met?: boolean;               // if evaluated, was it met?
  }[];
};

export type PMCompensationComplete = {
  // Base fee (guaranteed)
  baseFee: {
    amount: number;
    capacityUnits: number;       // 1-5
    currency: string;
    calculation: string;         // "3 units × 750 PLN"
    rushMultiplier?: number;     // 1.0-1.6 (if rush project)
    baseBeforeRush?: number;     // original base before rush multiplier
  };
  
  // Success fees (bonuses)
  successFees: SuccessFee[];
  totalSuccessFees: number;      // sum of earned
  totalPotentialSuccessFees: number; // sum of max possible
  
  // Total compensation
  totalCompensation: number;     // base + earned success fees
  projectedMin: number;          // base only (guaranteed)
  projectedMax: number;          // base + all success fees
  
  // Payment status
  status: 'PENDING' | 'IN_PROGRESS' | 'EVALUATION' | 'APPROVED' | 'PAID';
  paidAt?: string;
  
  // Breakdown for transparency
  breakdown: string[];           // ["Base: 2,300 PLN", "On-Time: +345 PLN", ...]
};

// Legacy type for backward compatibility
export type PMCompensation = {
  type: 'FIXED' | 'PERCENTAGE';
  amount?: number; // kwota stała (PLN)
  percentage?: number; // % od wartości projektu
  estimatedTotal?: number; // obliczona wartość
  currency?: string;
  description?: string; // np. "Komunikacja, harmonogram, koordynacja"
};

// PM Performance Metrics (for success fees evaluation)
export type PMPerformanceMetrics = {
  // On-Time Delivery
  deliveryStatus: 'ON_TIME' | 'DELAYED' | 'AT_RISK' | 'PENDING';
  plannedDeadline?: string;      // ISO timestamp
  actualDelivery?: string;       // ISO timestamp
  daysDelayed?: number;
  atRiskWarningsCount?: number;  // number of "At Risk" flags raised
  
  // SLA Communication
  avgResponseTimeMinutes?: number;
  slaComplianceRate?: number;    // 0-100%
  nextActionsCompleted?: number;
  nextActionsTotal?: number;
  missedSLACount?: number;       // number of SLA breaches
  
  // Quality / Low Chaos
  revisionRounds: number;
  revisionThreshold: number;     // max allowed
  criticalDefects: string[];     // ["Missing brand assets", "No consultation link"]
  qualityScore?: number;         // 0-100 calculated
  
  // Client Satisfaction
  npsScore?: number;             // 0-10
  csatScore?: number;            // 1-5
  clientFeedback?: string;
  
  // Calculated at project completion
  evaluatedAt?: string;          // ISO timestamp
  evaluatedBy?: string;          // admin user ID
};

// ============================================================================
// TALENT COMPENSATION SYSTEM
// ============================================================================

export type TalentRole = 
  | 'CAMERA_OPERATOR'
  | 'EDITOR'
  | 'MOTION_DESIGNER'
  | 'COLORIST'
  | 'SOUND_DESIGNER'
  | 'DOP'                    // Director of Photography
  | 'GAFFER'                 // Lighting
  | 'PHOTOGRAPHER'
  | 'ASSISTANT';

export type TalentSuccessFeeType =
  | 'FIRST_PASS_APPROVAL'     // +10-20% if first pass approved (no revisions)
  | 'LOW_REWORK'              // +5-15% if minimal rework needed
  | 'ON_TIME_DELIVERY'        // +5-10% if delivered on time
  | 'CLIENT_SATISFACTION';    // +0-5% if high rating

export type TalentSuccessFee = {
  type: TalentSuccessFeeType;
  basePercentage: number;
  maxAmount: number;
  earnedPercentage?: number;
  earnedAmount?: number;
  status: 'PENDING' | 'EARNED' | 'PARTIAL' | 'MISSED';
  reason?: string;
  evaluatedAt?: string;
  triggers: {
    condition: string;
    met?: boolean;
  }[];
};

export type TalentCompensationComplete = {
  // Base fee (hourly or day rate)
  baseFee: {
    amount: number;
    hourlyRate?: number;         // hourly rate
    hours?: number;              // total hours worked
    dayRate?: number;            // alternative: day rate
    days?: number;               // alternative: days worked
    currency: string;
    calculation: string;         // "8h × 120 PLN/h"
    rushMultiplier?: number;      // 1.0-1.5 (lower than PM)
    baseBeforeRush?: number;
  };
  
  // Success fees (bonuses)
  successFees: TalentSuccessFee[];
  totalSuccessFees: number;
  totalPotentialSuccessFees: number;
  
  // Total compensation
  totalCompensation: number;
  projectedMin: number;           // base only (guaranteed)
  projectedMax: number;           // base + all success fees
  
  // Payment status
  status: 'PENDING' | 'IN_PROGRESS' | 'EVALUATION' | 'APPROVED' | 'PAID';
  paidAt?: string;
  
  // Breakdown
  breakdown: string[];
};

// Talent Performance Metrics (for success fees evaluation)
export type TalentPerformanceMetrics = {
  // First-Pass Approval
  firstPassApproved: boolean;
  revisionRounds: number;
  revisionThreshold: number;      // max allowed
  
  // Low Rework
  reworkHours?: number;           // hours spent on rework
  reworkThreshold?: number;       // max allowed hours
  criticalIssues: string[];       // ["Audio sync off", "Color grading redo"]
  
  // On-Time Delivery
  deliveryStatus: 'ON_TIME' | 'DELAYED' | 'EARLY';
  plannedDeadline?: string;
  actualDelivery?: string;
  hoursDelayed?: number;
  
  // Client Satisfaction
  clientRating?: number;          // 1-5 stars
  clientFeedback?: string;
  qualityScore?: number;          // 0-100
  
  // Evaluated
  evaluatedAt?: string;
  evaluatedBy?: string;
};

export type Order = {
  id: string;
  orderNumber: string; // Human-readable (e.g., "HITRO-2025-001")
  
  // Relations
  clientId: string;
  clientName: string;
  brandId?: string; // Z Client Brands
  packageId: string;
  packageName: string;
  // Snapshot of compiled plan used to materialize tasks
  packageCompileId?: string;
  packageCompileSnapshot?: any;
  
  // Production Manager / Project Owner
  productionManagerId?: string; // ID talentu lub admina
  productionManagerType?: 'TALENT' | 'ADMIN';
  productionManagerName?: string;
  productionManagerAssignedAt?: string;
  productionManagerAssignmentStatus?: ProductionManagerAssignmentStatus; // NEW
  productionManagerScore?: number; // 0-100, ocena performance jako PM
  productionManagerAvatar?: string; // NEW: Avatar for UI
  productionManagerRole?: string; // NEW: Display role (e.g., "Kierownik produkcji")
  productionManagerEmail?: string; // NEW: Contact email
  productionManagerPhone?: string; // NEW: Contact phone
  
  // NEW: PM SLA Tracking
  pmOfferSentAt?: string; // ISO timestamp kiedy wysłano ofertę
  pmOfferDeadline?: string; // ISO timestamp deadline decyzji
  pmOfferTimezone?: string; // PM's timezone (e.g., "Europe/Warsaw")
  
  // NEW: PM Compensation
  productionManagerCompensation?: PMCompensation;
  productionManagerCompensationComplete?: PMCompensationComplete; // NEW: Full compensation with success fees
  productionManagerPerformanceMetrics?: PMPerformanceMetrics;     // NEW: Performance tracking
  
  // NEW: PM Assignment History (odrzucenia, wygaśnięcia)
  pmAssignmentHistory?: PMAssignmentEvent[];
  
  // NEW: PM CAPACITY FIELDS
  // Project complexity & scope
  customScope?: boolean; // Is this a custom project (not package)
  briefQuality?: 'COMPLETE' | 'INCOMPLETE'; // Brief completeness assessment
  scopeRisk?: 'LOW' | 'MEDIUM' | 'HIGH'; // Risk of scope changes
  rushDelivery?: boolean; // Express/rush flag
  briefText?: string; // Brief content for length analysis
  customizations?: Record<string, any>; // Package customizations
  
  // Team & coordination
  crewRequirements?: Array<{ role: string; required?: boolean }>; // Required crew roles
  selectedTalents?: Array<{ 
    talentId: string; 
    role: string;
    compensation?: TalentCompensationComplete;      // NEW: Talent compensation
    performanceMetrics?: TalentPerformanceMetrics;  // NEW: Talent performance
  }>; // Selected talents
  
  // Feedback & approvals
  maxRevisionRounds?: number; // Max allowed revision rounds
  estimatedRevisionRounds?: number; // Estimated rounds needed
  approvers?: Array<{ name: string; email: string; role?: string }>; // Project approvers
  stakeholders?: Array<{ name: string; email: string; role?: string }>; // Project stakeholders
  
  // Assets & inputs
  brandAssets?: Array<{ type: string; url: string; name?: string }>; // Brand assets provided
  locationStatus?: 'CONFIRMED' | 'PENDING' | 'TBD'; // Location confirmation status
  location?: string; // Location name/address
  clientMaterialsStatus?: 'PROVIDED' | 'MISSING' | 'PENDING'; // Client materials status
  requiresClientFootage?: boolean; // Requires client-provided footage
  clientFootageProvided?: boolean; // Client footage received
  
  // Distribution & legal
  distributionChannels?: string[]; // Target distribution channels
  legalRequirements?: 'COMPLETE' | 'PENDING'; // Legal requirements status
  musicLicensingStatus?: 'COMPLETE' | 'PENDING'; // Music licensing status
  
  // Shoot details
  shootDate?: string; // ISO date for shoot
  
  // PM decline tracking
  productionManagerDeclineReason?: string; // Decline reason code
  productionManagerDeclineReasonText?: string; // Decline reason description
  
  // Cached load score (updated on scope changes)
  cachedLoadScore?: number; // 0-100
  cachedCapacityUnits?: number; // 1-5
  
  // Status & Stage
  status: ProjectStatus;
  currentStage: ProductionStage;
  
  // Timeline
  createdAt: string;
  confirmedAt?: string;
  startDate?: string; // Planowany start
  expectedEndDate?: string; // Planowane zakończenie
  actualEndDate?: string; // Faktyczne zakończenie
  
  // Tasks
  tasks: OrderTask[];
  
  // Team
  talents: OrderTalent[]; // Przypisani talenty
  locations: OrderLocation[]; // Lokacje
  gear: OrderGear[]; // Sprzęt
  
  // Timeline & Milestones
  milestones: ProjectMilestone[];
  
  // Financials
  financials: ProjectFinancials;
  
  // Legacy payment fields (for backward compatibility)
  paymentMethod?: 'card' | 'invoice' | 'transfer' | 'order_now_pay_later';
  paymentStatus?: 'PENDING' | 'PAID' | 'REFUNDED';
  totalPrice?: number;
  currency?: string;
  netPrice?: number;
  vatAmount?: number;
  vatRate?: number;
  
  // Events & Changes
  events: ProjectEvent[];
  
  // Communication
  chatMessages: ChatMessage[];
  activityLog: ActivityLogEntry[];
  
  // Client Team Members
  members?: ProjectMember[]; // Client-side collaborators
  teamActivityLog?: TeamActivityLogEntry[]; // Team management history
  accessRequests?: AccessRequest[]; // Pending access requests
  approvalSettings?: ProjectApprovalSettings; // Approval policy
  
  // Brief & Requirements
  brief?: ProjectBrief;
  requirements?: ProjectRequirements;
  
  // Brief Consultation
  consultation?: BriefConsultation;
  
  // Outcome Plan - Strategic Spine
  outcomePlan?: OutcomePlan;
  
  // Legal Documents & Contracts
  legalDocuments?: LegalDocument[];
  
  // Policy Template (Surcharges & Costs)
  projectPolicyTemplate?: 'employment' | 'b2b' | 'custom'; // Project-level policy template override
  projectPolicyTemplateReason?: string; // Reason for custom template (audit trail)
  projectPolicyTemplateSetAt?: string; // ISO timestamp when template was set
  projectPolicyTemplateSetBy?: string; // User ID who set the template
  
  // Metadata
  tags?: string[];
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  internalNotes?: string;
  
  updatedAt: string;
};
