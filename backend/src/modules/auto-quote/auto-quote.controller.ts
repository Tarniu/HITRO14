/**
 * AUTO-QUOTE CONTROLLER
 * 
 * REST API for auto-quote generation and management.
 */

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { AutoQuoteService } from './auto-quote.service';
import {
  CreateAutoQuoteDto,
  AnswerQuestionDto,
  ApproveQuoteDto,
  AutoQuoteResponseDto,
  QuoteDraft,
} from './auto-quote.types';

@Controller('auto-quotes')
export class AutoQuoteController {
  private readonly logger = new Logger(AutoQuoteController.name);
  
  constructor(private readonly autoQuoteService: AutoQuoteService) {}
  
  /**
   * Create a new auto-quote session
   * 
   * POST /auto-quotes
   * 
   * Creates a new estimation + auto-quote session with A/B/C drafts.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createSession(
    @Body() dto: CreateAutoQuoteDto,
  ): Promise<AutoQuoteResponseDto> {
    this.logger.log(`Creating auto-quote session for ${dto.projectName}`);
    return this.autoQuoteService.createSession(dto);
  }
  
  /**
   * Get session by ID
   * 
   * GET /auto-quotes/:sessionId
   * 
   * Returns the current state of an auto-quote session.
   */
  @Get(':sessionId')
  async getSession(
    @Param('sessionId') sessionId: string,
  ): Promise<AutoQuoteResponseDto> {
    this.logger.log(`Getting session ${sessionId}`);
    return this.autoQuoteService.getSessionById(sessionId);
  }
  
  /**
   * Get draft details
   * 
   * GET /auto-quotes/:sessionId/drafts/:draftId
   * 
   * Returns full details of a specific quote draft.
   */
  @Get(':sessionId/drafts/:draftId')
  async getDraftDetails(
    @Param('sessionId') sessionId: string,
    @Param('draftId') draftId: string,
  ): Promise<QuoteDraft> {
    this.logger.log(`Getting draft ${draftId} from session ${sessionId}`);
    return this.autoQuoteService.getDraftDetails(sessionId, draftId);
  }
  
  /**
   * Answer a follow-up question
   * 
   * POST /auto-quotes/:sessionId/answer
   * 
   * Provides an answer to a pending question, triggering re-estimation.
   */
  @Post(':sessionId/answer')
  async answerQuestion(
    @Param('sessionId') sessionId: string,
    @Body() dto: AnswerQuestionDto,
  ): Promise<AutoQuoteResponseDto> {
    this.logger.log(`Answering question ${dto.questionId} in session ${sessionId}`);
    return this.autoQuoteService.answerQuestion(sessionId, dto);
  }
  
  /**
   * Approve a quote draft (PM action)
   * 
   * POST /auto-quotes/:sessionId/approve
   * 
   * PM approves a specific draft to be sent to the client.
   */
  @Post(':sessionId/approve')
  async approveQuote(
    @Param('sessionId') sessionId: string,
    @Body() dto: ApproveQuoteDto,
  ): Promise<AutoQuoteResponseDto> {
    this.logger.log(`Approving draft ${dto.draftId} in session ${sessionId}`);
    return this.autoQuoteService.approveQuote(sessionId, dto);
  }
  
  /**
   * Send approved quote to client
   * 
   * POST /auto-quotes/:sessionId/send/:draftId
   * 
   * Sends the approved quote to the client via email or link.
   */
  @Post(':sessionId/send/:draftId')
  async sendToClient(
    @Param('sessionId') sessionId: string,
    @Param('draftId') draftId: string,
  ): Promise<{ quoteUrl: string; emailSent: boolean }> {
    this.logger.log(`Sending draft ${draftId} to client`);
    return this.autoQuoteService.sendToClient(sessionId, draftId);
  }
}
