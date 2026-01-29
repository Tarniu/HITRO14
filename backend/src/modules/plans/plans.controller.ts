/**
 * PLANS CONTROLLER
 * 
 * REST API endpoints for Session Planning & Scheduling
 */

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PlansService } from './plans.service';
import { SchedulerService } from './scheduler.service';
import { ConstraintsService } from './constraints.service';
import {
  CreateSessionPlanDto,
  AddSegmentDto,
  UpdateSegmentDto,
  ParticipantDto,
  AddConstraintDto,
  SubmitParticipantConstraintsDto,
  SelectScheduleOptionDto,
} from './dto';
import type {
  SessionPlan,
  SessionPlanEvent,
  ConstraintConflict,
  ParticipantConstraint,
  ScheduleOptionsResponse,
  Constraint,
} from './types';

// ============================================================================
// CONTROLLER
// ============================================================================

@Controller('api/plans')
export class PlansController {
  constructor(
    private readonly plansService: PlansService,
    private readonly schedulerService: SchedulerService,
    private readonly constraintsService: ConstraintsService,
  ) {}

  // ============================================================================
  // SESSION PLAN CRUD
  // ============================================================================

  /**
   * Create a new session plan
   * POST /api/plans
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPlan(@Body() dto: CreateSessionPlanDto) {
    const plan = await this.plansService.create(dto);
    return {
      success: true,
      data: plan,
    };
  }

  /**
   * Get all session plans (with optional filters)
   * GET /api/plans
   */
  @Get()
  async listPlans(
    @Query('projectId') projectId?: string,
    @Query('status') status?: string,
    @Query('clientId') clientId?: string,
  ) {
    const plans = await this.plansService.findAll({ projectId, status, clientId });
    return {
      success: true,
      data: plans,
      total: plans.length,
    };
  }

  /**
   * Get a session plan by ID
   * GET /api/plans/:id
   */
  @Get(':id')
  async getPlan(@Param('id') id: string) {
    const plan = await this.plansService.findById(id);
    if (!plan) {
      throw new NotFoundException(`Plan ${id} not found`);
    }
    return {
      success: true,
      data: plan,
    };
  }

  /**
   * Delete a session plan
   * DELETE /api/plans/:id
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletePlan(@Param('id') id: string) {
    await this.plansService.delete(id);
  }

  // ============================================================================
  // SEGMENTS
  // ============================================================================

  /**
   * Add a segment to a plan
   * POST /api/plans/:planId/segments
   */
  @Post(':planId/segments')
  @HttpCode(HttpStatus.CREATED)
  async addSegment(
    @Param('planId') planId: string,
    @Body() dto: AddSegmentDto,
  ) {
    const plan = await this.plansService.addSegment(planId, dto);
    return {
      success: true,
      data: plan,
      message: `Segment "${dto.title}" added`,
    };
  }

  /**
   * Update a segment
   * PUT /api/plans/:planId/segments/:segmentId
   */
  @Put(':planId/segments/:segmentId')
  async updateSegment(
    @Param('planId') planId: string,
    @Param('segmentId') segmentId: string,
    @Body() dto: UpdateSegmentDto,
  ) {
    const plan = await this.plansService.updateSegment(planId, segmentId, dto);
    return {
      success: true,
      data: plan,
    };
  }

  /**
   * Remove a segment from a plan
   * DELETE /api/plans/:planId/segments/:segmentId
   */
  @Delete(':planId/segments/:segmentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeSegment(
    @Param('planId') planId: string,
    @Param('segmentId') segmentId: string,
  ) {
    await this.plansService.removeSegment(planId, segmentId);
  }

  /**
   * Reorder segments
   * POST /api/plans/:planId/segments/reorder
   */
  @Post(':planId/segments/reorder')
  async reorderSegments(
    @Param('planId') planId: string,
    @Body() body: { segmentIds: string[] },
  ) {
    const plan = await this.plansService.reorderSegments(planId, body.segmentIds);
    return {
      success: true,
      data: plan,
    };
  }

  // ============================================================================
  // PARTICIPANTS
  // ============================================================================

