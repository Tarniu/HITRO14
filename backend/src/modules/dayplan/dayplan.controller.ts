/**
 * DAY PLAN CONTROLLER
 * 
 * Endpoints for Auto Day Plan Generator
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
import { DayPlanService } from './dayplan.service';
import {
  GenerateDayPlanDto,
  DayPlanOptionsResponse,
  DayPlan,
  DayPlanEvent,
} from './dayplan.types';

// ============================================================================
// DTOs
// ============================================================================

class SelectOptionDto {
  variant: 'A' | 'B' | 'C';
}

class ApproveDto {
  approvedBy: string;
}

class AnswerSmartQuestionsDto {
  sessionId: string;
  answers: Record<string, string>;
}

// ============================================================================
// CONTROLLER
// ============================================================================

@Controller('dayplan')
export class DayPlanController {
  private readonly logger = new Logger(DayPlanController.name);

  constructor(private readonly dayPlanService: DayPlanService) {}

  /**
   * POST /dayplan/generate
   * Generate A/B/C day plan options
   */
  @Post('generate')
  @HttpCode(HttpStatus.OK)
  async generateOptions(
    @Body() dto: GenerateDayPlanDto,
  ): Promise<DayPlanOptionsResponse> {
    this.logger.log('Generating day plan options', {
      projectId: dto.projectId,
      sceneTypes: dto.sceneTypes,
      participantCount: dto.participants.length,
    });
    
    return this.dayPlanService.generateOptions(dto);
  }

  /**
   * POST /dayplan/session/:sessionId/select
   * Select a variant from generated options
   */
  @Post('session/:sessionId/select')
  @HttpCode(HttpStatus.OK)
  async selectOption(
    @Param('sessionId') sessionId: string,
    @Body() dto: SelectOptionDto,
  ): Promise<DayPlan> {
    this.logger.log('Selecting day plan variant', { sessionId, variant: dto.variant });
    
    return this.dayPlanService.selectOption(sessionId, dto.variant);
  }

  /**
   * POST /dayplan/session/:sessionId/answer
   * Answer smart questions and regenerate options
   */
  @Post('session/:sessionId/answer')
  @HttpCode(HttpStatus.OK)
  async answerQuestions(
    @Param('sessionId') sessionId: string,
    @Body() dto: AnswerSmartQuestionsDto,
  ): Promise<DayPlanOptionsResponse> {
    this.logger.log('Answering smart questions', { sessionId, answers: dto.answers });
    
    // Apply answers and regenerate using the DayPlanService helper
    return this.dayPlanService.answerSmartQuestions(sessionId, dto.answers);
  }

  /**
   * GET /dayplan/:id
   * Get a specific day plan
   */
  @Get(':id')
  async getDayPlan(@Param('id') id: string): Promise<DayPlan> {
    return this.dayPlanService.getDayPlan(id);
  }

  /**
   * POST /dayplan/:id/approve
   * PM approves a day plan
   */
  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  async approveDayPlan(
    @Param('id') id: string,
    @Body() dto: ApproveDto,
  ): Promise<DayPlan> {
    this.logger.log('Approving day plan', { id, approvedBy: dto.approvedBy });
    
    return this.dayPlanService.approveDayPlan(id, dto.approvedBy);
  }

  /**
   * GET /dayplan/:id/events
   * Get audit trail events for a day plan
   */
  @Get(':id/events')
  async getEvents(@Param('id') id: string): Promise<DayPlanEvent[]> {
    return this.dayPlanService.getEvents(id);
  }

  /**
   * GET /dayplan/:id/export/pdf
   * Export day plan as PDF
   */
  @Get(':id/export/pdf')
  async exportPdf(@Param('id') id: string): Promise<{ url: string }> {
    this.logger.log('Exporting day plan to PDF', { id });
    
    // TODO: Implement PDF export
    return { url: `/api/dayplan/${id}/download/pdf` };
  }

  /**
   * GET /dayplan/:id/export/calendar
   * Export day plan to calendar (iCal)
   */
  @Get(':id/export/calendar')
  async exportCalendar(@Param('id') id: string): Promise<{ url: string; icalData: string }> {
    this.logger.log('Exporting day plan to calendar', { id });
    
    const dayPlan = await this.dayPlanService.getDayPlan(id);
    
    // Generate basic iCal
    const icalData = this.generateICal(dayPlan);
    
    return { 
      url: `/api/dayplan/${id}/download/ical`,
      icalData,
    };
  }

  private generateICal(dayPlan: DayPlan): string {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Hitro//DayPlan//EN',
      'CALSCALE:GREGORIAN',
    ];
    
    for (const block of dayPlan.timeline) {
      const startDate = `${dayPlan.date.replace(/-/g, '')}T${block.startTime.replace(':', '')}00`;
      const endDate = `${dayPlan.date.replace(/-/g, '')}T${block.endTime.replace(':', '')}00`;
      
      lines.push(
        'BEGIN:VEVENT',
        `UID:${block.id}@hitro.app`,
        `DTSTART:${startDate}`,
        `DTEND:${endDate}`,
        `SUMMARY:${block.label}`,
        block.description ? `DESCRIPTION:${block.description}` : '',
        `LOCATION:${dayPlan.locationName || 'TBD'}`,
        'END:VEVENT',
      );
    }
    
    lines.push('END:VCALENDAR');
    
    return lines.filter(l => l).join('\r\n');
  }
}
