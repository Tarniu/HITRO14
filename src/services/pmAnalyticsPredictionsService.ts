/**
 * PM ANALYTICS PREDICTIONS SERVICE
 * 
 * Predictive analytics and forecasting for PM acceptance flow
 */

import { PMTrendDataPoint } from './pmAnalyticsService';

export type PredictionResult = {
  predictedAcceptanceRate: number; // % for next 7 days
  confidence: number; // 0-100
  trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  recommendation: string;
  expectedOffers: number; // Predicted offers in next 7 days
  expectedAcceptances: number;
  expectedDeclines: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
};

export type CapacityForecast = {
  date: string;
  estimatedOffers: number;
  availableCapacity: number; // Based on PM availability
  utilizationRate: number; // %
  warning?: string;
};

/**
 * Predict future acceptance rate based on historical trends
 */
export function predictAcceptanceRate(trends: PMTrendDataPoint[]): PredictionResult {
  if (trends.length < 7) {
    return {
      predictedAcceptanceRate: 0,
      confidence: 0,
      trend: 'STABLE',
      recommendation: 'Need at least 7 days of historical data for predictions',
      expectedOffers: 0,
      expectedAcceptances: 0,
      expectedDeclines: 0,
      riskLevel: 'LOW'
    };
  }

  // Calculate trend using linear regression
  const recentTrends = trends.slice(-14); // Last 2 weeks
  const acceptanceRates = recentTrends.map(t => t.acceptanceRate);
  
  // Simple moving average
  const sma7 = calculateSMA(acceptanceRates, 7);
  const sma14 = calculateSMA(acceptanceRates, 14);
  
  // Linear regression for trend
  const { slope, intercept } = linearRegression(acceptanceRates);
  
  // Predict next 7 days average
  const nextIndex = acceptanceRates.length + 3.5; // Middle of next 7 days
  const predictedRate = Math.max(0, Math.min(100, slope * nextIndex + intercept));
  
  // Determine trend direction
  let trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  if (slope > 1) {
    trend = 'IMPROVING';
  } else if (slope < -1) {
    trend = 'DECLINING';
  } else {
    trend = 'STABLE';
  }
  
  // Calculate confidence (based on variance)
  const variance = calculateVariance(acceptanceRates);
  const confidence = Math.max(0, Math.min(100, 100 - variance));
  
  // Estimate future volumes
  const avgOffersPerDay = recentTrends.reduce((sum, t) => sum + t.offersSent, 0) / recentTrends.length;
  const expectedOffers = Math.round(avgOffersPerDay * 7);
  const expectedAcceptances = Math.round(expectedOffers * (predictedRate / 100));
  const expectedDeclines = Math.round(expectedOffers * ((100 - predictedRate) / 100));
  
  // Risk assessment
  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  if (predictedRate < 60 || trend === 'DECLINING') {
    riskLevel = 'HIGH';
  } else if (predictedRate < 75 || variance > 15) {
    riskLevel = 'MEDIUM';
  } else {
    riskLevel = 'LOW';
  }
  
  // Generate recommendation
  let recommendation: string;
  if (riskLevel === 'HIGH') {
    recommendation = 'Alert: Acceptance rate trending low. Review PM compensation, workload distribution, and project quality.';
  } else if (riskLevel === 'MEDIUM') {
    recommendation = 'Monitor closely: Acceptance rate shows variability. Consider standardizing project scopes and timelines.';
  } else if (trend === 'IMPROVING') {
    recommendation = 'Positive trend: Continue current practices. Consider expanding PM team capacity.';
  } else {
    recommendation = 'Performance stable: Maintain current operations and monitor for changes.';
  }
  
  return {
    predictedAcceptanceRate: Math.round(predictedRate * 10) / 10,
    confidence: Math.round(confidence),
    trend,
    recommendation,
    expectedOffers,
    expectedAcceptances,
    expectedDeclines,
    riskLevel
  };
}

/**
 * Forecast PM capacity utilization
 */
