/**
 * ANALYTICS SERVICE
 * 
 * Collects, aggregates, and analyzes data from Phase 1 systems
 * Provides insights, predictions, and reporting
 */

import {
  ExecutiveKPIs,
  SurchargeAnalytics,
  ClientInsights,
  ExpenseAnalytics,
  PMPerformanceMetrics,
  PredictiveInsights,
  TimePeriod,
  DateRange,
  TrendIndicator,
  AnalyticsAlert,
} from '../types/analytics';
import { ChangeOrder } from '../types/changeOrder';
import { Expense } from '../types/expense';
import { Order } from '../types/order';

// ============================================================================
// EXECUTIVE KPIs
// ============================================================================

export async function getExecutiveKPIs(
  period: TimePeriod,
  customDateRange?: DateRange
): Promise<ExecutiveKPIs> {
  const dateRange = getDateRangeForPeriod(period, customDateRange);
  const previousDateRange = getPreviousPeriodRange(dateRange);
  
  // Fetch data (in production, this would be from Supabase)
  const orders = await fetchOrders(dateRange);
  const previousOrders = await fetchOrders(previousDateRange);
  const changeOrders = await fetchChangeOrders(dateRange);
  const previousChangeOrders = await fetchChangeOrders(previousDateRange);
  const expenses = await fetchExpenses(dateRange);
  
  // Calculate current period metrics
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  const surchargeRevenue = orders.reduce((sum, o) => sum + (o.surcharges || 0), 0);
  const ordersWithSurcharges = orders.filter(o => (o.surcharges || 0) > 0).length;
  
  const changeOrderValue = changeOrders.reduce((sum, co) => sum + co.adjustmentAmount, 0);
  const approvedCOs = changeOrders.filter(co => co.status === 'APPROVED');
  const coAcceptanceRate = changeOrders.length > 0 
    ? (approvedCOs.length / changeOrders.length) * 100 
    : 0;
  
  const avgTimeToApproval = calculateAvgApprovalTime(approvedCOs);
  
  const expenseAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  const approvedExpenses = expenses.filter(e => e.status === 'APPROVED');
  const expenseApprovalRate = expenses.length > 0
    ? (approvedExpenses.length / expenses.length) * 100
    : 0;
  
  // Calculate previous period metrics for trends
  const prevRevenue = previousOrders.reduce((sum, o) => sum + o.totalPrice, 0);
  const prevCOAcceptance = calculateCOAcceptanceRate(previousChangeOrders);
  
  // Client & Talent metrics (mock for now)
  const activeClients = new Set(orders.map(o => o.clientId)).size;
  const activeTalents = 45; // Mock
  
  return {
    period,
    dateRange,
    
    totalRevenue,
    surchargeRevenue,
    surchargePercentage: totalRevenue > 0 ? (surchargeRevenue / totalRevenue) * 100 : 0,
    
    totalOrders: orders.length,
    ordersWithSurcharges,
    avgSurchargePerOrder: orders.length > 0 ? surchargeRevenue / orders.length : 0,
    
    totalChangeOrders: changeOrders.length,
    changeOrderValue,
    changeOrderAcceptanceRate: coAcceptanceRate,
    avgTimeToApproval,
    
    totalExpenses: expenses.length,
    expenseAmount,
    avgExpensePerOrder: orders.length > 0 ? expenseAmount / orders.length : 0,
    expenseApprovalRate,
    
    activeClients,
    clientSatisfactionScore: 72, // From Phase 1 Module 5
    repeatClientRate: 65,
    
    activeTalents,
    talentSatisfactionScore: 82,
    avgExpenseReimbursementTime: 1.2, // days
    
    trends: {
      revenue: calculateTrend(totalRevenue, prevRevenue, true),
      orders: calculateTrend(orders.length, previousOrders.length, true),
      changeOrderAcceptance: calculateTrend(coAcceptanceRate, prevCOAcceptance, true),
      clientSatisfaction: calculateTrend(72, 68, true),
    },
    
    updatedAt: new Date().toISOString(),
  };
}

// ============================================================================
// SURCHARGE ANALYTICS
// ============================================================================

