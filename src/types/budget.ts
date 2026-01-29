/**
 * CLIENT BUDGET TYPES
 * 
 * Complete budget management, caps, forecasting, and alerts
 */

// ============================================================================
// BUDGET TYPES
// ============================================================================

export type BudgetPeriod = 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'PROJECT' | 'CUSTOM';

export type BudgetStatus = 'ACTIVE' | 'EXCEEDED' | 'WARNING' | 'DEPLETED' | 'INACTIVE';

export type AlertTrigger = 
  | 'THRESHOLD_50'      // 50% spent
  | 'THRESHOLD_75'      // 75% spent
  | 'THRESHOLD_90'      // 90% spent
  | 'THRESHOLD_100'     // 100% spent (exceeded)
  | 'DAILY_LIMIT'       // Daily limit exceeded
  | 'WEEKLY_LIMIT'      // Weekly limit exceeded
  | 'CATEGORY_LIMIT'    // Category limit exceeded
  | 'RATE_SPIKE'        // Spending rate increased
  | 'FORECAST_OVERRUN'; // Forecasted to exceed

// ============================================================================
// CLIENT BUDGET
// ============================================================================

export interface ClientBudget {
  id: string;
  
  // Client
  clientId: string;
  clientName: string;
  
  // Order (optional - can be project-level)
  orderId?: string;
  orderName?: string;
  
  // Budget details
  name: string;
  nameEn: string;
  description?: string;
  
  // Period
  period: BudgetPeriod;
  startDate: string;
  endDate: string;
  
  // Amounts
  totalBudget: number;          // Total allocated
  currency: string;
  
  // Spending
  spent: number;                // Already spent
  committed: number;            // Committed (pending approval)
  available: number;            // Remaining available
  
  // Breakdown
  breakdown: BudgetBreakdown[];
  
  // Alerts
  alertThresholds: number[];    // e.g., [50, 75, 90]
  alertRecipients: string[];    // Email addresses
  
  // Status
  status: BudgetStatus;
  
  // Forecasting
  forecastedSpend?: number;
  forecastedEndDate?: string;
  burnRate?: number;            // Per day
  
  // Settings
  autoRenew: boolean;
  allowOverrun: boolean;
  requireApprovalAtThreshold?: number;
  
  // Audit
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// BUDGET BREAKDOWN
// ============================================================================

export interface BudgetBreakdown {
  id: string;
  
  category: string;
  categoryLabel: string;
  
  // Allocation
  allocated: number;
  spent: number;
  committed: number;
  available: number;
  
  // Percentage
  percentOfTotal: number;
  percentSpent: number;
  
  // Limits
  hasLimit: boolean;
  limitAmount?: number;
}

// ============================================================================
// BUDGET TRANSACTION
// ============================================================================

export interface BudgetTransaction {
  id: string;
  budgetId: string;
  
  // Type
  type: 'EXPENSE' | 'ADJUSTMENT' | 'REFUND' | 'ALLOCATION';
  
  // Related entity
  entityType?: 'EXPENSE' | 'CHANGE_ORDER' | 'ORDER';
  entityId?: string;
  
  // Amount
  amount: number;
  currency: string;
  
  // Category
  category?: string;
  
  // Description
  description: string;
  descriptionEn: string;
  
  // Impact
  impactType: 'DEBIT' | 'CREDIT';  // Debit = spend, Credit = add funds
  
  // Balance after transaction
  balanceAfter: number;
  
  // Status
  status: 'PENDING' | 'COMMITTED' | 'COMPLETED' | 'REVERSED';
  
  // User
  createdBy: string;
  createdByName: string;
  
  createdAt: string;
  completedAt?: string;
}

// ============================================================================
// BUDGET ALERT
// ============================================================================

export interface BudgetAlert {
  id: string;
  budgetId: string;
  budgetName: string;
  
  // Trigger
  trigger: AlertTrigger;
  threshold?: number;
  
  // Details
  message: string;
  messageEn: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  
  // Budget state at time of alert
  spentAmount: number;
  totalBudget: number;
  percentageSpent: number;
  
