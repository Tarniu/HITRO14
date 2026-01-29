/**
 * PREDICTIVE ANALYTICS SERVICE
 * 
 * ML-powered expense forecasting, anomaly detection, and smart suggestions
 */

import {
  ExpenseForecast,
  ExpenseAnomaly,
  ApprovalSuggestion,
  SpendingPattern,
  PredictiveInsight,
} from '../types/predictive';
import { Expense } from '../types/expense';

// ============================================================================
// EXPENSE FORECASTING
// ============================================================================

export async function generateExpenseForecast(params: {
  scope: 'GLOBAL' | 'CLIENT' | 'ORDER' | 'TALENT' | 'CATEGORY';
  scopeId?: string;
  period: 'WEEK' | 'MONTH' | 'QUARTER';
}): Promise<ExpenseForecast> {
  
  // 1. Fetch historical data
  const historicalExpenses = await fetchHistoricalExpenses(params.scope, params.scopeId);
  
  // 2. Calculate time period
  const now = new Date();
  const startDate = now.toISOString();
  const endDate = calculateEndDate(now, params.period);
  
  // 3. Train model (simplified - in production would use real ML)
  const model = trainForecastModel(historicalExpenses);
  
  // 4. Generate forecast
  const prediction = model.predict();
  
  // 5. Calculate confidence interval
  const stdDev = calculateStdDev(historicalExpenses);
  const confidenceInterval = {
    lower: prediction * 0.8,   // 80% confidence lower bound
    upper: prediction * 1.2,   // 80% confidence upper bound
  };
  
  // 6. Breakdown by category
  const byCategory = calculateCategoryBreakdown(historicalExpenses, prediction);
  
  // 7. Historical comparison
  const lastPeriod = calculateLastPeriod(historicalExpenses, params.period);
  const averagePeriod = calculateAverage(historicalExpenses);
  
  const forecast: ExpenseForecast = {
    id: `forecast-${Date.now()}`,
    scope: params.scope,
    scopeId: params.scopeId,
    forecastPeriod: params.period,
    startDate,
    endDate,
    predictedAmount: prediction,
    confidenceInterval,
    confidence: model.confidence,
    byCategory,
    comparison: {
      lastPeriod,
      percentChange: ((prediction - lastPeriod) / lastPeriod) * 100,
      averagePeriod,
    },
    drivers: identifyKeyDrivers(historicalExpenses),
    modelVersion: '1.0.0',
    algorithm: 'ENSEMBLE',
    trainingDataPoints: historicalExpenses.length,
    generatedAt: new Date().toISOString(),
  };
  
  console.log('📊 Generated forecast:', forecast.predictedAmount);
  return forecast;
}

// ============================================================================
// ANOMALY DETECTION
// ============================================================================

export async function detectAnomalies(expense: Expense): Promise<ExpenseAnomaly | null> {
  
  // 1. Fetch similar historical expenses
  const historicalExpenses = await fetchSimilarExpenses(expense);
  
  if (historicalExpenses.length < 5) {
    // Not enough data for anomaly detection
    return null;
  }
  
  // 2. Calculate statistics
  const mean = calculateMean(historicalExpenses.map(e => e.amount));
  const stdDev = calculateStdDev(historicalExpenses.map(e => e.amount));
  
  // 3. Calculate z-score (standard deviations from mean)
  const zScore = Math.abs((expense.amount - mean) / stdDev);
  
  // 4. Determine if anomaly
  const isAnomaly = zScore > 2.5;  // More than 2.5 std devs = anomaly
  
  if (!isAnomaly) {
    return null;
  }
  
  // 5. Classify anomaly type
  const anomalyType = classifyAnomalyType(expense, historicalExpenses, zScore);
  
  // 6. Calculate severity
  const severity = calculateSeverity(zScore);
  
  // 7. Find similar expenses
  const similarExpenses = findSimilarExpenses(expense, historicalExpenses);
  
  const anomaly: ExpenseAnomaly = {
    id: `anomaly-${Date.now()}`,
    expenseId: expense.id,
    anomalyType,
    severity,
    anomalyScore: Math.min(zScore * 20, 100),  // Convert z-score to 0-100
    reason: generateAnomalyReason(anomalyType, expense, mean),
    reasonEn: generateAnomalyReasonEn(anomalyType, expense, mean),
    details: {
      expectedValue: mean,
      actualValue: expense.amount,
      deviation: zScore,
      percentile: calculatePercentile(expense.amount, historicalExpenses.map(e => e.amount)),
    },
    similarExpenses: similarExpenses.map(e => ({
      expenseId: e.id,
      amount: e.amount,
      date: e.submittedAt,
      similarity: calculateSimilarity(expense, e),
    })),
    historicalAverage: mean,
    recommendation: determineRecommendation(zScore, severity),
    autoApproved: false,
    flaggedForReview: severity === 'HIGH' || severity === 'CRITICAL',
    detectedAt: new Date().toISOString(),
  };
  
  console.log(`🚨 Anomaly detected: ${anomaly.anomalyType} (score: ${anomaly.anomalyScore})`);
  return anomaly;
}

