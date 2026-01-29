/**
 * Event Envelope (input format for creating events)
 * 
 * Used when emitting new events via EventStoreService.
 */
export interface EventEnvelope<T = any> {
  eventType: EventType | string;
  correlationId?: string;
  causationId?: string;
  actorId?: string;
  actorType?: 'talent' | 'client' | 'pm' | 'admin' | 'system';
  tenantId?: string;
  payload?: T;
  metadata?: {
    source?: string;
    sourceIp?: string;
    sourceDevice?: string;
  };
  idempotencyKey?: string;
}

/**
 * Stored Event (format returned from database)
 * 
 * Represents an event after it's been persisted in the event store.
 * Matches the database schema.
 */
export interface StoredEvent<T = any> {
  id: string;
  eventType: EventType | string;
  eventVersion: string;
  correlationId: string;
  causationId: string | null;
  actorId: string;
  actorType: string;
  tenantId: string;
  source: string;
  sourceIp: string | null;
  sourceDevice: string | null;
  payload: T;
  idempotencyKey: string | null;
  createdAt: Date;
  processedAt: Date | null;
}

/**
 * Event Query parameters
 */
export interface EventQuery {
  eventTypes?: (EventType | string)[];
  correlationId?: string;
  actorId?: string;
  tenantId?: string;
  source?: string;
  fromDate?: Date;
  toDate?: Date;
  limit?: number;
  offset?: number;
}

/**
 * Event Types (will grow over time)
 */
export enum EventType {
  // Voice/Media
  VOICE_NOTE_ADDED = 'voice_note_added',
  TRANSCRIPT_READY = 'transcript_ready',
  MEDIA_PROOF_UPLOADED = 'media_proof_uploaded',
  
  // Process/SOP
  PROCESS_INFERRED = 'process_inferred',
  SOP_SUGGESTED = 'sop_suggested',
  SOP_APPROVED = 'sop_approved',
  SOP_PUBLISHED = 'sop_published',
  
  // Run (process instance)
  RUN_CREATED = 'run_created',
  RUN_STARTED = 'run_started',
  RUN_PAUSED = 'run_paused',
  RUN_RESUMED = 'run_resumed',
  RUN_COMPLETED = 'run_completed',
  RUN_FAILED = 'run_failed',
  
  // Steps
  STEP_STARTED = 'step_started',
  STEP_COMPLETED = 'step_completed',
  STEP_BLOCKED = 'step_blocked',
  STEP_SKIPPED = 'step_skipped',
  STEP_FAILED = 'step_failed',
  
  // Blockers
  BLOCKER_DETECTED = 'blocker_detected',
  BLOCKER_RESOLVED = 'blocker_resolved',
  
  // Change Orders
  CHANGE_ORDER_CREATED = 'change_order_created',
  CHANGE_ORDER_APPROVED = 'change_order_approved',
  CHANGE_ORDER_REJECTED = 'change_order_rejected',
  
  // Schedule
  SCHEDULE_HOLD_CREATED = 'schedule_hold_created',
  SCHEDULE_HOLD_EXPIRED = 'schedule_hold_expired',
  
  // Consultations
  CONSULTATION_SCHEDULED = 'consultation_scheduled',
  CONSULTATION_STARTED = 'consultation_started',
  CONSULTATION_COMPLETED = 'consultation_completed',
  CONSULTATION_MISSED = 'consultation_missed',
  
  // Disputes
  DISPUTE_OPENED = 'dispute_opened',
  DISPUTE_RESOLVED = 'dispute_resolved',
  
  // AI
  AI_SUGGESTION_GENERATED = 'ai_suggestion_generated',
  AI_SUGGESTION_ACCEPTED = 'ai_suggestion_accepted',
  AI_SUGGESTION_REJECTED = 'ai_suggestion_rejected',
}

/**
 * Example event payloads
 */

export interface VoiceNoteAddedPayload {
  project_id: string;
  run_id?: string;
  storage_path: string; // Supabase Storage path
  duration_seconds: number;
  file_size_bytes: number;
  transcript_requested: boolean;
}

export interface StepCompletedPayload {
  run_id: string;
  step_id: string;
  step_template_id: string;
  duration_seconds: number;
  artifacts?: {
    type: string;
    storage_path: string;
  }[];
  notes?: string;
}

export interface BlockerDetectedPayload {
  run_id: string;
  step_id: string;
  blocker_type: 'missing_input' | 'dependency_blocked' | 'resource_unavailable' | 'external_delay';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  detected_by: 'talent' | 'ai' | 'system';
}

export interface SOPSuggestedPayload {
  project_id: string;
  suggested_by: 'ai' | 'talent';
  template_name: string;
  confidence_score: number; // 0-1
  steps: {
    name: string;
    estimated_duration_minutes: number;
    requires_approval: boolean;
  }[];
  reasoning: string; // Why AI suggested this
}
