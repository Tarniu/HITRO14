/**
 * SLA Tracking Service
 * Monitors SLA compliance for talent application review process
 */

import { TalentApplication } from '../types/talentApplication';
import { loadAllApplications } from './talentApplicationService';

export interface SLAConfig {
  // Time limits (in hours)
  firstResponseTime: number; // Time to first admin action (approve/reject/request info)
  decisionTime: number; // Time to final decision (approve/reject)
  infoRequestResponseTime: number; // Time talent has to respond to info request
  
  // Warning thresholds (percentage of limit)
  yellowThreshold: number; // e.g., 75% of limit
  redThreshold: number; // e.g., 90% of limit
}

export const DEFAULT_SLA_CONFIG: SLAConfig = {
  firstResponseTime: 24, // 24 hours
  decisionTime: 72, // 3 days
  infoRequestResponseTime: 168, // 7 days
  yellowThreshold: 0.75,
  redThreshold: 0.90,
};

export type SLAStatus = 'green' | 'yellow' | 'red' | 'breached';

export interface SLAMetrics {
  applicationId: string;
  userId: string;
  status: TalentApplication['status'];
  submittedAt: string;
  
  // First response tracking
  firstResponseSLA: {
    limit: number; // hours
    elapsed: number; // hours
    remaining: number; // hours
    status: SLAStatus;
    breached: boolean;
  };
  
  // Decision tracking
  decisionSLA: {
    limit: number; // hours
    elapsed: number; // hours
    remaining: number; // hours
    status: SLAStatus;
    breached: boolean;
  };
  
  // Info request tracking (if applicable)
  infoRequestSLA?: {
    requestedAt: string;
    limit: number; // hours
    elapsed: number; // hours
    remaining: number; // hours
    status: SLAStatus;
    breached: boolean;
  };
}

export interface SLAAlert {
  id: string;
  applicationId: string;
  userId: string;
  talentName: string;
  severity: 'warning' | 'critical' | 'breach';
  type: 'first_response' | 'decision' | 'info_request';
  message: string;
  createdAt: string;
  hoursRemaining: number;
}

/**
 * Calculate SLA status based on elapsed time
 */
function calculateSLAStatus(elapsed: number, limit: number, config: SLAConfig): SLAStatus {
  const percentage = elapsed / limit;
  
  if (percentage >= 1) return 'breached';
  if (percentage >= config.redThreshold) return 'red';
  if (percentage >= config.yellowThreshold) return 'yellow';
  return 'green';
}

/**
 * Get SLA metrics for a single application
 */
export function getApplicationSLA(
  application: TalentApplication,
  config: SLAConfig = DEFAULT_SLA_CONFIG
): SLAMetrics {
  const now = new Date();
  const submittedAt = new Date(application.submittedAt);
  const elapsedMs = now.getTime() - submittedAt.getTime();
  const elapsedHours = elapsedMs / (1000 * 60 * 60);

  // First response SLA
  const firstResponseLimit = config.firstResponseTime;
  const firstResponseElapsed = application.reviewedAt 
    ? (new Date(application.reviewedAt).getTime() - submittedAt.getTime()) / (1000 * 60 * 60)
    : elapsedHours;
  const firstResponseRemaining = Math.max(0, firstResponseLimit - firstResponseElapsed);
  const firstResponseStatus = calculateSLAStatus(firstResponseElapsed, firstResponseLimit, config);

  // Decision SLA
  const decisionLimit = config.decisionTime;
  const decisionElapsed = application.reviewedAt 
    ? (new Date(application.reviewedAt).getTime() - submittedAt.getTime()) / (1000 * 60 * 60)
    : elapsedHours;
  const decisionRemaining = Math.max(0, decisionLimit - decisionElapsed);
  const decisionStatus = calculateSLAStatus(decisionElapsed, decisionLimit, config);

  const metrics: SLAMetrics = {
    applicationId: application.id,
    userId: application.userId,
    status: application.status,
    submittedAt: application.submittedAt,
    
    firstResponseSLA: {
      limit: firstResponseLimit,
      elapsed: firstResponseElapsed,
      remaining: firstResponseRemaining,
      status: firstResponseStatus,
      breached: firstResponseStatus === 'breached',
    },
    
    decisionSLA: {
      limit: decisionLimit,
      elapsed: decisionElapsed,
      remaining: decisionRemaining,
      status: decisionStatus,
      breached: decisionStatus === 'breached',
    },
  };

  // Info request SLA (if applicable)
  if (application.status === 'awaiting_talent' && application.requestedInfoAt) {
    const requestedAt = new Date(application.requestedInfoAt);
    const infoElapsedMs = now.getTime() - requestedAt.getTime();
    const infoElapsedHours = infoElapsedMs / (1000 * 60 * 60);
    const infoLimit = config.infoRequestResponseTime;
    const infoRemaining = Math.max(0, infoLimit - infoElapsedHours);
    const infoStatus = calculateSLAStatus(infoElapsedHours, infoLimit, config);

    metrics.infoRequestSLA = {
      requestedAt: application.requestedInfoAt,
      limit: infoLimit,
      elapsed: infoElapsedHours,
      remaining: infoRemaining,
      status: infoStatus,
      breached: infoStatus === 'breached',
    };
  }

  return metrics;
}

