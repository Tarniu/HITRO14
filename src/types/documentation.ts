/**
 * HITRO Documentation System - Types & Data Model
 * Role-based documentation with permissions, redaction, and competitive moat protection
 */

export type UserRole = 'client' | 'talent' | 'admin';

export type VisibilityLevel = 'public' | 'client' | 'talent' | 'admin' | 'internal';

export type ArticleCategory = 
  | 'getting-started'
  | 'ordering'
  | 'scheduling'
  | 'payments'
  | 'feedback'
  | 'contracts'
  | 'offers'
  | 'tasks'
  | 'payouts'
  | 'availability'
  | 'rules'
  | 'ops'
  | 'system'
  | 'matching'
  | 'compliance'
  | 'faq';

export type ArticleStatus = 'draft' | 'review' | 'published' | 'archived';

export type SensitiveTopicTag = 
  | 'rate-card'
  | 'margins'
  | 'matching-algorithm'
  | 'scoring-weights'
  | 'anti-fraud'
  | 'pricing-rules'
  | 'auto-negotiation'
  | 'risk-scoring'
  | 'internal-sla';

/**
 * Content Block - smallest unit of content with visibility control
 */
export interface ContentBlock {
  id: string;
  type: 'text' | 'heading' | 'list' | 'steps' | 'callout' | 'do-dont' | 'code' | 'image';
  content: {
    pl: string;
    en: string;
  };
  visibility: VisibilityLevel[];
  isSensitive: boolean;
  sensitiveTopics?: SensitiveTopicTag[];
  redactionReplacement?: {
    pl: string;
    en: string;
  };
}

/**
 * Article Section - group of related blocks
 */
export interface ArticleSection {
  id: string;
  title: {
    pl: string;
    en: string;
  };
  blocks: ContentBlock[];
  visibility: VisibilityLevel[];
}

/**
 * TLDR Summary - 3-bullet quick takeaway
 */
export interface ArticleTLDR {
  what: { pl: string; en: string };
  how: { pl: string; en: string };
  next: { pl: string; en: string };
}

/**
 * Step-by-Step Guide
 */
export interface StepGuide {
  steps: Array<{
    number: number;
    title: { pl: string; en: string };
    description: { pl: string; en: string };
    visibility: VisibilityLevel[];
  }>;
}

/**
 * Do/Don't Comparison
 */
export interface DoDontComparison {
  do: Array<{ pl: string; en: string }>;
  dont: Array<{ pl: string; en: string }>;
}

/**
 * Main Article
 */
export interface Article {
  id: string;
  slug: string;
  title: {
    pl: string;
    en: string;
  };
  category: ArticleCategory;
  visibility: VisibilityLevel[];
  status: ArticleStatus;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  author: string;
  reviewedBy?: string;
  readingTimeMinutes: number;
  
  // Content
  tldr?: ArticleTLDR;
  sections: ArticleSection[];
  stepGuide?: StepGuide;
  doDont?: DoDontComparison;
  
  // Sensitive content tracking
  hasSensitiveContent: boolean;
  sensitiveTopics: SensitiveTopicTag[];
  
  // Related & support
  relatedArticleIds: string[];
  keywords: string[];
  showContactSupport: boolean;
  
  // Analytics
  viewCount: number;
  helpfulVotes: number;
  unhelpfulVotes: number;
}

/**
 * Article Collection - group of related articles
 */
export interface ArticleCollection {
  id: string;
  name: {
    pl: string;
    en: string;
  };
  description: {
    pl: string;
    en: string;
  };
  icon: string;
  visibility: VisibilityLevel[];
  articleIds: string[];
  order: number;
}

/**
 * Release Note
 */
export interface ReleaseNote {
  id: string;
  version: string;
  date: string;
  visibility: VisibilityLevel[];
  changes: Array<{
    type: 'feature' | 'improvement' | 'fix' | 'breaking';
    title: { pl: string; en: string };
    description: { pl: string; en: string };
  }>;
}

/**
 * Quick Tile - fast access button on Help Center Home
 */
export interface QuickTile {
  id: string;
  title: {
    pl: string;
    en: string;
  };
  icon: string;
  targetArticleId: string;
  visibility: VisibilityLevel[];
  order: number;
}

/**
 * Search Result
 */
export interface SearchResult {
  article: Article;
  matchedSections: string[];
  relevanceScore: number;
}

/**
 * Help Center Analytics
 */
export interface HelpCenterAnalytics {
  topSearches: Array<{
    query: string;
    count: number;
    hasResults: boolean;
  }>;
  topArticles: Array<{
    articleId: string;
    views: number;
    helpfulRatio: number;
  }>;
  searchesWithNoResults: string[];
  averageTimeOnPage: Record<string, number>; // articleId -> seconds
}

/**
 * Docs Studio - Article Editor State
 */
export interface ArticleEditorState {
  article: Article;
  currentSection?: string;
  previewMode: 'edit' | 'client' | 'talent' | 'admin';
  hasUnsavedChanges: boolean;
  validationErrors: string[];
  detectedSensitiveContent: Array<{
    blockId: string;
    topic: SensitiveTopicTag;
    confidence: number;
  }>;
}

/**
 * Helper functions
 */
export function canUserSeeContent(userRole: UserRole, visibility: VisibilityLevel[]): boolean {
  // Admin sees everything
  if (userRole === 'admin') return true;
  
  // Public content visible to all
  if (visibility.includes('public')) return true;
  
  // Role-specific visibility
  if (visibility.includes(userRole)) return true;
  
  return false;
}

export function shouldRedactContent(userRole: UserRole, block: ContentBlock): boolean {
  if (userRole === 'admin') return false;
  
  if (block.isSensitive && !canUserSeeContent(userRole, block.visibility)) {
    return true;
  }
  
  return false;
}

export function getRedactedContent(block: ContentBlock, lang: 'pl' | 'en'): string {
  if (block.redactionReplacement) {
    return block.redactionReplacement[lang];
  }
  
  return lang === 'pl' 
    ? 'Ten szczegół jest wewnętrzny i nie jest dostępny.'
    : 'This detail is internal and not available.';
}
