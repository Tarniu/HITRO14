import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { EventStoreService } from './event-store.service';
import { StoredEvent, EventType } from './event.types';

/**
 * Events Controller
 * 
 * API for querying and viewing events.
 * Week 1: Event Store + Viewer
 */
@Controller('events')
export class EventsController {
  constructor(private readonly eventStore: EventStoreService) {}

  /**
   * List events with filtering
   */
  @Get()
  async listEvents(
    @Query('eventTypes') eventTypes?: string,
    @Query('actorId') actorId?: string,
    @Query('tenantId') tenantId?: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ): Promise<{ events: StoredEvent[]; total: number }> {
    const result = await this.eventStore.query({
      eventTypes: eventTypes ? eventTypes.split(',') : undefined,
      actorId,
      tenantId,
      fromDate: fromDate ? new Date(fromDate) : undefined,
      toDate: toDate ? new Date(toDate) : undefined,
      limit: limit ? parseInt(limit, 10) : 50,
      offset: offset ? parseInt(offset, 10) : 0,
    });

    return result;
  }

  /**
   * Get single event by ID
   */
  @Get(':id')
  async getEvent(@Param('id') id: string): Promise<StoredEvent | null> {
    return this.eventStore.findById(id);
  }

  /**
   * Get all events for a correlation ID (trace workflow)
   */
  @Get('correlation/:correlationId')
  async getByCorrelation(
    @Param('correlationId') correlationId: string,
  ): Promise<{ events: StoredEvent[]; count: number }> {
    const events = await this.eventStore.findByCorrelationId(correlationId);
    return {
      events,
      count: events.length,
    };
  }

  /**
   * Get event statistics
   */
  @Get('stats/summary')
  async getStats(): Promise<{
    totalEvents: number;
    eventsByType: Record<string, number>;
    eventsLast24h: number;
    eventsLast7d: number;
  }> {
    return this.eventStore.getStats();
  }

  /**
   * Emit a test event (for debugging)
   */
  @Post('test')
  @HttpCode(HttpStatus.CREATED)
  async emitTestEvent(
    @Body()
    body: {
      eventType: string;
      payload: any;
      actorId?: string;
      tenantId?: string;
    },
  ): Promise<StoredEvent> {
    // Use system UUID for test events
    const SYSTEM_ACTOR_ID = '00000000-0000-0000-0000-000000000000';
    const DEFAULT_TENANT_ID = '00000000-0000-0000-0000-000000000001';
    
    return this.eventStore.emit(body.eventType as EventType, body.payload, {
      actorId: body.actorId || SYSTEM_ACTOR_ID,
      actorType: 'system',
      tenantId: body.tenantId || DEFAULT_TENANT_ID,
    });
  }
}
