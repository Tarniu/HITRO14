import { Injectable, Inject, Logger, OnModuleInit } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/database.module';
import { EventEnvelope, StoredEvent, EventQuery, EventType } from './event.types';
import { randomUUID } from 'crypto';

@Injectable()
export class EventStoreService implements OnModuleInit {
  private readonly logger = new Logger(EventStoreService.name);

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
  ) {}

  async onModuleInit() {
    // Verify Supabase connection
    try {
      const { count, error } = await this.supabase
        .from('events')
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        this.logger.error(`Supabase connection test failed: ${error.message}`);
      } else {
        this.logger.log(`✅ EventStore connected. Events in store: ${count ?? 0}`);
      }
    } catch (err) {
      this.logger.error(`Supabase connection error: ${err}`);
    }
  }

  /**
   * Append a new event to the event store
   */
  async append(envelope: EventEnvelope): Promise<StoredEvent> {
    const correlationId = envelope.correlationId || randomUUID();
    
    const event = {
      id: randomUUID(),
      event_type: envelope.eventType,
      event_version: 'v1',
      correlation_id: correlationId,
      causation_id: envelope.causationId || null,
      actor_id: envelope.actorId || '00000000-0000-0000-0000-000000000000', // system UUID
      actor_type: envelope.actorType || 'system',
      tenant_id: envelope.tenantId || '00000000-0000-0000-0000-000000000001', // default tenant
      source: envelope.metadata?.source || 'backend',
      source_ip: envelope.metadata?.sourceIp || null,
      source_device: envelope.metadata?.sourceDevice || null,
      payload: envelope.payload || {},
      idempotency_key: envelope.idempotencyKey || null,
      created_at: new Date().toISOString(),
    };

    // Check idempotency
    if (event.idempotency_key) {
      const existing = await this.findByIdempotencyKey(event.idempotency_key);
      if (existing) {
        this.logger.debug(`Idempotent event already exists: ${event.idempotency_key}`);
        return existing;
      }
    }

    const { data, error } = await this.supabase
      .from('events')
      .insert(event)
      .select()
      .single();

    if (error) {
      this.logger.error(`Failed to append event: ${error.message}`, error);
      throw new Error(`Failed to append event: ${error.message}`);
    }

    this.logger.debug(`Event appended: ${data.event_type} [${data.id}]`);
    return this.mapToStoredEvent(data);
  }

  /**
   * Find all events for a correlation ID (trace a workflow)
   */
  async findByCorrelationId(correlationId: string): Promise<StoredEvent[]> {
    const { data, error } = await this.supabase
      .from('events')
      .select('*')
      .eq('correlation_id', correlationId)
      .order('created_at', { ascending: true });

    if (error) {
      this.logger.error(`Failed to find events by correlation: ${error.message}`);
      throw new Error(`Query failed: ${error.message}`);
    }

    return (data || []).map(row => this.mapToStoredEvent(row));
  }

  /**
   * Find event by idempotency key
   */
  async findByIdempotencyKey(idempotencyKey: string): Promise<StoredEvent | null> {
    const { data, error } = await this.supabase
      .from('events')
      .select('*')
      .eq('idempotency_key', idempotencyKey)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      this.logger.error(`Failed to find event by idempotency key: ${error.message}`);
      return null;
    }

    return data ? this.mapToStoredEvent(data) : null;
  }

  /**
   * Query events with flexible filters
   */
  async query(params: EventQuery): Promise<{ events: StoredEvent[]; total: number }> {
    let query = this.supabase.from('events').select('*', { count: 'exact' });

    // Apply filters
    if (params.eventTypes?.length) {
      query = query.in('event_type', params.eventTypes);
    }

    if (params.correlationId) {
      query = query.eq('correlation_id', params.correlationId);
    }

    if (params.actorId) {
      query = query.eq('actor_id', params.actorId);
    }

    if (params.tenantId) {
      query = query.eq('tenant_id', params.tenantId);
    }

    if (params.source) {
      query = query.eq('source', params.source);
    }

    if (params.fromDate) {
      query = query.gte('created_at', params.fromDate.toISOString());
    }

    if (params.toDate) {
      query = query.lte('created_at', params.toDate.toISOString());
    }

    // Ordering
    query = query.order('created_at', { ascending: false });

    // Pagination
    const limit = params.limit || 100;
    const offset = params.offset || 0;
    query = query.range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      this.logger.error(`Query failed: ${error.message}`);
      throw new Error(`Query failed: ${error.message}`);
    }

    return {
      events: (data || []).map(row => this.mapToStoredEvent(row)),
      total: count || 0,
    };
  }

  /**
   * Get event by ID
   */
  async findById(id: string): Promise<StoredEvent | null> {
    const { data, error } = await this.supabase
      .from('events')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      this.logger.error(`Failed to find event: ${error.message}`);
      return null;
    }

    return data ? this.mapToStoredEvent(data) : null;
  }

  /**
   * Get event statistics
   */
  async getStats(): Promise<{
    totalEvents: number;
    eventsByType: Record<string, number>;
    eventsLast24h: number;
    eventsLast7d: number;
  }> {
    // Total count
    const { count: totalEvents } = await this.supabase
      .from('events')
      .select('*', { count: 'exact', head: true });

    // Events by type - get all events and count in JS (Supabase doesn't support GROUP BY easily)
    const { data: allEvents } = await this.supabase
      .from('events')
      .select('event_type');

    const eventsByType: Record<string, number> = {};
    (allEvents || []).forEach(e => {
      eventsByType[e.event_type] = (eventsByType[e.event_type] || 0) + 1;
    });

    // Last 24h
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const { count: eventsLast24h } = await this.supabase
      .from('events')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', yesterday.toISOString());

    // Last 7 days
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    const { count: eventsLast7d } = await this.supabase
      .from('events')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', lastWeek.toISOString());

    return {
      totalEvents: totalEvents || 0,
      eventsByType,
      eventsLast24h: eventsLast24h || 0,
      eventsLast7d: eventsLast7d || 0,
    };
  }

  /**
   * Map database row to StoredEvent
   */
  private mapToStoredEvent(row: any): StoredEvent {
    return {
      id: row.id,
      eventType: row.event_type as EventType,
      eventVersion: row.event_version,
      correlationId: row.correlation_id,
      causationId: row.causation_id,
      actorId: row.actor_id,
      actorType: row.actor_type,
      tenantId: row.tenant_id,
      source: row.source,
      sourceIp: row.source_ip,
      sourceDevice: row.source_device,
      payload: row.payload,
      idempotencyKey: row.idempotency_key,
      createdAt: new Date(row.created_at),
      processedAt: row.processed_at ? new Date(row.processed_at) : null,
    };
  }

  /**
   * Emit a domain event (convenience wrapper)
   */
  async emit(
    eventType: EventType,
    payload: Record<string, any>,
    options?: Partial<Omit<EventEnvelope, 'eventType' | 'payload'>>,
  ): Promise<StoredEvent> {
    return this.append({
      eventType,
      payload,
      ...options,
    });
  }
}
