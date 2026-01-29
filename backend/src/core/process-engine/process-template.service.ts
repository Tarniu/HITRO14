import { Injectable, Inject, Logger, NotFoundException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/database.module';
import { EventStoreService } from '../event-store/event-store.service';
import { EventType } from '../event-store/event.types';
import {
  ProcessTemplate,
  CreateTemplateDto,
  UpdateTemplateDto,
  TemplateQuery,
  TemplateStatus,
} from './process.types';
import { randomUUID } from 'crypto';

@Injectable()
export class ProcessTemplateService {
  private readonly logger = new Logger(ProcessTemplateService.name);

  // Default UUIDs for system operations
  private readonly SYSTEM_ACTOR_ID = '00000000-0000-0000-0000-000000000000';
  private readonly DEFAULT_TENANT_ID = '00000000-0000-0000-0000-000000000001';

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly eventStore: EventStoreService,
  ) {}

  /**
   * Create a new process template
   */
  async create(dto: CreateTemplateDto): Promise<ProcessTemplate> {
    const template = {
      id: randomUUID(),
      tenant_id: dto.tenantId || this.DEFAULT_TENANT_ID,
      name: dto.name,
      description: dto.description || null,
      version: 1,
      status: 'draft' as TemplateStatus,
      created_by: dto.createdBy || this.SYSTEM_ACTOR_ID,
      owned_by: dto.createdBy || this.SYSTEM_ACTOR_ID,
      definition: dto.definition,
      is_public: false,
      downloads_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await this.supabase
      .from('process_templates')
      .insert(template)
      .select()
      .single();

    if (error) {
      this.logger.error(`Failed to create template: ${error.message}`);
      throw new Error(`Failed to create template: ${error.message}`);
    }

    // Emit event
    await this.eventStore.emit(EventType.SOP_SUGGESTED, {
      templateId: data.id,
      templateName: data.name,
      stepsCount: dto.definition.steps?.length || 0,
    }, {
      actorId: dto.createdBy || this.SYSTEM_ACTOR_ID,
      tenantId: dto.tenantId || this.DEFAULT_TENANT_ID,
    });

    this.logger.log(`✅ Template created: ${data.name} [${data.id}]`);
    return this.mapToTemplate(data);
  }

  /**
   * Get template by ID
   */
  async findById(id: string): Promise<ProcessTemplate | null> {
    const { data, error } = await this.supabase
      .from('process_templates')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      this.logger.error(`Failed to find template: ${error.message}`);
      return null;
    }

    return data ? this.mapToTemplate(data) : null;
  }

  /**
   * Query templates
   */
  async query(params: TemplateQuery): Promise<{ templates: ProcessTemplate[]; total: number }> {
    let query = this.supabase.from('process_templates').select('*', { count: 'exact' });

    if (params.tenantId) {
      query = query.eq('tenant_id', params.tenantId);
    }

    if (params.status) {
      query = query.eq('status', params.status);
    }

    if (params.createdBy) {
      query = query.eq('created_by', params.createdBy);
    }

    if (params.isPublic !== undefined) {
      query = query.eq('is_public', params.isPublic);
    }

    if (params.search) {
      query = query.ilike('name', `%${params.search}%`);
    }

    query = query.order('created_at', { ascending: false });

    const limit = params.limit || 50;
    const offset = params.offset || 0;
    query = query.range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      this.logger.error(`Query failed: ${error.message}`);
      throw new Error(`Query failed: ${error.message}`);
    }

    return {
      templates: (data || []).map(row => this.mapToTemplate(row)),
      total: count || 0,
    };
  }

  /**
   * Update template
   */
  async update(id: string, dto: UpdateTemplateDto): Promise<ProcessTemplate> {
    const existing = await this.findById(id);
    if (!existing) {
      throw new NotFoundException(`Template not found: ${id}`);
    }

    const updates: any = {
      updated_at: new Date().toISOString(),
    };

    if (dto.name !== undefined) updates.name = dto.name;
    if (dto.description !== undefined) updates.description = dto.description;
    if (dto.definition !== undefined) {
      updates.definition = dto.definition;
      updates.version = existing.version + 1; // Bump version on definition change
    }
    if (dto.status !== undefined) updates.status = dto.status;

    const { data, error } = await this.supabase
      .from('process_templates')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      this.logger.error(`Failed to update template: ${error.message}`);
      throw new Error(`Failed to update template: ${error.message}`);
    }

    this.logger.log(`📝 Template updated: ${data.name} [${data.id}] v${data.version}`);
    return this.mapToTemplate(data);
  }

  /**
   * Activate template (mark as ready to use)
   */
  async activate(id: string, actorId?: string): Promise<ProcessTemplate> {
    const template = await this.update(id, { status: 'active' });

    await this.eventStore.emit(EventType.SOP_APPROVED, {
      templateId: template.id,
      templateName: template.name,
      version: template.version,
    }, {
      actorId: actorId || this.SYSTEM_ACTOR_ID,
      tenantId: template.tenantId,
    });

    this.logger.log(`✅ Template activated: ${template.name}`);
    return template;
  }

  /**
   * Archive template
   */
  async archive(id: string): Promise<ProcessTemplate> {
    return this.update(id, { status: 'archived' });
  }

  /**
   * Publish template to marketplace
   */
  async publish(id: string, category: string, pricePln?: number): Promise<ProcessTemplate> {
    const { data, error } = await this.supabase
      .from('process_templates')
      .update({
        status: 'active',
        is_public: true,
        marketplace_category: category,
        price_pln: pricePln || 0,
        published_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to publish template: ${error.message}`);
    }

    await this.eventStore.emit(EventType.SOP_PUBLISHED, {
      templateId: data.id,
      templateName: data.name,
      category,
      pricePln: pricePln || 0,
    }, {
      tenantId: data.tenant_id,
    });

    this.logger.log(`📢 Template published: ${data.name} in ${category}`);
    return this.mapToTemplate(data);
  }

  /**
   * Delete template (soft delete via archive)
   */
  async delete(id: string): Promise<void> {
    await this.archive(id);
    this.logger.log(`🗑️ Template archived: ${id}`);
  }

  /**
   * Map database row to ProcessTemplate
   */
  private mapToTemplate(row: any): ProcessTemplate {
    return {
      id: row.id,
      tenantId: row.tenant_id,
      name: row.name,
      description: row.description,
      version: row.version,
      status: row.status,
      createdBy: row.created_by,
      ownedBy: row.owned_by,
      definition: row.definition,
      isPublic: row.is_public,
      marketplaceCategory: row.marketplace_category,
      pricePln: row.price_pln ? parseFloat(row.price_pln) : undefined,
      downloadsCount: row.downloads_count || 0,
      ratingAvg: row.rating_avg ? parseFloat(row.rating_avg) : undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      publishedAt: row.published_at ? new Date(row.published_at) : undefined,
    };
  }
}
