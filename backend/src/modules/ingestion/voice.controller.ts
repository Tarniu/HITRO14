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
import { VoiceCaptureService } from './voice-capture.service';
import { CreateVoiceCaptureDto, VoiceCaptureQuery, TranscriptionResult } from './ingestion.types';

@Controller('voice')
export class VoiceController {
  private readonly logger = new Logger(VoiceController.name);

  constructor(private readonly voiceCaptureService: VoiceCaptureService) {}

  /**
   * POST /api/v1/voice
   * Create a new voice capture
   */
  @Post()
  async create(@Body() dto: CreateVoiceCaptureDto) {
    this.logger.log(`Creating voice capture: ${dto.storagePath}`);
    const capture = await this.voiceCaptureService.create(dto);
    return { success: true, data: capture };
  }

  /**
   * GET /api/v1/voice/:id
   * Get voice capture by ID
   */
  @Get(':id')
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const capture = await this.voiceCaptureService.findById(id);
    if (!capture) {
      throw new NotFoundException(`Voice capture ${id} not found`);
    }
    return { success: true, data: capture };
  }

  /**
   * GET /api/v1/voice
   * Query voice captures
   */
  @Get()
  async query(
    @Query('tenantId') tenantId?: string,
    @Query('projectId') projectId?: string,
    @Query('runId') runId?: string,
    @Query('stepId') stepId?: string,
    @Query('capturedBy') capturedBy?: string,
    @Query('transcriptStatus') transcriptStatus?: 'pending' | 'processing' | 'completed' | 'failed',
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const params: VoiceCaptureQuery = {
      tenantId,
      projectId,
      runId,
      stepId,
      capturedBy,
      transcriptStatus,
      limit: limit ? parseInt(limit, 10) : 50,
      offset: offset ? parseInt(offset, 10) : 0,
    };

    const result = await this.voiceCaptureService.query(params);
    return { success: true, data: result.captures, total: result.total };
  }

  /**
   * POST /api/v1/voice/:id/transcript
   * Update transcript for a voice capture (called by transcription service)
   */
  @Post(':id/transcript')
  async updateTranscript(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() result: TranscriptionResult,
  ) {
    const capture = await this.voiceCaptureService.findById(id);
    if (!capture) {
      throw new NotFoundException(`Voice capture ${id} not found`);
    }

    const updated = await this.voiceCaptureService.updateTranscript(id, result);
    return { success: true, data: updated };
  }

  /**
   * GET /api/v1/voice/pending
   * Get pending transcriptions
   */
  @Get('queue/pending')
  async getPending(@Query('limit') limit?: string) {
    const pending = await this.voiceCaptureService.getPendingTranscriptions(
      limit ? parseInt(limit, 10) : 10,
    );
    return { success: true, data: pending, count: pending.length };
  }

  /**
   * GET /api/v1/voice/stats
   * Get voice capture statistics
   */
  @Get('stats/overview')
  async getStats(@Query('tenantId') tenantId?: string) {
    const stats = await this.voiceCaptureService.getStats(tenantId);
    return { success: true, data: stats };
  }
}