export async function getSurchargeAnalytics(
  period: TimePeriod,
  customDateRange?: DateRange
): Promise<SurchargeAnalytics> {
  const dateRange = getDateRangeForPeriod(period, customDateRange);
  const orders = await fetchOrders(dateRange);
  const changeOrders = await fetchChangeOrders(dateRange);
  
  // By rule type (mock data for demo)
  const byRuleType = [
    {
      ruleType: 'WEEKEND' as const,
      occurrences: 45,
      totalRevenue: 56250,
      avgAmount: 1250,
      clientAcceptanceRate: 78,
    },
    {
      ruleType: 'NIGHT_SHIFT' as const,
      occurrences: 23,
      totalRevenue: 28750,
      avgAmount: 1250,
      clientAcceptanceRate: 65,
    },
    {
      ruleType: 'RUSH' as const,
      occurrences: 67,
      totalRevenue: 167500,
      avgAmount: 2500,
      clientAcceptanceRate: 82,
    },
    {
      ruleType: 'HOLIDAY' as const,
      occurrences: 12,
      totalRevenue: 30000,
      avgAmount: 2500,
      clientAcceptanceRate: 55,
    },
    {
      ruleType: 'OVERTIME' as const,
      occurrences: 34,
      totalRevenue: 42500,
      avgAmount: 1250,
      clientAcceptanceRate: 88,
    },
    {
      ruleType: 'EARLY_BIRD' as const,
      occurrences: 89,
      totalRevenue: -22250, // Discount
      avgAmount: -250,
      clientAcceptanceRate: 100,
    },
  ];
  
  // By day of week
  const byDayOfWeek = [
    { day: 'MON' as const, dayName: 'Monday', orders: 45, surchargeRevenue: 12000, avgSurcharge: 267 },
    { day: 'TUE' as const, dayName: 'Tuesday', orders: 52, surchargeRevenue: 14500, avgSurcharge: 279 },
    { day: 'WED' as const, dayName: 'Wednesday', orders: 48, surchargeRevenue: 13200, avgSurcharge: 275 },
    { day: 'THU' as const, dayName: 'Thursday', orders: 50, surchargeRevenue: 15000, avgSurcharge: 300 },
    { day: 'FRI' as const, dayName: 'Friday', orders: 56, surchargeRevenue: 18500, avgSurcharge: 330 },
    { day: 'SAT' as const, dayName: 'Saturday', orders: 38, surchargeRevenue: 47500, avgSurcharge: 1250 },
    { day: 'SUN' as const, dayName: 'Sunday', orders: 22, surchargeRevenue: 27500, avgSurcharge: 1250 },
  ];
  
  // Top surcharges
  const topSurcharges = [
    { ruleName: 'RUSH Order - Express', ruleType: 'RUSH' as const, totalRevenue: 167500, occurrences: 67, avgAmount: 2500 },
    { ruleName: 'Weekend Surcharge', ruleType: 'WEEKEND' as const, totalRevenue: 56250, occurrences: 45, avgAmount: 1250 },
    { ruleName: 'Overtime Pay', ruleType: 'OVERTIME' as const, totalRevenue: 42500, occurrences: 34, avgAmount: 1250 },
    { ruleName: 'Holiday Premium', ruleType: 'HOLIDAY' as const, totalRevenue: 30000, occurrences: 12, avgAmount: 2500 },
    { ruleName: 'Night Shift', ruleType: 'NIGHT_SHIFT' as const, totalRevenue: 28750, occurrences: 23, avgAmount: 1250 },
  ];
  
  // Least accepted (high rejection)
  const leastAccepted = [
    { ruleName: 'Holiday Premium', ruleType: 'HOLIDAY' as const, rejectionRate: 45, lostRevenue: 24545, occurrences: 22 },
    { ruleName: 'Night Shift', ruleType: 'NIGHT_SHIFT' as const, rejectionRate: 35, lostRevenue: 13125, occurrences: 35 },
    { ruleName: 'Weekend Surcharge', ruleType: 'WEEKEND' as const, rejectionRate: 22, lostRevenue: 15812, occurrences: 57 },
  ];
  
  // Alternative dates usage
  const alternativeDatesUsage = {
    totalSuggestions: 234,
    acceptedSuggestions: 156,
    acceptanceRate: 66.7,
    totalSavings: 195000,
    avgSavings: 1250,
  };
  
  // Stacking analysis
  const stackingAnalysis = {
    singleRuleOrders: 189,
    multipleRulesOrders: 45,
    avgRulesPerOrder: 1.3,
    maxRulesInOrder: 3,
    stackedRevenue: 87500,
  };
  
  return {
    period,
    dateRange,
    byRuleType,
    byDayOfWeek,
    byTimeOfDay: generateTimeOfDayData(),
    topSurcharges,
    leastAccepted,
    alternativeDatesUsage,
    stackingAnalysis,
  };
}

