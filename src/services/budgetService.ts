/**
 * BUDGET SERVICE
 * 
 * Budget management, tracking, forecasting, and alerts
 */

import {
  ClientBudget,
  BudgetTransaction,
  BudgetAlert,
  BudgetForecast,
  BudgetStatus,
  AlertTrigger,
  SpendingPattern,
  BudgetVariance,
} from '../types/budget';
import { logAuditEntry } from './auditService';

// ============================================================================
// CREATE BUDGET
// ============================================================================

export async function createBudget(params: {
  clientId: string;
  clientName: string;
  orderId?: string;
  name: string;
  totalBudget: number;
  period: string;
  startDate: string;
  endDate: string;
  breakdown: any[];
  userId: string;
}): Promise<ClientBudget> {
  const budget: ClientBudget = {
    id: `budget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    clientId: params.clientId,
    clientName: params.clientName,
    orderId: params.orderId,
    name: params.name,
    nameEn: params.name,
    period: params.period as any,
    startDate: params.startDate,
    endDate: params.endDate,
    totalBudget: params.totalBudget,
    currency: 'PLN',
    spent: 0,
    committed: 0,
    available: params.totalBudget,
    breakdown: params.breakdown,
    alertThresholds: [50, 75, 90],
    alertRecipients: [],
    status: 'ACTIVE',
    autoRenew: false,
    allowOverrun: false,
    createdBy: params.userId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Save to database
  console.log('💰 Created budget:', budget.id);

  await logAuditEntry({
    eventType: 'EXPENSE_CREATED',
    action: 'Utworzono budżet',
    actionEn: 'Budget created',
    actorId: params.userId,
    actorType: 'USER',
    actorName: 'User',
    entityType: 'EXPENSE',
    entityId: budget.id,
    metadata: {
      totalBudget: budget.totalBudget,
      period: budget.period,
    },
  });

  return budget;
}

// ============================================================================
// UPDATE BUDGET SPENDING
// ============================================================================

export async function updateBudgetSpending(
  budgetId: string,
  amount: number,
  category: string,
  transactionType: 'EXPENSE' | 'ADJUSTMENT' = 'EXPENSE'
): Promise<void> {
  // Load budget
  const budget = await getBudget(budgetId);
  
  if (!budget) {
    throw new Error('Budget not found');
  }

  // Update spent amount
  budget.spent += amount;
  budget.available = budget.totalBudget - budget.spent - budget.committed;

  // Update category breakdown
  const categoryBreakdown = budget.breakdown.find(b => b.category === category);
  if (categoryBreakdown) {
    categoryBreakdown.spent += amount;
    categoryBreakdown.available = categoryBreakdown.allocated - categoryBreakdown.spent;
    categoryBreakdown.percentSpent = (categoryBreakdown.spent / categoryBreakdown.allocated) * 100;
  }

  // Update status
  budget.status = determineBudgetStatus(budget);

  // Save
  await saveBudget(budget);

  // Create transaction
  await createBudgetTransaction({
    budgetId,
    type: transactionType,
    amount,
    category,
    description: `Koszt: ${amount} PLN`,
    impactType: 'DEBIT',
    userId: 'SYSTEM',
  });

  // Check for alerts
  await checkBudgetAlerts(budget);

  console.log(`💸 Updated budget ${budgetId}: spent ${amount} PLN in ${category}`);
}

// ============================================================================
// CREATE BUDGET TRANSACTION
// ============================================================================

async function createBudgetTransaction(params: {
  budgetId: string;
  type: string;
  amount: number;
  category?: string;
  description: string;
  impactType: 'DEBIT' | 'CREDIT';
  userId: string;
}): Promise<BudgetTransaction> {
  const transaction: BudgetTransaction = {
    id: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    budgetId: params.budgetId,
    type: params.type as any,
    amount: params.amount,
    currency: 'PLN',
    category: params.category,
    description: params.description,
    descriptionEn: params.description,
    impactType: params.impactType,
    balanceAfter: 0, // Would calculate from budget
    status: 'COMPLETED',
    createdBy: params.userId,
    createdByName: 'User',
    createdAt: new Date().toISOString(),
  };

  console.log('📝 Created transaction:', transaction.id);
  return transaction;
}

// ============================================================================
// CHECK BUDGET ALERTS
// ============================================================================

async function checkBudgetAlerts(budget: ClientBudget): Promise<void> {
  const percentSpent = (budget.spent / budget.totalBudget) * 100;

  // Check each threshold
  for (const threshold of budget.alertThresholds) {
    if (percentSpent >= threshold && percentSpent < threshold + 5) {
      // Within 5% of threshold, trigger alert
      await createBudgetAlert({
        budgetId: budget.id,
        budgetName: budget.name,
        trigger: `THRESHOLD_${threshold}` as AlertTrigger,
        threshold,
        message: `Budżet wykorzystany w ${percentSpent.toFixed(1)}% (${threshold}% próg)`,
        messageEn: `Budget ${percentSpent.toFixed(1)}% spent (${threshold}% threshold)`,
        severity: threshold >= 90 ? 'CRITICAL' : threshold >= 75 ? 'WARNING' : 'INFO',
        spentAmount: budget.spent,
        totalBudget: budget.totalBudget,
        percentageSpent: percentSpent,
      });
    }
  }

  // Check if exceeded
  if (percentSpent >= 100) {
    await createBudgetAlert({
      budgetId: budget.id,
      budgetName: budget.name,
      trigger: 'THRESHOLD_100',
      threshold: 100,
      message: 'Budżet przekroczony!',
      messageEn: 'Budget exceeded!',
      severity: 'CRITICAL',
      spentAmount: budget.spent,
      totalBudget: budget.totalBudget,
      percentageSpent: percentSpent,
    });
  }
}

// ============================================================================
// CREATE BUDGET ALERT
// ============================================================================

async function createBudgetAlert(params: {
  budgetId: string;
  budgetName: string;
  trigger: AlertTrigger;
  threshold?: number;
  message: string;
  messageEn: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  spentAmount: number;
  totalBudget: number;
  percentageSpent: number;
}): Promise<BudgetAlert> {
  const alert: BudgetAlert = {
    id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    budgetId: params.budgetId,
    budgetName: params.budgetName,
    trigger: params.trigger,
    threshold: params.threshold,
    message: params.message,
    messageEn: params.messageEn,
    severity: params.severity,
    spentAmount: params.spentAmount,
    totalBudget: params.totalBudget,
    percentageSpent: params.percentageSpent,
    actionRequired: params.severity === 'CRITICAL',
    suggestedActions: getSuggestedActions(params.trigger),
    sentTo: [],
    status: 'SENT',
    triggeredAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };

  console.log(`🚨 Budget alert: ${params.message}`);
  
  // In production: Send notifications
  
  return alert;
}

function getSuggestedActions(trigger: AlertTrigger): string[] {
  switch (trigger) {
    case 'THRESHOLD_75':
      return [
        'Przejrzyj nadchodzące wydatki',
        'Rozważ optymalizację kosztów',
      ];
    case 'THRESHOLD_90':
      return [
        'Zatrzymaj nowe wydatki',
        'Zleć tylko krytyczne zlecenia',
        'Rozważ zwiększenie budżetu',
      ];
    case 'THRESHOLD_100':
      return [
        'Natychmiastowe zamrożenie wydatków',
        'Zatwierdź zwiększenie budżetu',
        'Przeanalizuj koszty do redukcji',
      ];
    default:
      return [];
  }
}

// ============================================================================
// FORECAST BUDGET
// ============================================================================

export async function forecastBudget(budgetId: string): Promise<BudgetForecast> {
  const budget = await getBudget(budgetId);
  
  if (!budget) {
    throw new Error('Budget not found');
  }

  const now = new Date();
  const startDate = new Date(budget.startDate);
  const endDate = new Date(budget.endDate);
  
  const daysElapsed = Math.floor((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  const daysRemaining = Math.floor((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const totalDays = daysElapsed + daysRemaining;

  // Calculate burn rate
  const averageDailySpend = daysElapsed > 0 ? budget.spent / daysElapsed : 0;
  const currentBurnRate = averageDailySpend;

  // Linear forecast
  const forecastedTotalSpend = averageDailySpend * totalDays;
  const daysUntilDepletion = averageDailySpend > 0
    ? Math.floor(budget.available / averageDailySpend)
    : Infinity;
  
  const forecastedEndDate = new Date(now.getTime() + daysUntilDepletion * 24 * 60 * 60 * 1000);

  // Confidence based on data points
  const confidence = Math.min(95, (daysElapsed / totalDays) * 100);

  // Scenarios
  const bestCase = {
    totalSpend: forecastedTotalSpend * 0.85,  // 15% savings
    endDate: new Date(forecastedEndDate.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    savings: forecastedTotalSpend * 0.15,
  };

  const worstCase = {
    totalSpend: forecastedTotalSpend * 1.15,  // 15% overrun
    endDate: new Date(forecastedEndDate.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    overrun: forecastedTotalSpend * 0.15,
  };

  // Recommendations
  const recommendations = [];
  
  if (forecastedTotalSpend > budget.totalBudget) {
    const overrun = forecastedTotalSpend - budget.totalBudget;
    recommendations.push({
      type: 'INCREASE_BUDGET' as const,
      message: `Prognozowane przekroczenie o ${overrun.toFixed(0)} PLN`,
      messageEn: `Forecasted overrun of ${overrun.toFixed(0)} PLN`,
      priority: 'HIGH' as const,
    });
    recommendations.push({
      type: 'REDUCE_SPENDING' as const,
      message: 'Ogranicz bieżące wydatki o 20%',
      messageEn: 'Reduce current spending by 20%',
      priority: 'HIGH' as const,
    });
  } else if (forecastedTotalSpend > budget.totalBudget * 0.9) {
    recommendations.push({
      type: 'REDUCE_SPENDING' as const,
      message: 'Monitoruj wydatki - zbliżasz się do limitu',
      messageEn: 'Monitor spending - approaching limit',
      priority: 'MEDIUM' as const,
    });
  } else {
    recommendations.push({
      type: 'ALL_GOOD' as const,
      message: 'Budżet na właściwym torze',
      messageEn: 'Budget on track',
      priority: 'LOW' as const,
    });
  }

  const forecast: BudgetForecast = {
    id: `forecast-${Date.now()}`,
    budgetId: budget.id,
    forecastMethod: 'LINEAR',
    currentSpent: budget.spent,
    currentDate: now.toISOString(),
    daysElapsed,
    daysRemaining,
    forecastedTotalSpend,
    forecastedEndDate: forecastedEndDate.toISOString(),
    confidence,
    averageDailySpend,
    currentBurnRate,
    forecastedBurnRate: averageDailySpend,
    bestCase,
    worstCase,
    recommendations,
    generatedAt: new Date().toISOString(),
  };

  console.log(`📊 Forecast generated for budget ${budgetId}`);
  return forecast;
}

// ============================================================================
// ANALYZE SPENDING PATTERN
// ============================================================================

export async function analyzeSpendingPattern(budgetId: string): Promise<SpendingPattern> {
  // In production: Fetch transactions from database
  const mockPattern: SpendingPattern = {
    budgetId,
    
    byDayOfWeek: [
      { day: 'Monday', averageSpend: 450, count: 12 },
      { day: 'Tuesday', averageSpend: 380, count: 11 },
      { day: 'Wednesday', averageSpend: 520, count: 13 },
      { day: 'Thursday', averageSpend: 410, count: 12 },
      { day: 'Friday', averageSpend: 350, count: 10 },
      { day: 'Saturday', averageSpend: 180, count: 4 },
      { day: 'Sunday', averageSpend: 120, count: 3 },
    ],
    
    byWeek: [
      { weekNumber: 1, totalSpend: 2400, averageDaily: 343 },
      { weekNumber: 2, totalSpend: 2800, averageDaily: 400 },
      { weekNumber: 3, totalSpend: 3200, averageDaily: 457 },
      { weekNumber: 4, totalSpend: 2900, averageDaily: 414 },
    ],
    
    byMonth: [
      { month: '2025-12', totalSpend: 8500, percentOfTotal: 35 },
      { month: '2026-01', totalSpend: 11300, percentOfTotal: 47 },
    ],
    
    byCategory: [
      { category: 'TRAVEL_MILEAGE', totalSpend: 7200, percentOfTotal: 36, avgTransactionSize: 240, count: 30 },
      { category: 'MEALS_PER_DIEM', totalSpend: 4800, percentOfTotal: 24, avgTransactionSize: 120, count: 40 },
      { category: 'ACCOMMODATION', totalSpend: 5600, percentOfTotal: 28, avgTransactionSize: 700, count: 8 },
      { category: 'EQUIPMENT', totalSpend: 2200, percentOfTotal: 11, avgTransactionSize: 550, count: 4 },
    ],
    
    trend: 'INCREASING',
    trendPercentage: 15.3,
    
    anomalies: [
      { date: '2026-01-05', amount: 2500, deviation: 3.2, reason: 'Duże zamówienie sprzętu' },
    ],
    
    analyzedAt: new Date().toISOString(),
  };

  return mockPattern;
}

// ============================================================================
// CALCULATE VARIANCE
// ============================================================================

export async function calculateBudgetVariance(budgetId: string): Promise<BudgetVariance> {
  const budget = await getBudget(budgetId);
  
  if (!budget) {
    throw new Error('Budget not found');
  }

  // Calculate variance by category
  const byCategory = budget.breakdown.map(b => {
    const variance = b.spent - b.allocated;
    const variancePercent = (variance / b.allocated) * 100;
    
    let status: 'OVER_BUDGET' | 'UNDER_BUDGET' | 'ON_TRACK' = 'ON_TRACK';
    if (variancePercent > 10) status = 'OVER_BUDGET';
    else if (variancePercent < -10) status = 'UNDER_BUDGET';
    
    return {
      category: b.category,
      planned: b.allocated,
      actual: b.spent,
      variance,
      variancePercent,
      status,
    };
  });

  const totalVariance = budget.spent - budget.totalBudget;
  const totalVariancePercent = (totalVariance / budget.totalBudget) * 100;

  const majorVariances = byCategory
    .filter(c => Math.abs(c.variancePercent) > 15)
    .map(c => ({
      category: c.category,
      variance: c.variance,
      reason: c.variance > 0 ? 'Przekroczenie limitu' : 'Niewykorzystany budżet',
    }));

  return {
    budgetId: budget.id,
    planned: {
      amount: budget.totalBudget,
      breakdown: budget.breakdown.map(b => ({
        category: b.category,
        amount: b.allocated,
      })),
    },
    actual: {
      amount: budget.spent,
      breakdown: budget.breakdown.map(b => ({
        category: b.category,
        amount: b.spent,
      })),
    },
    totalVariance,
    totalVariancePercent,
    byCategory,
    majorVariances,
    calculatedAt: new Date().toISOString(),
  };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function determineBudgetStatus(budget: ClientBudget): BudgetStatus {
  const percentSpent = (budget.spent / budget.totalBudget) * 100;
  
  if (!budget.isActive) return 'INACTIVE';
  if (percentSpent >= 100) return 'EXCEEDED';
  if (percentSpent >= 90) return 'WARNING';
  if (percentSpent >= 100 && !budget.allowOverrun) return 'DEPLETED';
  return 'ACTIVE';
}

async function getBudget(budgetId: string): Promise<ClientBudget | null> {
  // In production: Fetch from Supabase
  return null;
}

async function saveBudget(budget: ClientBudget): Promise<void> {
  // In production: Save to Supabase
  console.log('💾 Saved budget:', budget.id);
}

// ============================================================================
// GET BUDGET SUMMARY
// ============================================================================

export async function getBudgetSummary(clientId?: string) {
  // Mock data
  return {
    totalBudgets: 12,
    activeBudgets: 9,
    totalAllocated: 450000,
    totalSpent: 287500,
    totalAvailable: 162500,
    overallUtilization: 63.9,
    budgetsAtRisk: 3,
    budgetsExceeded: 1,
  };
}
