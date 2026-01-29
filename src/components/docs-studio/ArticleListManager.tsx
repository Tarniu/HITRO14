/**
 * Article List Manager - Admin interface for managing all documentation articles
 * Filtering, search, status management, bulk actions
 */

import { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  Edit, 
  Eye, 
  Trash2, 
  Filter,
  CheckCircle,
  Clock,
  AlertCircle,
  Archive,
  Shield,
  Users,
  User,
  Briefcase,
  BookOpen,
  BarChart3,
  History
} from 'lucide-react';
import { Article, ArticleStatus, VisibilityLevel, ArticleCategory } from '../../types/documentation';
import { mockArticles } from '../../data/mockDocumentation';

interface ArticleListManagerProps {
  onCreateNew: () => void;
  onEditArticle: (article: Article) => void;
  onPreviewArticle: (article: Article) => void;
  onDeleteArticle: (articleId: string) => void;
  onAnalytics?: () => void;
  onViewHistory?: (article: Article) => void;
}

export function ArticleListManager({ 
  onCreateNew, 
  onEditArticle, 
  onPreviewArticle,
  onDeleteArticle,
  onAnalytics,
  onViewHistory
}: ArticleListManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ArticleStatus | 'all'>('all');
  const [visibilityFilter, setVisibilityFilter] = useState<VisibilityLevel | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<ArticleCategory | 'all'>('all');
  const [sensitiveOnly, setSensitiveOnly] = useState(false);

  // Filtered articles
  const filteredArticles = useMemo(() => {
    let result = [...mockArticles];

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(article => 
        article.title.pl.toLowerCase().includes(query) ||
        article.title.en.toLowerCase().includes(query) ||
        article.keywords.some(kw => kw.toLowerCase().includes(query))
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(article => article.status === statusFilter);
    }

    // Visibility filter
    if (visibilityFilter !== 'all') {
      result = result.filter(article => article.visibility.includes(visibilityFilter));
    }

    // Category filter
    if (categoryFilter !== 'all') {
      result = result.filter(article => article.category === categoryFilter);
    }

    // Sensitive content filter
    if (sensitiveOnly) {
      result = result.filter(article => article.hasSensitiveContent);
    }

    return result;
  }, [searchQuery, statusFilter, visibilityFilter, categoryFilter, sensitiveOnly]);

  // Stats
  const stats = useMemo(() => {
    return {
      total: mockArticles.length,
      published: mockArticles.filter(a => a.status === 'published').length,
      draft: mockArticles.filter(a => a.status === 'draft').length,
      review: mockArticles.filter(a => a.status === 'review').length,
      sensitive: mockArticles.filter(a => a.hasSensitiveContent).length
    };
  }, []);

  // Status badge
  const getStatusBadge = (status: ArticleStatus) => {
    switch (status) {
      case 'published':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
            <CheckCircle className="w-3 h-3" />
            Published
          </span>
        );
      case 'draft':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-medium">
            <Edit className="w-3 h-3" />
            Draft
          </span>
        );
      case 'review':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-medium">
            <Clock className="w-3 h-3" />
            Review
          </span>
        );
      case 'archived':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium">
            <Archive className="w-3 h-3" />
            Archived
          </span>
        );
    }
  };

  // Visibility icon
  const getVisibilityIcon = (visibility: VisibilityLevel[]) => {
    if (visibility.includes('public')) {
      return <Users className="w-4 h-4 text-blue-600" title="Public" />;
    }
    if (visibility.includes('client')) {
      return <Briefcase className="w-4 h-4 text-purple-600" title="Client" />;
    }
    if (visibility.includes('talent')) {
      return <User className="w-4 h-4 text-green-600" title="Talent" />;
    }
    if (visibility.includes('admin')) {
      return <Shield className="w-4 h-4 text-red-600" title="Admin Only" />;
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-gray-900 mb-1">Documentation Studio</h2>
          <p className="text-sm text-gray-600">
            Manage all help center articles with role-based visibility
          </p>
        </div>
        <div className="flex items-center gap-3">
          {onAnalytics && (
            <button
              onClick={onAnalytics}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <BarChart3 className="w-5 h-5" />
              View Analytics
            </button>
          )}
          <button
            onClick={onCreateNew}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Article
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="w-4 h-4 text-gray-600" />
            <span className="text-sm text-gray-600">Total</span>
          </div>
          <p className="text-2xl text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-sm text-green-800">Published</span>
          </div>
          <p className="text-2xl text-green-900">{stats.published}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-1">
            <Edit className="w-4 h-4 text-gray-600" />
            <span className="text-sm text-gray-600">Drafts</span>
          </div>
          <p className="text-2xl text-gray-900">{stats.draft}</p>
        </div>
        <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-yellow-600" />
            <span className="text-sm text-yellow-800">In Review</span>
          </div>
          <p className="text-2xl text-yellow-900">{stats.review}</p>
        </div>
        <div className="bg-red-50 rounded-lg p-4 border border-red-200">
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-4 h-4 text-red-600" />
            <span className="text-sm text-red-800">Sensitive</span>
          </div>
          <p className="text-2xl text-red-900">{stats.sensitive}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center gap-4 mb-4">
          <Filter className="w-5 h-5 text-gray-400" />
          <span className="text-sm text-gray-700 font-medium">Filters</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ArticleStatus | 'all')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="review">In Review</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Visibility Filter */}
          <div>
            <select
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value as VisibilityLevel | 'all')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Roles</option>
              <option value="public">Public</option>
              <option value="client">Client</option>
              <option value="talent">Talent</option>
              <option value="admin">Admin Only</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
          {/* Category Filter */}
          <div className="md:col-span-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as ArticleCategory | 'all')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Categories</option>
              <option value="getting-started">Getting Started</option>
              <option value="ordering">Ordering</option>
              <option value="scheduling">Scheduling</option>
              <option value="payments">Payments</option>
              <option value="offers">Offers</option>
              <option value="tasks">Tasks</option>
              <option value="rules">Rules</option>
              <option value="system">System</option>
              <option value="faq">FAQ</option>
            </select>
          </div>

          {/* Sensitive Content Toggle */}
          <div className="md:col-span-2">
            <label className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={sensitiveOnly}
                onChange={(e) => setSensitiveOnly(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <Shield className="w-4 h-4 text-red-600" />
              <span className="text-sm text-gray-700">Sensitive content only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <p className="text-sm text-gray-600">
            Showing {filteredArticles.length} of {mockArticles.length} articles
          </p>
        </div>

        <div className="divide-y divide-gray-200">
          {filteredArticles.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No articles found</p>
              <p className="text-sm text-gray-500 mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            filteredArticles.map((article) => (
              <div
                key={article.id}
                className="px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      {getVisibilityIcon(article.visibility)}
                      <h3 className="text-lg text-gray-900 font-medium truncate">
                        {article.title.en}
                      </h3>
                      {article.hasSensitiveContent && (
                        <Shield className="w-4 h-4 text-red-600" title="Contains sensitive content" />
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                      <span className="capitalize">{article.category.replace('-', ' ')}</span>
                      <span>•</span>
                      <span>{article.readingTimeMinutes} min read</span>
                      <span>•</span>
                      <span>
                        {article.viewCount} views • {article.helpfulVotes} helpful
                      </span>
                      <span>•</span>
                      <span>
                        Updated {new Date(article.updatedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {getStatusBadge(article.status)}
                      {article.visibility.map((v) => (
                        <span
                          key={v}
                          className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs capitalize"
                        >
                          {v}
                        </span>
                      ))}
                      {article.sensitiveTopics.length > 0 && (
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs">
                          {article.sensitiveTopics.length} sensitive topic{article.sensitiveTopics.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onPreviewArticle(article)}
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Preview"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => onEditArticle(article)}
                      className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete article "${article.title.en}"?`)) {
                          onDeleteArticle(article.id);
                        }
                      }}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    {onViewHistory && (
                      <button
                        onClick={() => onViewHistory(article)}
                        className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                        title="View History"
                      >
                        <History className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}