// ============================================================================
// CLIENT INSIGHTS
// ============================================================================

export async function getClientInsights(
  period: TimePeriod,
  customDateRange?: DateRange
): Promise<ClientInsights> {
  const dateRange = getDateRangeForPeriod(period, customDateRange);
  
  return {
    period,
    dateRange,
    
    behaviorPatterns: {
      preferredDays: ['Tuesday', 'Wednesday', 'Thursday'],
      preferredTimes: ['09:00-12:00', '14:00-17:00'],
      avgOrderValue: 2850,
      ordersPerMonth: 3.5,
      surchargeAcceptanceRate: 78,
    },
    
    changeOrderPatterns: {
      avgChangeOrdersPerProject: 1.2,
      mostCommonReasons: [
        { type: 'EXPENSE_REIMBURSEMENT', count: 145, avgAmount: 540, acceptanceRate: 95 },
        { type: 'RUSH_FEE', count: 67, avgAmount: 2500, acceptanceRate: 82 },
        { type: 'OVERTIME', count: 34, avgAmount: 1250, acceptanceRate: 88 },
        { type: 'SCOPE_INCREASE', count: 28, avgAmount: 1800, acceptanceRate: 72 },
      ],
      alternativeSelectionRate: 35,
      mostSelectedAlternatives: [
        { type: 'CHANGE_DATE', count: 89, avgSavings: 1875 },
        { type: 'CHANGE_LOCATION', count: 45, avgSavings: 300 },
        { type: 'COMPRESS_SCHEDULE', count: 23, avgSavings: 120 },
      ],
    },
    
    priceSensitivity: {
      sensitivityScore: 65,
      abandonmentRate: 10,
      avgSurchargeAccepted: 1850,
      negotiationFrequency: 12,
    },
    
    topClients: [
      { clientId: 'C-001', clientName: 'TechCorp Poland', totalRevenue: 125000, ordersCount: 45, avgOrderValue: 2778, surchargeRevenue: 28750, satisfactionScore: 92 },
      { clientId: 'C-002', clientName: 'Marketing Pro', totalRevenue: 98000, ordersCount: 38, avgOrderValue: 2579, surchargeRevenue: 22540, satisfactionScore: 88 },
      { clientId: 'C-003', clientName: 'StartupX', totalRevenue: 76500, ordersCount: 29, avgOrderValue: 2638, surchargeRevenue: 18360, satisfactionScore: 85 },
      { clientId: 'C-004', clientName: 'Fashion Brand', totalRevenue: 65000, ordersCount: 24, avgOrderValue: 2708, surchargeRevenue: 15600, satisfactionScore: 90 },
      { clientId: 'C-005', clientName: 'E-commerce Giant', totalRevenue: 54000, ordersCount: 19, avgOrderValue: 2842, surchargeRevenue: 12960, satisfactionScore: 78 },
    ],
    
    atRiskClients: [
      { clientId: 'C-023', clientName: 'Budget Films', riskScore: 78, reasons: ['High rejection rate (45%)', 'Last order 45 days ago', '3 recent disputes'], lastOrderDate: '2025-11-22', recentRejections: 5 },
      { clientId: 'C-034', clientName: 'Quick Media', riskScore: 65, reasons: ['Decreasing order frequency', 'Low satisfaction (42)', '2 recent disputes'], lastOrderDate: '2025-12-01', recentRejections: 2 },
    ],
    
    lifetimeValue: {
      avgLTV: 12500,
      topLTV: 125000,
      medianLTV: 8200,
      ltv6MonthRetention: 82,
      ltv12MonthRetention: 68,
    },
  };
}

