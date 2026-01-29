/**
 * PREDICTIVE ANALYTICS TYPES
 * 
 * AI/ML-powered forecasting, anomaly detection, and predictions
 */

// ============================================================================
// EXPENSE FORECAST
// ============================================================================

export interface ExpenseForecast {
  id: string;
  
  // Scope
  scope: 'GLOBAL' | 'CLIENT' | 'ORDER' | 'TALENT' | 'CATEGORY';
  scopeId?: string;  // clientId, orderId, talentId, or category
  
  // Time period
  forecastPeriod: 'WEEK' | 'MONTH' | 'QUARTER';
  startDate: string;
  endDate: string;
  
  // Prediction
  predictedAmount: number;
  confidenceInterval: {
    lower: number;      // Best case (80% confidence)
    upper: number;      // Worst case (80% confidence)
  };
  
  confidence: number;   // 0-100 (model confidence)
  
  // Breakdown by category
  byCategory: {
    category: string;
    predictedAmount: number;
    percentOfTotal: number;
    trend: 'INCREASING' | 'DECREASING' | 'STABLE';
    confidence: number;
  }[];
  
  // Historical comparison
  comparison: {
    lastPeriod: number;
    percentChange: number;
    averagePeriod: number;
  };
  
  // Key drivers
  drivers: {
    factor: string;
    impact: number;      // Contribution to forecast
    description: string;
  }[];
  
  // Model info
  modelVersion: string;
  algorithm: 'LINEAR_REGRESSION' | 'ARIMA' | 'LSTM' | 'XGBOOST' | 'ENSEMBLE';
  trainingDataPoints: number;
  
  generatedAt: string;
}

// ============================================================================
// ANOMALY DETECTION
// ============================================================================

export interface ExpenseAnomaly {
  id: string;
  expenseId: string;
  
  // Anomaly details
  anomalyType: 
    | 'AMOUNT_SPIKE'       // Unusually high amount
    | 'AMOUNT_DROP'        // Unusually low amount
    | 'FREQUENCY_SPIKE'    // Too many expenses
    | 'CATEGORY_UNUSUAL'   // Unusual category for user
    | 'VENDOR_UNUSUAL'     // Unusual vendor
    | 'TIME_UNUSUAL'       // Unusual time (late night, weekend)
    | 'DUPLICATE_LIKELY'   // Likely duplicate
    | 'FRAUD_SUSPECTED';   // Potential fraud
  
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  
  // Score
  anomalyScore: number;  // 0-100 (100 = definitely anomaly)
  
  // Explanation
  reason: string;
  reasonEn: string;
  
  details: {
    expectedValue?: number;
    actualValue: number;
    deviation: number;      // Standard deviations from mean
    percentile: number;     // Percentile in historical data
  };
  
  // Context
  similarExpenses: {
    expenseId: string;
    amount: number;
    date: string;
    similarity: number;    // 0-1
  }[];
  
  historicalAverage?: number;
  
  // Recommendation
  recommendation: 'AUTO_APPROVE' | 'FLAG_FOR_REVIEW' | 'REJECT' | 'REQUEST_DETAILS';
  
  autoApproved: boolean;
  flaggedForReview: boolean;
  
  detectedAt: string;
}

// ============================================================================
// SMART APPROVAL SUGGESTION
// ============================================================================

export interface ApprovalSuggestion {
  expenseId: string;
  
  // Suggestion
  suggestedAction: 'APPROVE' | 'REJECT' | 'REQUEST_MORE_INFO';
  confidence: number;    // 0-100
  
  // Reasoning
  reasoning: {
    factor: string;
    weight: number;      // Contribution to decision (0-1)
    description: string;
  }[];
  
  // Historical patterns
  historicalDecisions: {
    totalSimilar: number;
    approvedCount: number;
    rejectedCount: number;
    approvalRate: number;
  };
  
  // Similar past expenses
  similarExpenses: {
    expenseId: string;
    amount: number;
    category: string;
    decision: 'APPROVED' | 'REJECTED';
    similarity: number;
    approvedBy: string;
    approvedAt: string;
  }[];
  
  // Risk assessment
  riskScore: number;     // 0-100 (0 = no risk, 100 = high risk)
  riskFactors: string[];
  
  // Time saved
  estimatedTimeSaved: number;  // seconds
  
  generatedAt: string;
}

// ============================================================================
// SPENDING PATTERN
// ============================================================================

export interface SpendingPattern {
  entityType: 'CLIENT' | 'ORDER' | 'TALENT' | 'CATEGORY';
  entityId: string;
  
  // Time-based patterns
  hourlyPattern: {
    hour: number;        // 0-23
    averageAmount: number;
    count: number;
    percentOfTotal: number;
  }[];
  
  dailyPattern: {
    dayOfWeek: number;   // 0-6 (0 = Sunday)
    averageAmount: number;
    count: number;
  }[];
  
  weeklyPattern: {
    weekNumber: number;
    totalAmount: number;
    count: number;
  }[];
  
  monthlyPattern: {
    month: number;       // 1-12
    totalAmount: number;
    count: number;
    yearOverYearGrowth: number;
  }[];
  
