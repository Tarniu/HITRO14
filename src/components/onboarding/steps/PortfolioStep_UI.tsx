/**
 * HITRO v1.0.0 "Concierge" — Portfolio Step UI Components
 * Apple-like InstantPreviewCard, BestWorksSection, CaseStudyDrawer
 */

import { useState } from 'react';
import { ExternalLink, Pin, Edit2, Trash2, ChevronDown, ChevronUp, Star, Sparkles, CheckCircle2, AlertCircle, XCircle, Youtube, Film, HardDrive, Award, Instagram, Globe } from 'lucide-react';
import { PortfolioLink, CATEGORIES, SUPPORTED_PLATFORMS } from '../../../utils/portfolioHelpers';

interface InstantPreviewCardProps {
  link: PortfolioLink;
  language: 'pl' | 'en';
  pinnedCount: number;
  onTogglePin: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onCategoryToggle: (categoryId: string) => void;
  onRoleChange: (role: string) => void;
  onCaseStudyUpdate: (caseStudy: { problem?: string; solution?: string; result?: string }) => void;
  availableRoles: Array<{ roleId: string; label: string }>;
}

export function InstantPreviewCard({
  link,
  language,
  pinnedCount,
  onTogglePin,
  onEdit,
  onRemove,
  onCategoryToggle,
  onRoleChange,
  onCaseStudyUpdate,
  availableRoles,
}: InstantPreviewCardProps) {
  const [showCaseStudy, setShowCaseStudy] = useState(false);

  const canPin = !link.isPinned && pinnedCount >= 3;
  const selectedCategories = link.categories || [];

  return (
    <div className={`bg-white rounded-xl border-2 transition-all ${
      link.isPinned 
        ? 'border-yellow-400 shadow-lg shadow-yellow-100' 
        : 'border-gray-200 hover:border-gray-300'
    }`}>
      {/* Thumbnail */}
      <div className="relative aspect-video rounded-t-xl overflow-hidden bg-gray-100">
        {link.thumbnail ? (
          <img
            src={link.thumbnail}
            alt={link.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://placehold.co/640x360/6B7280/ffffff?text=No+Preview';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Film className="w-16 h-16 text-gray-300" />
          </div>
        )}
        
        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          {link.status === 'verified' && (
            <div className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-lg">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {language === 'pl' ? 'Zweryfikowany' : 'Verified'}
            </div>
          )}
          {link.status === 'broken' && (
            <div className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-lg">
              <XCircle className="w-3.5 h-3.5" />
              {language === 'pl' ? 'Błąd linku' : 'Broken'}
            </div>
          )}
          {link.status === 'needs_review' && (
            <div className="bg-amber-500 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-lg">
              <AlertCircle className="w-3.5 h-3.5" />
              {language === 'pl' ? 'Do sprawdzenia' : 'Needs Review'}
            </div>
          )}
        </div>

        {/* Pin Badge */}
        {link.isPinned && (
          <div className="absolute top-3 right-3 bg-yellow-400 text-gray-900 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-lg">
            <Star className="w-3.5 h-3.5 fill-current" />
            {language === 'pl' ? 'BEST' : 'BEST'}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 mb-1 truncate">
          {link.title || (language === 'pl' ? 'Bez tytułu' : 'Untitled')}
        </h3>

        {/* URL */}
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-600 hover:underline flex items-center gap-1.5 mb-4 truncate"
        >
          <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
          {link.url}
        </a>

        {/* Role Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {language === 'pl' ? 'Twoja rola w projekcie' : 'Your role in project'}
          </label>
          <select
            value={link.role || ''}
            onChange={(e) => onRoleChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">
              {language === 'pl' ? 'Wybierz rolę...' : 'Select role...'}
            </option>
            {availableRoles.map((role) => (
              <option key={role.roleId} value={role.roleId}>
                {role.label}
              </option>
            ))}
          </select>
        </div>

        {/* Category Chips */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {language === 'pl' ? 'Kategoria projektu' : 'Project category'}
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  onClick={() => onCategoryToggle(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span className="mr-1">{cat.emoji}</span>
                  {language === 'pl' ? cat.labelPL : cat.labelEN}
                </button>
              );
            })}
          </div>
        </div>

        {/* Case Study Toggle */}
        <button
          onClick={() => setShowCaseStudy(!showCaseStudy)}
          className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg text-sm font-medium text-purple-900 hover:from-purple-100 hover:to-blue-100 transition-all mb-4"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            {language === 'pl' ? 'Mini case study (opcjonalnie)' : 'Mini case study (optional)'}
          </span>
          {showCaseStudy ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {/* Case Study Drawer */}
        {showCaseStudy && (
          <CaseStudyDrawer
            link={link}
            language={language}
            onUpdate={onCaseStudyUpdate}
          />
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-4 border-t border-gray-200">
          <button
            onClick={onTogglePin}
            disabled={canPin}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
              link.isPinned
                ? 'bg-yellow-400 text-gray-900 hover:bg-yellow-500'
                : canPin
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            title={canPin ? (language === 'pl' ? 'Max 3 best works' : 'Max 3 best works') : ''}
          >
            <Pin className={`w-4 h-4 ${link.isPinned ? 'fill-current' : ''}`} />
            {link.isPinned
              ? (language === 'pl' ? 'Odpnij' : 'Unpin')
              : (language === 'pl' ? 'Przypnij' : 'Pin')}
          </button>
          
          <button
            onClick={onEdit}
            className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          
          <button
            onClick={onRemove}
            className="px-4 py-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface CaseStudyDrawerProps {
  link: PortfolioLink;
  language: 'pl' | 'en';
  onUpdate: (caseStudy: { problem?: string; solution?: string; result?: string }) => void;
}

function CaseStudyDrawer({ link, language, onUpdate }: CaseStudyDrawerProps) {
  const [problem, setProblem] = useState(link.caseStudy?.problem || '');
  const [solution, setSolution] = useState(link.caseStudy?.solution || '');
  const [result, setResult] = useState(link.caseStudy?.result || '');

  const handleSave = () => {
    onUpdate({ problem, solution, result });
  };

  return (
    <div className="space-y-3 mb-4 p-4 bg-white border border-purple-200 rounded-lg">
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          {language === 'pl' ? '🎯 Problem (1-2 zdania)' : '🎯 Problem (1-2 sentences)'}
        </label>
        <textarea
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
          placeholder={language === 'pl' ? 'Jaki był główny problem do rozwiązania?' : 'What was the main problem to solve?'}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          rows={2}
          onBlur={handleSave}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          {language === 'pl' ? '💡 Rozwiązanie (1-2 zdania)' : '💡 Solution (1-2 sentences)'}
        </label>
        <textarea
          value={solution}
          onChange={(e) => setSolution(e.target.value)}
          placeholder={language === 'pl' ? 'Jak to rozwiązałeś/aś?' : 'How did you solve it?'}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          rows={2}
          onBlur={handleSave}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          {language === 'pl' ? '✨ Wynik (opcjonalnie, KPI)' : '✨ Result (optional, KPI)'}
        </label>
        <textarea
          value={result}
          onChange={(e) => setResult(e.target.value)}
          placeholder={language === 'pl' ? 'Jaki był efekt? (np. +50% engagement)' : 'What was the outcome? (e.g. +50% engagement)'}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          rows={2}
          onBlur={handleSave}
        />
      </div>

      <p className="text-xs text-gray-500 italic">
        💡 {language === 'pl' 
          ? 'Case study jest opcjonalne, ale daje Ci przewagę w dopasowywaniu' 
          : 'Case study is optional, but gives you an edge in matching'}
      </p>
    </div>
  );
}

interface BestWorksSectionProps {
  pinnedLinks: PortfolioLink[];
  language: 'pl' | 'en';
}

export function BestWorksSection({ pinnedLinks, language }: BestWorksSectionProps) {
  if (pinnedLinks.length === 0) return null;

  return (
    <div className="bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-300 rounded-xl p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-600 fill-current" />
          {language === 'pl' ? 'Twoje najlepsze prace' : 'Your best works'}
          <span className="text-sm font-normal text-gray-600">({pinnedLinks.length}/3)</span>
        </h3>
      </div>

      <p className="text-sm text-gray-700 mb-4">
        {language === 'pl'
          ? 'Te prace będą widoczne jako pierwsze dla klientów przeglądających Twój profil.'
          : 'These works will be shown first to clients viewing your profile.'}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {pinnedLinks.map((link) => (
          <div key={link.id} className="bg-white rounded-lg overflow-hidden border border-yellow-400 shadow-sm">
            <div className="aspect-video bg-gray-100 relative">
              {link.thumbnail ? (
                <img
                  src={link.thumbnail}
                  alt={link.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Film className="w-8 h-8 text-gray-300" />
                </div>
              )}
              <div className="absolute top-2 right-2 bg-yellow-400 text-gray-900 px-2 py-1 rounded-full text-xs font-bold">
                <Star className="w-3 h-3 fill-current inline" />
              </div>
            </div>
            <div className="p-3">
              <p className="font-semibold text-sm text-gray-900 truncate">{link.title}</p>
              {link.role && (
                <p className="text-xs text-gray-600 mt-1">
                  {language === 'pl' ? 'Rola: ' : 'Role: '}
                  {link.role}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface SupportedPlatformsHintProps {
  language: 'pl' | 'en';
}

export function SupportedPlatformsHint({ language }: SupportedPlatformsHintProps) {
  const getPlatformIcon = (id: string) => {
    switch (id) {
      case 'youtube': return <Youtube className="w-5 h-5" />;
      case 'vimeo': return <Film className="w-5 h-5" />;
      case 'drive': return <HardDrive className="w-5 h-5" />;
      case 'behance': return <Award className="w-5 h-5" />;
      case 'instagram': return <Instagram className="w-5 h-5" />;
      default: return <Globe className="w-5 h-5" />;
    }
  };

  return (
    <div className="flex items-center gap-3 text-sm text-gray-600 mb-4">
      <span className="font-medium">
        {language === 'pl' ? 'Wspierane platformy:' : 'Supported platforms:'}
      </span>
      <div className="flex items-center gap-2">
        {SUPPORTED_PLATFORMS.slice(0, 5).map((platform) => (
          <div
            key={platform.id}
            className="flex items-center gap-1.5 px-2 py-1 bg-gray-100 rounded-md"
            style={{ color: platform.iconColor }}
            title={platform.name}
          >
            {getPlatformIcon(platform.id)}
          </div>
        ))}
        <span className="text-gray-500">
          {language === 'pl' ? '+ inne linki' : '+ other links'}
        </span>
      </div>
    </div>
  );
}

interface EmptyStateProps {
  language: 'pl' | 'en';
  onAddClick: () => void;
}

export function EmptyState({ language, onAddClick }: EmptyStateProps) {
  const exampleUrls = [
    'https://vimeo.com/123456789',
    'https://youtube.com/watch?v=example',
    'https://behance.net/gallery/example',
  ];

  return (
    <div className="text-center py-12 px-6">
      <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <Film className="w-10 h-10 text-blue-600" />
      </div>
      
      <h3 className="text-xl font-bold text-gray-900 mb-2">
        {language === 'pl' ? 'Dodaj 1 link i lecimy dalej' : 'Add 1 link and let\'s go'}
      </h3>
      
      <p className="text-gray-600 mb-6 max-w-md mx-auto">
        {language === 'pl'
          ? 'Wklej link — resztę zrobimy za Ciebie. Automatycznie pobierzemy miniaturę i tytuł.'
          : 'Paste a link — we\'ll do the rest. We\'ll automatically fetch the thumbnail and title.'}
      </p>

      <button
        onClick={onAddClick}
        className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg shadow-blue-200 mx-auto"
      >
        {language === 'pl' ? '✨ Wklej pierwszy link' : '✨ Paste first link'}
      </button>

      <div className="mt-8 pt-8 border-t border-gray-200">
        <p className="text-sm font-medium text-gray-700 mb-3">
          {language === 'pl' ? 'Przykładowe linki:' : 'Example links:'}
        </p>
        <div className="space-y-2">
          {exampleUrls.map((url, i) => (
            <div key={i} className="text-xs text-gray-500 font-mono bg-gray-50 px-3 py-2 rounded inline-block">
              {url}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface LoadingSkeletonProps {
  count?: number;
}

export function LoadingSkeleton({ count = 1 }: LoadingSkeletonProps) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
          <div className="aspect-video bg-gray-200 animate-pulse" />
          <div className="p-5 space-y-3">
            <div className="h-6 bg-gray-200 rounded w-3/4 animate-pulse" />
            <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse" />
            <div className="h-10 bg-gray-200 rounded animate-pulse" />
            <div className="flex gap-2">
              <div className="h-6 w-16 bg-gray-200 rounded-full animate-pulse" />
              <div className="h-6 w-20 bg-gray-200 rounded-full animate-pulse" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}