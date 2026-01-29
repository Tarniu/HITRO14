/**
 * Template Versioning Types
 * 
 * System do trackowania zmian w policy templates:
 * - Version history
 * - Change tracking
 * - Rollback capability
 * - Audit trail
 */

import { SurchargePolicy } from './surcharge-policy';
import { WorkPolicyTemplate } from './talent';

export type TemplateVersion = {
  id: string;
  templateId: string;
  version: string; // Semantic versioning: "1.0.0", "1.1.0", "2.0.0"
  versionNumber: number; // Sequential: 1, 2, 3...
  policy: SurchargePolicy;
  
  // Change metadata
  changeType: 'CREATED' | 'MINOR_UPDATE' | 'MAJOR_UPDATE' | 'ROLLBACK';
  changeDescription: string;
  changedFields: string[]; // ['nightRate', 'weekendRate']
  
  // Author & timestamp
  createdBy: string;
  createdByName: string;
  createdAt: string; // ISO date
  
  // Status
  status: 'DRAFT' | 'ACTIVE' | 'DEPRECATED' | 'ARCHIVED';
  isCurrentVersion: boolean;
  
  // Usage tracking
  projectsUsing: number; // Ile projektów używa tej wersji
  canRollback: boolean; // Czy można rollback (tylko jeśli projectsUsing === 0)
};

export type TemplateChangeLog = {
  id: string;
  templateId: string;
  fromVersion: string;
  toVersion: string;
  changes: TemplateChange[];
  reason?: string;
  approvedBy?: string;
  approvedAt?: string;
  timestamp: string;
};

export type TemplateChange = {
  field: string;
  fieldLabel: string; // Human-readable: "Night premium"
  oldValue: any;
  newValue: any;
  impact: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  impactDescription: string;
};

export type VersionComparisonResult = {
  templateId: string;
  templateName: string;
  version1: TemplateVersion;
  version2: TemplateVersion;
  differences: TemplateChange[];
  costImpact?: {
    estimatedChange: number; // PLN
    estimatedPercentage: number; // %
    affectedProjects: number;
  };
  recommendation: 'SAFE_TO_UPGRADE' | 'REVIEW_REQUIRED' | 'BREAKING_CHANGE';
};

export type VersionRollbackRequest = {
  templateId: string;
  currentVersion: string;
  targetVersion: string;
  reason: string;
  requestedBy: string;
  requestedAt: string;
  requiresApproval: boolean;
};
