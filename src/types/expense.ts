/**
 * EXPENSE TYPES
 * 
 * Type definitions for Talent Expense Reporting System
 */

// ============================================================================
// EXPENSE CATEGORIES
// ============================================================================

export type ExpenseCategory = 
  | 'TRAVEL_MILEAGE'      // Kilometrówka
  | 'TRAVEL_PUBLIC'       // Transport publiczny
  | 'TRAVEL_TAXI'         // Taxi/Uber
  | 'ACCOMMODATION'       // Nocleg
  | 'MEALS_PER_DIEM'      // Dieta/Per diem
  | 'MEALS_ACTUAL'        // Rzeczywiste koszty posiłków
  | 'EQUIPMENT_RENTAL'    // Wynajem sprzętu
  | 'EQUIPMENT_PURCHASE'  // Zakup sprzętu
  | 'MATERIALS'           // Materiały produkcyjne
  | 'PARKING'             // Parking
  | 'TOLLS'               // Opłaty drogowe
  | 'OTHER';              // Inne

// ============================================================================
// EXPENSE STATUS
// ============================================================================

export type ExpenseStatus = 
  | 'DRAFT'               // Szkic (talent editing)
  | 'SUBMITTED'           // Wysłane do zatwierdzenia
  | 'UNDER_REVIEW'        // W trakcie weryfikacji
  | 'APPROVED'            // Zatwierdzone (ready for Change Order)
  | 'REJECTED'            // Odrzucone
  | 'PAID'                // Opłacone
  | 'DISPUTED';           // Spór

// ============================================================================
// RECEIPT STATUS
// ============================================================================

export type ReceiptStatus = 
  | 'UPLOADED'
  | 'VERIFIED'
  | 'INVALID'
  | 'MISSING';

// ============================================================================
// EXPENSE ITEM
// ============================================================================

export interface ExpenseItem {
  id: string;
  
  // Basic Info
  orderId: string;
  talentId: string;
  talentName: string;
  talentRole: string;              // e.g., "Cameraman", "Gaffer"
  
  // Category & Description
  category: ExpenseCategory;
  description: string;
  notes?: string;
  
  // Financial
  amount: number;                   // Total amount in PLN
  currency: 'PLN' | 'EUR' | 'USD';
  exchangeRate?: number;
  
  // Dates
  expenseDate: string;              // When expense occurred (YYYY-MM-DD)
  submittedAt?: string;             // When submitted (ISO)
  reviewedAt?: string;              // When reviewed (ISO)
  
  // Receipt
  receiptUrl?: string;              // URL to receipt image
  receiptStatus: ReceiptStatus;
  receiptNumber?: string;           // Invoice/receipt number
  
  // Travel-specific (if category = TRAVEL_*)
  travelDetails?: TravelExpenseDetails;
  
  // Status & Approval
  status: ExpenseStatus;
  reviewedBy?: string;              // Admin/PM ID
  reviewerName?: string;
  reviewNotes?: string;
  rejectionReason?: string;
  
  // Change Order Integration
  changeOrderId?: string;           // If approved and CO created
  isPaid: boolean;
  paidAt?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// TRAVEL EXPENSE DETAILS
// ============================================================================

export interface TravelExpenseDetails {
  // Mileage (for TRAVEL_MILEAGE)
  fromAddress?: string;
  toAddress?: string;
  distanceKm?: number;
  ratePerKm?: number;               // PLN/km (default 2.50 PLN)
  vehicleType?: 'CAR' | 'MOTORCYCLE' | 'BIKE';
  
  // Public Transport (for TRAVEL_PUBLIC)
  routeDescription?: string;        // e.g., "Warsaw → Krakow train"
  ticketType?: string;              // e.g., "2nd class", "bus"
  
  // Taxi (for TRAVEL_TAXI)
  pickupLocation?: string;
  dropoffLocation?: string;
  taxiCompany?: string;
  
  // Per Diem (for MEALS_PER_DIEM)
  daysCount?: number;
  ratePerDay?: number;              // PLN/day (default 120 PLN for Poland)
  includesBreakfast?: boolean;
  includesLunch?: boolean;
  includesDinner?: boolean;
}

// ============================================================================
// EXPENSE SUBMISSION
// ============================================================================

export interface ExpenseSubmission {
  orderId: string;
  items: ExpenseItem[];
  totalAmount: number;
  submittedBy: string;              // Talent ID
  submittedAt: string;
  notes?: string;
}

// ============================================================================
// EXPENSE APPROVAL REQUEST
// ============================================================================

export interface ExpenseApprovalRequest {
  expenseId: string;
  action: 'APPROVE' | 'REJECT' | 'REQUEST_INFO';
  reviewerId: string;
  reviewerName: string;
  notes?: string;
  rejectionReason?: string;
  