// ============================================================================
// EXPENSE ANALYTICS
// ============================================================================

export async function getExpenseAnalytics(
  period: TimePeriod,
  customDateRange?: DateRange
): Promise<ExpenseAnalytics> {
  const dateRange = getDateRangeForPeriod(period, customDateRange);
  const expenses = await fetchExpenses(dateRange);
  
  return {
    period,
    dateRange,
    
    byCategory: [
      { category: 'TRAVEL_MILEAGE', totalAmount: 45000, count: 150, avgAmount: 300, approvalRate: 95, avgApprovalTime: 2.5 },
      { category: 'MEALS_PER_DIEM', totalAmount: 28800, count: 240, avgAmount: 120, approvalRate: 98, avgApprovalTime: 1.8 },
      { category: 'PUBLIC_TRANSPORT', totalAmount: 12500, count: 250, avgAmount: 50, approvalRate: 99, avgApprovalTime: 1.2 },
      { category: 'ACCOMMODATION', totalAmount: 18000, count: 45, avgAmount: 400, approvalRate: 92, avgApprovalTime: 3.5 },
      { category: 'EQUIPMENT_RENTAL', totalAmount: 22000, count: 34, avgAmount: 647, approvalRate: 88, avgApprovalTime: 4.2 },
      { category: 'PARKING_TOLLS', totalAmount: 5600, count: 112, avgAmount: 50, approvalRate: 97, avgApprovalTime: 1.5 },
    ],
    
    byStatus: [
      { status: 'APPROVED', count: 685, totalAmount: 142560, avgAmount: 208 },
      { status: 'PENDING', count: 45, totalAmount: 8920, avgAmount: 198 },
      { status: 'REJECTED', count: 23, totalAmount: 4560, avgAmount: 198 },
      { status: 'PAID', count: 598, totalAmount: 124380, avgAmount: 208 },
    ],
    
    byTalent: [
      { talentId: 'T-001', talentName: 'Jan Kowalski', totalExpenses: 8500, expenseCount: 34, avgExpense: 250, approvalRate: 97, rejectionRate: 3 },
      { talentId: 'T-002', talentName: 'Anna Nowak', totalExpenses: 7200, expenseCount: 28, avgExpense: 257, approvalRate: 100, rejectionRate: 0 },
      { talentId: 'T-003', talentName: 'Piotr Wiśniewski', totalExpenses: 6800, expenseCount: 25, avgExpense: 272, approvalRate: 92, rejectionRate: 8 },
    ],
    
    compliance: {
      withReceipts: 745,
      withoutReceipts: 23,
      overPolicyLimit: 12,
      flaggedForReview: 8,
      avgReceiptQuality: 88,
    },
    
    trends: {
      dailyExpenses: generateDailyExpensesTrend(dateRange),
      weeklyExpenses: generateWeeklyExpensesTrend(dateRange),
      monthlyExpenses: generateMonthlyExpensesTrend(dateRange),
    },
    
    policyViolations: [
      {
        type: 'Over per diem limit',
        count: 8,
        totalAmount: 1200,
        examples: [
          { expenseId: 'E-123', talentName: 'Jan Kowalski', amount: 180, reason: 'Per diem 180 PLN exceeds policy limit 120 PLN' },
        ],
      },
      {
        type: 'Missing receipt',
        count: 23,
        totalAmount: 3450,
        examples: [
          { expenseId: 'E-456', talentName: 'Anna Nowak', amount: 150, reason: 'No receipt uploaded for parking expense' },
        ],
      },
    ],
    
    predictions: {
      nextMonthExpenses: 165000,
      confidence: 82,
      trend: 'INCREASING',
    },
  };
}

// ============================================================================
// PM PERFORMANCE METRICS
// ============================================================================

