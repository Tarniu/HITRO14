import { Injectable, Inject, Logger, NotFoundException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../core/database/database.module';
import { EventStoreService } from '../../core/event-store/event-store.service';
import { EventType } from '../../core/event-store/event.types';
import {
  VoiceCapture,
  CreateVoiceCaptureDto,
  UpdateVoiceCaptureDto,
  VoiceCaptureQuery,
  TranscriptionResult,
} from './ingestion.types';
import { randomUUID } from 'crypto';

@Injectable()
export class VoiceCaptureService {
  private readonly logger = new Logger(VoiceCaptureService.name);

  private readonly SYSTEM_ACTOR_ID = '00000000-0000-0000-0000-000000000000';
  private readonly DEFAULT_TENANT_ID = '00000000-0000-0000-0000-000000000001';

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly eventStore: EventStoreService,
  ) {}

  /**
   * Create a new voice capture
   */
  async create(dto: CreateVoiceCaptureDto): Promise<VoiceCapture> {
    const tenantId = dto.tenantId || this.DEFAULT_TENANT_ID;
    const capturedBy = dto.capturedBy || this.SYSTEM_ACTOR_ID;

    const capture = {
      id: randomUUID(),
      tenant_id: tenantId,
      project_id: dto.projectId || null,
      run_id: dto.runId || null,
      step_id: dto.stepId || null,
      captured_by: capturedBy,
      storage_path: dto.storagePath,
      file_size_bytes: dto.fileSizeBytes || null,
      duration_seconds: dto.durationSeconds || null,
      transcript_status: 'pending',
      device_type: dto.deviceType || null,
      geolocation: dto.geolocation || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await this.supabase
      .from('voice_captures')
      .insert(capture)
      .select()
      .single();

    if (error) {
      this.logger.error(`Failed to create voice capture: ${error.message}`);
      throw new Error(`Failed to create voice capture: ${error.message}`);
    }

    // Emit event
    await this.eventStore.emit(EventType.VOICE_NOTE_ADDED, {
      voiceCaptureId: data.id,
      projectId: dto.projectId,
      runId: dto.runId,
      stepId: dto.stepId,
      durationSeconds: dto.durationSeconds,
      deviceType: dto.deviceType,
    }, {
      actorId: capturedBy,
      tenantId,
    });

    this.logger.log(`🎤 Voice capture created: ${data.id} (${dto.durationSeconds || '?'}s)`);
    return this.mapToCapture(data);
  }

  /**
   * Get voice capture by ID
   */
  async findById(id: string): Promise<VoiceCapture | null> {
    const { data, error } = await this.supabase
      .from('voice_captures')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      this.logger.error(`Failed to find voice capture: ${error.message}`);
      return null;
    }

    return data ? this.mapToCapture(data) : null;
  }

  /**
   * Query voice captures
   */
  async query(params: VoiceCaptureQuery): Promise<{ captures: VoiceCapture[]; total: number }> {
    let query = this.supabase.from('voice_captures').select('*', { count: 'exact' });

    if (params.tenantId) query = query.eq('tenant_id', params.tenantId);
    if (params.projectId) query = query.eq('project_id', params.projectId);
    if (params.runId) query = query.eq('run_id', params.runId);
    if (params.stepId) query = query.eq('step_id', params.stepId);
    if (params.capturedBy) query = query.eq('captured_by', params.capturedBy);
    if (params.transcriptStatus) query = query.eq('transcript_status', params.transcriptStatus);

    query = query.order('created_at', { ascending: false });

    const limit = params.limit || 50;
    const offset = params.offset || 0;
    query = query.range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      this.logger.error(`Query failed: ${error.message}`);
      throw new Error(`Query failed: ${error.message}`);
    }

    return {
      captures: (data || []).map(row => this.mapToCapture(row)),
      total: count || 0,
    };
  }

  /**
   * Update transcript for a voice capture
   */
  async updateTranscript(id: string, result: TranscriptionResult): Promise<VoiceCapture> {
    const { data, error } = await this.supabase
      .from('voice_captures')
      .update({
        transcript: result.text,
        transcript_status: 'completed',
        transcript_processed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update transcript: ${error.message}`);
    }

    const capture = this.mapToCapture(data);

    // Emit event
    await this.eventStore.emit(EventType.TRANSCRIPT_READY, {
      voiceCaptureId: id,
      transcriptLength: result.text.length,
      language: result.language,
      confidence: result.confidence,
    }, {
      tenantId: capture.tenantId,
    });

    this.logger.log(`📝 Transcript ready: ${id} (${result.text.length} chars)`);
    return capture;
  }

  /**
   * Mark transcription as failed
   */
  async markTranscriptionFailed(id: string, reason: string): Promise<VoiceCapture> {
    const { data, error } = await this.supabase
      .from('voice_captures')
      .update({
        transcript_status: 'failed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update: ${error.message}`);
    }

    this.logger.error(`❌ Transcription failed: ${id} - ${reason}`);
    return this.mapToCapture(data);
  }

  /**
   * Get pending transcriptions
   */
  async getPendingTranscriptions(limit = 10): Promise<VoiceCapture[]> {
    const { data } = await this.supabase
      .from('voice_captures')
      .select('*')
      .eq('transcript_status', 'pending')
      .order('created_at', { ascending: true })
      .limit(limit);

    return (data || []).map(row => this.mapToCapture(row));
  }

  /**
   * Get voice capture statistics
   */
  async getStats(tenantId?: string): Promise<{
    totalCaptures: number;
    capturesLast24h: number;
    pendingTranscriptions: number;
    completedTranscriptions: number;
    totalDurationSeconds: number;
  }> {
    let query = this.supabase.from('voice_captures').select('*');
    if (tenantId) query = query.eq('tenant_id', tenantId);

    const { data } = await query;
    const captures = data || [];

    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const capturesLast24h = captures.filter(c => new Date(c.created_at) > yesterday).length;
    const pendingTranscriptions = captures.filter(c => c.transcript_status === 'pending').length;
    const completedTranscriptions = captures.filter(c => c.transcript_status === 'completed').length;
    const totalDurationSeconds = captures.reduce((sum, c) => sum + (c.duration_seconds || 0), 0);

    return {
      totalCaptures: captures.length,
      capturesLast24h,
      pendingTranscriptions,
      completedTranscriptions,
      totalDurationSeconds,
    };
  }

  /**
   * Map database row to VoiceCapture
   */
  private mapToCapture(row: any): VoiceCapture {
    return {
      id: row.id,
      tenantId: row.tenant_id,
      projectId: row.project_id,
      runId: row.run_id,
      stepId: row.step_id,
      capturedBy: row.captured_by,
      storagePath: row.storage_path,
      fileSizeBytes: row.file_size_bytes,
      durationSeconds: row.duration_seconds,
      transcript: row.transcript,
      transcriptStatus: row.transcript_status,
      transcriptProcessedAt: row.transcript_processed_at ? new Date(row.transcript_processed_at) : undefined,
      deviceType: row.device_type,
      geolocation: row.geolocation,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}
