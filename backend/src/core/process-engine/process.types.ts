/**
 * Process Engine Types
 * 
 * Types for SOP Templates, Process Runs, and Step Executions
 */

// =============================================================================
// PROCESS TEMPLATE TYPES
// =============================================================================

export type TemplateStatus = 'draft' | 'active' | 'archived';

export interface StepTemplate {
  id: string;
  name: string;
  type: 'action' | 'review' | 'approval' | 'decision';
  description?: string;
  estimatedDurationMinutes?: number;
  requiresApproval?: boolean;
  inputs?: string[];
  outputs?: string[];
  instructions?: string;
  checklistItems?: string[];
}

export interface DecisionPoint {
  id: string;
  afterStepId: string;
  question: string;
  options: {
    label: string;
    nextStepId: string;
  }[];
}

export interface SlaTargets {
  totalDurationMinutes?: number;
  responseTimeMinutes?: number;
  warningThresholdPercent?: number;
}

export interface TemplateDefinition {
  steps: StepTemplate[];
  decisionPoints?: DecisionPoint[];
  slaTargets?: SlaTargets;
  metadata?: Record<string, any>;
}

export interface ProcessTemplate {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  version: number;
  status: TemplateStatus;
  createdBy: string;
  ownedBy?: string;
  definition: TemplateDefinition;
  isPublic: boolean;
  marketplaceCategory?: string;
  pricePln?: number;
  downloadsCount: number;
  ratingAvg?: number;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
}

export interface CreateTemplateDto {
  name: string;
  description?: string;
  definition: TemplateDefinition;
  tenantId?: string;
  createdBy?: string;
}

export interface UpdateTemplateDto {
  name?: string;
  description?: string;
  definition?: TemplateDefinition;
  status?: TemplateStatus;
}

// =============================================================================
// PROCESS RUN TYPES
// =============================================================================

export type RunStatus = 'created' | 'in_progress' | 'blocked' | 'completed' | 'failed' | 'cancelled';

export interface RunState {
  currentStepId?: string;
  completedSteps: string[];
  blockedSteps: string[];
  skippedSteps: string[];
  variables: Record<string, any>;
  artifacts: RunArtifact[];
}

export interface RunArtifact {
  stepId: string;
  type: 'video' | 'image' | 'document' | 'voice_note' | 'json';
  storagePath: string;
  createdAt: string;
  metadata?: Record<string, any>;
}

export interface ProcessRun {
  id: string;
  tenantId: string;
  projectId?: string;
  templateId?: string;
  templateVersion?: number;
  name: string;
  status: RunStatus;
  createdBy: string;
  assignedTo?: string;
  currentState: RunState;
  startedAt?: Date;
  completedAt?: Date;
  estimatedCompletion?: Date;
  actualDurationSeconds?: number;
  deviationsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRunDto {
  name: string;
  templateId?: string;
  projectId?: string;
  assignedTo?: string;
  tenantId?: string;
  createdBy?: string;
}

export interface UpdateRunDto {
  name?: string;
  status?: RunStatus;
  assignedTo?: string;
  currentState?: Partial<RunState>;
}

// =============================================================================
// STEP EXECUTION TYPES
// =============================================================================

export type StepStatus = 'pending' | 'in_progress' | 'completed' | 'blocked' | 'skipped' | 'failed';
export type StepType = 'action' | 'review' | 'approval' | 'decision';

export interface StepArtifact {
  type: 'video' | 'image' | 'document' | 'voice_note' | 'json';
  storagePath: string;
  name?: string;
  createdAt: string;
}

export interface StepExecution {
  id: string;
  tenantId: string;
  runId: string;
  stepTemplateId: string;
  stepName: string;
  stepType: StepType;
  status: StepStatus;
  executedBy?: string;
  artifacts: StepArtifact[];
  notes?: string;
  blockerReason?: string;
  blockerDetectedAt?: Date;
  blockerResolvedAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  durationSeconds?: number;
  estimatedDurationMinutes?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface StartStepDto {
  executedBy?: string;
}

export interface CompleteStepDto {
  notes?: string;
  artifacts?: StepArtifact[];
  executedBy?: string;
}

export interface BlockStepDto {
  blockerReason: string;
  executedBy?: string;
}

// =============================================================================
// QUERY TYPES
// =============================================================================

export interface TemplateQuery {
  tenantId?: string;
  status?: TemplateStatus;
  createdBy?: string;
  isPublic?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface RunQuery {
  tenantId?: string;
  projectId?: string;
  templateId?: string;
  status?: RunStatus;
  assignedTo?: string;
  createdBy?: string;
  limit?: number;
  offset?: number;
}

export interface StepQuery {
  runId: string;
  status?: StepStatus;
  executedBy?: string;
}