  // Category patterns
  categoryDistribution: {
    category: string;
    totalAmount: number;
    percentOfTotal: number;
    averageAmount: number;
    count: number;
    trend: 'UP' | 'DOWN' | 'STABLE';
  }[];
  
  // Vendor patterns
  topVendors: {
    vendor: string;
    totalAmount: number;
    count: number;
    averageAmount: number;
    lastUsed: string;
  }[];
  
  // Trends
  overallTrend: 'INCREASING' | 'DECREASING' | 'STABLE';
  trendStrength: number;  // 0-1
  seasonality: boolean;
  
  // Anomalies detected
  anomalyCount: number;
  lastAnomalyDate?: string;
  
  analyzedPeriod: {
    start: string;
    end: string;
    totalExpenses: number;
    totalAmount: number;
  };
  
  generatedAt: string;
}

// ============================================================================
// FORECAST ACCURACY
// ============================================================================

export interface ForecastAccuracy {
  forecastId: string;
  
  // Actual vs Predicted
  predicted: number;
  actual: number;
  
  error: number;           // Absolute error
  percentError: number;    // Percentage error
  
  accuracy: number;        // 0-100 (100 = perfect)
  
  // By category
  byCategory: {
    category: string;
    predicted: number;
    actual: number;
    accuracy: number;
  }[];
  
  // Model performance
  mae: number;             // Mean Absolute Error
  rmse: number;            // Root Mean Squared Error
  mape: number;            // Mean Absolute Percentage Error
  
  evaluatedAt: string;
}

// ============================================================================
// PREDICTIVE INSIGHTS
// ============================================================================

export interface PredictiveInsight {
  id: string;
  
  type: 
    | 'BUDGET_OVERRUN_RISK'
    | 'SPENDING_SPIKE_DETECTED'
    | 'COST_SAVING_OPPORTUNITY'
    | 'CATEGORY_REBALANCE_NEEDED'
    | 'VENDOR_OPTIMIZATION'
    | 'SEASONAL_SPIKE_COMING';
  
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  priority: number;        // 1-10 (10 = highest)
  
  // Message
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  
  // Data
  currentValue: number;
  predictedValue: number;
  impact: number;          // Financial impact
  
  // Timeline
  timeframe: string;       // "Next 7 days", "End of month"
  expectedDate?: string;
  
  // Recommendations
  recommendations: {
    action: string;
    actionEn: string;
    estimatedSavings?: number;
    effort: 'LOW' | 'MEDIUM' | 'HIGH';
    priority: number;
  }[];
  
  // Confidence
  confidence: number;      // 0-100
  
  // Status
  status: 'NEW' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'RESOLVED' | 'DISMISSED';
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  
  generatedAt: string;
  expiresAt?: string;
}

// ============================================================================
// ML MODEL INFO
// ============================================================================

export interface MLModel {
  id: string;
  name: string;
  version: string;
  
  // Type
  modelType: 
    | 'EXPENSE_FORECAST'
    | 'ANOMALY_DETECTION'
    | 'APPROVAL_PREDICTION'
    | 'BUDGET_OPTIMIZATION';
  
  algorithm: string;
  
  // Performance
  accuracy: number;        // 0-100
  precision: number;       // 0-1
  recall: number;          // 0-1
  f1Score: number;         // 0-1
  
  // Training
  trainingDataSize: number;
  trainingDate: string;
  
  features: {
    name: string;
    importance: number;    // 0-1
    type: 'NUMERIC' | 'CATEGORICAL' | 'DATE' | 'TEXT';
  }[];
  
  // Status
  status: 'TRAINING' | 'READY' | 'DEPRECATED';
  
  // Usage
  predictionCount: number;
  lastPredictionAt?: string;
  
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// PREDICTION BATCH
// ============================================================================

export interface PredictionBatch {
  id: string;
  
  type: 'EXPENSE_FORECAST' | 'ANOMALY_SCAN' | 'APPROVAL_SUGGESTIONS';
  
  // Scope
  scope: string[];         // IDs to predict for
  
  // Status
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  
  progress: number;        // 0-100
  
  // Results
  resultsCount: number;
  predictions: string[];   // Prediction IDs
  
  // Performance
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  
  // Error
  error?: string;
  
  createdBy: string;
  createdAt: string;
}

// ============================================================================
// AUTO-APPROVAL CONFIG
// ============================================================================

export interface AutoApprovalConfig {
  id: string;
  
  name: string;
  nameEn: string;
  
  // Conditions for auto-approval
  maxAmount?: number;
  categories?: string[];
  confidenceThreshold: number;  // Min confidence to auto-approve (0-100)
  riskThreshold: number;        // Max risk to auto-approve (0-100)
  
  // Exclusions
  excludeAnomalies: boolean;
  excludeFirstTime: boolean;    // First time vendor/category
  excludeWeekends: boolean;
  
  // Limits
  dailyLimit?: number;
  weeklyLimit?: number;
  monthlyLimit?: number;
  
  // Notifications
  notifyOnAutoApproval: boolean;
  notifyRecipients: string[];
  
  // Stats
  autoApprovedCount: number;
  lastAutoApprovalAt?: string;
  
  isActive: boolean;
  
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}