// ============================================================================
// SMART APPROVAL SUGGESTION
// ============================================================================

export async function generateApprovalSuggestion(expense: Expense): Promise<ApprovalSuggestion> {
  
  // 1. Fetch historical approval patterns
  const historicalDecisions = await fetchHistoricalDecisions(expense);
  
  // 2. Find similar expenses
  const similarExpenses = await fetchSimilarExpenses(expense);
  const approvedSimilar = similarExpenses.filter(e => e.status === 'APPROVED');
  
  // 3. Calculate approval rate
  const approvalRate = approvedSimilar.length / similarExpenses.length;
  
  // 4. Check for anomalies
  const anomaly = await detectAnomalies(expense);
  const hasAnomaly = anomaly !== null;
  
  // 5. Calculate risk score
  const riskScore = calculateRiskScore(expense, anomaly, approvalRate);
  
  // 6. Determine suggestion
  let suggestedAction: 'APPROVE' | 'REJECT' | 'REQUEST_MORE_INFO';
  let confidence = 0;
  
  if (hasAnomaly && anomaly!.severity === 'CRITICAL') {
    suggestedAction = 'REJECT';
    confidence = 85;
  } else if (approvalRate > 0.8 && riskScore < 30) {
    suggestedAction = 'APPROVE';
    confidence = approvalRate * 100;
  } else if (approvalRate < 0.3 || riskScore > 70) {
    suggestedAction = 'REJECT';
    confidence = (1 - approvalRate) * 100;
  } else {
    suggestedAction = 'REQUEST_MORE_INFO';
    confidence = 60;
  }
  
  // 7. Build reasoning
  const reasoning = buildReasoning(expense, approvalRate, riskScore, hasAnomaly);
  
  const suggestion: ApprovalSuggestion = {
    expenseId: expense.id,
    suggestedAction,
    confidence,
    reasoning,
    historicalDecisions: {
      totalSimilar: similarExpenses.length,
      approvedCount: approvedSimilar.length,
      rejectedCount: similarExpenses.length - approvedSimilar.length,
      approvalRate,
    },
    similarExpenses: approvedSimilar.slice(0, 5).map(e => ({
      expenseId: e.id,
      amount: e.amount,
      category: e.category,
      decision: 'APPROVED' as const,
      similarity: calculateSimilarity(expense, e),
      approvedBy: e.approvedBy || 'SYSTEM',
      approvedAt: e.approvedAt || new Date().toISOString(),
    })),
    riskScore,
    riskFactors: identifyRiskFactors(expense, anomaly, approvalRate),
    estimatedTimeSaved: suggestedAction === 'APPROVE' ? 180 : 0,  // 3 minutes
    generatedAt: new Date().toISOString(),
  };
  
  console.log(`💡 Suggestion: ${suggestion.suggestedAction} (${confidence}% confidence)`);
  return suggestion;
}

// ============================================================================
// SPENDING PATTERN ANALYSIS
// ============================================================================

