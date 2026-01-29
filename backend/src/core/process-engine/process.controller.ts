import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProcessTemplateService } from './process-template.service';
import { ProcessRunService } from './process-run.service';
import { StepExecutionService } from './step-execution.service';
import {
  ProcessTemplate,
  ProcessRun,
  StepExecution,
  CreateTemplateDto,
  UpdateTemplateDto,
  CreateRunDto,
  TemplateStatus,
  RunStatus,
} from './process.types';

/**
 * Process Engine Controller
 * 
 * API for managing SOP templates, process runs, and step executions.
 * Week 2: Process Engine
 */
@Controller('process')
export class ProcessController {
  constructor(
    private readonly templateService: ProcessTemplateService,
    private readonly runService: ProcessRunService,
    private readonly stepService: StepExecutionService,
  ) {}

  // ==========================================================================
  // TEMPLATES
  // ==========================================================================

  /**
   * Create a new template
   */
  @Post('templates')
  @HttpCode(HttpStatus.CREATED)
  async createTemplate(@Body() dto: CreateTemplateDto): Promise<ProcessTemplate> {
    return this.templateService.create(dto);
  }

  /**
   * List templates
   */
  @Get('templates')
  async listTemplates(
    @Query('status') status?: TemplateStatus,
    @Query('search') search?: string,
    @Query('isPublic') isPublic?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ): Promise<{ templates: ProcessTemplate[]; total: number }> {
    return this.templateService.query({
      status,
      search,
      isPublic: isPublic === 'true' ? true : isPublic === 'false' ? false : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      offset: offset ? parseInt(offset, 10) : undefined,
    });
  }

  /**
   * Get template by ID
   */
  @Get('templates/:id')
  async getTemplate(@Param('id') id: string): Promise<ProcessTemplate | null> {
    return this.templateService.findById(id);
  }

  /**
   * Update template
   */
  @Put('templates/:id')
  async updateTemplate(
    @Param('id') id: string,
    @Body() dto: UpdateTemplateDto,
  ): Promise<ProcessTemplate> {
    return this.templateService.update(id, dto);
  }

  /**
   * Activate template
   */
  @Post('templates/:id/activate')
  async activateTemplate(
    @Param('id') id: string,
    @Body('actorId') actorId?: string,
  ): Promise<ProcessTemplate> {
    return this.templateService.activate(id, actorId);
  }

  /**
   * Archive template
   */
  @Post('templates/:id/archive')
  async archiveTemplate(@Param('id') id: string): Promise<ProcessTemplate> {
    return this.templateService.archive(id);
  }

  /**
   * Publish template to marketplace
   */
  @Post('templates/:id/publish')
  async publishTemplate(
    @Param('id') id: string,
    @Body() body: { category: string; pricePln?: number },
  ): Promise<ProcessTemplate> {
    return this.templateService.publish(id, body.category, body.pricePln);
  }

  /**
   * Delete template
   */
  @Delete('templates/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteTemplate(@Param('id') id: string): Promise<void> {
    await this.templateService.delete(id);
  }

  // ==========================================================================
  // RUNS
  // ==========================================================================

  /**
   * Create a new run
   */
  @Post('runs')
  @HttpCode(HttpStatus.CREATED)
  async createRun(@Body() dto: CreateRunDto): Promise<ProcessRun> {
    return this.runService.create(dto);
  }

  /**
   * List runs
   */
  @Get('runs')
  async listRuns(
    @Query('status') status?: RunStatus,
    @Query('projectId') projectId?: string,
    @Query('templateId') templateId?: string,
    @Query('assignedTo') assignedTo?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ): Promise<{ runs: ProcessRun[]; total: number }> {
    return this.runService.query({
      status,
      projectId,
      templateId,
      assignedTo,
      limit: limit ? parseInt(limit, 10) : undefined,
      offset: offset ? parseInt(offset, 10) : undefined,
    });
  }

  /**
   * Get run by ID
   */
  @Get('runs/:id')
  async getRun(@Param('id') id: string): Promise<ProcessRun | null> {
    return this.runService.findById(id);
  }

  /**
   * Get run with steps
   */
  @Get('runs/:id/full')
  async getRunFull(@Param('id') id: string): Promise<{
    run: ProcessRun | null;
    steps: StepExecution[];
  }> {
    const [run, steps] = await Promise.all([
      this.runService.findById(id),
      this.runService.getSteps(id),
    ]);
    return { run, steps };
  }

  /**
   * Start a run
   */
  @Post('runs/:id/start')
  async startRun(
    @Param('id') id: string,
    @Body('actorId') actorId?: string,
  ): Promise<ProcessRun> {
    return this.runService.start(id, actorId);
  }

  /**
   * Complete a run
   */
  @Post('runs/:id/complete')
  async completeRun(
    @Param('id') id: string,
    @Body('actorId') actorId?: string,
  ): Promise<ProcessRun> {
    return this.runService.complete(id, actorId);
  }

  /**
   * Get run steps
   */
  @Get('runs/:id/steps')
  async getRunSteps(@Param('id') id: string): Promise<StepExecution[]> {
    return this.runService.getSteps(id);
  }

  /**
   * Get run statistics
   */
  @Get('runs/stats/summary')
  async getRunStats(@Query('tenantId') tenantId?: string): Promise<{
    totalRuns: number;
    runsByStatus: Record<string, number>;
    runsLast24h: number;
    avgDurationSeconds: number;
  }> {
    return this.runService.getStats(tenantId);
  }

  // ==========================================================================
  // STEPS
  // ==========================================================================

  /**
   * Get step by ID
   */
  @Get('steps/:id')
  async getStep(@Param('id') id: string): Promise<StepExecution | null> {
    return this.stepService.findById(id);
  }

  /**
   * Start a step
   */
  @Post('steps/:id/start')
  async startStep(
    @Param('id') id: string,
    @Body('executedBy') executedBy?: string,
  ): Promise<StepExecution> {
    return this.stepService.start(id, { executedBy });
  }

  /**
   * Complete a step
   */
  @Post('steps/:id/complete')
  async completeStep(
    @Param('id') id: string,
    @Body() body: { notes?: string; executedBy?: string },
  ): Promise<StepExecution> {
    return this.stepService.complete(id, body);
  }

  /**
   * Block a step
   */
  @Post('steps/:id/block')
  async blockStep(
    @Param('id') id: string,
    @Body() body: { blockerReason: string; executedBy?: string },
  ): Promise<StepExecution> {
    return this.stepService.block(id, body);
  }

  /**
   * Unblock a step
   */
  @Post('steps/:id/unblock')
  async unblockStep(
    @Param('id') id: string,
    @Body('executedBy') executedBy?: string,
  ): Promise<StepExecution> {
    return this.stepService.unblock(id, executedBy);
  }

  /**
   * Skip a step
   */
  @Post('steps/:id/skip')
  async skipStep(
    @Param('id') id: string,
    @Body() body: { reason?: string; executedBy?: string },
  ): Promise<StepExecution> {
    return this.stepService.skip(id, body.reason, body.executedBy);
  }
}
