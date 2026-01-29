/**
 * PM ANALYTICS EXPORT SERVICE
 * 
 * Export analytics data to CSV/Excel formats
 */

import { 
  PMAnalyticsKPIs, 
  PMPerformanceMetrics, 
  DeclineReasonBreakdown,
  PMTrendDataPoint 
} from './pmAnalyticsService';

/**
 * Export KPIs to CSV
 */
export function exportKPIsToCSV(kpis: PMAnalyticsKPIs): void {
  const csv = [
    ['PM Analytics KPIs Export', new Date().toISOString()],
    [],
    ['Metric', 'Value'],
    ['Total Offers Sent', kpis.totalOffersSent],
    ['Total Accepted', kpis.totalAccepted],
    ['Total Declined', kpis.totalDeclined],
    ['Total Expired', kpis.totalExpired],
    ['Total Pending', kpis.totalPending],
    ['Admin Interventions', kpis.totalAdminInterventions],
    [],
    ['Acceptance Rate', `${kpis.acceptanceRate.toFixed(2)}%`],
    ['Decline Rate', `${kpis.declineRate.toFixed(2)}%`],
    ['Expiry Rate', `${kpis.expiryRate.toFixed(2)}%`],
    [],
    ['Avg Response Time (minutes)', kpis.avgResponseTimeMinutes.toFixed(2)],
    ['Avg Acceptance Time (minutes)', kpis.avgAcceptanceTimeMinutes.toFixed(2)],
    ['Avg Decline Time (minutes)', kpis.avgDeclineTimeMinutes.toFixed(2)],
    [],
    ['SLA Compliance Rate', `${kpis.slaComplianceRate.toFixed(2)}%`]
  ];

  downloadCSV(csv, 'pm-analytics-kpis');
}

/**
 * Export PM Performance to CSV
 */
export function exportPMPerformanceToCSV(metrics: PMPerformanceMetrics[]): void {
  const csv = [
    ['PM Performance Export', new Date().toISOString()],
    [],
    [
      'Rank',
      'PM ID',
      'PM Name',
      'Reliability Score',
      'Total Offers',
      'Accepted',
      'Declined',
      'Expired',
      'Acceptance Rate (%)',
      'Decline Rate (%)',
      'Expiry Rate (%)',
      'Avg Response Time (min)',
      'Top Decline Reason',
      'Top Decline Count'
    ]
  ];

  metrics.forEach((pm, index) => {
    csv.push([
      (index + 1).toString(),
      pm.pmId,
      pm.pmName,
      pm.reliabilityScore.toString(),
      pm.totalOffersReceived.toString(),
      pm.totalAccepted.toString(),
      pm.totalDeclined.toString(),
      pm.totalExpired.toString(),
      pm.acceptanceRate.toFixed(2),
      pm.declineRate.toFixed(2),
      pm.expiryRate.toFixed(2),
      pm.avgResponseTimeMinutes.toFixed(2),
      pm.topDeclineReason || 'N/A',
      pm.topDeclineReasonCount?.toString() || '0'
    ]);
  });

  downloadCSV(csv, 'pm-performance');
}

/**
 * Export Decline Reasons to CSV
 */
export function exportDeclineReasonsToCSV(breakdown: DeclineReasonBreakdown[]): void {
  const csv = [
    ['Decline Reasons Breakdown Export', new Date().toISOString()],
    [],
    ['Reason', 'Label', 'Count', 'Percentage (%)']
  ];

  breakdown.forEach(item => {
    csv.push([
      item.reason,
      item.label,
      item.count.toString(),
      item.percentage.toFixed(2)
    ]);
  });

  csv.push([]);
  csv.push(['Total Declines', breakdown.reduce((sum, d) => sum + d.count, 0).toString()]);

  downloadCSV(csv, 'decline-reasons-breakdown');
}

/**
 * Export Trends to CSV
 */
export function exportTrendsToCSV(trends: PMTrendDataPoint[]): void {
  const csv = [
    ['PM Trends Export', new Date().toISOString()],
    [],
    ['Date', 'Offers Sent', 'Accepted', 'Declined', 'Expired', 'Acceptance Rate (%)']
  ];

  trends.forEach(point => {
    csv.push([
      point.date,
      point.offersSent.toString(),
      point.accepted.toString(),
      point.declined.toString(),
      point.expired.toString(),
      point.acceptanceRate.toFixed(2)
    ]);
  });

  downloadCSV(csv, 'pm-trends');
}

/**
 * Export complete analytics report (all data in one file)
 */
