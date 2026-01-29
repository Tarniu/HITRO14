/**
 * SOP Brain / AI Manager Types
 * Frontend types matching backend API contracts
 */

// ============================================
// CAPTURE TYPES
// ============================================

export type CaptureType = 'voice_note' | 'photo' | 'video' | 'check_in' | 'check_out';

export type CaptureStatus = 'queued' | 'uploading' | 'synced' | 'failed';

export interface CaptureItem {
  id: string;
  idempotencyKey: string;
  type: CaptureType;
  projectId: string;
  stepId?: string;
  runId?: string;
  
  // Content
  content?: string; // transcript or description
  mediaUrl?: string;
  mediaDuration?: number; // seconds for audio/video
  thumbnailUrl?: string;
  
  // Metadata
  createdAt: Date;
  capturedAt: Date;
  capturedBy: string;
  capturedByName: string;
  
  // Sync status (frontend only)
  status: CaptureStatus;
  retryCount?: number;
  lastError?: string;
}

export interface CaptureQueueItem extends CaptureItem {
  localBlob?: Blob;
  localUri?: string;
}

export interface CaptureBatchRequest {
  items: Omit<CaptureItem, 'id' | 'status'>[];
}

export interface CaptureFeedQuery {
  projectId?: string;
  runId?: string;
  type?: CaptureType;
  capturedBy?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}

// ============================================
// SOP RUN TYPES
// ============================================

export type RunStatus = 'draft' | 'active' | 'paused' | 'completed' | 'cancelled' | 'failed';

export type StepStatus = 'pending' | 'ready' | 'in_progress' | 'blocked' | 'skipped' | 'completed' | 'failed';

export interface SOPTemplate {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  version: number;
  category?: string;
  estimatedDurationMinutes?: number;
  steps: SOPStepTemplate[];
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SOPStepTemplate {
  id: string;
  name: string;
  description?: string;
  order: number;
  estimatedMinutes?: number;
  requiresProof: boolean;
  requiresApproval: boolean;
  parallelGroup?: string;
  dependencies?: string[];
}

export interface SOPRun {
  id: string;
  templateId: string;
  templateName: string;
  templateVersion: number;
  projectId: string;
  projectName?: string;
  
  status: RunStatus;
  progress: number; // 0-100
  
  steps: SOPStepExecution[];
  
  startedAt?: Date;
  completedAt?: Date;
  estimatedCompletionAt?: Date;
  
  createdBy: string;
  assignedTo?: string[];
  
  createdAt: Date;
  updatedAt: Date;
}

export interface SOPStepExecution {
  id: string;
  stepId: string;
  name: string;
  order: number;
  status: StepStatus;
  
  assignedTo?: string;
  assignedToName?: string;
  
  startedAt?: Date;
  completedAt?: Date;
  estimatedMinutes?: number;
  actualMinutes?: number;
  
  // Blocker info
  blockerReason?: string;
  blockerResolvedAt?: Date;
  
  // Proof & approval
  proofRequired: boolean;
  proofSubmitted: boolean;
  proofUrl?: string;
  
  approvalRequired: boolean;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: Date;
  
  // Deviations
  isDeviation?: boolean;
  deviationReason?: string;
  
  notes?: string;
}

export interface BlockerInfo {
  stepId: string;
  stepName: string;
  reason: string;
  reportedBy: string;
  reportedAt: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
  suggestedActions?: string[];
}

// ============================================
// AI SUGGESTIONS TYPES
// ============================================

export type SuggestionType = 
  | 'next_step'
  | 'inferred_sop_update'
  | 'risk_flag'
  | 'optimization'
  | 'blocker_resolution'
  | 'resource_allocation';

export type SuggestionStatus = 'pending' | 'approved' | 'rejected' | 'applied' | 'expired';

export type SuggestionConfidence = 'low' | 'medium' | 'high' | 'very_high';

export interface AISuggestion {
  id: string;
  type: SuggestionType;
  status: SuggestionStatus;
  
  // Context
  projectId?: string;
  runId?: string;
  stepId?: string;
  templateId?: string;
  
  // Content
  title: string;
  description: string;
  explanation: string; // why this suggestion was made
  
  // Scoring
  confidence: SuggestionConfidence;
  confidenceScore: number; // 0-100
  impactScore: number; // 1-10
  urgency: 'low' | 'medium' | 'high' | 'critical';
  
  // Proposed changes
  proposedChanges?: {
    type: 'add_step' | 'modify_step' | 'remove_step' | 'reorder' | 'update_estimate';
    details: Record<string, any>;
  }[];
  
  // Actions
  actions: SuggestionAction[];
  
  // Audit
  createdAt: Date;
  expiresAt?: Date;
  decidedBy?: string;
  decidedAt?: Date;
  decisionNote?: string;
}

export interface SuggestionAction {
  id: string;
  label: string;
  type: 'approve' | 'reject' | 'edit' | 'defer' | 'escalate';
  isPrimary?: boolean;
}

export interface SuggestionDecision {
  suggestionId: string;
  action: 'approve' | 'reject' | 'edit';
  note?: string;
  modifications?: Record<string, any>;
}

// ============================================
// ACTIVITY FEED TYPES
// ============================================

export type ActivityEventType =
  | 'voice_note_added'
  | 'photo_uploaded'
  | 'video_uploaded'
  | 'step_started'
  | 'step_completed'
  | 'step_blocked'
  | 'blocker_resolved'
  | 'run_started'
  | 'run_completed'
  | 'approval_requested'
  | 'approval_granted'
  | 'approval_rejected'
  | 'ai_suggestion_created'
  | 'deviation_detected'
  | 'check_in'
  | 'check_out';

export interface ActivityEvent {
  id: string;
  type: ActivityEventType;
  projectId: string;
  runId?: string;
  stepId?: string;
  
