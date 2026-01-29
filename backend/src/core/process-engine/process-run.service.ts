import { Injectable, Inject, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/database.module';
import { EventStoreService } from '../event-store/event-store.service';
import { EventType } from '../event-store/event.types';
import { ProcessTemplateService } from './process-template.service';
import {
  ProcessRun,
  CreateRunDto,
  UpdateRunDto,
  RunQuery,
  RunStatus,
  RunState,
  StepExecution,
} from './process.types';
import { randomUUID } from 'crypto';

@Injectable()
export class ProcessRunService {
  private readonly logger = new Logger(ProcessRunService.name);

  private readonly SYSTEM_ACTOR_ID = '00000000-0000-0000-0000-000000000000';
  private readonly DEFAULT_TENANT_ID = '00000000-0000-0000-0000-000000000001';

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly eventStore: EventStoreService,
    private readonly templateService: ProcessTemplateService,
  ) {}

  /**
   * Create a new process run
   */
  async create(dto: CreateRunDto): Promise<ProcessRun> {
    const correlationId = randomUUID();
    const tenantId = dto.tenantId || this.DEFAULT_TENANT_ID;
    const createdBy = dto.createdBy || this.SYSTEM_ACTOR_ID;

    // If template provided, load it
    let templateVersion: number | null = null;
    let initialState: RunState = {
      completedSteps: [],
      blockedSteps: [],
      skippedSteps: [],
      variables: {},
      artifacts: [],
    };

    if (dto.templateId) {
      const template = await this.templateService.findById(dto.templateId);
      if (!template) {
        throw new NotFoundException(`Template not found: ${dto.templateId}`);
      }
      if (template.status !== 'active') {
        throw new BadRequestException(`Template is not active: ${dto.templateId}`);
      }
      templateVersion = template.version;
      
      // Set first step as current
      if (template.definition.steps?.length > 0) {
        initialState.currentStepId = template.definition.steps[0].id;
      }
    }

    const run = {
      id: randomUUID(),
      tenant_id: tenantId,
      project_id: dto.projectId || null,
      template_id: dto.templateId || null,
      template_version: templateVersion,
      name: dto.name,
      status: 'created' as RunStatus,
      created_by: createdBy,
      assigned_to: dto.assignedTo || null,
      current_state: initialState,
      deviations_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await this.supabase
      .from('process_runs')
      .insert(run)
      .select()
      .single();

    if (error) {
      this.logger.error(`Failed to create run: ${error.message}`);
      throw new Error(`Failed to create run: ${error.message}`);
    }

    // Emit event
    await this.eventStore.emit(EventType.RUN_CREATED, {
      runId: data.id,
      runName: data.name,
      templateId: dto.templateId,
      projectId: dto.projectId,
      assignedTo: dto.assignedTo,
    }, {
      actorId: createdBy,
      tenantId,
      correlationId,
    });

    // Create step executions if template exists
    if (dto.templateId) {
      await this.initializeStepsFromTemplate(data.id, dto.templateId, tenantId);
    }

    this.logger.log(`✅ Run created: ${data.name} [${data.id}]`);
    return this.mapToRun(data);
  }

  /**
   * Initialize step executions from template
   */
  private async initializeStepsFromTemplate(
    runId: string,
    templateId: string,
    tenantId: string,
  ): Promise<void> {
    const template = await this.templateService.findById(templateId);
    if (!template?.definition?.steps) return;

    const steps = template.definition.steps.map((step, index) => ({
      id: randomUUID(),
      tenant_id: tenantId,
      run_id: runId,
      step_template_id: step.id,
      step_name: step.name,
      step_type: step.type,
      status: index === 0 ? 'pending' : 'pending', // All start as pending
      artifacts: [],
      estimated_duration_minutes: step.estimatedDurationMinutes || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    const { error } = await this.supabase
      .from('step_executions')
      .insert(steps);

    if (error) {
      this.logger.error(`Failed to initialize steps: ${error.message}`);
    } else {
      this.logger.log(`📋 Initialized ${steps.length} steps for run ${runId}`);
    }
  }

  /**
   * Get run by ID
   */
  async findById(id: string): Promise<ProcessRun | null> {
    const { data, error } = await this.supabase
      .from('process_runs')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      this.logger.error(`Failed to find run: ${error.message}`);
      return null;
    }

    return data ? this.mapToRun(data) : null;
  }

  /**
   * Query runs
   */
  async query(params: RunQuery): Promise<{ runs: ProcessRun[]; total: number }> {
    let query = this.supabase.from('process_runs').select('*', { count: 'exact' });

    if (params.tenantId) query = query.eq('tenant_id', params.tenantId);
    if (params.projectId) query = query.eq('project_id', params.projectId);
    if (params.templateId) query = query.eq('template_id', params.templateId);
    if (params.status) query = query.eq('status', params.status);
    if (params.assignedTo) query = query.eq('assigned_to', params.assignedTo);
    if (params.createdBy) query = query.eq('created_by', params.createdBy);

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
      runs: (data || []).map(row => this.mapToRun(row)),
      total: count || 0,
    };
  }

  /**
   * Start a run
   */
  async start(id: string, actorId?: string): Promise<ProcessRun> {
    const run = await this.findById(id);
    if (!run) throw new NotFoundException(`Run not found: ${id}`);
    if (run.status !== 'created') {
      throw new BadRequestException(`Run already started: ${id}`);
    }

    const { data, error } = await this.supabase
      .from('process_runs')
      .update({
        status: 'in_progress',
        started_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to start run: ${error.message}`);

    await this.eventStore.emit(EventType.RUN_STARTED, {
      runId: id,
      runName: run.name,
    }, {
      actorId: actorId || this.SYSTEM_ACTOR_ID,
      tenantId: run.tenantId,
    });

    this.logger.log(`▶️ Run started: ${run.name} [${id}]`);
    return this.mapToRun(data);
  }

  /**
   * Complete a run
   */
  async complete(id: string, actorId?: string): Promise<ProcessRun> {
    const run = await this.findById(id);
    if (!run) throw new NotFoundException(`Run not found: ${id}`);

    const startedAt = run.startedAt ? new Date(run.startedAt) : new Date();
    const completedAt = new Date();
    const durationSeconds = Math.round((completedAt.getTime() - startedAt.getTime()) / 1000);

    const { data, error } = await this.supabase
      .from('process_runs')
      .update({
        status: 'completed',
        completed_at: completedAt.toISOString(),
        actual_duration_seconds: durationSeconds,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to complete run: ${error.message}`);

    await this.eventStore.emit(EventType.RUN_COMPLETED, {
      runId: id,
      runName: run.name,
      durationSeconds,
    }, {
      actorId: actorId || this.SYSTEM_ACTOR_ID,
      tenantId: run.tenantId,
    });

    this.logger.log(`✅ Run completed: ${run.name} [${id}] in ${durationSeconds}s`);
    return this.mapToRun(data);
  }

  /**
   * Get steps for a run
   */
  async getSteps(runId: string): Promise<StepExecution[]> {
    const { data, error } = await this.supabase
      .from('step_executions')
      .select('*')
      .eq('run_id', runId)
      .order('created_at', { ascending: true });

    if (error) {
      this.logger.error(`Failed to get steps: ${error.message}`);
      return [];
    }

    return (data || []).map(row => this.mapToStep(row));
  }

  /**
   * Get run statistics
   */
  async getStats(tenantId?: string): Promise<{
    totalRuns: number;
    runsByStatus: Record<string, number>;
    runsLast24h: number;
    avgDurationSeconds: number;
  }> {
    let query = this.supabase.from('process_runs').select('*');
    if (tenantId) query = query.eq('tenant_id', tenantId);

    const { data } = await query;
    const runs = data || [];

    const runsByStatus: Record<string, number> = {};
    let totalDuration = 0;
    let completedCount = 0;
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    runs.forEach(run => {
      runsByStatus[run.status] = (runsByStatus[run.status] || 0) + 1;
      if (run.actual_duration_seconds) {
        totalDuration += run.actual_duration_seconds;
        completedCount++;
      }
    });

    const runsLast24h = runs.filter(r => new Date(r.created_at) > yesterday).length;

    return {
      totalRuns: runs.length,
      runsByStatus,
      runsLast24h,
      avgDurationSeconds: completedCount > 0 ? Math.round(totalDuration / completedCount) : 0,
    };
  }

  /**
   * Map database row to ProcessRun
   */
  private mapToRun(row: any): ProcessRun {
    return {
      id: row.id,
      tenantId: row.tenant_id,
      projectId: row.project_id,
      templateId: row.template_id,
      templateVersion: row.template_version,
      name: row.name,
      status: row.status,
      createdBy: row.created_by,
      assignedTo: row.assigned_to,
      currentState: row.current_state || {
        completedSteps: [],
        blockedSteps: [],
        skippedSteps: [],
        variables: {},
        artifacts: [],
      },
      startedAt: row.started_at ? new Date(row.started_at) : undefined,
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      estimatedCompletion: row.estimated_completion ? new Date(row.estimated_completion) : undefined,
      actualDurationSeconds: row.actual_duration_seconds,
      deviationsCount: row.deviations_count || 0,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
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
