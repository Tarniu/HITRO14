import { Injectable, Inject, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/database.module';
import { EventStoreService } from '../event-store/event-store.service';
import { EventType } from '../event-store/event.types';
import {
  StepExecution,
  StartStepDto,
  CompleteStepDto,
  BlockStepDto,
  StepStatus,
} from './process.types';

@Injectable()
export class StepExecutionService {
  private readonly logger = new Logger(StepExecutionService.name);

  private readonly SYSTEM_ACTOR_ID = '00000000-0000-0000-0000-000000000000';

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly eventStore: EventStoreService,
  ) {}

  /**
   * Get step by ID
   */
  async findById(id: string): Promise<StepExecution | null> {
    const { data, error } = await this.supabase
      .from('step_executions')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      this.logger.error(`Failed to find step: ${error.message}`);
      return null;
    }

    return data ? this.mapToStep(data) : null;
  }

  /**
   * Start a step
   */
  async start(id: string, dto: StartStepDto = {}): Promise<StepExecution> {
    const step = await this.findById(id);
    if (!step) throw new NotFoundException(`Step not found: ${id}`);
    if (step.status !== 'pending') {
      throw new BadRequestException(`Step already started: ${id}`);
    }

    const { data, error } = await this.supabase
      .from('step_executions')
      .update({
        status: 'in_progress',
        started_at: new Date().toISOString(),
        executed_by: dto.executedBy || this.SYSTEM_ACTOR_ID,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to start step: ${error.message}`);

    await this.eventStore.emit(EventType.STEP_STARTED, {
      stepId: id,
      stepName: step.stepName,
      runId: step.runId,
    }, {
      actorId: dto.executedBy || this.SYSTEM_ACTOR_ID,
      tenantId: step.tenantId,
    });

    this.logger.log(`▶️ Step started: ${step.stepName} [${id}]`);
    return this.mapToStep(data);
  }

  /**
   * Complete a step
   */
  async complete(id: string, dto: CompleteStepDto = {}): Promise<StepExecution> {
    const step = await this.findById(id);
    if (!step) throw new NotFoundException(`Step not found: ${id}`);
    if (step.status !== 'in_progress') {
      throw new BadRequestException(`Step not in progress: ${id}`);
    }

    const startedAt = step.startedAt ? new Date(step.startedAt) : new Date();
    const completedAt = new Date();
    const durationSeconds = Math.round((completedAt.getTime() - startedAt.getTime()) / 1000);

    const updates: any = {
      status: 'completed',
      completed_at: completedAt.toISOString(),
      duration_seconds: durationSeconds,
      updated_at: new Date().toISOString(),
    };

    if (dto.notes) updates.notes = dto.notes;
    if (dto.artifacts) updates.artifacts = dto.artifacts;
    if (dto.executedBy) updates.executed_by = dto.executedBy;

    const { data, error } = await this.supabase
      .from('step_executions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to complete step: ${error.message}`);

    await this.eventStore.emit(EventType.STEP_COMPLETED, {
      stepId: id,
      stepName: step.stepName,
      runId: step.runId,
      durationSeconds,
      hasNotes: !!dto.notes,
      artifactsCount: dto.artifacts?.length || 0,
    }, {
      actorId: dto.executedBy || step.executedBy || this.SYSTEM_ACTOR_ID,
      tenantId: step.tenantId,
    });

    this.logger.log(`✅ Step completed: ${step.stepName} [${id}] in ${durationSeconds}s`);
    
    // Update run state
    await this.updateRunState(step.runId, id, 'completed');
    
    return this.mapToStep(data);
  }

  /**
   * Block a step
   */
  async block(id: string, dto: BlockStepDto): Promise<StepExecution> {
    const step = await this.findById(id);
    if (!step) throw new NotFoundException(`Step not found: ${id}`);

    const { data, error } = await this.supabase
      .from('step_executions')
      .update({
        status: 'blocked',
        blocker_reason: dto.blockerReason,
        blocker_detected_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to block step: ${error.message}`);

    await this.eventStore.emit(EventType.STEP_BLOCKED, {
      stepId: id,
      stepName: step.stepName,
      runId: step.runId,
      blockerReason: dto.blockerReason,
    }, {
      actorId: dto.executedBy || this.SYSTEM_ACTOR_ID,
      tenantId: step.tenantId,
    });

    // Also emit blocker detected event
    await this.eventStore.emit(EventType.BLOCKER_DETECTED, {
      stepId: id,
      stepName: step.stepName,
      runId: step.runId,
      reason: dto.blockerReason,
    }, {
      actorId: dto.executedBy || this.SYSTEM_ACTOR_ID,
      tenantId: step.tenantId,
    });

    this.logger.warn(`🚫 Step blocked: ${step.stepName} - ${dto.blockerReason}`);
    
    // Update run to blocked status
    await this.supabase
      .from('process_runs')
      .update({ 
        status: 'blocked',
        updated_at: new Date().toISOString(),
      })
      .eq('id', step.runId);
    
    return this.mapToStep(data);
  }

  /**
   * Unblock a step
   */
  async unblock(id: string, executedBy?: string): Promise<StepExecution> {
    const step = await this.findById(id);
    if (!step) throw new NotFoundException(`Step not found: ${id}`);
    if (step.status !== 'blocked') {
      throw new BadRequestException(`Step is not blocked: ${id}`);
    }

    const { data, error } = await this.supabase
      .from('step_executions')
      .update({
        status: 'pending', // Reset to pending
        blocker_resolved_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to unblock step: ${error.message}`);

    await this.eventStore.emit(EventType.BLOCKER_RESOLVED, {
      stepId: id,
      stepName: step.stepName,
      runId: step.runId,
      blockerReason: step.blockerReason,
    }, {
      actorId: executedBy || this.SYSTEM_ACTOR_ID,
      tenantId: step.tenantId,
    });

    this.logger.log(`🔓 Step unblocked: ${step.stepName} [${id}]`);
    
    // Resume run if no other blockers
    await this.checkAndResumeRun(step.runId);
    
    return this.mapToStep(data);
  }

  /**
   * Skip a step
   */
  async skip(id: string, reason?: string, executedBy?: string): Promise<StepExecution> {
    const step = await this.findById(id);
    if (!step) throw new NotFoundException(`Step not found: ${id}`);

    const { data, error } = await this.supabase
      .from('step_executions')
      .update({
        status: 'skipped',
        notes: reason || 'Skipped',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to skip step: ${error.message}`);

    await this.eventStore.emit(EventType.STEP_SKIPPED, {
      stepId: id,
      stepName: step.stepName,
      runId: step.runId,
      reason,
    }, {
      actorId: executedBy || this.SYSTEM_ACTOR_ID,
      tenantId: step.tenantId,
    });

    this.logger.log(`⏭️ Step skipped: ${step.stepName} [${id}]`);
    
    // Update run state
    await this.updateRunState(step.runId, id, 'skipped');
    
    return this.mapToStep(data);
  }

  /**
   * Update run state after step completion
   */
  private async updateRunState(runId: string, stepId: string, status: 'completed' | 'skipped'): Promise<void> {
    const { data: run } = await this.supabase
      .from('process_runs')
      .select('current_state')
      .eq('id', runId)
      .single();

    if (!run) return;

    const state = run.current_state || {
      completedSteps: [],
      blockedSteps: [],
      skippedSteps: [],
      variables: {},
      artifacts: [],
    };

    if (status === 'completed') {
      state.completedSteps = [...(state.completedSteps || []), stepId];
    } else if (status === 'skipped') {
      state.skippedSteps = [...(state.skippedSteps || []), stepId];
    }

    // Find next pending step
    const { data: steps } = await this.supabase
      .from('step_executions')
      .select('id, step_template_id, status')
      .eq('run_id', runId)
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
      .limit(1);

    if (steps && steps.length > 0) {
      state.currentStepId = steps[0].step_template_id;
    } else {
      state.currentStepId = null; // All steps done
    }

    await this.supabase
      .from('process_runs')
      .update({
        current_state: state,
        updated_at: new Date().toISOString(),
      })
      .eq('id', runId);
  }

  /**
   * Check if run can be resumed after blocker resolution
   */
  private async checkAndResumeRun(runId: string): Promise<void> {
    const { count } = await this.supabase
      .from('step_executions')
      .select('*', { count: 'exact', head: true })
      .eq('run_id', runId)
      .eq('status', 'blocked');

    if (count === 0) {
      await this.supabase
        .from('process_runs')
        .update({
          status: 'in_progress',
          updated_at: new Date().toISOString(),
        })
        .eq('id', runId);

      this.logger.log(`▶️ Run resumed: ${runId}`);
    }
  }

  /**
   * Map database row to StepExecution
   */
  private mapToStep(row: any): StepExecution {
    return {
      id: row.id,
      tenantId: row.tenant_id,
      runId: row.run_id,
      stepTemplateId: row.step_template_id,
      stepName: row.step_name,
      stepType: row.step_type,
      status: row.status,
      executedBy: row.executed_by,
      artifacts: row.artifacts || [],
      notes: row.notes,
      blockerReason: row.blocker_reason,
      blockerDetectedAt: row.blocker_detected_at ? new Date(row.blocker_detected_at) : undefined,
      blockerResolvedAt: row.blocker_resolved_at ? new Date(row.blocker_resolved_at) : undefined,
      startedAt: row.started_at ? new Date(row.started_at) : undefined,
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      durationSeconds: row.duration_seconds,
      estimatedDurationMinutes: row.estimated_duration_minutes,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}
