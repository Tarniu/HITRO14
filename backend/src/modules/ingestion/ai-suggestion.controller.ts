import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  NotFoundException,
  ParseUUIDPipe,
  Logger,
} from '@nestjs/common';
import { AISuggestionService } from './ai-suggestion.service';
import { CreateSuggestionDto, ReviewSuggestionDto, AISuggestionQuery, SuggestionType } from './ingestion.types';

@Controller('suggestions')
export class AISuggestionController {
  private readonly logger = new Logger(AISuggestionController.name);

  constructor(private readonly aiSuggestionService: AISuggestionService) {}

  /**
   * POST /api/v1/suggestions
   * Create a new AI suggestion
   */
  @Post()
  async create(@Body() dto: CreateSuggestionDto) {
    this.logger.log(`Creating AI suggestion: ${dto.suggestionType}`);
    const suggestion = await this.aiSuggestionService.create(dto);
    return { success: true, data: suggestion };
  }

  /**
   * GET /api/v1/suggestions/:id
   * Get suggestion by ID
   */
  @Get(':id')
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const suggestion = await this.aiSuggestionService.findById(id);
    if (!suggestion) {
      throw new NotFoundException(`Suggestion ${id} not found`);
    }
    return { success: true, data: suggestion };
  }

  /**
   * GET /api/v1/suggestions
   * Query suggestions
   */
  @Get()
  async query(
    @Query('tenantId') tenantId?: string,
    @Query('suggestionType') suggestionType?: SuggestionType,
    @Query('status') status?: 'pending' | 'accepted' | 'rejected' | 'modified',
    @Query('projectId') projectId?: string,
    @Query('runId') runId?: string,
    @Query('minConfidence') minConfidence?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const params: AISuggestionQuery = {
      tenantId,
      suggestionType,
      status,
      projectId,
      runId,
      minConfidence: minConfidence ? parseFloat(minConfidence) : undefined,
      limit: limit ? parseInt(limit, 10) : 50,
      offset: offset ? parseInt(offset, 10) : 0,
    };

    const result = await this.aiSuggestionService.query(params);
    return { success: true, data: result.suggestions, total: result.total };
  }

  /**
   * GET /api/v1/suggestions/queue/pending
   * Get pending suggestions for review
   */
  @Get('queue/pending')
  async getPending(
    @Query('tenantId') tenantId?: string,
    @Query('limit') limit?: string,
  ) {
    const pending = await this.aiSuggestionService.getPendingForReview(
      tenantId,
      limit ? parseInt(limit, 10) : 20,
    );
    return { success: true, data: pending, count: pending.length };
  }

  /**
   * POST /api/v1/suggestions/:id/accept
   * Accept a suggestion
   */
  @Post(':id/accept')
  async accept(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReviewSuggestionDto,
  ) {
    const suggestion = await this.aiSuggestionService.accept(
      id,
      dto.reviewedBy,
      dto.modifications,
    );
    return { success: true, data: suggestion };
  }

  /**
   * POST /api/v1/suggestions/:id/reject
   * Reject a suggestion
   */
  @Post(':id/reject')
  async reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReviewSuggestionDto,
  ) {
    if (!dto.rejectionReason) {
      throw new Error('Rejection reason is required');
    }
    const suggestion = await this.aiSuggestionService.reject(
      id,
      dto.reviewedBy,
      dto.rejectionReason,
    );
    return { success: true, data: suggestion };
  }

  /**
   * GET /api/v1/suggestions/stats/overview
   * Get suggestion statistics
   */
  @Get('stats/overview')
  async getStats(@Query('tenantId') tenantId?: string) {
    const stats = await this.aiSuggestionService.getStats(tenantId);
    return { success: true, data: stats };
  }
}