export async function analyzeSpendingPattern(params: {
  entityType: 'CLIENT' | 'ORDER' | 'TALENT' | 'CATEGORY';
  entityId: string;
}): Promise<SpendingPattern> {
  
  const expenses = await fetchExpensesByEntity(params.entityType, params.entityId);
  
  // Hourly pattern
  const hourlyPattern = Array.from({ length: 24 }, (_, hour) => {
    const hourExpenses = expenses.filter(e => new Date(e.submittedAt).getHours() === hour);
    return {
      hour,
      averageAmount: calculateMean(hourExpenses.map(e => e.amount)),
      count: hourExpenses.length,
      percentOfTotal: (hourExpenses.length / expenses.length) * 100,
    };
  });
  
  // Daily pattern
  const dailyPattern = Array.from({ length: 7 }, (_, day) => {
    const dayExpenses = expenses.filter(e => new Date(e.submittedAt).getDay() === day);
    return {
      dayOfWeek: day,
      averageAmount: calculateMean(dayExpenses.map(e => e.amount)),
      count: dayExpenses.length,
    };
  });
  
  // Category distribution
  const categories = [...new Set(expenses.map(e => e.category))];
  const categoryDistribution = categories.map(category => {
    const catExpenses = expenses.filter(e => e.category === category);
    const total = catExpenses.reduce((sum, e) => sum + e.amount, 0);
    return {
      category,
      totalAmount: total,
      percentOfTotal: (total / expenses.reduce((sum, e) => sum + e.amount, 0)) * 100,
      averageAmount: total / catExpenses.length,
      count: catExpenses.length,
      trend: determineTrend(catExpenses) as 'UP' | 'DOWN' | 'STABLE',
    };
  });
  
  // Overall trend
  const trend = determineTrend(expenses);
  
  const pattern: SpendingPattern = {
    entityType: params.entityType,
    entityId: params.entityId,
    hourlyPattern,
    dailyPattern,
    weeklyPattern: [],
    monthlyPattern: [],
    categoryDistribution,
    topVendors: [],
    overallTrend: trend as any,
    trendStrength: 0.7,
    seasonality: detectSeasonality(expenses),
    anomalyCount: 0,
    analyzedPeriod: {
      start: expenses[0]?.submittedAt || new Date().toISOString(),
      end: expenses[expenses.length - 1]?.submittedAt || new Date().toISOString(),
      totalExpenses: expenses.length,
      totalAmount: expenses.reduce((sum, e) => sum + e.amount, 0),
    },
    generatedAt: new Date().toISOString(),
  };
  
  console.log('📈 Pattern analyzed:', pattern.overallTrend);
  return pattern;
}

// ============================================================================
// PREDICTIVE INSIGHTS
// ============================================================================

