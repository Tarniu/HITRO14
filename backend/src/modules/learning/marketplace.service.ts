import { Injectable, Inject, Logger, NotFoundException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../core/database/database.module';
import { EventStoreService } from '../../core/event-store/event-store.service';
import {
  MarketplaceTemplate,
  MarketplaceReview,
  PublishTemplateDto,
  InstallTemplateDto,
  AddReviewDto,
  MarketplaceQuery,
  StepPreview,
} from './learning.types';
import { randomUUID } from 'crypto';

@Injectable()
export class MarketplaceService {
  private readonly logger = new Logger(MarketplaceService.name);

  // In-memory store for demo (would be DB table in production)
  private marketplaceTemplates: Map<string, MarketplaceTemplate> = new Map();
  private reviews: Map<string, MarketplaceReview[]> = new Map();
  private installations: Map<string, string[]> = new Map(); // templateId -> [tenantIds]

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly eventStore: EventStoreService,
  ) {}

  /**
   * Publish a template to the marketplace
   */
  async publishTemplate(dto: PublishTemplateDto): Promise<MarketplaceTemplate> {
    // Get original template
    const { data: template, error } = await this.supabase
      .from('process_templates')
      .select('*')
      .eq('id', dto.templateId)
      .single();

    if (error || !template) {
      throw new NotFoundException(`Template ${dto.templateId} not found`);
    }

    // Create sanitized step previews
    const steps = (template.steps || []) as any[];
    const stepPreviews: StepPreview[] = steps.map(s => ({
      name: s.name,
      type: s.type || 'action',
      estimatedDurationMinutes: s.estimatedDurationMinutes || 0,
      description: s.description,
    }));

    const totalDuration = stepPreviews.reduce((sum, s) => sum + s.estimatedDurationMinutes, 0);

    const marketplaceTemplate: MarketplaceTemplate = {
      id: randomUUID(),
      originalTemplateId: dto.templateId,
      publishedByTenantId: template.tenant_id,
      publishedByName: 'Anonymous Publisher', // Would get from tenant profile
      
      name: dto.name,
      description: dto.description,
      category: dto.category,
      tags: dto.tags || [],
      
      stepCount: steps.length,
      estimatedTotalDurationMinutes: totalDuration,
      stepPreviews,
      
      usageCount: 0,
      avgRating: 0,
      reviewCount: 0,
      
      isFree: dto.isFree ?? true,
      priceCredits: dto.priceCredits,
      
      status: 'published', // Skip review for demo
      publishedAt: new Date(),
      
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.marketplaceTemplates.set(marketplaceTemplate.id, marketplaceTemplate);
    this.reviews.set(marketplaceTemplate.id, []);

    this.logger.log(`🏪 Template published to marketplace: ${dto.name} (${steps.length} steps)`);
    return marketplaceTemplate;
  }

  /**
   * Get marketplace template by ID
   */
  async getById(id: string): Promise<MarketplaceTemplate | null> {
    return this.marketplaceTemplates.get(id) || null;
  }

  /**
   * Search marketplace templates
   */
  async search(query: MarketplaceQuery): Promise<{ templates: MarketplaceTemplate[]; total: number }> {
    let templates = Array.from(this.marketplaceTemplates.values())
      .filter(t => t.status === 'published');

    // Apply filters
    if (query.category) {
      templates = templates.filter(t => t.category === query.category);
    }
    if (query.isFree !== undefined) {
      templates = templates.filter(t => t.isFree === query.isFree);
    }
    if (query.minRating) {
      templates = templates.filter(t => t.avgRating >= query.minRating!);
    }
    if (query.search) {
      const searchLower = query.search.toLowerCase();
      templates = templates.filter(t => 
        t.name.toLowerCase().includes(searchLower) ||
        t.description.toLowerCase().includes(searchLower) ||
        t.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }
    if (query.tags && query.tags.length > 0) {
      templates = templates.filter(t => 
        query.tags!.some(tag => t.tags.includes(tag))
      );
    }

    // Sort
    switch (query.sortBy) {
      case 'popularity':
        templates.sort((a, b) => b.usageCount - a.usageCount);
        break;
      case 'rating':
        templates.sort((a, b) => b.avgRating - a.avgRating);
        break;
      case 'newest':
        templates.sort((a, b) => 
          new Date(b.publishedAt!).getTime() - new Date(a.publishedAt!).getTime()
        );
        break;
      case 'name':
        templates.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        templates.sort((a, b) => b.usageCount - a.usageCount);
    }

    const total = templates.length;
    const limit = query.limit || 20;
    const offset = query.offset || 0;

    return {
      templates: templates.slice(offset, offset + limit),
      total,
    };
  }

  /**
   * Install a marketplace template
   */
  async installTemplate(dto: InstallTemplateDto): Promise<{ newTemplateId: string }> {
    const marketplaceTemplate = this.marketplaceTemplates.get(dto.marketplaceTemplateId);
    if (!marketplaceTemplate) {
      throw new NotFoundException(`Marketplace template ${dto.marketplaceTemplateId} not found`);
    }

    // Get original template structure
    const { data: originalTemplate } = await this.supabase
      .from('process_templates')
      .select('*')
      .eq('id', marketplaceTemplate.originalTemplateId)
      .single();

    if (!originalTemplate) {
      throw new Error('Original template no longer exists');
    }

    // Create new template for installer
    const newTemplate = {
      id: randomUUID(),
      tenant_id: dto.installerTenantId,
      name: dto.customName || marketplaceTemplate.name,
      description: marketplaceTemplate.description,
      category: originalTemplate.category,
      steps: originalTemplate.steps,
      status: 'draft',
      version: 1,
      source_marketplace_id: dto.marketplaceTemplateId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await this.supabase
      .from('process_templates')
      .insert(newTemplate)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to install template: ${error.message}`);
    }

    // Update usage count
    marketplaceTemplate.usageCount++;
    marketplaceTemplate.updatedAt = new Date();
    this.marketplaceTemplates.set(dto.marketplaceTemplateId, marketplaceTemplate);

    // Track installation
    const installers = this.installations.get(dto.marketplaceTemplateId) || [];
    if (!installers.includes(dto.installerTenantId)) {
      installers.push(dto.installerTenantId);
      this.installations.set(dto.marketplaceTemplateId, installers);
    }

    this.logger.log(`📥 Template installed: ${marketplaceTemplate.name} → tenant ${dto.installerTenantId}`);
    return { newTemplateId: data.id };
  }

  /**
   * Add a review
   */
  async addReview(dto: AddReviewDto): Promise<MarketplaceReview> {
    const marketplaceTemplate = this.marketplaceTemplates.get(dto.marketplaceTemplateId);
    if (!marketplaceTemplate) {
      throw new NotFoundException(`Marketplace template ${dto.marketplaceTemplateId} not found`);
    }

    const review: MarketplaceReview = {
      id: randomUUID(),
      marketplaceTemplateId: dto.marketplaceTemplateId,
      reviewerTenantId: dto.reviewerTenantId,
      reviewerName: dto.reviewerName,
      
      rating: Math.min(5, Math.max(1, dto.rating)),
      title: dto.title,
      comment: dto.comment,
      
      runsCompleted: dto.runsCompleted,
      wouldRecommend: dto.wouldRecommend,
      
      createdAt: new Date(),
    };

    const templateReviews = this.reviews.get(dto.marketplaceTemplateId) || [];
    templateReviews.push(review);
    this.reviews.set(dto.marketplaceTemplateId, templateReviews);

    // Update avg rating
    const avgRating = templateReviews.reduce((sum, r) => sum + r.rating, 0) / templateReviews.length;
    marketplaceTemplate.avgRating = Math.round(avgRating * 10) / 10;
    marketplaceTemplate.reviewCount = templateReviews.length;
    this.marketplaceTemplates.set(dto.marketplaceTemplateId, marketplaceTemplate);

    this.logger.log(`⭐ Review added: ${dto.rating}/5 for ${marketplaceTemplate.name}`);
    return review;
  }

  /**
   * Get reviews for a template
   */
  async getReviews(marketplaceTemplateId: string): Promise<MarketplaceReview[]> {
    return this.reviews.get(marketplaceTemplateId) || [];
  }

  /**
   * Get marketplace stats
   */
  async getStats(): Promise<{
    totalTemplates: number;
    totalInstallations: number;
    avgRating: number;
    topCategories: { category: string; count: number }[];
  }> {
    const templates = Array.from(this.marketplaceTemplates.values())
      .filter(t => t.status === 'published');

    const totalInstallations = templates.reduce((sum, t) => sum + t.usageCount, 0);
    const avgRating = templates.length > 0
      ? templates.reduce((sum, t) => sum + t.avgRating, 0) / templates.length
      : 0;

    // Count by category
    const categoryCount = new Map<string, number>();
    for (const t of templates) {
      categoryCount.set(t.category, (categoryCount.get(t.category) || 0) + 1);
    }

    const topCategories = Array.from(categoryCount.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalTemplates: templates.length,
      totalInstallations,
      avgRating: Math.round(avgRating * 10) / 10,
      topCategories,
    };
  }
}
