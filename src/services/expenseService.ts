/**
 * EXPENSE SERVICE
 * 
 * Backend logic for Talent Expense Reporting System
 * Handles CRUD, validation, approval workflow, and Change Order integration
 */

import {
  ExpenseItem,
  ExpenseCategory,
  ExpenseStatus,
  ReceiptStatus,
  ExpenseApprovalRequest,
  ExpenseSummary,
  ExpensePolicy,
  DEFAULT_EXPENSE_POLICY_PL,
  ExpenseValidation,
  TravelExpenseDetails,
  ExpenseFilters,
} from '../types/expense';
import { generateChangeOrder } from './changeOrderService';
import { ChangeOrderType } from '../types/changeOrder';

// ============================================================================
// IN-MEMORY STORAGE (Replace with Supabase in production)
// ============================================================================

let expenses: ExpenseItem[] = [];
let expenseIdCounter = 1;

// ============================================================================
// CRUD OPERATIONS
// ============================================================================

/**
 * Create new expense item
 */
export async function createExpense(
  data: Omit<ExpenseItem, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'isPaid'>
): Promise<ExpenseItem> {
  const now = new Date().toISOString();
  
  const expense: ExpenseItem = {
    ...data,
    id: `EXP-${String(expenseIdCounter++).padStart(6, '0')}`,
    status: 'DRAFT',
    isPaid: false,
    createdAt: now,
    updatedAt: now,
  };
  
  expenses.push(expense);
  return expense;
}

/**
 * Get expense by ID
 */
export async function getExpense(id: string): Promise<ExpenseItem | null> {
  return expenses.find(e => e.id === id) || null;
}

/**
 * Get all expenses for an order
 */
export async function getExpensesByOrder(orderId: string): Promise<ExpenseItem[]> {
  return expenses.filter(e => e.orderId === orderId);
}

/**
 * Get all expenses for a talent
 */
export async function getExpensesByTalent(talentId: string): Promise<ExpenseItem[]> {
  return expenses.filter(e => e.talentId === talentId);
}

/**
 * Get expenses with filters
 */
export async function getExpenses(filters?: ExpenseFilters): Promise<ExpenseItem[]> {
  let filtered = [...expenses];
  
  if (!filters) return filtered;
  
  if (filters.orderId) {
    filtered = filtered.filter(e => e.orderId === filters.orderId);
  }
  
  if (filters.talentId) {
    filtered = filtered.filter(e => e.talentId === filters.talentId);
  }
  
  if (filters.status && filters.status.length > 0) {
    filtered = filtered.filter(e => filters.status!.includes(e.status));
  }
  
  if (filters.category && filters.category.length > 0) {
    filtered = filtered.filter(e => filters.category!.includes(e.category));
  }
  
  if (filters.minAmount !== undefined) {
    filtered = filtered.filter(e => e.amount >= filters.minAmount!);
  }
  
  if (filters.maxAmount !== undefined) {
    filtered = filtered.filter(e => e.amount <= filters.maxAmount!);
  }
  
  if (filters.dateFrom) {
    filtered = filtered.filter(e => e.expenseDate >= filters.dateFrom!);
  }
  
  if (filters.dateTo) {
    filtered = filtered.filter(e => e.expenseDate <= filters.dateTo!);
  }
  
  if (filters.hasReceipt !== undefined) {
    filtered = filtered.filter(e => 
      filters.hasReceipt ? !!e.receiptUrl : !e.receiptUrl
    );
  }
  
  if (filters.isPaid !== undefined) {
    filtered = filtered.filter(e => e.isPaid === filters.isPaid);
  }
  
  if (filters.searchQuery) {
    const query = filters.searchQuery.toLowerCase();
    filtered = filtered.filter(e => 
      e.description.toLowerCase().includes(query) ||
      e.talentName.toLowerCase().includes(query) ||
      e.id.toLowerCase().includes(query)
    );
  }
  
  return filtered;
}