export async function getPMPerformanceMetrics(
  period: TimePeriod,
  customDateRange?: DateRange
): Promise<PMPerformanceMetrics> {
  const dateRange = getDateRangeForPeriod(period, customDateRange);
  
  return {
    period,
    dateRange,
    
    byPM: [
      {
        pmId: 'PM-001',
        pmName: 'Anna Kowalska',
        ordersManaged: 67,
        avgOrderValue: 2950,
        totalRevenue: 197650,
        avgExpenseApprovalTime: 1.8,
        avgCOApprovalTime: 3.2,
        expenseApprovalRate: 96,
        coApprovalRate: 94,
        clientSatisfactionScore: 92,
        repeatClientRate: 78,
        disputeRate: 3,
        loadScore: 68,
        capacityUtilization: 85,
        avgProjectDuration: 8.5,
        onTimeDeliveryRate: 95,
        revenuePerProject: 2950,
        profitMargin: 35,
        surchargeRevenue: 45320,
      },
      {
        pmId: 'PM-002',
        pmName: 'Piotr Nowak',
        ordersManaged: 54,
        avgOrderValue: 2720,
        totalRevenue: 146880,
        avgExpenseApprovalTime: 2.5,
        avgCOApprovalTime: 4.8,
        expenseApprovalRate: 92,
        coApprovalRate: 88,
        clientSatisfactionScore: 85,
        repeatClientRate: 65,
        disputeRate: 8,
        loadScore: 72,
        capacityUtilization: 90,
        avgProjectDuration: 9.2,
        onTimeDeliveryRate: 89,
        revenuePerProject: 2720,
        profitMargin: 32,
        surchargeRevenue: 33480,
      },
      {
        pmId: 'PM-003',
        pmName: 'Maria Wiśniewska',
        ordersManaged: 45,
        avgOrderValue: 3100,
        totalRevenue: 139500,
        avgExpenseApprovalTime: 1.2,
        avgCOApprovalTime: 2.5,
        expenseApprovalRate: 98,
        coApprovalRate: 96,
        clientSatisfactionScore: 88,
        repeatClientRate: 72,
        disputeRate: 2,
        loadScore: 55,
        capacityUtilization: 68,
        avgProjectDuration: 7.8,
        onTimeDeliveryRate: 98,
        revenuePerProject: 3100,
        profitMargin: 38,
        surchargeRevenue: 31620,
      },
    ],
    
    teamAverages: {
      avgExpenseApprovalTime: 1.8,
      avgCOApprovalTime: 3.5,
      avgClientSatisfaction: 88,
      avgLoadScore: 65,
      avgOnTimeDelivery: 94,
    },
    
    topPerformers: {
      byRevenue: ['PM-001', 'PM-002', 'PM-003'],
      byClientSatisfaction: ['PM-001', 'PM-003', 'PM-002'],
      byEfficiency: ['PM-003', 'PM-001', 'PM-002'],
    },
    
    bottlenecks: [
      {
        pmId: 'PM-002',
        pmName: 'Piotr Nowak',
        issue: 'Slow CO approval time (4.8h vs 3.5h team avg)',
        impact: 'MEDIUM',
        suggestion: 'Implement approval templates or delegate to senior PM',
      },
    ],
  };
}

// ============================================================================
// PREDICTIVE INSIGHTS
// ============================================================================

