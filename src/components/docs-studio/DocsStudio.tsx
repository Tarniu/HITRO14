/**
 * Docs Studio - Main documentation CMS interface
 * Combines list, editor, scanner, and publishing workflow
 */

import { useState } from 'react';
import { Article } from '../../types/documentation';
import { ArticleListManager } from './ArticleListManager';
import { ArticleEditor } from './ArticleEditor';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { VersionHistory } from './VersionHistory';
import { toast } from 'sonner';
import { BarChart3, FileText } from 'lucide-react';

interface DocsStudioProps {
  currentUserId: string;
}

export function DocsStudio({ currentUserId }: DocsStudioProps) {
  const [view, setView] = useState<'list' | 'edit' | 'create' | 'analytics' | 'history'>('list');
  const [selectedArticle, setSelectedArticle] = useState<Article | undefined>(undefined);

  const handleCreateNew = () => {
    setSelectedArticle(undefined);
    setView('create');
  };

  const handleEditArticle = (article: Article) => {
    setSelectedArticle(article);
    setView('edit');
  };

  const handlePreviewArticle = (article: Article) => {
    // Open in new tab or modal
    window.open(`/help?article=${article.id}`, '_blank');
  };

  const handleDeleteArticle = (articleId: string) => {
    // TODO: Implement delete
    toast.success('Article deleted (mock)');
  };

  const handleSaveArticle = (article: Article) => {
    // TODO: Implement save to backend
    console.log('Saving article:', article);
    toast.success(article.id ? 'Article updated!' : 'Article created!');
    setView('list');
  };

  const handleCancel = () => {
    setView('list');
    setSelectedArticle(undefined);
  };

  const handleAnalytics = () => {
    setView('analytics');
  };

  const handleHistory = (article: Article) => {
    setSelectedArticle(article);
    setView('history');
  };

  const handleRollback = (versionId: string) => {
    // TODO: Implement rollback to backend
    console.log('Rolling back to version:', versionId);
    toast.success('Article rolled back to previous version');
  };

  return (
    <div className="space-y-6">
      {view === 'list' && (
        <ArticleListManager
          onCreateNew={handleCreateNew}
          onEditArticle={handleEditArticle}
          onPreviewArticle={handlePreviewArticle}
          onDeleteArticle={handleDeleteArticle}
          onAnalytics={handleAnalytics}
          onViewHistory={handleHistory}
        />
      )}

      {(view === 'edit' || view === 'create') && (
        <ArticleEditor
          article={selectedArticle}
          onSave={handleSaveArticle}
          onCancel={handleCancel}
        />
      )}

      {view === 'analytics' && (
        <AnalyticsDashboard
          onBack={() => setView('list')}
        />
      )}

      {view === 'history' && selectedArticle && (
        <VersionHistory
          article={selectedArticle}
          onBack={() => setView('list')}
          onRollback={handleRollback}
        />
      )}
    </div>
  );
}