export function forecastCapacity(
  trends: PMTrendDataPoint[],
  totalPMCount: number,
  avgProjectsPerPM: number = 3
): CapacityForecast[] {
  if (trends.length < 7) {
    return [];
  }

  const recentTrends = trends.slice(-7);
  const avgOffersPerDay = recentTrends.reduce((sum, t) => sum + t.offersSent, 0) / recentTrends.length;
  const avgAcceptanceRate = recentTrends.reduce((sum, t) => sum + t.acceptanceRate, 0) / recentTrends.length;

  const forecasts: CapacityForecast[] = [];
  const today = new Date();

  for (let i = 0; i < 7; i++) {
    const forecastDate = new Date(today);
    forecastDate.setDate(forecastDate.getDate() + i);
    const dateStr = forecastDate.toISOString().split('T')[0];

    // Add some variance (weekends have lower volume)
    const dayOfWeek = forecastDate.getDay();
    const weekendFactor = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.5 : 1.0;
    
    const estimatedOffers = Math.round(avgOffersPerDay * weekendFactor);
    const estimatedAcceptances = Math.round(estimatedOffers * (avgAcceptanceRate / 100));
    
    const totalCapacity = totalPMCount * avgProjectsPerPM;
    const utilizationRate = totalCapacity > 0 
      ? Math.min(100, (estimatedAcceptances / totalCapacity) * 100)
      : 0;

    let warning: string | undefined;
    if (utilizationRate > 90) {
      warning = 'Critical: Near capacity limit. Consider onboarding additional PMs.';
    } else if (utilizationRate > 75) {
      warning = 'High utilization: Monitor PM workload closely.';
    }

    forecasts.push({
      date: dateStr,
      estimatedOffers,
      availableCapacity: totalCapacity,
      utilizationRate: Math.round(utilizationRate * 10) / 10,
      warning
    });
  }

  return forecasts;
}

/**
 * Identify anomalies in PM acceptance patterns
 */
export function detectAnomalies(trends: PMTrendDataPoint[]): Array<{
  date: string;
  type: 'SPIKE' | 'DROP' | 'UNUSUAL_DECLINE';
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  message: string;
}> {
  if (trends.length < 14) {
    return [];
  }

  const anomalies: Array<{
    date: string;
    type: 'SPIKE' | 'DROP' | 'UNUSUAL_DECLINE';
    severity: 'INFO' | 'WARNING' | 'CRITICAL';
    message: string;
  }> = [];

  const recentTrends = trends.slice(-30); // Last 30 days
  const avgAcceptanceRate = recentTrends.reduce((sum, t) => sum + t.acceptanceRate, 0) / recentTrends.length;
  const stdDev = Math.sqrt(calculateVariance(recentTrends.map(t => t.acceptanceRate)));

  recentTrends.forEach((point, index) => {
    if (index < 7) return; // Need baseline

    const deviation = Math.abs(point.acceptanceRate - avgAcceptanceRate);
    
    // Detect significant drops in acceptance rate
    if (deviation > stdDev * 2 && point.acceptanceRate < avgAcceptanceRate) {
      anomalies.push({
        date: point.date,
        type: 'DROP',
        severity: deviation > stdDev * 3 ? 'CRITICAL' : 'WARNING',
        message: `Acceptance rate dropped to ${point.acceptanceRate.toFixed(1)}% (avg: ${avgAcceptanceRate.toFixed(1)}%)`
      });
    }

    // Detect unusual spike in offers
    const avgOffers = recentTrends.slice(0, index).reduce((sum, t) => sum + t.offersSent, 0) / index;
    if (point.offersSent > avgOffers * 2) {
      anomalies.push({
        date: point.date,
        type: 'SPIKE',
        severity: point.offersSent > avgOffers * 3 ? 'CRITICAL' : 'INFO',
        message: `Unusual spike in offers: ${point.offersSent} (avg: ${avgOffers.toFixed(0)})`
      });
    }

    // Detect unusual decline patterns
    if (point.declined > point.accepted && point.offersSent > 5) {
      anomalies.push({
        date: point.date,
        type: 'UNUSUAL_DECLINE',
        severity: 'WARNING',
        message: `More declines than accepts: ${point.declined} declined vs ${point.accepted} accepted`
      });
    }
  });

  return anomalies;
}