export async function getPredictiveInsights(): Promise<PredictiveInsights> {
  return {
    generatedAt: new Date().toISOString(),
    
    revenuePredictions: {
      nextWeek: 125000,
      nextMonth: 485000,
      nextQuarter: 1450000,
      confidence: 78,
      factors: [
        'Historical growth trend (+15% MoM)',
        'Seasonal demand increase',
        'New client pipeline',
        'Upcoming marketing campaign',
      ],
    },
    
    demandForecast: [
      { period: 'Week 3', expectedOrders: 78, expectedRevenue: 223000, peakDays: ['Wed', 'Thu', 'Fri'], lowDays: ['Mon', 'Sun'] },
      { period: 'Week 4', expectedOrders: 82, expectedRevenue: 234000, peakDays: ['Tue', 'Wed', 'Thu'], lowDays: ['Sat', 'Sun'] },
    ],
    
    surchargeOptimization: [
      {
        rule: 'Weekend Surcharge',
        currentPercentage: 50,
        suggestedPercentage: 45,
        expectedImpact: -2500,
        reasoning: 'Lower surcharge may increase weekend bookings by 20%, offsetting revenue loss',
      },
      {
        rule: 'RUSH Fee',
        currentPercentage: 30,
        suggestedPercentage: 35,
        expectedImpact: +8500,
        reasoning: 'High acceptance rate (82%) suggests clients willing to pay more for rush',
      },
    ],
    
    churnRisk: {
      highRiskClients: [
        {
          clientId: 'C-023',
          clientName: 'Budget Films',
          churnProbability: 78,
          estimatedLoss: 18000,
          retentionActions: [
            'Offer 10% discount on next 3 orders',
            'Assign dedicated PM',
            'Schedule satisfaction call',
          ],
        },
      ],
      estimatedChurnRate: 8,
      estimatedRevenueLoss: 45000,
    },
    
    talentNeeds: [
      { skill: 'Drone Operator', currentCapacity: 5, projectedDemand: 12, gap: 7, urgency: 'HIGH' },
      { skill: 'Video Editor', currentCapacity: 18, projectedDemand: 22, gap: 4, urgency: 'MEDIUM' },
      { skill: 'Photographer', currentCapacity: 25, projectedDemand: 26, gap: 1, urgency: 'LOW' },
    ],
    
    marketInsights: [
      {
        insight: 'Corporate video demand increasing 35% QoQ',
        category: 'OPPORTUNITY',
        confidence: 85,
        actionableSteps: [
          'Create corporate package offerings',
          'Target B2B marketing',
          'Hire corporate-specialized talents',
        ],
      },
      {
        insight: 'Wedding season approaching (June-Sept)',
        category: 'TREND',
        confidence: 95,
        actionableSteps: [
          'Stock up on wedding equipment',
          'Recruit seasonal talents',
          'Launch wedding promo campaign',
        ],
      },
    ],
  };
}

// ============================================================================
// ALERTS
// ============================================================================

