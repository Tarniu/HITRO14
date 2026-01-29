/**
 * Mock version history data
 */

import { ArticleVersion } from '../types/version-history';
import { mockArticles } from './mockDocumentation';

// Generate version history for each article
export const mockVersionHistory: ArticleVersion[] = [];

// Helper to create versions
const createVersion = (
  articleId: string,
  versionNumber: number,
  daysAgo: number,
  changeType: ArticleVersion['changeType'],
  changeDescription: string,
  userId: string,
  userName: string
): ArticleVersion => {
  const article = mockArticles.find(a => a.id === articleId)!;
  const createdAt = new Date();
  createdAt.setDate(createdAt.getDate() - daysAgo);

  return {
    id: `${articleId}-v${versionNumber}`,
    articleId,
    versionNumber,
    createdAt: createdAt.toISOString(),
    createdBy: userId,
    createdByName: userName,
    changeType,
    changeDescription,
    snapshot: { ...article }
  };
};

// Generate versions for gamification-points article
mockVersionHistory.push(
  createVersion(
    'gamification-points',
    1,
    45,
    'created',
    'Initial article creation',
    'admin-1',
    'Anna Kowalska'
  ),
  createVersion(
    'gamification-points',
    2,
    30,
    'content-update',
    'Added more examples for point calculation',
    'admin-1',
    'Anna Kowalska'
  ),
  createVersion(
    'gamification-points',
    3,
    20,
    'metadata-update',
    'Updated keywords and category',
    'admin-2',
    'Piotr Nowak'
  ),
  createVersion(
    'gamification-points',
    4,
    15,
    'content-update',
    'Added sensitive content section about point multipliers',
    'admin-1',
    'Anna Kowalska'
  ),
  createVersion(
    'gamification-points',
    5,
    10,
    'status-change',
    'Published article after review',
    'admin-2',
    'Piotr Nowak'
  ),
  createVersion(
    'gamification-points',
    6,
    5,
    'content-update',
    'Fixed typos and improved clarity in TLDR section',
    'admin-1',
    'Anna Kowalska'
  )
);

// Generate versions for gamification-levels article
mockVersionHistory.push(
  createVersion(
    'gamification-levels',
    1,
    40,
    'created',
    'Initial article creation',
    'admin-2',
    'Piotr Nowak'
  ),
  createVersion(
    'gamification-levels',
    2,
    35,
    'content-update',
    'Added level progression table',
    'admin-2',
    'Piotr Nowak'
  ),
  createVersion(
    'gamification-levels',
    3,
    25,
    'content-update',
    'Added sensitive content about level calculation algorithm',
    'admin-1',
    'Anna Kowalska'
  ),
  createVersion(
    'gamification-levels',
    4,
    18,
    'status-change',
    'Published article',
    'admin-2',
    'Piotr Nowak'
  ),
  createVersion(
    'gamification-levels',
    5,
    12,
    'rollback',
    'Rolled back to v3 due to incorrect algorithm description',
    'admin-1',
    'Anna Kowalska'
  ),
  createVersion(
    'gamification-levels',
    6,
    8,
    'content-update',
    'Fixed algorithm description and re-published',
    'admin-1',
    'Anna Kowalska'
  ),
  createVersion(
    'gamification-levels',
    7,
    3,
    'metadata-update',
    'Updated related articles links',
    'admin-2',
    'Piotr Nowak'
  )
);

// Sort by date descending (newest first)
mockVersionHistory.sort((a, b) => 
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
);

// Helper function to get versions for a specific article
export const getVersionsForArticle = (articleId: string): ArticleVersion[] => {
  return mockVersionHistory
    .filter(v => v.articleId === articleId)
    .sort((a, b) => b.versionNumber - a.versionNumber);
};

// Helper function to get latest version
export const getLatestVersion = (articleId: string): ArticleVersion | undefined => {
  const versions = getVersionsForArticle(articleId);
  return versions[0];
};

// Helper function to get version by number
export const getVersionByNumber = (articleId: string, versionNumber: number): ArticleVersion | undefined => {
  return mockVersionHistory.find(v => v.articleId === articleId && v.versionNumber === versionNumber);
};