/**
 * Recommend optimal PM pool size
 */
export function recommendPMPoolSize(
  trends: PMTrendDataPoint[],
  currentPMCount: number,
  targetUtilization: number = 75 // %
): {
  recommendedPMCount: number;
  reason: string;
  expectedUtilization: number;
  adjustment: 'INCREASE' | 'DECREASE' | 'MAINTAIN';
} {
  if (trends.length < 7) {
    return {
      recommendedPMCount: currentPMCount,
      reason: 'Insufficient data for recommendation',
      expectedUtilization: 0,
      adjustment: 'MAINTAIN'
    };
  }

  const recentTrends = trends.slice(-14);
  const avgOffersPerDay = recentTrends.reduce((sum, t) => sum + t.offersSent, 0) / recentTrends.length;
  const avgAcceptanceRate = recentTrends.reduce((sum, t) => sum + t.acceptanceRate, 0) / recentTrends.length;
  
  const avgAcceptancesPerDay = (avgOffersPerDay * avgAcceptanceRate) / 100;
  const avgProjectsPerPMPerDay = 3; // Assumption: Each PM can handle 3 projects
  
  const requiredPMs = Math.ceil((avgAcceptancesPerDay / avgProjectsPerPMPerDay) / (targetUtilization / 100));
  const expectedUtilization = currentPMCount > 0
    ? (avgAcceptancesPerDay / (currentPMCount * avgProjectsPerPMPerDay)) * 100
    : 0;

  let adjustment: 'INCREASE' | 'DECREASE' | 'MAINTAIN';
  let reason: string;

  if (requiredPMs > currentPMCount + 1) {
    adjustment = 'INCREASE';
    reason = `Current capacity insufficient. Expecting ${avgAcceptancesPerDay.toFixed(1)} acceptances/day with ${expectedUtilization.toFixed(0)}% utilization. Recommend adding ${requiredPMs - currentPMCount} PM(s).`;
  } else if (requiredPMs < currentPMCount - 2) {
    adjustment = 'DECREASE';
    reason = `Current capacity underutilized at ${expectedUtilization.toFixed(0)}%. Consider reallocating ${currentPMCount - requiredPMs} PM(s) to other areas.`;
  } else {
    adjustment = 'MAINTAIN';
    reason = `Current PM pool size optimal. Utilization at ${expectedUtilization.toFixed(0)}% is within target range.`;
  }

  return {
    recommendedPMCount: requiredPMs,
    reason,
    expectedUtilization: Math.round(expectedUtilization * 10) / 10,
    adjustment
  };
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Calculate Simple Moving Average
 */
function calculateSMA(data: number[], period: number): number {
  if (data.length < period) {
    period = data.length;
  }
  const recentData = data.slice(-period);
  return recentData.reduce((sum, val) => sum + val, 0) / period;
}

/**
 * Calculate variance
 */
function calculateVariance(data: number[]): number {
  const mean = data.reduce((sum, val) => sum + val, 0) / data.length;
  const squaredDiffs = data.map(val => Math.pow(val - mean, 2));
  return squaredDiffs.reduce((sum, val) => sum + val, 0) / data.length;
}

/**
 * Linear regression (least squares)
 */
function linearRegression(y: number[]): { slope: number; intercept: number } {
  const n = y.length;
  const x = Array.from({ length: n }, (_, i) => i);
  
  const sumX = x.reduce((sum, val) => sum + val, 0);
  const sumY = y.reduce((sum, val) => sum + val, 0);
  const sumXY = x.reduce((sum, val, i) => sum + val * y[i], 0);
  const sumXX = x.reduce((sum, val) => sum + val * val, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  return { slope, intercept };
}