export async function getActiveAlerts(): Promise<AnalyticsAlert[]> {
  return [
    {
      id: 'ALERT-001',
      type: 'HIGH_REJECTION_RATE',
      severity: 'WARNING',
      title: 'Wysoki wskaźnik odrzuceń dla Holiday Premium',
      titleEn: 'High Rejection Rate for Holiday Premium',
      message: 'Holiday Premium ma 45% odrzuceń - rozważ obniżenie z +100% do +75%',
      messageEn: 'Holiday Premium has 45% rejection rate - consider lowering from +100% to +75%',
      metric: 'Holiday Premium Rejection Rate',
      currentValue: 45,
      threshold: 30,
      triggeredAt: new Date(Date.now() - 3600000).toISOString(),
      actionRequired: true,
      suggestedActions: [
        'Review holiday pricing strategy',
        'Offer alternative dates to clients',
        'Consider reducing holiday surcharge',
      ],
    },
    {
      id: 'ALERT-002',
      type: 'CHURN_RISK',
      severity: 'CRITICAL',
      title: 'Klient Budget Films jest zagrożony odejściem',
      titleEn: 'Client Budget Films at Risk of Churning',
      message: 'Churn probability 78% - ostatnie zamówienie 45 dni temu, 5 odrzuceń',
      messageEn: 'Churn probability 78% - last order 45 days ago, 5 rejections',
      metric: 'Churn Probability',
      currentValue: 78,
      threshold: 60,
      triggeredAt: new Date(Date.now() - 7200000).toISOString(),
      actionRequired: true,
      suggestedActions: [
        'Schedule call with client',
        'Offer retention discount',
        'Assign dedicated PM',
      ],
    },
  ];
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getDateRangeForPeriod(period: TimePeriod, custom?: DateRange): DateRange {
  const now = new Date();
  
  switch (period) {
    case 'TODAY':
      return {
        start: new Date(now.setHours(0, 0, 0, 0)).toISOString(),
        end: new Date(now.setHours(23, 59, 59, 999)).toISOString(),
      };
    
    case 'LAST_30_DAYS':
      return {
        start: new Date(now.setDate(now.getDate() - 30)).toISOString(),
        end: new Date().toISOString(),
      };
    
    case 'THIS_MONTH':
      return {
        start: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
        end: new Date().toISOString(),
      };
    
    case 'CUSTOM':
      return custom || { start: new Date(0).toISOString(), end: new Date().toISOString() };
    
    default:
      return {
        start: new Date(now.setDate(now.getDate() - 30)).toISOString(),
        end: new Date().toISOString(),
      };
  }
}

function getPreviousPeriodRange(current: DateRange): DateRange {
  const start = new Date(current.start);
  const end = new Date(current.end);
  const duration = end.getTime() - start.getTime();
  
  return {
    start: new Date(start.getTime() - duration).toISOString(),
    end: new Date(start.getTime()).toISOString(),
  };
}

function calculateTrend(current: number, previous: number, positiveIsGood: boolean): TrendIndicator {
  const change = current - previous;
  const changePercentage = previous !== 0 ? (change / previous) * 100 : 0;
  
  let direction: 'UP' | 'DOWN' | 'FLAT' = 'FLAT';
  if (Math.abs(changePercentage) > 1) {
    direction = change > 0 ? 'UP' : 'DOWN';
  }
  
  const isPositive = positiveIsGood 
    ? change >= 0 
    : change <= 0;
  
  return {
    value: current,
    previousValue: previous,
    change,
    changePercentage,
    direction,
    isPositive,
  };
}

function calculateAvgApprovalTime(changeOrders: ChangeOrder[]): number {
  if (changeOrders.length === 0) return 0;
  
  const times = changeOrders.map(co => {
    if (!co.approvedAt || !co.createdAt) return 0;
    const created = new Date(co.createdAt).getTime();
    const approved = new Date(co.approvedAt).getTime();
    return (approved - created) / (1000 * 60); // minutes
  });
  
  return times.reduce((sum, t) => sum + t, 0) / times.length;
}

function calculateCOAcceptanceRate(changeOrders: ChangeOrder[]): number {
  if (changeOrders.length === 0) return 0;
  const approved = changeOrders.filter(co => co.status === 'APPROVED').length;
  return (approved / changeOrders.length) * 100;
}

// Mock data fetchers (in production, these would be Supabase queries)
async function fetchOrders(dateRange: DateRange): Promise<any[]> {
  // Mock: return sample orders
  return Array.from({ length: 311 }, (_, i) => ({
    id: `ORDER-${i + 1}`,
    clientId: `C-${Math.floor(Math.random() * 50) + 1}`,
    totalPrice: 2500 + Math.random() * 2000,
    surcharges: Math.random() > 0.6 ? 500 + Math.random() * 1500 : 0,
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
  }));
}

async function fetchChangeOrders(dateRange: DateRange): Promise<ChangeOrder[]> {
  // Mock
  return [];
}

async function fetchExpenses(dateRange: DateRange): Promise<Expense[]> {
  // Mock
  return [];
}

function generateTimeOfDayData() {
  return Array.from({ length: 24 }, (_, hour) => ({
    hour,
    orders: hour >= 9 && hour <= 17 ? 15 + Math.floor(Math.random() * 10) : Math.floor(Math.random() * 5),
    surchargeRevenue: hour >= 22 || hour <= 6 ? 2500 + Math.random() * 1000 : 500 + Math.random() * 500,
    avgSurcharge: hour >= 22 || hour <= 6 ? 1250 : 200,
  }));
}

function generateDailyExpensesTrend(dateRange: DateRange) {
  return Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    amount: 4000 + Math.random() * 3000,
    count: 20 + Math.floor(Math.random() * 15),
  })).reverse();
}

function generateWeeklyExpensesTrend(dateRange: DateRange) {
  return Array.from({ length: 12 }, (_, i) => ({
    week: `Week ${52 - i}`,
    amount: 28000 + Math.random() * 10000,
    count: 140 + Math.floor(Math.random() * 60),
  })).reverse();
}

function generateMonthlyExpensesTrend(dateRange: DateRange) {
  return [
    { month: 'Oct', amount: 125000, count: 685 },
    { month: 'Nov', amount: 142000, count: 753 },
    { month: 'Dec', amount: 156000, count: 812 },
  ];
}