/**
 * Update expense
 */
export async function updateExpense(
  id: string,
  updates: Partial<ExpenseItem>
): Promise<ExpenseItem> {
  const index = expenses.findIndex(e => e.id === id);
  
  if (index === -1) {
    throw new Error(`Expense ${id} not found`);
  }
  
  expenses[index] = {
    ...expenses[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  return expenses[index];
}

/**
 * Delete expense
 */
export async function deleteExpense(id: string): Promise<void> {
  const index = expenses.findIndex(e => e.id === id);
  
  if (index === -1) {
    throw new Error(`Expense ${id} not found`);
  }
  
  // Only allow deletion of drafts
  if (expenses[index].status !== 'DRAFT') {
    throw new Error('Only draft expenses can be deleted');
  }
  
  expenses.splice(index, 1);
}

// ============================================================================
// SUBMISSION & APPROVAL WORKFLOW
// ============================================================================

/**
 * Submit expense for approval
 */
export async function submitExpense(id: string): Promise<ExpenseItem> {
  const expense = await getExpense(id);
  
  if (!expense) {
    throw new Error(`Expense ${id} not found`);
  }
  
  if (expense.status !== 'DRAFT') {
    throw new Error('Only draft expenses can be submitted');
  }
  
  // Validate before submission
  const validation = await validateExpense(expense);
  
  if (!validation.isValid) {
    throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
  }
  
  return updateExpense(id, {
    status: 'SUBMITTED',
    submittedAt: new Date().toISOString(),
  });
}

/**
 * Submit multiple expenses at once
 */
export async function submitExpensesBulk(ids: string[]): Promise<ExpenseItem[]> {
  const results: ExpenseItem[] = [];
  
  for (const id of ids) {
    try {
      const submitted = await submitExpense(id);
      results.push(submitted);
    } catch (error) {
      console.error(`Failed to submit ${id}:`, error);
    }
  }
  
  return results;
}

/**
 * Review expense (approve/reject)
 */
export async function reviewExpense(
  request: ExpenseApprovalRequest
): Promise<ExpenseItem> {
  const expense = await getExpense(request.expenseId);
  
  if (!expense) {
    throw new Error(`Expense ${request.expenseId} not found`);
  }
  
  if (expense.status !== 'SUBMITTED' && expense.status !== 'UNDER_REVIEW') {
    throw new Error('Only submitted expenses can be reviewed');
  }
  
  const now = new Date().toISOString();
  
  if (request.action === 'APPROVE') {
    // Approve expense
    const updated = await updateExpense(request.expenseId, {
      status: 'APPROVED',
      reviewedBy: request.reviewerId,
      reviewerName: request.reviewerName,
      reviewedAt: now,
      reviewNotes: request.notes,
    });
    
    // Optionally create Change Order
    if (request.createChangeOrder) {
      const changeOrder = await generateChangeOrder({
        orderId: expense.orderId,
        type: 'EXPENSE_REIMBURSEMENT',
        description: `Expense reimbursement: ${expense.description}`,
        adjustmentAmount: expense.amount,
        reason: `Approved expense for ${expense.talentName} - ${expense.category}`,
        requestedBy: request.reviewerId,
        requestedByName: request.reviewerName,
        notes: request.changeOrderNotes || request.notes,
        relatedExpenseId: expense.id,
      });
      
      await updateExpense(request.expenseId, {
        changeOrderId: changeOrder.id,
      });
    }
    
    return updated;
  } else if (request.action === 'REJECT') {
    // Reject expense
    return updateExpense(request.expenseId, {
      status: 'REJECTED',
      reviewedBy: request.reviewerId,
      reviewerName: request.reviewerName,
      reviewedAt: now,
      reviewNotes: request.notes,
      rejectionReason: request.rejectionReason,
    });
  } else {
    // Request more info
    return updateExpense(request.expenseId, {
      status: 'UNDER_REVIEW',
      reviewedBy: request.reviewerId,
      reviewerName: request.reviewerName,
      reviewNotes: request.notes,
    });
  }
}

/**
 * Mark expense as paid
 */
export async function markExpenseAsPaid(id: string): Promise<ExpenseItem> {
  const expense = await getExpense(id);
  
  if (!expense) {
    throw new Error(`Expense ${id} not found`);
  }
  
  if (expense.status !== 'APPROVED') {
    throw new Error('Only approved expenses can be marked as paid');
  }
  
  return updateExpense(id, {
    isPaid: true,
    paidAt: new Date().toISOString(),
    status: 'PAID',
  });
}

// ============================================================================
// VALIDATION
// ============================================================================

/**
 * Validate expense against policy
 */
export async function validateExpense(
  expense: ExpenseItem,
  policy: ExpensePolicy = DEFAULT_EXPENSE_POLICY_PL
): Promise<ExpenseValidation> {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Check if receipt is present
  const hasReceipt = !!expense.receiptUrl && expense.receiptStatus === 'UPLOADED';
  
  // Check if receipt is required
  const receiptRequired = 
    expense.amount >= policy.receiptRequired.minAmount ||
    policy.receiptRequired.categories.includes(expense.category);
  
  if (receiptRequired && !hasReceipt) {
    errors.push(`Receipt required for ${expense.category} above ${policy.receiptRequired.minAmount} PLN`);
  }
  
  // Check amount limits
  let amountWithinPolicy = true;
  
  if (expense.category === 'MEALS_ACTUAL' && !hasReceipt) {
    if (expense.amount > policy.maxMealWithoutReceipt) {
      warnings.push(`Meal expense without receipt exceeds policy limit (${policy.maxMealWithoutReceipt} PLN)`);
      amountWithinPolicy = false;
    }
  }
  
  if (expense.category === 'TRAVEL_TAXI' && expense.amount > policy.maxTaxiWithoutApproval) {
    warnings.push(`Taxi expense exceeds auto-approval limit (${policy.maxTaxiWithoutApproval} PLN). Requires manager approval.`);
  }
  
  // Check category validity
  const categoryValid = Object.values(expense.category).length > 0;
  
  if (!categoryValid) {
    errors.push('Invalid expense category');
  }
  
  // Check date validity
  const expenseDate = new Date(expense.expenseDate);
  const today = new Date();
  const dateValid = expenseDate <= today;
  
  if (!dateValid) {
    errors.push('Expense date cannot be in the future');
  }
  
  // Check description
  if (!expense.description || expense.description.trim().length < 5) {
    errors.push('Description must be at least 5 characters');
  }
  
  // Check amount
  if (expense.amount <= 0) {
    errors.push('Amount must be greater than 0');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    checks: {
      hasReceipt,
      receiptRequired,
      amountWithinPolicy,
      categoryValid,
      dateValid,
    },
  };
}

// ============================================================================
// CALCULATIONS
// ============================================================================

/**
 * Calculate mileage expense
 */
export function calculateMileage(
  distanceKm: number,
  vehicleType: 'CAR' | 'MOTORCYCLE' | 'BIKE' = 'CAR',
  policy: ExpensePolicy = DEFAULT_EXPENSE_POLICY_PL
): number {
  const rates = policy.mileageRates;
  
  const ratePerKm = 
    vehicleType === 'CAR' ? rates.car :
    vehicleType === 'MOTORCYCLE' ? rates.motorcycle :
    rates.bike;
  
  return Math.round(distanceKm * ratePerKm * 100) / 100;
}

/**
 * Calculate per diem
 */
export function calculatePerDiem(
  daysCount: number,
  isInternational: boolean = false,
  policy: ExpensePolicy = DEFAULT_EXPENSE_POLICY_PL
): number {
  const ratePerDay = isInternational 
    ? policy.perDiemRates.international 
    : policy.perDiemRates.domestic;
  
  return daysCount * ratePerDay;
}

/**
 * Calculate distance between addresses (mock - would use Google Maps API)
 */
export async function calculateDistance(
  fromAddress: string,
  toAddress: string
): Promise<number> {
  // Mock implementation - in production use Google Maps Distance Matrix API
  // For now, return random distance between 10-100 km
  return Math.floor(Math.random() * 90) + 10;
}

// ============================================================================
// SUMMARIES & REPORTS
// ============================================================================

/**
 * Get expense summary for an order
 */
export async function getExpenseSummaryForOrder(
  orderId: string
): Promise<ExpenseSummary> {
  const orderExpenses = await getExpensesByOrder(orderId);
  
  const totalSubmitted = orderExpenses
    .filter(e => ['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'PAID'].includes(e.status))
    .reduce((sum, e) => sum + e.amount, 0);
  
  const totalApproved = orderExpenses
    .filter(e => ['APPROVED', 'PAID'].includes(e.status))
    .reduce((sum, e) => sum + e.amount, 0);
  
  const totalPending = orderExpenses
    .filter(e => ['SUBMITTED', 'UNDER_REVIEW'].includes(e.status))
    .reduce((sum, e) => sum + e.amount, 0);
  
  const totalRejected = orderExpenses
    .filter(e => e.status === 'REJECTED')
    .reduce((sum, e) => sum + e.amount, 0);
  
  const totalPaid = orderExpenses
    .filter(e => e.status === 'PAID')
    .reduce((sum, e) => sum + e.amount, 0);
  
  // Group by talent
  const talentMap = new Map<string, { 
    talentId: string; 
    talentName: string; 
    totalAmount: number; 
    itemsCount: number;
  }>();
  
  orderExpenses.forEach(expense => {
    const existing = talentMap.get(expense.talentId);
    
    if (existing) {
      existing.totalAmount += expense.amount;
      existing.itemsCount += 1;
    } else {
      talentMap.set(expense.talentId, {
        talentId: expense.talentId,
        talentName: expense.talentName,
        totalAmount: expense.amount,
        itemsCount: 1,
      });
    }
  });
  
  const lastSubmitted = orderExpenses
    .filter(e => e.submittedAt)
    .sort((a, b) => b.submittedAt!.localeCompare(a.submittedAt!))
    [0];
  
  return {
    orderId,
    orderTitle: `Order ${orderId}`, // Would fetch from order service
    clientName: 'Client Name',      // Would fetch from order service
    totalSubmitted,
    totalApproved,
    totalPending,
    totalRejected,
    totalPaid,
    itemsCount: orderExpenses.length,
    pendingCount: orderExpenses.filter(e => ['SUBMITTED', 'UNDER_REVIEW'].includes(e.status)).length,
    approvedCount: orderExpenses.filter(e => ['APPROVED', 'PAID'].includes(e.status)).length,
    lastSubmittedAt: lastSubmitted?.submittedAt,
    talents: Array.from(talentMap.values()),
  };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get category label
 */
export function getCategoryLabel(category: ExpenseCategory, locale: 'pl' | 'en' = 'pl'): string {
  const labels: Record<ExpenseCategory, { pl: string; en: string }> = {
    TRAVEL_MILEAGE: { pl: 'Kilometrówka', en: 'Mileage' },
    TRAVEL_PUBLIC: { pl: 'Transport publiczny', en: 'Public Transport' },
    TRAVEL_TAXI: { pl: 'Taxi/Uber', en: 'Taxi/Uber' },
    ACCOMMODATION: { pl: 'Nocleg', en: 'Accommodation' },
    MEALS_PER_DIEM: { pl: 'Dieta', en: 'Per Diem' },
    MEALS_ACTUAL: { pl: 'Posiłki', en: 'Meals' },
    EQUIPMENT_RENTAL: { pl: 'Wynajem sprzętu', en: 'Equipment Rental' },
    EQUIPMENT_PURCHASE: { pl: 'Zakup sprzętu', en: 'Equipment Purchase' },
    MATERIALS: { pl: 'Materiały', en: 'Materials' },
    PARKING: { pl: 'Parking', en: 'Parking' },
    TOLLS: { pl: 'Opłaty drogowe', en: 'Tolls' },
    OTHER: { pl: 'Inne', en: 'Other' },
  };
  
  return labels[category][locale];
}

/**
 * Get status label
 */
export function getStatusLabel(status: ExpenseStatus, locale: 'pl' | 'en' = 'pl'): string {
  const labels: Record<ExpenseStatus, { pl: string; en: string }> = {
    DRAFT: { pl: 'Szkic', en: 'Draft' },
    SUBMITTED: { pl: 'Wysłane', en: 'Submitted' },
    UNDER_REVIEW: { pl: 'W weryfikacji', en: 'Under Review' },
    APPROVED: { pl: 'Zatwierdzone', en: 'Approved' },
    REJECTED: { pl: 'Odrzucone', en: 'Rejected' },
    PAID: { pl: 'Opłacone', en: 'Paid' },
    DISPUTED: { pl: 'Spór', en: 'Disputed' },
  };
  
  return labels[status][locale];
}

/**
 * Get category icon
 */
export function getCategoryIcon(category: ExpenseCategory): string {
  const icons: Record<ExpenseCategory, string> = {
    TRAVEL_MILEAGE: '🚗',
    TRAVEL_PUBLIC: '🚆',
    TRAVEL_TAXI: '🚕',
    ACCOMMODATION: '🏨',
    MEALS_PER_DIEM: '🍽️',
    MEALS_ACTUAL: '🍕',
    EQUIPMENT_RENTAL: '📷',
    EQUIPMENT_PURCHASE: '🛒',
    MATERIALS: '📦',
    PARKING: '🅿️',
    TOLLS: '🛣️',
    OTHER: '📝',
  };
  
  return icons[category];
}

// ============================================================================
// SEED DATA (for testing)
// ============================================================================

export function seedExpenseData() {
  const now = new Date().toISOString();
  const yesterday = new Date(Date.now() - 86400000).toISOString();
  
  expenses = [
    {
      id: 'EXP-000001',
      orderId: 'ORD-001234',
      talentId: 'TAL-001',
      talentName: 'Jan Kowalski',
      talentRole: 'Cameraman',
      category: 'TRAVEL_MILEAGE',
      description: 'Travel from Warsaw to shoot location',
      amount: 300,
      currency: 'PLN',
      expenseDate: yesterday.split('T')[0],
      receiptUrl: 'https://example.com/receipt1.jpg',
      receiptStatus: 'UPLOADED',
      travelDetails: {
        fromAddress: 'Warsaw, Marszałkowska 1',
        toAddress: 'Krakow, Rynek Główny 1',
        distanceKm: 120,
        ratePerKm: 2.50,
        vehicleType: 'CAR',
      },
      status: 'SUBMITTED',
      isPaid: false,
      createdAt: yesterday,
      updatedAt: yesterday,
      submittedAt: yesterday,
    },
    {
      id: 'EXP-000002',
      orderId: 'ORD-001234',
      talentId: 'TAL-001',
      talentName: 'Jan Kowalski',
      talentRole: 'Cameraman',
      category: 'MEALS_PER_DIEM',
      description: 'Per diem for 2-day shoot',
      amount: 240,
      currency: 'PLN',
      expenseDate: yesterday.split('T')[0],
      receiptStatus: 'MISSING',
      travelDetails: {
        daysCount: 2,
        ratePerDay: 120,
      },
      status: 'APPROVED',
      reviewedBy: 'ADMIN-001',
      reviewerName: 'Anna Nowak',
      reviewedAt: now,
      changeOrderId: 'CO-000123',
      isPaid: false,
      createdAt: yesterday,
      updatedAt: now,
      submittedAt: yesterday,
    },
  ];
}