  /**
   * Invite a participant to a segment
   * POST /api/plans/:planId/segments/:segmentId/participants
   */
  @Post(':planId/segments/:segmentId/participants')
  @HttpCode(HttpStatus.CREATED)
  async inviteParticipant(
    @Param('planId') planId: string,
    @Param('segmentId') segmentId: string,
    @Body() dto: ParticipantDto,
  ) {
    const result = await this.plansService.inviteParticipant(planId, segmentId, dto);
    return {
      success: true,
      data: result.plan,
      portalUrl: result.portalUrl,
      message: `Invitation sent to ${dto.name}`,
    };
  }

  /**
   * Remove a participant from a segment
   * DELETE /api/plans/:planId/segments/:segmentId/participants/:participantId
   */
  @Delete(':planId/segments/:segmentId/participants/:participantId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeParticipant(
    @Param('planId') planId: string,
    @Param('segmentId') segmentId: string,
    @Param('participantId') participantId: string,
  ) {
    await this.plansService.removeParticipant(planId, segmentId, participantId);
  }

  // ============================================================================
  // CONSTRAINTS
  // ============================================================================

  /**
   * Add a constraint to the plan
   * POST /api/plans/:planId/constraints
   */
  @Post(':planId/constraints')
  @HttpCode(HttpStatus.CREATED)
  async addConstraint(
    @Param('planId') planId: string,
    @Body() dto: AddConstraintDto,
  ) {
    // Validate constraint
    const validation = this.constraintsService.validateConstraint({
      type: dto.type,
      priority: dto.priority,
      participantId: dto.participantId,
      segmentId: dto.segmentId,
      data: {},
    });

    if (!validation.isValid) {
      throw new BadRequestException({
        message: 'Invalid constraint',
        errors: validation.errors,
      });
    }

    const plan = await this.plansService.addConstraint(planId, dto);
    
    return {
      success: true,
      data: plan,
      warnings: validation.warnings,
    };
  }

  /**
   * Remove a constraint
   * DELETE /api/plans/:planId/constraints/:constraintId
   */
  @Delete(':planId/constraints/:constraintId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeConstraint(
    @Param('planId') planId: string,
    @Param('constraintId') constraintId: string,
  ) {
    await this.plansService.removeConstraint(planId, constraintId);
  }

  /**
   * Analyze constraints - detect conflicts
   * GET /api/plans/:planId/constraints/analyze
   */
  @Get(':planId/constraints/analyze')
  async analyzeConstraints(@Param('planId') planId: string) {
    const plan = await this.plansService.findById(planId);
    if (!plan) {
      throw new NotFoundException(`Plan ${planId} not found`);
    }

    const mappedConstraints = plan.constraints.map((c: any) => ({
      id: c.id,
      type: c.type,
      priority: c.priority,
      participantId: c.participantId || c.data?.participantId,
      segmentId: c.segmentId || c.data?.segmentId,
      data: c.data,
    }));

    const mappedSegments = plan.segments.map((s: any) => ({
      id: s.id,
      title: s.title,
      durationMinutes: s.durationMinutes,
      setupBufferMinutes: s.setupBufferMinutes,
      teardownBufferMinutes: s.teardownBufferMinutes,
      participants: s.participants,
    }));

    const conflicts = this.constraintsService.detectConflicts(
      mappedConstraints,
      mappedSegments,
    );

    const coverage = this.constraintsService.analyzeConstraintCoverage(
      mappedConstraints as any,
      mappedSegments as any,
    );

    return {
      success: true,
      data: {
        ...conflicts,
        coverage,
      },
    };
  }

  // ============================================================================
  // PARTICIPANT PORTAL
  // ============================================================================

  /**
   * Get participant portal data (public, no auth required)
   * GET /api/plans/portal/:token
   */
  @Get('portal/:token')
  async getPortalData(@Param('token') token: string) {
    const data = await this.plansService.getParticipantPortalData(token);
    if (!data) {
      throw new NotFoundException('Portal link expired or invalid');
    }
    return {
      success: true,
      data,
    };
  }