  // Action required
  actionRequired: boolean;
  suggestedActions?: string[];
  
  // Recipients
  sentTo: string[];
  
  // Status
  status: 'SENT' | 'ACKNOWLEDGED' | 'RESOLVED';
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  
  triggeredAt: string;
  createdAt: string;
}

// ============================================================================
// BUDGET FORECAST
// ============================================================================

export interface BudgetForecast {
  id: string;
  budgetId: string;
  
  // Method
  forecastMethod: 'LINEAR' | 'MOVING_AVERAGE' | 'EXPONENTIAL' | 'ML';
  
  // Current state
  currentSpent: number;
  currentDate: string;
  daysElapsed: number;
  daysRemaining: number;
  
  // Forecast
  forecastedTotalSpend: number;
  forecastedEndDate: string;     // When budget will be depleted
  confidence: number;             // 0-100
  
  // Rate
  averageDailySpend: number;
  currentBurnRate: number;
  forecastedBurnRate: number;
  
  // Scenarios
  bestCase: {
    totalSpend: number;
    endDate: string;
    savings: number;
  };
  
  worstCase: {
    totalSpend: number;
    endDate: string;
    overrun: number;
  };
  
  // Recommendations
  recommendations: {
    type: 'REDUCE_SPENDING' | 'INCREASE_BUDGET' | 'EXTEND_PERIOD' | 'ALL_GOOD';
    message: string;
    messageEn: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
  }[];
  
  generatedAt: string;
}

// ============================================================================
// SPENDING PATTERN
// ============================================================================

export interface SpendingPattern {
  budgetId: string;
  
  // Time-based patterns
  byDayOfWeek: {
    day: string;
    averageSpend: number;
    count: number;
  }[];
  
  byWeek: {
    weekNumber: number;
    totalSpend: number;
    averageDaily: number;
  }[];
  
  byMonth: {
    month: string;
    totalSpend: number;
    percentOfTotal: number;
  }[];
  
  // Category patterns
  byCategory: {
    category: string;
    totalSpend: number;
    percentOfTotal: number;
    avgTransactionSize: number;
    count: number;
  }[];
  
  // Trends
  trend: 'INCREASING' | 'DECREASING' | 'STABLE';
  trendPercentage: number;
  
  // Anomalies
  anomalies: {
    date: string;
    amount: number;
    deviation: number;         // Standard deviations from mean
    reason?: string;
  }[];
  
  analyzedAt: string;
}

// ============================================================================
// BUDGET TEMPLATE
// ============================================================================

export interface BudgetTemplate {
  id: string;
  
  name: string;
  nameEn: string;
  description?: string;
  descriptionEn?: string;
  
  // Template settings
  period: BudgetPeriod;
  defaultDuration: number;      // Days
  
  // Breakdown template
  breakdownTemplate: {
    category: string;
    percentOfTotal: number;
    hasLimit: boolean;
  }[];
  
  // Default thresholds
  defaultThresholds: number[];
  
  // Settings
  autoRenew: boolean;
  allowOverrun: boolean;
  
  // Usage
  usageCount: number;
  isDefault: boolean;
  
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// BUDGET APPROVAL
// ============================================================================

export interface BudgetApproval {
  id: string;
  budgetId: string;
  
  // Request
  requestType: 'INCREASE' | 'EXTEND' | 'OVERRUN' | 'REALLOCATION';
  
  // Details
  currentAmount?: number;
  requestedAmount?: number;
  increaseAmount?: number;
  
  currentEndDate?: string;
  requestedEndDate?: string;
  
  // Reallocation
  reallocationFrom?: string;    // Category
  reallocationTo?: string;
  reallocationAmount?: number;
  
  // Reason
  reason: string;
  justification: string;
  
  // Status
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  
  // Approval
  approvedBy?: string;
  approvedAt?: string;
  approverComments?: string;
  
  // Request
  requestedBy: string;
  requestedByName: string;
  
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// BUDGET REPORT
// ============================================================================

export interface BudgetReport {
  id: string;
  