  // If approved, optionally create Change Order
  createChangeOrder?: boolean;
  changeOrderNotes?: string;
}

// ============================================================================
// EXPENSE SUMMARY (for dashboards)
// ============================================================================

export interface ExpenseSummary {
  orderId: string;
  orderTitle: string;
  clientName: string;
  
  totalSubmitted: number;           // Total submitted by talents
  totalApproved: number;            // Total approved
  totalPending: number;             // Awaiting review
  totalRejected: number;
  totalPaid: number;
  
  itemsCount: number;
  pendingCount: number;
  approvedCount: number;
  
  lastSubmittedAt?: string;
  
  talents: {
    talentId: string;
    talentName: string;
    totalAmount: number;
    itemsCount: number;
  }[];
}

// ============================================================================
// EXPENSE POLICY (company-wide rules)
// ============================================================================

export interface ExpensePolicy {
  id: string;
  name: string;
  country: 'PL' | 'US' | 'EU';
  
  // Mileage rates
  mileageRates: {
    car: number;                    // PLN/km
    motorcycle: number;
    bike: number;
  };
  
  // Per diem rates
  perDiemRates: {
    domestic: number;               // PLN/day (Poland)
    international: number;          // PLN/day (abroad)
  };
  
  // Limits
  maxMealWithoutReceipt: number;    // Max meal cost without receipt (e.g., 50 PLN)
  maxTaxiWithoutApproval: number;   // Max taxi cost without pre-approval
  
  // Receipt requirements
  receiptRequired: {
    minAmount: number;              // Require receipt above this amount
    categories: ExpenseCategory[];  // Categories that always need receipt
  };
  
  // Approval workflow
  autoApproveBelow?: number;        // Auto-approve expenses below this amount
  requiresManagerApproval: boolean;
  
  // Notes
  notes?: string;
  
  // Metadata
  effectiveFrom: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// DEFAULT POLICY (Poland)
// ============================================================================

export const DEFAULT_EXPENSE_POLICY_PL: ExpensePolicy = {
  id: 'policy-pl-2026',
  name: 'Poland Standard Policy 2026',
  country: 'PL',
  
  mileageRates: {
    car: 2.50,        // PLN/km (updated 2026)
    motorcycle: 1.20,
    bike: 0.50,
  },
  
  perDiemRates: {
    domestic: 120,    // PLN/day (Poland)
    international: 180, // PLN/day (abroad)
  },
  
  maxMealWithoutReceipt: 50,
  maxTaxiWithoutApproval: 200,
  
  receiptRequired: {
    minAmount: 100,   // Receipt required above 100 PLN
    categories: [
      'EQUIPMENT_RENTAL',
      'EQUIPMENT_PURCHASE',
      'ACCOMMODATION',
    ],
  },
  
  autoApproveBelow: 0,  // All expenses require approval
  requiresManagerApproval: true,
  
  notes: 'Based on Polish tax regulations for 2026. Mileage rates per Ministry of Infrastructure.',
  
  effectiveFrom: '2026-01-01',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// ============================================================================
// EXPENSE VALIDATION RESULT
// ============================================================================

export interface ExpenseValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  
  checks: {
    hasReceipt: boolean;
    receiptRequired: boolean;
    amountWithinPolicy: boolean;
    categoryValid: boolean;
    dateValid: boolean;
  };
}

// ============================================================================
// BULK EXPENSE OPERATIONS
// ============================================================================

export interface BulkExpenseAction {
  expenseIds: string[];
  action: 'APPROVE' | 'REJECT' | 'REQUEST_INFO';
  reviewerId: string;
  notes?: string;
}

// ============================================================================
// EXPENSE FILTERS (for dashboards)
// ============================================================================

export interface ExpenseFilters {
  orderId?: string;
  talentId?: string;
  status?: ExpenseStatus[];
  category?: ExpenseCategory[];
  minAmount?: number;
  maxAmount?: number;
  dateFrom?: string;
  dateTo?: string;
  hasReceipt?: boolean;
  isPaid?: boolean;
  searchQuery?: string;
}