export function exportCompleteReport(
  kpis: PMAnalyticsKPIs,
  pmMetrics: PMPerformanceMetrics[],
  declineBreakdown: DeclineReasonBreakdown[],
  trends: PMTrendDataPoint[]
): void {
  const csv: any[] = [
    ['HITRO PM Analytics - Complete Report'],
    ['Generated:', new Date().toISOString()],
    [],
    [],
    ['=== OVERALL KPIs ==='],
    [],
    ['Metric', 'Value'],
    ['Total Offers Sent', kpis.totalOffersSent],
    ['Total Accepted', kpis.totalAccepted],
    ['Total Declined', kpis.totalDeclined],
    ['Total Expired', kpis.totalExpired],
    ['Acceptance Rate', `${kpis.acceptanceRate.toFixed(2)}%`],
    ['Decline Rate', `${kpis.declineRate.toFixed(2)}%`],
    ['Avg Response Time', `${kpis.avgResponseTimeMinutes.toFixed(2)} min`],
    ['SLA Compliance', `${kpis.slaComplianceRate.toFixed(2)}%`],
    ['Admin Interventions', kpis.totalAdminInterventions],
    [],
    [],
    ['=== PM PERFORMANCE (Top 10) ==='],
    [],
    ['Rank', 'PM Name', 'Reliability', 'Acceptance %', 'Decline %', 'Avg Time (min)']
  ];

  pmMetrics.slice(0, 10).forEach((pm, idx) => {
    csv.push([
      idx + 1,
      pm.pmName,
      pm.reliabilityScore,
      pm.acceptanceRate.toFixed(1),
      pm.declineRate.toFixed(1),
      pm.avgResponseTimeMinutes.toFixed(1)
    ]);
  });

  csv.push([]);
  csv.push([]);
  csv.push(['=== DECLINE REASONS ===']);
  csv.push([]);
  csv.push(['Reason', 'Count', 'Percentage']);

  declineBreakdown.forEach(item => {
    csv.push([item.label, item.count, `${item.percentage.toFixed(1)}%`]);
  });

  csv.push([]);
  csv.push([]);
  csv.push(['=== TRENDS (Last 7 Days) ===']);
  csv.push([]);
  csv.push(['Date', 'Offers', 'Accepted', 'Acceptance %']);

  trends.slice(-7).forEach(point => {
    csv.push([
      point.date,
      point.offersSent,
      point.accepted,
      `${point.acceptanceRate.toFixed(1)}%`
    ]);
  });

  downloadCSV(csv, 'pm-analytics-complete-report');
}

/**
 * Helper: Download CSV file
 */
function downloadCSV(data: any[][], filename: string): void {
  const csvContent = data
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Generate Excel-compatible CSV (with better formatting)
 */
export function exportToExcel(
  kpis: PMAnalyticsKPIs,
  pmMetrics: PMPerformanceMetrics[],
  declineBreakdown: DeclineReasonBreakdown[]
): void {
  // Excel prefers UTF-8 BOM for proper encoding
  const BOM = '\uFEFF';
  
  const csv: any[] = [
    ['HITRO - PM Analytics Dashboard'],
    ['Report Date:', new Date().toLocaleDateString()],
    [],
    ['EXECUTIVE SUMMARY'],
    [],
    ['Total Offers Sent', kpis.totalOffersSent],
    ['Acceptance Rate', `${kpis.acceptanceRate.toFixed(1)}%`],
    ['Decline Rate', `${kpis.declineRate.toFixed(1)}%`],
    ['Avg Response Time', `${kpis.avgResponseTimeMinutes.toFixed(0)} minutes`],
    ['SLA Compliance', `${kpis.slaComplianceRate.toFixed(1)}%`],
    ['Admin Interventions', kpis.totalAdminInterventions],
    [],
    [],
    ['TOP PERFORMERS'],
    [],
    ['Rank', 'Name', 'Score', 'Acceptance %', 'Decline %', 'Response Time']
  ];

  pmMetrics.slice(0, 5).forEach((pm, idx) => {
    csv.push([
      idx + 1,
      pm.pmName,
      pm.reliabilityScore,
      `${pm.acceptanceRate.toFixed(1)}%`,
      `${pm.declineRate.toFixed(1)}%`,
      `${pm.avgResponseTimeMinutes.toFixed(0)} min`
    ]);
  });

  csv.push([]);
  csv.push([]);
  csv.push(['DECLINE REASONS']);
  csv.push([]);
  csv.push(['Reason', 'Count', 'Percentage']);

  declineBreakdown.forEach(item => {
    csv.push([item.label, item.count, `${item.percentage.toFixed(1)}%`]);
  });

  const csvContent = BOM + csv
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\r\n'); // Windows line endings for Excel

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `hitro-pm-analytics_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
