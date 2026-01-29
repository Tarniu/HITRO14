/**
 * CONSTRAINTS CONTROLLER
 * 
 * REST API for participant availability constraints.
 * Includes public portal endpoints and PM management endpoints.
 */

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ConstraintsService } from './constraints.service';
import {
  CreateConstraintSessionDto,
  SubmitConstraintsDto,
  ConstraintSession,
  ConstraintSessionResponse,
  ConstraintsSummaryResponse,
  ParticipantConstraint,
} from './constraints.types';

@Controller('constraints')
export class ConstraintsController {
  private readonly logger = new Logger(ConstraintsController.name);
  
  constructor(private readonly constraintsService: ConstraintsService) {}

  // ============================================================================
  // PM ENDPOINTS (Protected)
  // ============================================================================

  /**
   * Create a new constraint session
   * 
   * POST /constraints/sessions
   * 
   * Creates a new session for collecting participant availability.
   */
  @Post('sessions')
  @HttpCode(HttpStatus.CREATED)
  async createSession(
    @Body() dto: CreateConstraintSessionDto,
  ): Promise<ConstraintSession> {
    this.logger.log(`Creating constraint session for quote ${dto.quoteSessionId}`);
    return this.constraintsService.createSession(dto);
  }

  /**
   * Get constraint session by ID (PM view)
   * 
   * GET /constraints/sessions/:sessionId
   * 
   * Returns full session details including all participants.
   */
  @Get('sessions/:sessionId')
  async getSession(
    @Param('sessionId') sessionId: string,
  ): Promise<ConstraintSession> {
    this.logger.log(`Getting constraint session ${sessionId}`);
    return this.constraintsService.getSessionById(sessionId);
  }

  /**
   * Get constraint session by quote session ID
   * 
   * GET /constraints/by-quote/:quoteSessionId
   * 
   * Returns constraint session linked to a quote.
   */
  @Get('by-quote/:quoteSessionId')
  async getSessionByQuote(
    @Param('quoteSessionId') quoteSessionId: string,
  ): Promise<ConstraintSession | null> {
    this.logger.log(`Getting constraint session for quote ${quoteSessionId}`);
    return this.constraintsService.getSessionByQuoteId(quoteSessionId);
  }

  /**
   * Get constraints summary (aggregated view)
   * 
   * GET /constraints/sessions/:sessionId/summary
   * 
   * Returns aggregated availability data and optimal slots.
   */
  @Get('sessions/:sessionId/summary')
  async getConstraintsSummary(
    @Param('sessionId') sessionId: string,
  ): Promise<ConstraintsSummaryResponse> {
    this.logger.log(`Getting constraints summary for session ${sessionId}`);
    return this.constraintsService.getConstraintsSummary(sessionId);
  }

  /**
   * Get optimal date based on constraints
   * 
   * GET /constraints/sessions/:sessionId/optimal-date
   * 
   * Returns the best date/slot based on participant availability.
   */
  @Get('sessions/:sessionId/optimal-date')
  async getOptimalDate(
    @Param('sessionId') sessionId: string,
  ): Promise<{ date: string; slotId: string; score: number } | null> {
    this.logger.log(`Getting optimal date for session ${sessionId}`);
    return this.constraintsService.getOptimalDate(sessionId);
  }

  /**
   * Send reminder to a participant
   * 
   * POST /constraints/sessions/:sessionId/remind/:participantId
   * 
   * Sends email reminder to pending participant.
   */
  @Post('sessions/:sessionId/remind/:participantId')
  async sendReminder(
    @Param('sessionId') sessionId: string,
    @Param('participantId') participantId: string,
  ): Promise<{ sent: boolean; email: string }> {
    this.logger.log(`Sending reminder for session ${sessionId}, participant ${participantId}`);
    return this.constraintsService.sendReminder(sessionId, participantId);
  }

  /**
   * Send reminders to all pending participants
   * 
   * POST /constraints/sessions/:sessionId/remind-all
   * 
   * Sends email reminders to all pending participants.
   */
  @Post('sessions/:sessionId/remind-all')
  async sendAllReminders(
    @Param('sessionId') sessionId: string,
  ): Promise<{ sent: number; failed: number }> {
    this.logger.log(`Sending all reminders for session ${sessionId}`);
    return this.constraintsService.sendAllReminders(sessionId);
  }

  // ============================================================================
  // PUBLIC PORTAL ENDPOINTS
  // ============================================================================

  /**
   * Get session by public token (Portal access)
   * 
   * GET /constraints/portal?token=xxx
   * 
   * Returns session info for public portal page.
   * Token can be session token or participant token.
   */
  @Get('portal')
  async getPortalSession(
    @Query('token') token: string,
  ): Promise<ConstraintSessionResponse> {
    this.logger.log(`Portal access with token ${token.substring(0, 10)}...`);
    return this.constraintsService.getSessionByToken(token);
  }

  /**
   * Submit participant constraints
   * 
   * POST /constraints/submit
   * 
   * Submits availability data for a participant.
   */
  @Post('submit')
  @HttpCode(HttpStatus.OK)
  async submitConstraints(
    @Body() dto: SubmitConstraintsDto,
  ): Promise<ParticipantConstraint> {
    this.logger.log(`Submitting constraints with token ${dto.participantToken.substring(0, 10)}...`);
    return this.constraintsService.submitConstraints(dto);
  }
}
