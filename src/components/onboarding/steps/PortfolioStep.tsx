/**
 * HITRO v1.0.0 "Concierge" — Portfolio & Social Proof Step
 * Fast upload, Apple-like preview, priority matching unlock
 */

import { useState, useEffect } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { Plus, AlertCircle, WifiOff, Sparkles, TrendingUp } from 'lucide-react';
import { OnboardingData } from '../TalentOnboardingWizard';
import { toast } from 'sonner';
import {
  PortfolioLink,
  detectPlatform,
  isValidURL,
  fetchLinkMetadata,
  validatePortfolioLinks,
  isPriorityMatchingUnlocked,
  getPortfolioXPReward,
} from '../../../utils/portfolioHelpers';
import {
  InstantPreviewCard,
  BestWorksSection,
  SupportedPlatformsHint,
  EmptyState,
  LoadingSkeleton,
} from './PortfolioStep_UI';

interface PortfolioStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
  highlightSection?: string | null;
}

const MAX_LINKS = 6;

export function PortfolioStep({ data, onUpdate, highlightSection }: PortfolioStepProps) {
  const { language } = useI18n();

  // Scroll and highlight effect
  useEffect(() => {
    if (highlightSection) {
      const element = document.getElementById(highlightSection);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('ring-4', 'ring-blue-400', 'ring-opacity-50', 'transition-all', 'duration-500');
        
        setTimeout(() => {
          element.classList.remove('ring-4', 'ring-blue-400', 'ring-opacity-50');
        }, 2000);
      }
    }
  }, [highlightSection]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  
  const [portfolioLinks, setPortfolioLinks] = useState<PortfolioLink[]>(data.portfolioLinks || []);
  const [newUrl, setNewUrl] = useState('');
  const [isFetching, setIsFetching] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  
  const [hasShownXPToast, setHasShownXPToast] = useState(false);
  const [hasShownPriorityUnlock, setHasShownPriorityUnlock] = useState(false);

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Offline backup
  useEffect(() => {
    if (isOffline && portfolioLinks.length > 0) {
      localStorage.setItem('portfolioStep_offline_backup', JSON.stringify(portfolioLinks));
    }
  }, [isOffline, portfolioLinks]);

  // Load initial data
  useEffect(() => {
    setIsLoading(true);
    setTimeout(() => {
      if (data.portfolioLinks) {
        setPortfolioLinks(data.portfolioLinks);
      }
      setIsLoading(false);
    }, 300);
  }, []);

  // Gamification: Show XP toast
  useEffect(() => {
    const xpReward = getPortfolioXPReward(portfolioLinks);
    
    if (xpReward > 0 && !hasShownXPToast) {
      toast.success(
        `+${xpReward} XP — ${language === 'pl' ? 'Portfolio gotowe!' : 'Portfolio ready!'}`,
        {
          description: language === 'pl'
            ? 'Twoje portfolio pozwala nam lepiej dopasować oferty.'
            : 'Your portfolio allows us to better match offers.',
          icon: '✨',
          duration: 4000,
        }
      );
      setHasShownXPToast(true);
    }
  }, [portfolioLinks, hasShownXPToast, language]);

  // Gamification: Show Priority Matching unlock
  useEffect(() => {
    if (isPriorityMatchingUnlocked(portfolioLinks) && !hasShownPriorityUnlock) {
      setHasShownPriorityUnlock(true);
    }
  }, [portfolioLinks, hasShownPriorityUnlock]);

  const handleAddLink = async () => {
    if (!newUrl.trim()) return;

    // Validate URL
    if (!isValidURL(newUrl)) {
      toast.error(
        language === 'pl' ? 'Nieprawidłowy URL' : 'Invalid URL',
        { description: language === 'pl' ? 'Sprawdź format linku' : 'Check the link format' }
      );
      return;
    }

    // Check max links
    if (portfolioLinks.length >= MAX_LINKS) {
      toast.error(
        language === 'pl' ? 'Maksymalnie 6 linków' : 'Maximum 6 links',
        { description: language === 'pl' ? 'Usuń istniejący link, aby dodać nowy' : 'Remove an existing link to add a new one' }
      );
      return;
    }

    setIsFetching(true);

    try {
      // Auto-fetch metadata
      const metadata = await fetchLinkMetadata(newUrl);
      
      const newLink: PortfolioLink = {
        id: Date.now().toString(),
        type: detectPlatform(newUrl),
        url: newUrl.trim(),
        title: metadata.title || (language === 'pl' ? 'Bez tytułu' : 'Untitled'),
        thumbnail: metadata.thumbnail,
        status: metadata.status,
        categories: [],
        isPinned: false,
      };

      const updatedLinks = [...portfolioLinks, newLink];
      setPortfolioLinks(updatedLinks);
      onUpdate({ portfolioLinks: updatedLinks });

      // Reset form
      setNewUrl('');
      setShowAddForm(false);

      // Show success toast
      if (metadata.status === 'verified') {
        toast.success(
          language === 'pl' ? 'Link dodany ✓' : 'Link added ✓',
          { description: language === 'pl' ? 'Miniatura i tytuł pobrane automatycznie' : 'Thumbnail and title fetched automatically' }
        );
      } else if (metadata.status === 'needs_review') {
        toast.warning(
          language === 'pl' ? 'Link dodany, ale wymaga sprawdzenia' : 'Link added, but needs review',
          { description: language === 'pl' ? 'Dodaj ręcznie tytuł i szczegóły' : 'Add title and details manually' }
        );
      }
    } catch (error) {
      console.error('Failed to fetch link metadata:', error);
      
      // Add link anyway, but mark as needs review
      const newLink: PortfolioLink = {
        id: Date.now().toString(),
        type: detectPlatform(newUrl),
        url: newUrl.trim(),
        title: language === 'pl' ? 'Bez tytułu' : 'Untitled',
        status: 'needs_review',
        categories: [],
        isPinned: false,
      };

      const updatedLinks = [...portfolioLinks, newLink];
      setPortfolioLinks(updatedLinks);
      onUpdate({ portfolioLinks: updatedLinks });

      setNewUrl('');
      setShowAddForm(false);

      toast.warning(
        language === 'pl' ? 'Link dodany' : 'Link added',
        { description: language === 'pl' ? 'Nie udało się pobrać podglądu - dodaj szczegóły ręcznie' : 'Failed to fetch preview - add details manually' }
      );
    } finally {
      setIsFetching(false);
    }
  };

  const handleRemoveLink = (id: string) => {
    const updatedLinks = portfolioLinks.filter((link) => link.id !== id);
    setPortfolioLinks(updatedLinks);
    onUpdate({ portfolioLinks: updatedLinks });

    toast.success(
      language === 'pl' ? 'Link usunięty' : 'Link removed',
      { duration: 2000 }
    );
  };

  const handleTogglePin = (id: string) => {
    const link = portfolioLinks.find((l) => l.id === id);
    if (!link) return;

    const pinnedCount = portfolioLinks.filter((l) => l.isPinned).length;

    // Check if trying to pin when already at max
    if (!link.isPinned && pinnedCount >= 3) {
      toast.error(
        language === 'pl' ? 'Maksymalnie 3 best works' : 'Maximum 3 best works',
        { description: language === 'pl' ? 'Odepnij inną pracę, aby przypiąć tę' : 'Unpin another work to pin this one' }
      );
      return;
    }

    const updatedLinks = portfolioLinks.map((l) =>
      l.id === id ? { ...l, isPinned: !l.isPinned } : l
    );

    setPortfolioLinks(updatedLinks);
    onUpdate({ portfolioLinks: updatedLinks });

    if (!link.isPinned) {
      toast.success(
        language === 'pl' ? '⭐ Przypięto jako best work' : '⭐ Pinned as best work',
        { duration: 2000 }
      );
    }
  };

  const handleCategoryToggle = (linkId: string, categoryId: string) => {
    const link = portfolioLinks.find((l) => l.id === linkId);
    if (!link) return;

    const categories = link.categories || [];
    const isSelected = categories.includes(categoryId);

    const updatedCategories = isSelected
      ? categories.filter((c) => c !== categoryId)
      : [...categories, categoryId];

    const updatedLinks = portfolioLinks.map((l) =>
      l.id === linkId ? { ...l, categories: updatedCategories } : l
    );

    setPortfolioLinks(updatedLinks);
    onUpdate({ portfolioLinks: updatedLinks });
  };

  const handleRoleChange = (linkId: string, role: string) => {
    const updatedLinks = portfolioLinks.map((l) =>
      l.id === linkId ? { ...l, role } : l
    );

    setPortfolioLinks(updatedLinks);
    onUpdate({ portfolioLinks: updatedLinks });
  };

  const handleUpdateCaseStudy = (linkId: string, caseStudy: { problem?: string; solution?: string; result?: string }) => {
    const updatedLinks = portfolioLinks.map((l) =>
      l.id === linkId ? { ...l, caseStudy } : l
    );

    setPortfolioLinks(updatedLinks);
    onUpdate({ portfolioLinks: updatedLinks });
  };

  // Get available roles from step 4
  const getAvailableRoles = (): Array<{ roleId: string; label: string }> => {
    const ALL_ROLES = [
      { id: 'operator', labelPL: 'Operator / DOP', labelEN: 'Operator / DOP' },
      { id: 'editor', labelPL: 'Editor (Montażysta)', labelEN: 'Editor' },
      { id: 'motion', labelPL: 'Motion / Animacja', labelEN: 'Motion / Animation' },
      { id: 'colorist', labelPL: 'Kolorysta', labelEN: 'Colorist' },
      { id: 'sound', labelPL: 'Dźwiękowiec', labelEN: 'Sound Designer' },
      { id: 'script', labelPL: 'Scenariusz', labelEN: 'Scriptwriter' },
      { id: 'voice', labelPL: 'Voice / Lektor', labelEN: 'Voice / Voiceover' },
      { id: 'actor', labelPL: 'Talent / Actor', labelEN: 'Talent / Actor' },
      { id: 'coordinator', labelPL: 'Koordynator', labelEN: 'Coordinator' },
      { id: 'producer', labelPL: 'Producent', labelEN: 'Producer' },
      { id: 'gaffer', labelPL: 'Gaffer', labelEN: 'Gaffer' },
      { id: 'grip', labelPL: 'Grip', labelEN: 'Grip' },
      { id: 'photographer', labelPL: 'Fotograf', labelEN: 'Photographer' },
      { id: 'stylist', labelPL: 'Stylist', labelEN: 'Stylist' },
    ];

    if (data.rolesWithLevels && data.rolesWithLevels.length > 0) {
      return data.rolesWithLevels.map((r) => {
        const role = ALL_ROLES.find((ar) => ar.id === r.roleId);
        return {
          roleId: r.roleId,
          label: language === 'pl' ? (role?.labelPL || r.roleId) : (role?.labelEN || r.roleId),
        };
      });
    }

    // Fallback to all roles
    return ALL_ROLES.map((r) => ({
      roleId: r.id,
      label: language === 'pl' ? r.labelPL : r.labelEN,
    }));
  };

  const validation = validatePortfolioLinks(portfolioLinks);
  const pinnedLinks = portfolioLinks.filter((l) => l.isPinned);
  const pinnedCount = pinnedLinks.length;
  const priorityUnlocked = isPriorityMatchingUnlocked(portfolioLinks);
  const brokenLinks = portfolioLinks.filter((l) => l.status === 'broken');

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <div className="h-8 bg-gray-200 rounded w-2/3 mx-auto mb-2 animate-pulse" />
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto animate-pulse" />
        </div>
        <LoadingSkeleton count={2} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Offline Banner */}
      {isOffline && (
        <div className="sticky top-0 z-20 bg-amber-500 text-white px-4 py-3 rounded-lg shadow-lg mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <WifiOff className="w-5 h-5" />
              <span className="font-medium">
                {language === 'pl' ? 'Offline — zapisywanie lokalne' : 'Offline — saving locally'}
              </span>
            </div>
            <p className="text-sm opacity-90">
              {language === 'pl' ? 'Podglądy pobierzemy po powrocie online' : 'Previews will be fetched when back online'}
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === 'pl' ? 'Portfolio & Social proof' : 'Portfolio & Social proof'}
        </h2>
        <p className="text-gray-600 mb-4">
          {language === 'pl'
            ? 'Dodaj 3–6 linków do prac. Wklej link — resztę zrobimy za Ciebie.'
            : 'Add 3–6 links to your work. Paste a link — we\'ll do the rest.'}
        </p>
        
        <SupportedPlatformsHint language={language} />
      </div>

      {/* Broken Links Warning */}
      {brokenLinks.length > 0 && (
        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-red-900">
                {language === 'pl' 
                  ? `Masz ${brokenLinks.length} niepoprawny${brokenLinks.length > 1 ? 'ch' : ''} link${brokenLinks.length > 1 ? 'ów' : ''}` 
                  : `You have ${brokenLinks.length} broken link${brokenLinks.length > 1 ? 's' : ''}`}
              </p>
              <p className="text-sm text-red-800 mt-1">
                {language === 'pl'
                  ? 'Popraw linki, aby zwiększyć szanse na projekty.'
                  : 'Fix the links to increase your project chances.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Priority Matching Unlock Card */}
      {priorityUnlocked && hasShownPriorityUnlock && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-400 rounded-xl p-5 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-green-600" />
                {language === 'pl' ? 'Priority Matching odblokowany!' : 'Priority Matching unlocked!'}
              </h3>
              <p className="text-sm text-gray-700">
                {language === 'pl'
                  ? 'Twoje portfolio pozwala nam lepiej dopasować oferty i pokazać Cię wyżej w wyszukiwaniu.'
                  : 'Your portfolio allows us to better match offers and show you higher in search.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Best Works Section */}
      <BestWorksSection pinnedLinks={pinnedLinks} language={language} />

      {/* Portfolio Links Grid */}
      {portfolioLinks.length === 0 ? (
        <div id="portfolio-list" className="bg-white border-2 border-gray-200 rounded-xl transition-all duration-300">
          <EmptyState language={language} onAddClick={() => setShowAddForm(true)} />
        </div>
      ) : (
        <div id="portfolio-list" className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 transition-all duration-300">
          {portfolioLinks.map((link) => (
            <InstantPreviewCard
              key={link.id}
              link={link}
              language={language}
              pinnedCount={pinnedCount}
              onTogglePin={() => handleTogglePin(link.id)}
              onEdit={() => {
                // Edit functionality (could open a modal)
                console.log('Edit link:', link.id);
              }}
              onRemove={() => handleRemoveLink(link.id)}
              onCategoryToggle={(categoryId) => handleCategoryToggle(link.id, categoryId)}
              onRoleChange={(role) => handleRoleChange(link.id, role)}
              onCaseStudyUpdate={(caseStudy) => handleUpdateCaseStudy(link.id, caseStudy)}
              availableRoles={getAvailableRoles()}
            />
          ))}
        </div>
      )}

      {/* Add Link Form */}
      {portfolioLinks.length < MAX_LINKS && (
        <div className="mb-6">
          {showAddForm ? (
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-300 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" />
                {language === 'pl' ? 'Dodaj link do portfolio' : 'Add portfolio link'}
              </h3>

              <div className="mb-4">
                <input
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={isFetching}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAddLink();
                    }
                  }}
                />
              </div>

              {isFetching && (
                <div className="mb-4 flex items-center gap-2 text-sm text-blue-600">
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  {language === 'pl' ? 'Pobieramy miniaturę i tytuł...' : 'Fetching thumbnail and title...'}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={handleAddLink}
                  disabled={!newUrl.trim() || isFetching}
                  className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {isFetching 
                    ? (language === 'pl' ? 'Dodawanie...' : 'Adding...') 
                    : (language === 'pl' ? 'Dodaj' : 'Add')}
                </button>
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setNewUrl('');
                  }}
                  disabled={isFetching}
                  className="px-4 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  {language === 'pl' ? 'Anuluj' : 'Cancel'}
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all text-gray-600 hover:text-blue-600 font-medium"
            >
              <Plus className="w-6 h-6 mx-auto mb-2" />
              {language === 'pl' 
                ? `Dodaj kolejny link (${portfolioLinks.length}/${MAX_LINKS})` 
                : `Add another link (${portfolioLinks.length}/${MAX_LINKS})`}
            </button>
          )}
        </div>
      )}

      {/* Validation Warnings */}
      {validation.warnings.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="space-y-1">
              {validation.warnings.map((warning, i) => (
                <p key={i} className="text-sm text-blue-800">
                  💡 {warning}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Help Text */}
      {portfolioLinks.length > 0 && !priorityUnlocked && (
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4 mt-6">
          <p className="text-sm text-purple-900">
            💡 {language === 'pl'
              ? 'Dodaj jeszcze linki i przypnij 1 best work, aby odblokować Priority Matching.'
              : 'Add more links and pin 1 best work to unlock Priority Matching.'}
          </p>
        </div>
      )}
    </div>
  );
}