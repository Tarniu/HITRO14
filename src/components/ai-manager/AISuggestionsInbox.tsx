/**
 * AISuggestionsInbox
 * Full AI suggestions management console for PM/Admin
 */

import { useState, useMemo } from 'react';
import { 
  Lightbulb, 
  AlertTriangle, 
  TrendingUp, 
  Filter,
  Search,
  ChevronDown,
  BarChart3,
  Clock,
  Check,
  X,
  Loader2,
  Sparkles
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';
import { SuggestionCard } from './SuggestionCard';
import type { AISuggestion, SuggestionType, SuggestionStatus } from '../../types/sop-brain';

interface AISuggestionsInboxProps {
  suggestions: AISuggestion[];
  isLoading?: boolean;
  onApprove?: (id: string, notes?: string) => void;
  onReject?: (id: string, reason: string) => void;
  onEdit?: (id: string) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  className?: string;
}

const TYPE_FILTERS: { value: SuggestionType | 'all'; label: string; icon: React.ElementType }[] = [
  { value: 'all', label: 'Wszystkie', icon: Sparkles },
  { value: 'next_step', label: 'Następne kroki', icon: Lightbulb },
  { value: 'risk_flag', label: 'Ryzyka', icon: AlertTriangle },
  { value: 'optimization', label: 'Optymalizacje', icon: TrendingUp },
  { value: 'inferred_sop_update', label: 'Aktualizacje SOP', icon: Lightbulb },
  { value: 'blocker_resolution', label: 'Blokady', icon: AlertTriangle },
];

const STATUS_FILTERS: { value: SuggestionStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Wszystkie' },
  { value: 'pending', label: 'Oczekujące' },
  { value: 'approved', label: 'Zatwierdzone' },
  { value: 'rejected', label: 'Odrzucone' },
  { value: 'applied', label: 'Zastosowane' },
];

export function AISuggestionsInbox({
  suggestions,
  isLoading = false,
  onApprove,
  onReject,
  onEdit,
  onLoadMore,
  hasMore = false,
  className,
}: AISuggestionsInboxProps) {
  const [selectedType, setSelectedType] = useState<SuggestionType | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<SuggestionStatus | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'impact' | 'confidence'>('date');
  const [showFilters, setShowFilters] = useState(false);

  // Calculate stats
  const stats = useMemo(() => {
    const pending = suggestions.filter(s => s.status === 'pending').length;
    const approved = suggestions.filter(s => s.status === 'approved').length;
    const rejected = suggestions.filter(s => s.status === 'rejected').length;
    const risks = suggestions.filter(s => s.type === 'risk_flag' && s.status === 'pending').length;
    const avgConfidence = suggestions.length > 0
      ? Math.round(suggestions.reduce((sum, s) => sum + s.confidenceScore, 0) / suggestions.length)
      : 0;
    
    return { pending, approved, rejected, risks, avgConfidence };
  }, [suggestions]);

  // Filter and sort
  const filteredSuggestions = useMemo(() => {
    let result = suggestions;

    // Type filter
    if (selectedType !== 'all') {
      result = result.filter(s => s.type === selectedType);
    }

    // Status filter
    if (selectedStatus !== 'all') {
      result = result.filter(s => s.status === selectedStatus);
    }

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(s => 
        s.title.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query)
      );
    }

    // Sort
    result = [...result].sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'impact') {
        return b.impactScore - a.impactScore;
      }
      if (sortBy === 'confidence') {
        return b.confidenceScore - a.confidenceScore;
      }
      return 0;
    });

    return result;
  }, [suggestions, selectedType, selectedStatus, searchQuery, sortBy]);

  return (
    <div className={cn('', className)}>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">AI Manager</h1>
            <p className="text-gray-600">Sugestie i rekomendacje systemu AI</p>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-purple-500" />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-yellow-600 mb-1">
              <Clock className="h-4 w-4" />
              <span className="text-2xl font-bold">{stats.pending}</span>
            </div>
            <p className="text-xs text-gray-500">Oczekujące</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-green-600 mb-1">
              <Check className="h-4 w-4" />
              <span className="text-2xl font-bold">{stats.approved}</span>
            </div>
            <p className="text-xs text-gray-500">Zatwierdzone</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-red-600 mb-1">
              <X className="h-4 w-4" />
              <span className="text-2xl font-bold">{stats.rejected}</span>
            </div>
            <p className="text-xs text-gray-500">Odrzucone</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-red-600 mb-1">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-2xl font-bold">{stats.risks}</span>
            </div>
            <p className="text-xs text-gray-500">Ryzyka</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-blue-600 mb-1">
              <BarChart3 className="h-4 w-4" />
              <span className="text-2xl font-bold">{stats.avgConfidence}%</span>
            </div>
            <p className="text-xs text-gray-500">Śr. pewność</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Szukaj sugestii..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm"
            />
          </div>

          {/* Type quick filters */}
          <div className="flex gap-1">
            {TYPE_FILTERS.slice(0, 4).map(filter => {
              const Icon = filter.icon;
              return (
                <button
                  key={filter.value}
                  onClick={() => setSelectedType(filter.value)}
                  className={cn(
                    'flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors',
                    selectedType === filter.value
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{filter.label}</span>
                </button>
              );
            })}
          </div>

          {/* More filters button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4 mr-2" />
            Więcej
            <ChevronDown className={cn(
              'h-4 w-4 ml-2 transition-transform',
              showFilters && 'rotate-180'
            )} />
          </Button>
        </div>

        {/* Extended filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Status */}
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">
                Status
              </label>
              <div className="flex flex-wrap gap-1">
                {STATUS_FILTERS.map(filter => (
                  <button
                    key={filter.value}
                    onClick={() => setSelectedStatus(filter.value)}
                    className={cn(
                      'px-3 py-1.5 text-sm rounded-lg transition-colors',
                      selectedStatus === filter.value
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    )}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort */}
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">
                Sortuj według
              </label>
              <div className="flex gap-1">
                {[
                  { value: 'date', label: 'Data' },
                  { value: 'impact', label: 'Wpływ' },
                  { value: 'confidence', label: 'Pewność' },
                ].map(option => (
                  <button
                    key={option.value}
                    onClick={() => setSortBy(option.value as typeof sortBy)}
                    className={cn(
                      'px-3 py-1.5 text-sm rounded-lg transition-colors',
                      sortBy === option.value
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* All types */}
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">
                Typ
              </label>
              <div className="flex flex-wrap gap-1">
                {TYPE_FILTERS.map(filter => (
                  <button
                    key={filter.value}
                    onClick={() => setSelectedType(filter.value)}
                    className={cn(
                      'px-2 py-1 text-xs rounded transition-colors',
                      selectedType === filter.value
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    )}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">
          {filteredSuggestions.length} sugestii
        </p>
      </div>

      {/* Suggestions list */}
      {isLoading && suggestions.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      ) : filteredSuggestions.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Sparkles className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Brak sugestii do wyświetlenia</p>
          {(selectedType !== 'all' || selectedStatus !== 'all' || searchQuery) && (
            <Button
              variant="link"
              className="mt-2"
              onClick={() => {
                setSelectedType('all');
                setSelectedStatus('all');
                setSearchQuery('');
              }}
            >
              Wyczyść filtry
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Risk flags first */}
          {filteredSuggestions.some(s => s.type === 'risk_flag' && s.status === 'pending') && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-red-600 uppercase tracking-wide mb-3 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Wymagają uwagi
              </h3>
              <div className="space-y-4">
                {filteredSuggestions
                  .filter(s => s.type === 'risk_flag' && s.status === 'pending')
                  .map(suggestion => (
                    <SuggestionCard
                      key={suggestion.id}
                      suggestion={suggestion}
                      onApprove={onApprove ? (notes) => onApprove(suggestion.id, notes) : undefined}
                      onReject={onReject ? (reason) => onReject(suggestion.id, reason) : undefined}
                      onEdit={onEdit ? () => onEdit(suggestion.id) : undefined}
                    />
                  ))}
              </div>
            </div>
          )}

          {/* Other suggestions */}
          <div className="space-y-4">
            {filteredSuggestions
              .filter(s => !(s.type === 'risk_flag' && s.status === 'pending'))
              .map(suggestion => (
                <SuggestionCard
                  key={suggestion.id}
                  suggestion={suggestion}
                  onApprove={onApprove ? (notes) => onApprove(suggestion.id, notes) : undefined}
                  onReject={onReject ? (reason) => onReject(suggestion.id, reason) : undefined}
                  onEdit={onEdit ? () => onEdit(suggestion.id) : undefined}
                />
              ))}
          </div>
        </div>
      )}

      {/* Load more */}
      {hasMore && onLoadMore && (
        <div className="text-center py-6">
          <Button
            variant="outline"
            onClick={onLoadMore}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : null}
            Załaduj więcej
          </Button>
        </div>
      )}
    </div>
  );
}

export default AISuggestionsInbox;