  /**
   * Submit participant constraints via portal
   * POST /api/plans/portal/:token/constraints
   */
  @Post('portal/:token/constraints')
  async submitPortalConstraints(
    @Param('token') token: string,
    @Body() dto: SubmitParticipantConstraintsDto,
  ) {
    const result = await this.plansService.submitParticipantConstraints(token, dto);
    return {
      success: true,
      message: 'Constraints submitted successfully',
      data: result,
    };
  }

  // ============================================================================
  // SCHEDULING
  // ============================================================================

  /**
   * Compute schedule options (A/B/C)
   * POST /api/plans/:planId/schedule/compute
   */
  @Post(':planId/schedule/compute')
  async computeSchedule(@Param('planId') planId: string) {
    const options = await this.schedulerService.computeSchedule(planId);
    return {
      success: true,
      data: options,
    };
  }

  /**
   * Select a schedule option
   * POST /api/plans/:planId/schedule/select
   */
  @Post(':planId/schedule/select')
  async selectScheduleOption(
    @Param('planId') planId: string,
    @Body() dto: SelectScheduleOptionDto,
  ) {
    const result = await this.plansService.selectScheduleDraft(planId, dto.draftId);
    return {
      success: true,
      data: result,
      message: 'Schedule selected and saved',
    };
  }

  /**
   * Get current schedule drafts (if already computed)
   * GET /api/plans/:planId/schedule/drafts
   */
  @Get(':planId/schedule/drafts')
  async getScheduleDrafts(@Param('planId') planId: string) {
    const plan = await this.plansService.findById(planId);
    if (!plan) {
      throw new NotFoundException(`Plan ${planId} not found`);
    }
    return {
      success: true,
      data: {
        currentDraftId: plan.currentDraftId,
        allDrafts: [],
      },
    };
  }

  // ============================================================================
  // PLAN CONFIRMATION
  // ============================================================================

  /**
   * Confirm the plan (lock it)
   * POST /api/plans/:planId/confirm
   */
  @Post(':planId/confirm')
  async confirmPlan(
    @Param('planId') planId: string,
    @Body() body: { confirmedBy: string },
  ) {
    const plan = await this.plansService.confirmPlan(planId, body.confirmedBy);
    return {
      success: true,
      data: plan,
      message: 'Plan confirmed and locked',
    };
  }

  /**
   * Unlock plan for changes (creates change order)
   * POST /api/plans/:planId/unlock
   */
  @Post(':planId/unlock')
  async unlockPlan(
    @Param('planId') planId: string,
    @Body() body: { reason: string; requestedBy: string },
  ) {
    const result = await this.plansService.unlockPlan(planId, body.reason, body.requestedBy);
    return {
      success: true,
      data: result,
      message: 'Plan unlocked for modifications',
    };
  }

  // ============================================================================
  // HISTORY & AUDIT
  // ============================================================================

  /**
   * Get plan history/audit log
   * GET /api/plans/:planId/history
   */
  @Get(':planId/history')
  async getPlanHistory(@Param('planId') planId: string) {
    const history = await this.plansService.getHistory(planId);
    return {
      success: true,
      data: history,
    };
  }

  // ============================================================================
  // COST IMPACT
  // ============================================================================

  /**
   * Get cost impact analysis for current schedule
   * GET /api/plans/:planId/cost-impact
   */
  @Get(':planId/cost-impact')
  async getCostImpact(@Param('planId') planId: string) {
    const plan = await this.plansService.findById(planId);
    if (!plan) {
      throw new NotFoundException(`Plan ${planId} not found`);
    }

    // If no current draft, compute schedule first
    if (!plan.currentDraftId) {
      const options = await this.schedulerService.computeSchedule(planId);
      return {
        success: true,
        data: {
          requiresComputation: true,
          options: options.options.map((o: any) => ({
            id: o.id,
            label: o.label,
            costImpact: o.costImpact,
          })),
        },
      };
    }

    return {
      success: true,
      data: {
        currentDraftId: plan.currentDraftId,
        status: plan.status,
      },
    };
  }
}