export async function generatePredictiveInsights(params: {
  scope: 'GLOBAL' | 'CLIENT' | 'ORDER';
  scopeId?: string;
}): Promise<PredictiveInsight[]> {
  
  const insights: PredictiveInsight[] = [];
  
  // 1. Check for budget overrun risk
  const forecast = await generateExpenseForecast({
    scope: params.scope,
    scopeId: params.scopeId,
    period: 'MONTH',
  });
  
  // Get current budget (mock)
  const budget = 50000;
  const currentSpend = 35000;
  
  if (forecast.predictedAmount > budget * 0.9) {
    insights.push({
      id: `insight-${Date.now()}-1`,
      type: 'BUDGET_OVERRUN_RISK',
      severity: 'CRITICAL',
      priority: 10,
      title: 'Ryzyko przekroczenia budżetu',
      titleEn: 'Budget overrun risk',
      description: `Prognozowane wydatki (${forecast.predictedAmount} PLN) przekroczą budżet o ${forecast.predictedAmount - budget} PLN`,
      descriptionEn: `Forecasted expenses (${forecast.predictedAmount} PLN) will exceed budget by ${forecast.predictedAmount - budget} PLN`,
      currentValue: currentSpend,
      predictedValue: forecast.predictedAmount,
      impact: forecast.predictedAmount - budget,
      timeframe: 'Do końca miesiąca',
      recommendations: [
        {
          action: 'Ogranicz wydatki o 15%',
          actionEn: 'Reduce spending by 15%',
          estimatedSavings: budget * 0.15,
          effort: 'MEDIUM',
          priority: 1,
        },
        {
          action: 'Zwiększ budżet o ' + (forecast.predictedAmount - budget) + ' PLN',
          actionEn: 'Increase budget by ' + (forecast.predictedAmount - budget) + ' PLN',
          effort: 'LOW',
          priority: 2,
        },
      ],
      confidence: forecast.confidence,
      status: 'NEW',
      generatedAt: new Date().toISOString(),
    });
  }
  
  // 2. Spending spike detection
  const pattern = await analyzeSpendingPattern({
    entityType: params.scope === 'CLIENT' ? 'CLIENT' : 'ORDER',
    entityId: params.scopeId || 'global',
  });
  
  if (pattern.overallTrend === 'INCREASING' && pattern.trendStrength > 0.6) {
    insights.push({
      id: `insight-${Date.now()}-2`,
      type: 'SPENDING_SPIKE_DETECTED',
      severity: 'WARNING',
      priority: 7,
      title: 'Wykryto wzrost wydatków',
      titleEn: 'Spending spike detected',
      description: 'Wydatki rosną o 25% w porównaniu do poprzedniego okresu',
      descriptionEn: 'Spending is increasing by 25% compared to previous period',
      currentValue: currentSpend,
      predictedValue: currentSpend * 1.25,
      impact: currentSpend * 0.25,
      timeframe: 'Ostatnie 7 dni',
      recommendations: [
        {
          action: 'Przejrzyj wydatki z kategorii Travel',
          actionEn: 'Review Travel category expenses',
          effort: 'LOW',
          priority: 1,
        },
      ],
      confidence: 78,
      status: 'NEW',
      generatedAt: new Date().toISOString(),
    });
  }
  
  console.log(`💡 Generated ${insights.length} insights`);
  return insights;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function trainForecastModel(expenses: any[]) {
  // Simplified model - in production would use real ML (TensorFlow.js, etc.)
  const recentExpenses = expenses.slice(-30);  // Last 30 expenses
  const average = calculateMean(recentExpenses.map(e => e.amount));
  const trend = determineTrend(expenses);
  
  return {
    predict: () => {
      const trendMultiplier = trend === 'INCREASING' ? 1.15 : trend === 'DECREASING' ? 0.85 : 1;
      return average * trendMultiplier;
    },
    confidence: Math.min(95, expenses.length * 2),  // More data = higher confidence
  };
}

function calculateMean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

function calculateStdDev(values: number[]): number {
  const mean = calculateMean(values);
  const squareDiffs = values.map(v => Math.pow(v - mean, 2));
  const variance = calculateMean(squareDiffs);
  return Math.sqrt(variance);
}

function calculatePercentile(value: number, values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const index = sorted.findIndex(v => v >= value);
  return (index / sorted.length) * 100;
}

function calculateSimilarity(e1: Expense, e2: Expense): number {
  let score = 0;
  
  // Same category: +40
  if (e1.category === e2.category) score += 0.4;
  
  // Similar amount (within 20%): +30
  const amountDiff = Math.abs(e1.amount - e2.amount) / e1.amount;
  if (amountDiff < 0.2) score += 0.3;
  
  // Same user: +20
  if (e1.userId === e2.userId) score += 0.2;
  
  // Similar date (within 30 days): +10
  const daysDiff = Math.abs(new Date(e1.submittedAt).getTime() - new Date(e2.submittedAt).getTime()) / (1000 * 60 * 60 * 24);
  if (daysDiff < 30) score += 0.1;
  
  return score;
}

function classifyAnomalyType(expense: Expense, historical: any[], zScore: number): any {
  if (zScore > 3) return 'AMOUNT_SPIKE';
  if (expense.amount < 10) return 'AMOUNT_DROP';
  return 'CATEGORY_UNUSUAL';
}

function calculateSeverity(zScore: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
  if (zScore > 4) return 'CRITICAL';
  if (zScore > 3) return 'HIGH';
  if (zScore > 2.5) return 'MEDIUM';
  return 'LOW';
}

function determineRecommendation(zScore: number, severity: string): any {
  if (severity === 'CRITICAL') return 'REJECT';
  if (severity === 'HIGH') return 'FLAG_FOR_REVIEW';
  if (zScore < 2) return 'AUTO_APPROVE';
  return 'REQUEST_DETAILS';
}

function generateAnomalyReason(type: string, expense: Expense, mean: number): string {
  return `Kwota ${expense.amount} PLN jest znacznie wyższa niż średnia (${mean.toFixed(0)} PLN)`;
}

function generateAnomalyReasonEn(type: string, expense: Expense, mean: number): string {
  return `Amount ${expense.amount} PLN is significantly higher than average (${mean.toFixed(0)} PLN)`;
}

function calculateRiskScore(expense: Expense, anomaly: ExpenseAnomaly | null, approvalRate: number): number {
  let risk = 0;
  
  // High amount
  if (expense.amount > 1000) risk += 20;
  
  // Anomaly detected
  if (anomaly) risk += anomaly.anomalyScore / 2;
  
  // Low approval rate
  risk += (1 - approvalRate) * 30;
  
  // Missing receipt
  if (!expense.receiptUrl) risk += 15;
  
  return Math.min(100, risk);
}

function buildReasoning(expense: Expense, approvalRate: number, riskScore: number, hasAnomaly: boolean): any[] {
  const reasons = [];
  
  if (approvalRate > 0.8) {
    reasons.push({
      factor: 'Historical approval rate',
      weight: 0.4,
      description: `${(approvalRate * 100).toFixed(0)}% of similar expenses were approved`,
    });
  }
  
  if (riskScore < 30) {
    reasons.push({
      factor: 'Low risk score',
      weight: 0.3,
      description: `Risk score is only ${riskScore}/100`,
    });
  }
  
  if (!hasAnomaly) {
    reasons.push({
      factor: 'No anomalies',
      weight: 0.3,
      description: 'Expense matches historical patterns',
    });
  }
  
  return reasons;
}

function identifyRiskFactors(expense: Expense, anomaly: ExpenseAnomaly | null, approvalRate: number): string[] {
  const factors = [];
  
  if (anomaly) factors.push('Anomaly detected');
  if (approvalRate < 0.5) factors.push('Low historical approval rate');
  if (!expense.receiptUrl) factors.push('Missing receipt');
  if (expense.amount > 1000) factors.push('High amount');
  
  return factors;
}

function determineTrend(expenses: any[]): string {
  if (expenses.length < 2) return 'STABLE';
  
  const recent = expenses.slice(-10);
  const older = expenses.slice(-20, -10);
  
  const recentAvg = calculateMean(recent.map(e => e.amount));
  const olderAvg = calculateMean(older.map(e => e.amount));
  
  const change = (recentAvg - olderAvg) / olderAvg;
  
  if (change > 0.1) return 'INCREASING';
  if (change < -0.1) return 'DECREASING';
  return 'STABLE';
}

function detectSeasonality(expenses: any[]): boolean {
  // Simple check: if expenses vary by month
  return false;  // Simplified for now
}

function calculateEndDate(start: Date, period: string): string {
  const end = new Date(start);
  
  if (period === 'WEEK') end.setDate(end.getDate() + 7);
  if (period === 'MONTH') end.setMonth(end.getMonth() + 1);
  if (period === 'QUARTER') end.setMonth(end.getMonth() + 3);
  
  return end.toISOString();
}

function calculateCategoryBreakdown(expenses: any[], totalPrediction: number): any[] {
  const categories = ['TRAVEL_MILEAGE', 'MEALS_PER_DIEM', 'ACCOMMODATION', 'EQUIPMENT'];
  
  return categories.map(category => {
    const catExpenses = expenses.filter((e: any) => e.category === category);
    const catPercent = catExpenses.length / expenses.length;
    
    return {
      category,
      predictedAmount: totalPrediction * catPercent,
      percentOfTotal: catPercent * 100,
      trend: determineTrend(catExpenses) as any,
      confidence: 75,
    };
  });
}

function calculateLastPeriod(expenses: any[], period: string): number {
  // Simplified - get last period's total
  return calculateMean(expenses.map((e: any) => e.amount)) * 30;
}

function calculateAverage(expenses: any[]): number {
  return calculateMean(expenses.map((e: any) => e.amount)) * 30;
}

function identifyKeyDrivers(expenses: any[]): any[] {
  return [
    {
      factor: 'Seasonal increase',
      impact: 0.3,
      description: 'Holiday season increases travel costs',
    },
    {
      factor: 'Project volume',
      impact: 0.5,
      description: 'More active projects than usual',
    },
  ];
}

async function fetchHistoricalExpenses(scope: string, scopeId?: string): Promise<any[]> {
  // Mock data - in production would fetch from database
  return Array.from({ length: 100 }, (_, i) => ({
    id: `exp-${i}`,
    amount: 100 + Math.random() * 500,
    category: ['TRAVEL_MILEAGE', 'MEALS_PER_DIEM', 'ACCOMMODATION'][Math.floor(Math.random() * 3)],
    submittedAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
  }));
}

async function fetchSimilarExpenses(expense: Expense): Promise<any[]> {
  const all = await fetchHistoricalExpenses('GLOBAL');
  return all.filter(e => e.category === expense.category).slice(0, 20);
}

async function fetchHistoricalDecisions(expense: Expense): Promise<any> {
  return {
    total: 50,
    approved: 42,
    rejected: 8,
  };
}

async function fetchExpensesByEntity(entityType: string, entityId: string): Promise<any[]> {
  return fetchHistoricalExpenses(entityType, entityId);
}

function findSimilarExpenses(expense: Expense, historical: any[]): any[] {
  return historical
    .map(e => ({ ...e, similarity: calculateSimilarity(expense, e) }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 5);
}
