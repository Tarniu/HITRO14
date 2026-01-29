import { Injectable, Inject, Logger, NotFoundException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../core/database/database.module';
import { EventStoreService } from '../../core/event-store/event-store.service';
import { EventType } from '../../core/event-store/event.types';
import {
  AISuggestion,
  CreateSuggestionDto,
  ReviewSuggestionDto,
  AISuggestionQuery,
  SuggestionType,
} from './ingestion.types';
import { randomUUID } from 'crypto';

@Injectable()
export class AISuggestionService {
  private readonly logger = new Logger(AISuggestionService.name);

  private readonly SYSTEM_ACTOR_ID = '00000000-0000-0000-0000-000000000000';
  private readonly DEFAULT_TENANT_ID = '00000000-0000-0000-0000-000000000001';

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly eventStore: EventStoreService,
  ) {}

  /**
   * Create a new AI suggestion
   */
  async create(dto: CreateSuggestionDto): Promise<AISuggestion> {
    const tenantId = dto.tenantId || this.DEFAULT_TENANT_ID;

    const suggestion = {
      id: randomUUID(),
      tenant_id: tenantId,
      project_id: dto.projectId || null,
      run_id: dto.runId || null,
      suggestion_type: dto.suggestionType,
      suggestion_data: dto.suggestionData,
      ai_provider: dto.aiProvider || 'openai',
      ai_model: dto.aiModel || 'gpt-4',
      confidence_score: dto.confidenceScore,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await this.supabase
      .from('ai_suggestions')
      .insert(suggestion)
      .select()
      .single();

    if (error) {
      this.logger.error(`Failed to create suggestion: ${error.message}`);
      throw new Error(`Failed to create suggestion: ${error.message}`);
    }

    // Emit event
    await this.eventStore.emit(EventType.AI_SUGGESTION_GENERATED, {
      suggestionId: data.id,
      suggestionType: dto.suggestionType,
      projectId: dto.projectId,
      runId: dto.runId,
      confidenceScore: dto.confidenceScore,
      aiModel: dto.aiModel,
    }, {
      tenantId,
    });

    this.logger.log(`🤖 AI Suggestion created: ${data.id} (${dto.suggestionType}, ${Math.round(dto.confidenceScore * 100)}% confidence)`);
    return this.mapToSuggestion(data);
  }

  /**
   * Get suggestion by ID
   */
  async findById(id: string): Promise<AISuggestion | null> {
    const { data, error } = await this.supabase
      .from('ai_suggestions')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      this.logger.error(`Failed to find suggestion: ${error.message}`);
      return null;
    }

    return data ? this.mapToSuggestion(data) : null;
  }

  /**
   * Query suggestions
   */
  async query(params: AISuggestionQuery): Promise<{ suggestions: AISuggestion[]; total: number }> {
    let query = this.supabase.from('ai_suggestions').select('*', { count: 'exact' });

    if (params.tenantId) query = query.eq('tenant_id', params.tenantId);
    if (params.suggestionType) query = query.eq('suggestion_type', params.suggestionType);
    if (params.status) query = query.eq('status', params.status);
    if (params.projectId) query = query.eq('project_id', params.projectId);
    if (params.runId) query = query.eq('run_id', params.runId);
    if (params.minConfidence) query = query.gte('confidence_score', params.minConfidence);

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
      suggestions: (data || []).map(row => this.mapToSuggestion(row)),
      total: count || 0,
    };
  }

  /**
   * Accept a suggestion
   */
  async accept(id: string, reviewedBy: string, modifications?: any): Promise<AISuggestion> {
    const existing = await this.findById(id);
    if (!existing) {
      throw new NotFoundException(`Suggestion ${id} not found`);
    }

    const status = modifications ? 'modified' : 'accepted';
    const { data, error } = await this.supabase
      .from('ai_suggestions')
      .update({
        status,
        reviewed_by: reviewedBy,
        reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to accept suggestion: ${error.message}`);
    }

    // Emit event
    await this.eventStore.emit(EventType.AI_SUGGESTION_ACCEPTED, {
      suggestionId: id,
      suggestionType: existing.suggestionType,
      hasModifications: !!modifications,
      confidenceScore: existing.confidenceScore,
    }, {
      actorId: reviewedBy,
      tenantId: existing.tenantId,
    });

    this.logger.log(`✅ Suggestion accepted: ${id}${modifications ? ' (with modifications)' : ''}`);
    return this.mapToSuggestion(data);
  }

  /**
   * Reject a suggestion
   */
  async reject(id: string, reviewedBy: string, reason: string): Promise<AISuggestion> {
    const existing = await this.findById(id);
    if (!existing) {
      throw new NotFoundException(`Suggestion ${id} not found`);
    }

    const { data, error } = await this.supabase
      .from('ai_suggestions')
      .update({
        status: 'rejected',
        reviewed_by: reviewedBy,
        reviewed_at: new Date().toISOString(),
        rejection_reason: reason,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to reject suggestion: ${error.message}`);
    }

    // Emit event
    await this.eventStore.emit(EventType.AI_SUGGESTION_REJECTED, {
      suggestionId: id,
      suggestionType: existing.suggestionType,
      reason,
      confidenceScore: existing.confidenceScore,
    }, {
      actorId: reviewedBy,
      tenantId: existing.tenantId,
    });

    this.logger.log(`❌ Suggestion rejected: ${id} - ${reason}`);
    return this.mapToSuggestion(data);
  }

  /**
   * Get pending suggestions for review
   */
  async getPendingForReview(tenantId?: string, limit = 20): Promise<AISuggestion[]> {
    let query = this.supabase
      .from('ai_suggestions')
      .select('*')
      .eq('status', 'pending')
      .order('confidence_score', { ascending: false }) // High confidence first
      .limit(limit);

    if (tenantId) query = query.eq('tenant_id', tenantId);

    const { data } = await query;
    return (data || []).map(row => this.mapToSuggestion(row));
  }

  /**
   * Get statistics
   */
  async getStats(tenantId?: string): Promise<{
    totalSuggestions: number;
    pendingCount: number;
    acceptedCount: number;
    rejectedCount: number;
    acceptanceRate: number;
    avgConfidenceAccepted: number;
    avgConfidenceRejected: number;
  }> {
    let query = this.supabase.from('ai_suggestions').select('*');
    if (tenantId) query = query.eq('tenant_id', tenantId);

    const { data } = await query;
    const suggestions = data || [];

    const pendingCount = suggestions.filter(s => s.status === 'pending').length;
    const acceptedCount = suggestions.filter(s => s.status === 'accepted' || s.status === 'modified').length;
    const rejectedCount = suggestions.filter(s => s.status === 'rejected').length;
    const reviewed = acceptedCount + rejectedCount;
    const acceptanceRate = reviewed > 0 ? acceptedCount / reviewed : 0;

    const accepted = suggestions.filter(s => s.status === 'accepted' || s.status === 'modified');
    const rejected = suggestions.filter(s => s.status === 'rejected');
    const avgConfidenceAccepted = accepted.length > 0 
      ? accepted.reduce((sum, s) => sum + s.confidence_score, 0) / accepted.length 
      : 0;
    const avgConfidenceRejected = rejected.length > 0 
      ? rejected.reduce((sum, s) => sum + s.confidence_score, 0) / rejected.length 
      : 0;

    return {
      totalSuggestions: suggestions.length,
      pendingCount,
      acceptedCount,
      rejectedCount,
      acceptanceRate,
      avgConfidenceAccepted,
      avgConfidenceRejected,
    };
  }

  /**
   * Map database row to AISuggestion
   */
  private mapToSuggestion(row: any): AISuggestion {
    return {
      id: row.id,
      tenantId: row.tenant_id,
      projectId: row.project_id,
      runId: row.run_id,
      suggestionType: row.suggestion_type as SuggestionType,
      suggestionData: row.suggestion_data,
      aiProvider: row.ai_provider,
      aiModel: row.ai_model,
      confidenceScore: row.confidence_score,
      status: row.status,
      reviewedBy: row.reviewed_by,
      reviewedAt: row.reviewed_at ? new Date(row.reviewed_at) : undefined,
      modifications: row.modifications,
      rejectionReason: row.rejection_reason,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}
