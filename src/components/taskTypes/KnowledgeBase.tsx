import { useState } from 'react';
import { KnowledgeCard } from '../../App';
import { BookOpen, Search, Tag, ExternalLink, CheckSquare, Calendar, User } from 'lucide-react';

type KnowledgeBaseProps = {
  cards: KnowledgeCard[];
  onCardClick?: (card: KnowledgeCard) => void;
  onCreateNew?: () => void;
  userRole: 'client' | 'talent' | 'admin';
};

export function KnowledgeBase({ cards, onCardClick, onCreateNew, userRole }: KnowledgeBaseProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Extract all unique tags
  const allTags = Array.from(
    new Set(cards.flatMap(card => card.tags || []))
  ).sort();

  // Filter cards
  const filteredCards = cards.filter(card => {
    // Search in title, summary, decision
    const matchesSearch = searchQuery === '' || 
      card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (card.decision?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

    // Filter by tags
    const matchesTags = selectedTags.length === 0 ||
      selectedTags.some(tag => card.tags?.includes(tag));

    return matchesSearch && matchesTags;
  });

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-indigo-600" />
          <h3 className="text-lg text-gray-900">Knowledge Base</h3>
        </div>
        {userRole === 'admin' && onCreateNew && (
          <button
            onClick={onCreateNew}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm"
          >
            Create Card
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search knowledge cards..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>

      {/* Tag Filter */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`
                flex items-center gap-1 px-3 py-1 rounded-full text-xs transition-colors
                ${selectedTags.includes(tag)
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }
              `}
            >
              <Tag className="w-3 h-3" />
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Cards Grid */}
      {filteredCards.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No knowledge cards found</p>
          {searchQuery && (
            <p className="text-sm text-gray-500 mt-1">
              Try adjusting your search or filters
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCards.map(card => (
            <div
              key={card.id}
              onClick={() => onCardClick?.(card)}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer"
            >
              {/* Type Badge */}
              {card.relatedTaskType && (
                <div className={`
                  inline-block px-2 py-1 rounded text-xs mb-2
                  ${card.relatedTaskType === 'PRODUCTION' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-purple-100 text-purple-700'
                  }
                `}>
                  {card.relatedTaskType}
                </div>
              )}

              {/* Title */}
              <h4 className="text-sm text-gray-900 mb-2 line-clamp-2">
                {card.title}
              </h4>

              {/* Summary */}
              <p className="text-xs text-gray-600 mb-3 line-clamp-3">
                {card.summary}
              </p>

              {/* Decision (if any) */}
              {card.decision && (
                <div className="mb-3 p-2 bg-green-50 rounded border border-green-200">
                  <p className="text-xs text-green-900 line-clamp-2">
                    <strong>Decision:</strong> {card.decision}
                  </p>
                </div>
              )}

              {/* Checklist count */}
              {card.checklist && card.checklist.length > 0 && (
                <div className="flex items-center gap-1 mb-2 text-xs text-gray-600">
                  <CheckSquare className="w-3 h-3" />
                  {card.checklist.length} checklist items
                </div>
              )}

              {/* Templates/Links */}
              {card.templatesLinks && card.templatesLinks.length > 0 && (
                <div className="flex items-center gap-1 mb-2 text-xs text-gray-600">
                  <ExternalLink className="w-3 h-3" />
                  {card.templatesLinks.length} templates/links
                </div>
              )}

              {/* Tags */}
              {card.tags && card.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {card.tags.slice(0, 3).map(tag => (
                    <span 
                      key={tag}
                      className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                  {card.tags.length > 3 && (
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">
                      +{card.tags.length - 3}
                    </span>
                  )}
                </div>
              )}

              {/* Meta */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  <span>{card.createdBy}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>{new Date(card.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
