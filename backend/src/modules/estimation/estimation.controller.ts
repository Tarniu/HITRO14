/**
 * ESTIMATION CONTROLLER
 * 
 * REST API for time estimation
 */

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { EstimationService } from './estimation.service';
import {
  CreateEstimationIntentDto,
  AnswerFollowUpDto,
  EstimationResultDto,
} from './estimation.types';

@Controller('api/estimation')
export class EstimationController {
  constructor(private readonly estimationService: EstimationService) {}

  /**
   * Create estimation intent and get initial estimate
   * POST /api/estimation/intents
   */
  @Post('intents')
  @HttpCode(HttpStatus.CREATED)
  async createIntent(@Body() dto: CreateEstimationIntentDto): Promise<{
    success: boolean;
    data: EstimationResultDto;
  }> {
    const result = await this.estimationService.createIntent(dto);
    return { success: true, data: result };
  }

  /**
   * Get current estimate for an intent
   * GET /api/estimation/intents/:id
   */
  @Get('intents/:id')
  async getEstimate(@Param('id') id: string): Promise<{
    success: boolean;
    data: EstimationResultDto | null;
  }> {
    const result = await this.estimationService.getEstimationResult(id);
    return { success: true, data: result };
  }

  /**
   * Answer a follow-up question and recalculate
   * POST /api/estimation/intents/:id/answer
   */
  @Post('intents/:id/answer')
  async answerQuestion(
    @Param('id') id: string,
    @Body() dto: AnswerFollowUpDto,
  ): Promise<{
    success: boolean;
    data: EstimationResultDto;
  }> {
    const result = await this.estimationService.answerQuestion(id, dto);
    return { success: true, data: result };
  }

  /**
   * Record calibration data after project completion
   * POST /api/estimation/calibrate
   */
  @Post('calibrate')
  async recordCalibration(
    @Body() dto: {
      intentId: string;
      runId: string;
      actualDuration: number;
      actualBlockers: number;
      actualRevisions: number;
    },
  ): Promise<{ success: boolean }> {
    await this.estimationService.recordCalibration(
      dto.intentId,
      dto.runId,
      dto.actualDuration,
      dto.actualBlockers,
      dto.actualRevisions,
    );
    return { success: true };
  }
}
