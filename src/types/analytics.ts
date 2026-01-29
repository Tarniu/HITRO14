/**
 * Analytics types for documentation system
 */

export interface ArticleMetrics {
  articleId: string;
  views: number;
  uniqueViews: number;
  avgTimeOnPage: number; // seconds
  helpfulVotes: number;
  unhelpfulVotes: number;
  helpfulRatio: number; // 0-1
  bounceRate: number; // 0-1
  viewsByRole: {
    client: number;
    talent: number;
    admin: number;
  };
  viewsByDay: Array<{
    date: string;
    views: number;
  }>;
}

export interface SearchMetrics {
  query: string;
  count: number;
  resultsFound: number;
  clickThroughRate: number; // 0-1
  topResults: string[]; // article IDs
  lastSearched: string; // ISO date
}

export interface UserEngagementMetrics {
  totalUsers: number;
  activeUsers: number; // last 7 days
  helpCenterVisits: number;
  avgSessionDuration: number; // seconds
  searchUsage: number;
  articleClickRate: number; // 0-1
}

export interface DocumentationHealthMetrics {
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  reviewArticles: number;
  archivedArticles: number;
  articlesWithLowHelpfulness: number; // <50%
  articlesNeedingUpdate: number; // >90 days old
  sensitiveArticles: number;
  avgArticleAge: number; // days
}

export interface TopArticle {
  articleId: string;
  title: { pl: string; en: string };
  views: number;
  helpfulRatio: number;
  category: string;
}

export interface AnalyticsPeriod {
  period: '7d' | '30d' | '90d' | 'all';
  label: { pl: string; en: string };
}