  // Actor
  actorId: string;
  actorName: string;
  actorType: 'talent' | 'pm' | 'admin' | 'system' | 'ai';
  actorAvatar?: string;
  
  // Content
  title: string;
  description?: string;
  mediaUrl?: string;
  mediaThumbnail?: string;
  
  // Metadata
  metadata?: Record<string, any>;
  
  createdAt: Date;
}

export interface ActivityFeedQuery {
  projectId?: string;
  runId?: string;
  types?: ActivityEventType[];
  actorId?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}

export interface GroupedActivityFeed {
  today: ActivityEvent[];
  yesterday: ActivityEvent[];
  thisWeek: ActivityEvent[];
  older: ActivityEvent[];
}

// ============================================
// APPROVAL TYPES
// ============================================

export type ApprovalType = 
  | 'step_completion'
  | 'blocker_resolution'
  | 'sop_modification'
  | 'ai_suggestion'
  | 'deviation_acceptance';

export interface ApprovalRequest {
  id: string;
  type: ApprovalType;
  status: 'pending' | 'approved' | 'rejected';
  
  // Context
  projectId?: string;
  projectName?: string;
  runId?: string;
  stepId?: string;
  suggestionId?: string;
  
  // Request details
  title: string;
  description: string;
  requestedBy: string;
  requestedByName: string;
  requestedAt: Date;
  
  // Priority
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueBy?: Date;
  
  // Supporting info
  evidence?: {
    type: 'image' | 'video' | 'audio' | 'document';
    url: string;
    thumbnail?: string;
  }[];
  
  // Decision
  decidedBy?: string;
  decidedByName?: string;
  decidedAt?: Date;
  decisionNote?: string;
}

// ============================================
// PERSONAL SOP MEMORY TYPES
// ============================================

export interface PersonalPattern {
  id: string;
  talentId: string;
  
  // Pattern info
  name: string;
  description: string;
  frequency: number; // how often detected
  
  // Suggested optimization
  suggestedShortcut?: string;
  estimatedTimeSaved?: number; // minutes per occurrence
  
  // Privacy
  isPrivate: boolean;
  canPublish: boolean;
  
  createdAt: Date;
  lastDetectedAt: Date;
}

export interface PersonalSOPMemory {
  talentId: string;
  patterns: PersonalPattern[];
  suggestedTemplates: SOPTemplate[];
  completedRuns: number;
  avgEfficiency: number; // percentage vs estimate
  strongSteps: string[]; // step types they excel at
  improvementAreas: string[];
}

// ============================================
// DASHBOARD & ANALYTICS TYPES
// ============================================

export interface TalentWorkQueue {
  activeRuns: SOPRun[];
  pendingApprovals: ApprovalRequest[];
  suggestedNextActions: AISuggestion[];
  captureQueue: CaptureQueueItem[];
  recentActivity: ActivityEvent[];
}

export interface PMDashboard {
  activeRuns: SOPRun[];
  blockedRuns: SOPRun[];
  pendingApprovals: ApprovalRequest[];
  aiSuggestions: AISuggestion[];
  riskFlags: AISuggestion[];
  teamActivity: ActivityEvent[];
  metrics: {
    runsCompleted: number;
    avgCompletionTime: number;
    blockerRate: number;
    onTimeRate: number;
  };
}

export interface AdminAIManagerDashboard {
  pendingSuggestions: AISuggestion[];
  recentDecisions: SuggestionDecision[];
  metrics: {
    suggestionsApproved: number;
    suggestionsRejected: number;
    avgConfidence: number;
    impactScore: number;
  };
  systemHealth: {
    queueSize: number;
    processingRate: number;
    errorRate: number;
  };
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

// ============================================
// ROLE-BASED VISIBILITY
// ============================================

export type UserRole = 'talent' | 'client' | 'pm' | 'admin';

export interface VisibilityConfig {
  role: UserRole;
  canSee: {
    internalRiskFlags: boolean;
    confidenceScores: boolean;
    systemMetrics: boolean;
    allTalentPatterns: boolean;
    aiExplanations: boolean;
    matchingThresholds: boolean;
  };
}

export const ROLE_VISIBILITY: Record<UserRole, VisibilityConfig['canSee']> = {
  client: {
    internalRiskFlags: false,
    confidenceScores: false,
    systemMetrics: false,
    allTalentPatterns: false,
    aiExplanations: false,
    matchingThresholds: false,
  },
  talent: {
    internalRiskFlags: false,
    confidenceScores: false,
    systemMetrics: false,
    allTalentPatterns: false,
    aiExplanations: true,
    matchingThresholds: false,
  },
  pm: {
    internalRiskFlags: true,
    confidenceScores: true,
    systemMetrics: false,
    allTalentPatterns: false,
    aiExplanations: true,
    matchingThresholds: true,
  },
  admin: {
    internalRiskFlags: true,
    confidenceScores: true,
    systemMetrics: true,
    allTalentPatterns: true,
    aiExplanations: true,
    matchingThresholds: true,
  },
};
