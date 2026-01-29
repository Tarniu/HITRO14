/**
 * Help Center - Main container with routing and access control
 * Manages navigation between home and article views
 */

import { useState } from 'react';
import { UserRole } from '../../types/documentation';
import { mockArticles } from '../../data/mockDocumentation';
import { canUserSeeContent } from '../../types/documentation';
import { HelpCenterHome } from './HelpCenterHome';
import { ArticleView } from './ArticleView';
import { toast } from 'sonner';

interface HelpCenterProps {
  userRole: UserRole;
}

export function HelpCenter({ userRole }: HelpCenterProps) {
  const [currentArticleId, setCurrentArticleId] = useState<string | null>(null);

  const handleArticleClick = (articleId: string) => {
    const article = mockArticles.find(a => a.id === articleId);
    
    if (!article) {
      toast.error('Article not found');
      return;
    }

    // Access control check
    if (!canUserSeeContent(userRole, article.visibility)) {
      toast.error('You don\'t have access to this article');
      return;
    }

    setCurrentArticleId(articleId);
  };

  const handleBack = () => {
    setCurrentArticleId(null);
  };

  const handleFeedback = (articleId: string, helpful: boolean) => {
    // TODO: Send to analytics backend
    console.log(`Feedback for ${articleId}: ${helpful ? 'helpful' : 'not helpful'}`);
    toast.success(helpful ? 'Thanks for your feedback!' : 'Thanks, we\'ll improve this article');
  };

  // Get current article
  const currentArticle = currentArticleId 
    ? mockArticles.find(a => a.id === currentArticleId)
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {currentArticle ? (
        <ArticleView
          article={currentArticle}
          userRole={userRole}
          onBack={handleBack}
          onArticleClick={handleArticleClick}
          onFeedback={handleFeedback}
        />
      ) : (
        <HelpCenterHome
          userRole={userRole}
          onArticleClick={handleArticleClick}
        />
      )}
    </div>
  );
}
