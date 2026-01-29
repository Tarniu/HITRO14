/**
 * Mock analytics data for documentation system
 */

import { ArticleMetrics, SearchMetrics, UserEngagementMetrics, DocumentationHealthMetrics, TopArticle } from '../types/analytics';
import { mockArticles } from './mockDocumentation';

// Generate mock view data for last 30 days
const generateViewsByDay = (baseViews: number, variance: number = 0.3): Array<{ date: string; views: number }> => {
  const data: Array<{ date: string; views: number }> = [];
  const today = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Add some randomness
    const randomFactor = 1 + (Math.random() - 0.5) * variance;
    const views = Math.round(baseViews * randomFactor);
    
    data.push({
      date: date.toISOString().split('T')[0],
      views
    });
  }
  
  return data;
};

// Mock article metrics
export const mockArticleMetrics: ArticleMetrics[] = mockArticles.map((article, idx) => {
  const baseViews = article.viewCount;
  const uniqueViews = Math.round(baseViews * 0.7); // 70% unique
  const totalVotes = article.helpfulVotes + article.unhelpfulVotes;
  const helpfulRatio = totalVotes > 0 ? article.helpfulVotes / totalVotes : 0;
  
  return {
    articleId: article.id,
    views: baseViews,
    uniqueViews,
    avgTimeOnPage: 120 + Math.random() * 180, // 2-5 minutes
    helpfulVotes: article.helpfulVotes,
    unhelpfulVotes: article.unhelpfulVotes,
    helpfulRatio,
    bounceRate: 0.2 + Math.random() * 0.4, // 20-60%
    viewsByRole: {
      client: Math.round(baseViews * 0.5),
      talent: Math.round(baseViews * 0.3),
      admin: Math.round(baseViews * 0.2)
    },
    viewsByDay: generateViewsByDay(Math.round(baseViews / 30))
  };
});

// Mock search metrics
export const mockSearchMetrics: SearchMetrics[] = [
  {
    query: 'jak zamówić',
    count: 245,
    resultsFound: 8,
    clickThroughRate: 0.85,
    topResults: ['gamification-levels', 'gamification-points'],
    lastSearched: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    query: 'płatności',
    count: 198,
    resultsFound: 12,
    clickThroughRate: 0.72,
    topResults: ['gamification-levels'],
    lastSearched: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
  },
  {
    query: 'dostępność',
    count: 156,
    resultsFound: 5,
    clickThroughRate: 0.91,
    topResults: ['gamification-points'],
    lastSearched: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
  },
  {
    query: 'punkty',
    count: 142,
    resultsFound: 7,
    clickThroughRate: 0.88,
    topResults: ['gamification-points', 'gamification-levels'],
    lastSearched: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
  },
  {
    query: 'poziomy',
    count: 128,
    resultsFound: 4,
    clickThroughRate: 0.79,
    topResults: ['gamification-levels'],
    lastSearched: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
  },
  {
    query: 'odznaki',
    count: 98,
    resultsFound: 6,
    clickThroughRate: 0.83,
    topResults: ['gamification-points'],
    lastSearched: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
  },
  {
    query: 'matching',
    count: 76,
    resultsFound: 3,
    clickThroughRate: 0.45,
    topResults: ['gamification-levels'],
    lastSearched: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString()
  },
  {
    query: 'pricing',
    count: 54,
    resultsFound: 2,
    clickThroughRate: 0.38,
    topResults: [],
    lastSearched: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
  }
];

// Mock user engagement metrics
export const mockUserEngagementMetrics: UserEngagementMetrics = {
  totalUsers: 1247,
  activeUsers: 423,
  helpCenterVisits: 3892,
  avgSessionDuration: 245, // seconds
  searchUsage: 1167,
  articleClickRate: 0.68
};

// Mock documentation health metrics
export const mockDocHealthMetrics: DocumentationHealthMetrics = {
  totalArticles: mockArticles.length,
  publishedArticles: mockArticles.filter(a => a.status === 'published').length,
  draftArticles: mockArticles.filter(a => a.status === 'draft').length,
  reviewArticles: mockArticles.filter(a => a.status === 'review').length,
  archivedArticles: mockArticles.filter(a => a.status === 'archived').length,
  articlesWithLowHelpfulness: mockArticles.filter(a => {
    const total = a.helpfulVotes + a.unhelpfulVotes;
    return total > 10 && (a.helpfulVotes / total) < 0.5;
  }).length,
  articlesNeedingUpdate: mockArticles.filter(a => {
    const daysSinceUpdate = (Date.now() - new Date(a.updatedAt).getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceUpdate > 90;
  }).length,
  sensitiveArticles: mockArticles.filter(a => a.hasSensitiveContent).length,
  avgArticleAge: mockArticles.reduce((sum, a) => {
    const days = (Date.now() - new Date(a.createdAt).getTime()) / (1000 * 60 * 60 * 24);
    return sum + days;
  }, 0) / mockArticles.length
};

// Mock top articles
export const mockTopArticles: TopArticle[] = mockArticles
  .map(article => {
    const metrics = mockArticleMetrics.find(m => m.articleId === article.id)!;
    return {
      articleId: article.id,
      title: article.title,
      views: metrics.views,
      helpfulRatio: metrics.helpfulRatio,
      category: article.category
    };
  })
  .sort((a, b) => b.views - a.views)
  .slice(0, 10);