  reportType: 'SUMMARY' | 'DETAILED' | 'FORECAST' | 'VARIANCE' | 'COMPARISON';
  
  title: string;
  titleEn: string;
  
  // Scope
  budgetIds?: string[];
  clientIds?: string[];
  period: {
    start: string;
    end: string;
  };
  
  // Summary
  summary: {
    totalBudget: number;
    totalSpent: number;
    totalCommitted: number;
    totalAvailable: number;
    
    percentSpent: number;
    percentCommitted: number;
    percentAvailable: number;
    
    budgetsOnTrack: number;
    budgetsAtRisk: number;
    budgetsExceeded: number;
  };
  
  // Details
  budgetDetails: {
    budgetId: string;
    budgetName: string;
    clientName: string;
    
    budget: number;
    spent: number;
    available: number;
    percentSpent: number;
    
    status: BudgetStatus;
    daysRemaining: number;
    forecastedSpend: number;
  }[];
  
  // Charts data
  charts: {
    type: 'PIE' | 'BAR' | 'LINE' | 'AREA';
    title: string;
    data: any[];
  }[];
  
  // Insights
  insights: {
    type: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
    message: string;
    messageEn: string;
  }[];
  
  // Status
  status: 'DRAFT' | 'GENERATED' | 'PUBLISHED';
  
  generatedBy: string;
  generatedAt: string;
}

// ============================================================================
// BUDGET ANALYTICS
// ============================================================================

export interface BudgetAnalytics {
  period: string;
  
  // Overall
  totalBudgets: number;
  activeBudgets: number;
  
  totalAllocated: number;
  totalSpent: number;
  totalCommitted: number;
  totalAvailable: number;
  
  overallUtilization: number;   // % spent
  
  // Status breakdown
  byStatus: {
    status: BudgetStatus;
    count: number;
    totalBudget: number;
    totalSpent: number;
  }[];
  
  // By client
  byClient: {
    clientId: string;
    clientName: string;
    budgetCount: number;
    totalBudget: number;
    totalSpent: number;
    utilization: number;
  }[];
  
  // Alerts
  totalAlerts: number;
  alertsBySeverity: {
    severity: 'INFO' | 'WARNING' | 'CRITICAL';
    count: number;
  }[];
  
  // Performance
  avgBurnRate: number;
  avgDaysToDepletion: number;
  
  // Forecasts
  budgetsOnTrack: number;
  budgetsAtRisk: number;        // Forecasted to exceed
  budgetsExceeded: number;
  
  // Trends
  spendingTrend: {
    date: string;
    amount: number;
  }[];
  
  utilizationTrend: {
    date: string;
    percentage: number;
  }[];
}

// ============================================================================
// BUDGET LIMIT
// ============================================================================

export interface BudgetLimit {
  id: string;
  budgetId: string;
  
  // Type
  limitType: 'DAILY' | 'WEEKLY' | 'CATEGORY' | 'USER' | 'TRANSACTION';
  
  // Category-specific
  category?: string;
  
  // User-specific
  userId?: string;
  
  // Limit
  limitAmount: number;
  currency: string;
  
  // Current usage
  currentSpend: number;
  remaining: number;
  
  // Reset
  resetsAt?: string;
  lastResetAt?: string;
  
  // Status
  isActive: boolean;
  isExceeded: boolean;
  
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// BUDGET VARIANCE
// ============================================================================

export interface BudgetVariance {
  budgetId: string;
  
  // Planned vs Actual
  planned: {
    amount: number;
    breakdown: { category: string; amount: number }[];
  };
  
  actual: {
    amount: number;
    breakdown: { category: string; amount: number }[];
  };
  
  // Variance
  totalVariance: number;
  totalVariancePercent: number;
  
  // By category
  byCategory: {
    category: string;
    planned: number;
    actual: number;
    variance: number;
    variancePercent: number;
    status: 'OVER_BUDGET' | 'UNDER_BUDGET' | 'ON_TRACK';
  }[];
  
  // Explanation
  majorVariances: {
    category: string;
    variance: number;
    reason?: string;
  }[];
  
  calculatedAt: string;
}
