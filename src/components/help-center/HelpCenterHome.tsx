/**
 * Help Center Home - Main entry point
 * Shows role-appropriate content, quick tiles, search, and what's new
 */

import { useState, useMemo } from 'react';
import { Search, BookOpen, TrendingUp, Sparkles, ChevronRight, ShoppingCart, CreditCard, Briefcase, Calendar, Settings, HelpCircle, ArrowLeft } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { UserRole, Article, QuickTile, ReleaseNote } from '../../types/documentation';
import { canUserSeeContent } from '../../types/documentation';
import { mockArticles, mockQuickTiles, mockReleaseNotes } from '../../data/mockDocumentation';

interface HelpCenterHomeProps {
  userRole: UserRole;
  onArticleClick: (articleId: string) => void;
}

// Icon mapping for quick tiles
const ICON_MAP: Record<string, React.ElementType> = {
  ShoppingCart,
  CreditCard,
  Briefcase,
  Calendar,
  Settings,
  HelpCircle
};

export function HelpCenterHome({ userRole, onArticleClick }: HelpCenterHomeProps) {
  const { language } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  // Filter articles by role
  const visibleArticles = useMemo(() => {
    return mockArticles.filter(article => 
      canUserSeeContent(userRole, article.visibility) &&
      article.status === 'published'
    );
  }, [userRole]);

  // Filter quick tiles by role
  const visibleQuickTiles = useMemo(() => {
    return mockQuickTiles.filter(tile => 
      canUserSeeContent(userRole, tile.visibility)
    ).sort((a, b) => a.order - b.order);
  }, [userRole]);

  // Filter release notes by role
  const visibleReleaseNotes = useMemo(() => {
    return mockReleaseNotes.filter(note => 
      canUserSeeContent(userRole, note.visibility)
    );
  }, [userRole]);

  // Top articles (most helpful)
  const topArticles = useMemo(() => {
    return [...visibleArticles]
      .sort((a, b) => {
        const ratioA = a.helpfulVotes / (a.helpfulVotes + a.unhelpfulVotes || 1);
        const ratioB = b.helpfulVotes / (b.helpfulVotes + b.unhelpfulVotes || 1);
        return ratioB - ratioA;
      })
      .slice(0, 5);
  }, [visibleArticles]);

  // Search results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    const query = searchQuery.toLowerCase();
    return visibleArticles.filter(article => {
      const titleMatch = article.title[language].toLowerCase().includes(query);
      const keywordsMatch = article.keywords.some(kw => kw.toLowerCase().includes(query));
      return titleMatch || keywordsMatch;
    }).slice(0, 5);
  }, [searchQuery, visibleArticles, language]);

  // Role-specific header
  const getRoleHeader = () => {
    switch (userRole) {
      case 'client':
        return {
          title: { pl: 'Centrum Pomocy dla Klientów', en: 'Client Help Center' },
          description: { pl: 'Wszystko o zamawianiu, płatnościach i zarządzaniu projektami', en: 'Everything about ordering, payments and managing projects' }
        };
      case 'talent':
        return {
          title: { pl: 'Centrum Pomocy dla Talentów', en: 'Talent Help Center' },
          description: { pl: 'Jak otrzymywać oferty, realizować projekty i budować reputację', en: 'How to receive offers, deliver projects and build reputation' }
        };
      case 'admin':
        return {
          title: { pl: 'Admin Help Center', en: 'Admin Help Center' },
          description: { pl: 'Pełna dokumentacja systemu, playbooki i wewnętrzne procedury', en: 'Full system documentation, playbooks and internal procedures' }
        };
    }
  };

  const header = getRoleHeader();

  return (
    <div className="min-h-screen bg-white">
      {/* Simple Header */}
      <div className="border-b border-gray-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-6">
          {/* Back to Dashboard Button */}
          <button
            onClick={() => {
              window.history.pushState({}, '', '/');
              window.dispatchEvent(new CustomEvent('navigate', { detail: { path: '/' } }));
            }}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">{language === 'pl' ? 'Powrót do panelu' : 'Back to Dashboard'}</span>
          </button>

          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-gray-700" />
                </div>
                <h1 className="text-2xl font-semibold text-gray-900">{header.title[language]}</h1>
              </div>
              <p className="text-sm text-gray-600">
                {header.description[language]}
              </p>
            </div>
          </div>

          {/* Simple Search Bar */}
          <div className="relative mt-6">
            <div className={`border border-gray-300 rounded-lg transition-all ${searchFocused ? 'border-gray-900 ring-2 ring-gray-100' : ''}`}>
              <div className="flex items-center gap-3 px-4 py-2.5">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={language === 'pl' ? 'Szukaj w dokumentacji...' : 'Search documentation...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                  className="flex-1 bg-transparent text-sm text-gray-900 placeholder-gray-500 outline-none"
                />
              </div>

              {/* Search Results Dropdown */}
              {searchQuery && searchResults.length > 0 && (
                <div className="border-t border-gray-200 bg-white">
                  {searchResults.map((article) => (
                    <button
                      key={article.id}
                      onClick={() => {
                        onArticleClick(article.id);
                        setSearchQuery('');
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-gray-50 transition-colors flex items-start gap-3 group"
                    >
                      <BookOpen className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 group-hover:text-gray-900 font-medium truncate">
                          {article.title[language]}
                        </p>
                        <p className="text-xs text-gray-500 capitalize">
                          {article.category.replace('-', ' ')}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    </button>
                  ))}
                </div>
              )}

              {/* No Results */}
              {searchQuery && searchResults.length === 0 && (
                <div className="border-t border-gray-200 px-4 py-3 text-center">
                  <p className="text-sm text-gray-500">
                    {language === 'pl' ? 'Nie znaleziono wyników' : 'No results found'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-6 py-8 space-y-10">
        {/* Quick Tiles */}
        {visibleQuickTiles.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {language === 'pl' ? 'Szybki dostęp' : 'Quick Access'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {visibleQuickTiles.map((tile) => {
                const Icon = ICON_MAP[tile.icon] || HelpCircle;
                return (
                  <button
                    key={tile.id}
                    onClick={() => onArticleClick(tile.targetArticleId)}
                    className="bg-gray-50 hover:bg-gray-100 rounded-lg p-4 border border-gray-200 transition-colors text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-white border border-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Icon className="w-4 h-4 text-gray-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">
                          {tile.title[language]}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* What's New */}
        {visibleReleaseNotes.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {language === 'pl' ? 'Co nowego' : "What's New"}
            </h2>
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              {visibleReleaseNotes.slice(0, 1).map((note) => (
                <div key={note.id}>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm font-semibold text-gray-900"> {note.version}</p>
                    <span className="text-xs text-gray-500">
                      {new Date(note.date).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {note.changes.map((change, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <div className={`px-1.5 py-0.5 rounded text-xs font-semibold ${
                          change.type === 'feature' ? 'bg-green-100 text-green-800' :
                          change.type === 'improvement' ? 'bg-blue-100 text-blue-800' :
                          change.type === 'fix' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {change.type.toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-900">{change.title[language]}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Top Articles */}
        {topArticles.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {language === 'pl' ? 'Najpopularniejsze' : 'Most Popular'}
            </h2>
            <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-200">
              {topArticles.map((article) => {
                return (
                  <button
                    key={article.id}
                    onClick={() => onArticleClick(article.id)}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 group-hover:text-gray-900 mb-1">
                          {article.title[language]}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span className="capitalize">{article.category.replace('-', ' ')}</span>
                          <span>•</span>
                          <span>{article.readingTimeMinutes} min</span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Browse by Category */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {language === 'pl' ? 'Przeglądaj kategorie' : 'Browse Categories'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Array.from(new Set(visibleArticles.map(a => a.category))).map((category) => {
              const categoryArticles = visibleArticles.filter(a => a.category === category);
              return (
                <div
                  key={category}
                  className="bg-gray-50 hover:bg-gray-100 rounded-lg p-3 border border-gray-200 transition-colors"
                >
                  <p className="text-sm font-medium text-gray-900 capitalize">
                    {category.replace('-', ' ')}
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {categoryArticles.length} {language === 'pl' ? 'artykułów' : 'articles'}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Need More Help */}
        <section className="bg-gray-50 rounded-lg p-6 text-center border border-gray-200">
          <h3 className="text-base font-semibold text-gray-900 mb-2">
            {language === 'pl' ? 'Potrzebujesz więcej pomocy?' : 'Need More Help?'}
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            {language === 'pl' 
              ? 'Nasz zespół wsparcia jest dostępny 24/7'
              : 'Our support team is available 24/7'}
          </p>
          <button className="px-5 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors">
            {language === 'pl' ? 'Skontaktuj się z supportem' : 'Contact Support'}
          </button>
        </section>
      </div>
    </div>
  );
}