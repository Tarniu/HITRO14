/**
 * Voice Ingestion Types
 * 
 * Types for voice captures and transcription
 */

export type TranscriptStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Geolocation {
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface VoiceCapture {
  id: string;
  tenantId: string;
  projectId?: string;
  runId?: string;
  stepId?: string;
  capturedBy: string;
  storagePath: string;
  fileSizeBytes?: number;
  durationSeconds?: number;
  transcript?: string;
  transcriptStatus: TranscriptStatus;
  transcriptProcessedAt?: Date;
  deviceType?: string;
  geolocation?: Geolocation;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateVoiceCaptureDto {
  projectId?: string;
  runId?: string;
  stepId?: string;
  capturedBy?: string;
  storagePath: string;
  fileSizeBytes?: number;
  durationSeconds?: number;
  deviceType?: string;
  geolocation?: Geolocation;
  tenantId?: string;
}

export interface UpdateVoiceCaptureDto {
  transcript?: string;
  transcriptStatus?: TranscriptStatus;
}

export interface VoiceCaptureQuery {
  tenantId?: string;
  projectId?: string;
  runId?: string;
  stepId?: string;
  capturedBy?: string;
  transcriptStatus?: TranscriptStatus;
  limit?: number;
  offset?: number;
}

/**
 * Transcription Types
 */
export interface TranscriptionResult {
  text: string;
  language?: string;
  confidence?: number;
  segments?: TranscriptSegment[];
  duration?: number;
}

export interface TranscriptSegment {
  id: number;
  start: number;
  end: number;
  text: string;
  confidence?: number;
}

export interface TranscriptionRequest {
  voiceCaptureId: string;
  storagePath: string;
  language?: string; // 'pl', 'en', etc.
}

/**
 * AI Suggestion Types
 */
export type SuggestionType = 
  | 'sop_template'
  | 'next_step'
  | 'blocker_detection'
  | 'risk_flag'
  | 'schedule_optimization';

export type SuggestionStatus = 'pending' | 'accepted' | 'rejected' | 'modified';

export interface AISuggestion {
  id: string;
  tenantId: string;
  projectId?: string;
  runId?: string;
  suggestionType: SuggestionType;
  suggestionData: SuggestionData;
  aiProvider: string;
  aiModel: string;
  confidenceScore?: number;
  status: SuggestionStatus;
  reviewedBy?: string;
  reviewedAt?: Date;
  modifications?: any;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SuggestionData {
  // For SOP template suggestion
  suggestedTemplateName?: string;
  suggestedSteps?: SuggestedStep[];
  
  // For next step suggestion
  suggestedNextStepId?: string;
  suggestedNextStepName?: string;
  
  // For blocker detection
  blockerType?: string;
  blockerDescription?: string;
  suggestedResolution?: string;
  
  // For risk flag
  riskLevel?: 'low' | 'medium' | 'high' | 'critical';
  riskDescription?: string;
  
  // Common
  confidence: number;
  reasoning: string;
  alternatives?: any[];
  sourceTranscript?: string;
}

export interface SuggestedStep {
  name: string;
  type: 'action' | 'review' | 'approval' | 'decision';
  estimatedDurationMinutes?: number;
  description?: string;
}

export interface CreateSuggestionDto {
  projectId?: string;
  runId?: string;
  suggestionType: SuggestionType;
  suggestionData: SuggestionData;
  aiProvider?: string;
  aiModel?: string;
  confidenceScore: number;
  tenantId?: string;
}

export interface ReviewSuggestionDto {
  reviewedBy: string;
  rejectionReason?: string;
  modifications?: Partial<SuggestionData>;
}

export interface AISuggestionQuery {
  tenantId?: string;
  projectId?: string;
  runId?: string;
  suggestionType?: SuggestionType;
  status?: SuggestionStatus;
  minConfidence?: number;
  limit?: number;
  offset?: number;
}

/**
 * AI Processing Types
 */
export interface ProcessExtractionRequest {
  transcript: string;
  projectContext?: string;
  existingTemplates?: string[];
  language?: string;
}

export interface ProcessExtractionResult {
  suggestedTemplateName: string;
  suggestedSteps: SuggestedStep[];
  confidence: number;
  reasoning: string;
  detectedBlockers?: string[];
  detectedRisks?: string[];
}
