/**
 * SMART SUGGESTION CARD
 * 
 * Wyświetla kontekstową propozycję upsell/cross-sell/down-sell
 * Zgodnie z zasadami: max 2 na ekran, zawsze z powodem, opcja dismiss
 */

import { useState } from 'react';
import { 
  TrendingUp, 
  Plus, 
  TrendingDown, 
  X, 
  Clock, 
  DollarSign,
  Info,
  CheckCircle,
  ArrowRight
} from 'lucide-react';
import { SuggestionOffer, SuggestionType } from '../../services/smartSuggestionsEngine';

type SmartSuggestionCardProps = {
  suggestion: SuggestionOffer;
  onAccept: (suggestionId: string) => void;
  onDismiss: (suggestionId: string, reason?: string) => void;
  onSnooze: (suggestionId: string, until: string) => void;
  language?: 'pl' | 'en';
};

export function SmartSuggestionCard({
  suggestion,
  onAccept,
  onDismiss,
  onSnooze,
  language = 'pl'
}: SmartSuggestionCardProps) {
  const [showDismissOptions, setShowDismissOptions] = useState(false);

  const typeConfig: Record<SuggestionType, {
    icon: any;
    iconColor: string;
    bgGradient: string;
    borderColor: string;
    badge: string;
  }> = {
    upsell: {
      icon: TrendingUp,
      iconColor: 'text-indigo-600',
      bgGradient: 'from-indigo-50 to-purple-50',
      borderColor: 'border-indigo-200',
      badge: language === 'pl' ? 'Ulepsz projekt' : 'Upgrade'
    },
    cross_sell: {
      icon: Plus,
      iconColor: 'text-green-600',
      bgGradient: 'from-green-50 to-emerald-50',
      borderColor: 'border-green-200',
      badge: language === 'pl' ? 'Dodaj usługę' : 'Add service'
    },
    down_sell: {
      icon: TrendingDown,
      iconColor: 'text-amber-600',
      bgGradient: 'from-amber-50 to-orange-50',
      borderColor: 'border-amber-200',
      badge: language === 'pl' ? 'Alternatywa' : 'Alternative'
    }
  };

  const config = typeConfig[suggestion.type];
  const Icon = config.icon;

  const handleDismiss = (reason?: string) => {
    onDismiss(suggestion.id, reason);
    setShowDismissOptions(false);
  };

  const handleSnooze = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    onSnooze(suggestion.id, tomorrow.toISOString());
    setShowDismissOptions(false);
  };

  return (
    <div className={`bg-gradient-to-br ${config.bgGradient} border-2 ${config.borderColor} rounded-xl p-6 relative`}>
      {/* Close button */}
      <button
        onClick={() => setShowDismissOptions(!showDismissOptions)}
        className="absolute top-4 right-4 p-1.5 hover:bg-white/50 rounded-lg transition-colors"
      >
        <X className="w-4 h-4 text-gray-500" />
      </button>

      {/* Dismiss Options Dropdown */}
      {showDismissOptions && (
        <div className="absolute top-12 right-0 bg-white border border-gray-200 rounded-lg shadow-lg p-2 z-10 w-[200px] max-w-[calc(100vw-2rem)]">
          <button
            onClick={() => handleDismiss('not_interested')}
            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
          >
            {language === 'pl' ? 'Nie interesuje mnie' : 'Not interested'}
          </button>
          <button
            onClick={handleSnooze}
            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
          >
            {language === 'pl' ? 'Przypomnij jutro' : 'Remind tomorrow'}
          </button>
          <button
            onClick={() => handleDismiss('already_have')}
            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
          >
            {language === 'pl' ? 'Już mam / robię' : 'Already have / doing'}
          </button>
          <button
            onClick={() => handleDismiss('hide_forever')}
            className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded border-t border-gray-200 mt-1 pt-2"
          >
            {language === 'pl' ? 'Nie pokazuj ponownie' : 'Never show again'}
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start gap-4 mb-4">
        <div className={`w-12 h-12 rounded-xl bg-white flex items-center justify-center flex-shrink-0 shadow-sm`}>
          <Icon className={`w-6 h-6 ${config.iconColor}`} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 bg-white/60 rounded-full text-xs font-medium text-gray-700 mb-2">
            {config.badge}
          </div>
          <h3 className="text-lg text-gray-900 mb-1">
            {suggestion.title}
          </h3>
          <p className="text-sm text-gray-700">
            {suggestion.description}
          </p>
        </div>
      </div>

      {/* Reason - "Dlaczego to teraz widzisz?" */}
      <div className="bg-white/50 rounded-lg p-3 mb-4">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs text-gray-600 mb-0.5">
              {language === 'pl' ? 'Dlaczego to widzisz:' : 'Why you see this:'}
            </p>
            <p className="text-sm text-gray-800">
              {suggestion.reason}
            </p>
          </div>
        </div>
      </div>

      {/* Benefit */}
      <div className="flex items-center gap-2 mb-4">
        <CheckCircle className="w-5 h-5 text-green-600" />
        <p className="text-sm font-medium text-green-800">
          {suggestion.benefit}
        </p>
      </div>

      {/* Price & Timeline */}
      <div className="flex items-center gap-4 mb-5 text-sm text-gray-700">
        {suggestion.price !== undefined && (
          <div className="flex items-center gap-1.5">
            <DollarSign className="w-4 h-4" />
            <span className={suggestion.price < 0 ? 'text-green-700 font-medium' : 'font-medium'}>
              {suggestion.priceLabel || `${suggestion.price} PLN`}
            </span>
          </div>
        )}
        {suggestion.timeline && (
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span>{suggestion.timeline}</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={() => onAccept(suggestion.id)}
          className={`flex-1 px-5 py-2.5 bg-gradient-to-r ${
            suggestion.type === 'upsell' 
              ? 'from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700' 
              : suggestion.type === 'cross_sell'
              ? 'from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
              : 'from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700'
          } text-white rounded-lg transition-all font-medium flex items-center justify-center gap-2`}
        >
          {suggestion.ctaLabel}
          <ArrowRight className="w-4 h-4" />
        </button>
        
        <button
          onClick={() => handleDismiss('not_now')}
          className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
        >
          {language === 'pl' ? 'Nie teraz' : 'Not now'}
        </button>
      </div>
    </div>
  );
}

// ============================================
// SUGGESTION LIST CONTAINER
// Max 2 suggestions, elegant layout
// ============================================

type SmartSuggestionsListProps = {
  suggestions: SuggestionOffer[];
  onAccept: (suggestionId: string) => void;
  onDismiss: (suggestionId: string, reason?: string) => void;
  onSnooze: (suggestionId: string, until: string) => void;
  language?: 'pl' | 'en';
};

export function SmartSuggestionsList({
  suggestions,
  onAccept,
  onDismiss,
  onSnooze,
  language = 'pl'
}: SmartSuggestionsListProps) {
  // Ensure max 2 suggestions
  const displaySuggestions = suggestions.slice(0, 2);

  if (displaySuggestions.length === 0) return null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <div className="w-1 h-6 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full" />
        <h3 className="text-lg text-gray-900">
          {language === 'pl' ? 'Rekomendacje dla Ciebie' : 'Recommendations for you'}
        </h3>
      </div>

      {/* Suggestions */}
      <div className="grid gap-4">
        {displaySuggestions.map(suggestion => (
          <SmartSuggestionCard
            key={suggestion.id}
            suggestion={suggestion}
            onAccept={onAccept}
            onDismiss={onDismiss}
            onSnooze={onSnooze}
            language={language}
          />
        ))}
      </div>

      {/* Info footer */}
      <p className="text-xs text-gray-500 text-center">
        {language === 'pl' 
          ? 'Pokazujemy tylko propozycje, które realnie pomogą Twojemu projektowi.'
          : 'We only show suggestions that genuinely help your project.'}
      </p>
    </div>
  );
}
