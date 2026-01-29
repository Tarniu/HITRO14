/**
 * Template Approval Workflow Types
 * 
 * Multi-step approval dla custom templates:
 * - Draft → Review → Approval → Active
 * - Multiple approvers (Finance, Legal, Admin)
 * - Comments & feedback loop
 */

import { SurchargePolicy } from './surcharge-policy';

export type ApprovalStatus = 
  | 'DRAFT' 
  | 'PENDING_REVIEW' 
  | 'IN_REVIEW' 
  | 'PENDING_APPROVAL' 
  | 'APPROVED' 
  | 'REJECTED' 
  | 'CHANGES_REQUESTED';

export type ApproverRole = 'ADMIN' | 'FINANCE' | 'LEGAL' | 'PM_LEAD';

export type TemplateApprovalRequest = {
  id: string;
  templateId: string;
  templateName: string;
  proposedPolicy: SurchargePolicy;
  
  // Requestor info
  requestedBy: string;
  requestedByName: string;
  requestedAt: string;
  justification: string;
  estimatedProjectsAffected?: number;
  
  // Status
  status: ApprovalStatus;
  currentStep: number;
  totalSteps: number;
  
  // Approval chain
  approvalChain: ApprovalStep[];
  
  // Timeline
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
};

export type ApprovalStep = {
  id: string;
  step: number;
  role: ApproverRole;
  approverIds: string[]; // Multiple approvers allowed
  requiredApprovals: number; // e.g., "2 out of 3 must approve"
  
  status: 'PENDING' | 'IN_PROGRESS' | 'APPROVED' | 'REJECTED' | 'SKIPPED';
  
  // Approvals received
  approvals: ApprovalAction[];
  
  // Timing
  startedAt?: string;
  completedAt?: string;
  deadline?: string;
};

export type ApprovalAction = {
  id: string;
  approverId: string;
  approverName: string;
  action: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES';
  comment?: string;
  timestamp: string;
  
  // Changes requested (if action === 'REQUEST_CHANGES')
  requestedChanges?: {
    field: string;
    currentValue: any;
    suggestedValue: any;
    reason: string;
  }[];
};

export type ApprovalWorkflowConfig = {
  id: string;
  name: string;
  description: string;
  steps: {
    step: number;
    role: ApproverRole;
    requiredApprovals: number;
    isOptional: boolean;
    autoApproveConditions?: string[];
  }[];
  totalDurationDays: number;
};