/**
 * Get SLA metrics for all applications
 */
export function getAllSLAMetrics(config: SLAConfig = DEFAULT_SLA_CONFIG): SLAMetrics[] {
  const applications = loadAllApplications();
  
  // Only track SLA for pending applications
  const pendingApplications = applications.filter(app => 
    app.status === 'new' || 
    app.status === 'in_review' || 
    app.status === 'awaiting_talent'
  );

  return pendingApplications.map(app => getApplicationSLA(app, config));
}

/**
 * Get SLA alerts
 */
export function getSLAAlerts(config: SLAConfig = DEFAULT_SLA_CONFIG): SLAAlert[] {
  const metrics = getAllSLAMetrics(config);
  const alerts: SLAAlert[] = [];
  const applications = loadAllApplications();

  metrics.forEach(metric => {
    const app = applications.find(a => a.id === metric.applicationId);
    if (!app) return;

    const talentName = `${app.firstName} ${app.lastName}`;

    // First response alerts
    if (metric.firstResponseSLA.status === 'breached' && metric.status === 'new') {
      alerts.push({
        id: `${metric.applicationId}-first-response-breach`,
        applicationId: metric.applicationId,
        userId: metric.userId,
        talentName,
        severity: 'breach',
        type: 'first_response',
        message: `First response SLA breached by ${(metric.firstResponseSLA.elapsed - metric.firstResponseSLA.limit).toFixed(1)}h`,
        createdAt: new Date().toISOString(),
        hoursRemaining: metric.firstResponseSLA.remaining,
      });
    } else if (metric.firstResponseSLA.status === 'red' && metric.status === 'new') {
      alerts.push({
        id: `${metric.applicationId}-first-response-critical`,
        applicationId: metric.applicationId,
        userId: metric.userId,
        talentName,
        severity: 'critical',
        type: 'first_response',
        message: `First response SLA critical: ${metric.firstResponseSLA.remaining.toFixed(1)}h remaining`,
        createdAt: new Date().toISOString(),
        hoursRemaining: metric.firstResponseSLA.remaining,
      });
    } else if (metric.firstResponseSLA.status === 'yellow' && metric.status === 'new') {
      alerts.push({
        id: `${metric.applicationId}-first-response-warning`,
        applicationId: metric.applicationId,
        userId: metric.userId,
        talentName,
        severity: 'warning',
        type: 'first_response',
        message: `First response SLA warning: ${metric.firstResponseSLA.remaining.toFixed(1)}h remaining`,
        createdAt: new Date().toISOString(),
        hoursRemaining: metric.firstResponseSLA.remaining,
      });
    }

    // Decision alerts
    if (metric.decisionSLA.status === 'breached') {
      alerts.push({
        id: `${metric.applicationId}-decision-breach`,
        applicationId: metric.applicationId,
        userId: metric.userId,
        talentName,
        severity: 'breach',
        type: 'decision',
        message: `Decision SLA breached by ${(metric.decisionSLA.elapsed - metric.decisionSLA.limit).toFixed(1)}h`,
        createdAt: new Date().toISOString(),
        hoursRemaining: metric.decisionSLA.remaining,
      });
    } else if (metric.decisionSLA.status === 'red') {
      alerts.push({
        id: `${metric.applicationId}-decision-critical`,
        applicationId: metric.applicationId,
        userId: metric.userId,
        talentName,
        severity: 'critical',
        type: 'decision',
        message: `Decision SLA critical: ${metric.decisionSLA.remaining.toFixed(1)}h remaining`,
        createdAt: new Date().toISOString(),
        hoursRemaining: metric.decisionSLA.remaining,
      });
    } else if (metric.decisionSLA.status === 'yellow') {
      alerts.push({
        id: `${metric.applicationId}-decision-warning`,
        applicationId: metric.applicationId,
        userId: metric.userId,
        talentName,
        severity: 'warning',
        type: 'decision',
        message: `Decision SLA warning: ${metric.decisionSLA.remaining.toFixed(1)}h remaining`,
        createdAt: new Date().toISOString(),
        hoursRemaining: metric.decisionSLA.remaining,
      });
    }

    // Info request alerts
    if (metric.infoRequestSLA) {
      if (metric.infoRequestSLA.status === 'breached') {
        alerts.push({
          id: `${metric.applicationId}-info-breach`,
          applicationId: metric.applicationId,
          userId: metric.userId,
          talentName,
          severity: 'breach',
          type: 'info_request',
          message: `Info request SLA breached by ${(metric.infoRequestSLA.elapsed - metric.infoRequestSLA.limit).toFixed(1)}h`,
          createdAt: new Date().toISOString(),
          hoursRemaining: metric.infoRequestSLA.remaining,
        });
      } else if (metric.infoRequestSLA.status === 'red') {
        alerts.push({
          id: `${metric.applicationId}-info-critical`,
          applicationId: metric.applicationId,
          userId: metric.userId,
          talentName,
          severity: 'critical',
          type: 'info_request',
          message: `Info request response critical: ${metric.infoRequestSLA.remaining.toFixed(1)}h remaining`,
          createdAt: new Date().toISOString(),
          hoursRemaining: metric.infoRequestSLA.remaining,
        });
      }
    }
  });

  // Sort by severity and time remaining
  return alerts.sort((a, b) => {
    const severityOrder = { breach: 0, critical: 1, warning: 2 };
    if (severityOrder[a.severity] !== severityOrder[b.severity]) {
      return severityOrder[a.severity] - severityOrder[b.severity];
    }
    return a.hoursRemaining - b.hoursRemaining;
  });
}

/**
 * Get SLA compliance stats
 */
export function getSLAComplianceStats(config: SLAConfig = DEFAULT_SLA_CONFIG) {
  const applications = loadAllApplications();
  
  // Only count completed applications
  const completedApps = applications.filter(app => 
    app.status === 'approved' || app.status === 'rejected'
  );

  let firstResponseCompliant = 0;
  let decisionCompliant = 0;

  completedApps.forEach(app => {
    if (!app.reviewedAt) return;

    const submittedAt = new Date(app.submittedAt);
    const reviewedAt = new Date(app.reviewedAt);
    const elapsedHours = (reviewedAt.getTime() - submittedAt.getTime()) / (1000 * 60 * 60);

    if (elapsedHours <= config.firstResponseTime) {
      firstResponseCompliant++;
    }

    if (elapsedHours <= config.decisionTime) {
      decisionCompliant++;
    }
  });

  const total = completedApps.length;

  return {
    total,
    firstResponseCompliance: total > 0 ? (firstResponseCompliant / total) * 100 : 0,
    decisionCompliance: total > 0 ? (decisionCompliant / total) * 100 : 0,
    firstResponseCompliant,
    decisionCompliant,
  };
}
