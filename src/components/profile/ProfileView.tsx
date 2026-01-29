import { useState, useEffect } from 'react';
import { User } from '../../App';
import { X, Settings, MapPin, Building2, Calendar, User as UserIcon, AlertTriangle, Camera, Download, DollarSign } from 'lucide-react';
import { useUser } from '../../contexts/UserContext';
import { useI18n } from '../../contexts/I18nContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { PreferencesSection } from './PreferencesSection';
import { MyLocationsSection } from './MyLocationsSection';
import { MyBrandsSection } from './MyBrandsSection';
import { AvailabilitySection } from './AvailabilitySection';
import { MyGearSection } from './MyGearSection';
import { DangerZoneSection } from './DangerZoneSection';
import { PersonalInfoSection } from './PersonalInfoSection';
import { DataExportSection } from './DataExportSection';
import { EarningsHistorySection } from './EarningsHistorySection';

type ProfileViewProps = {
  user: User; // Pass user explicitly for initial render
  onClose: () => void;
  defaultTab?: TabType; // NEW: Default tab to open
  targetSection?: string; // NEW: ID of section to scroll to
};

type TabType = 'profile' | 'preferences' | 'availability' | 'locations' | 'brands' | 'gear' | 'earnings' | 'danger' | 'export';

export function ProfileView({ user, onClose, defaultTab, targetSection }: ProfileViewProps) {
  const { currentUser, setCurrentUser } = useUser();
  const { t, language } = useI18n();
  
  // FIX: Ensure defaultTab is a valid TabType, not an event object
  const safeDefaultTab = (typeof defaultTab === 'string' ? defaultTab : 'profile') as TabType;
  const [activeTab, setActiveTab] = useState<TabType>(safeDefaultTab); // Use safeDefaultTab

  // Use passed user prop as source of truth, fallback to context
  const displayUser = user || currentUser;
  
  // Update activeTab when defaultTab changes
  useEffect(() => {
    if (defaultTab && typeof defaultTab === 'string') {
      console.log('[ProfileView] Setting activeTab to:', defaultTab);
      setActiveTab(defaultTab as TabType);
    }
  }, [defaultTab]);

  // If no user at all, show loading skeleton
  if (!displayUser) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
        <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gray-200 animate-pulse"></div>
              <div className="space-y-2">
                <div className="h-6 w-32 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-48 bg-gray-200 rounded animate-pulse"></div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>
          <div className="text-center py-12">
            <p className="text-gray-500">Ładujemy Twój profil…</p>
          </div>
        </div>
      </div>
    );
  }

  const isClient = displayUser.type === 'client';
  const isAdmin = displayUser.type === 'admin';
  const isTalent = displayUser.type === 'talent';

  // ESC key handler to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  // NEW: Scroll to target section when modal opens
  useEffect(() => {
    if (targetSection) {
      console.log('[ProfileView] Attempting to scroll to:', targetSection, 'on tab:', activeTab);
      
      // Wait for modal to render and tab content to load
      // Increased initial delay to ensure tab switch completes
      const scrollToElement = (retries = 5) => {
        console.log(`[ProfileView] Scroll attempt (${6 - retries}/5) for section:`, targetSection);
        const element = document.getElementById(targetSection);
        
        if (element) {
          console.log('[ProfileView] Element found!', element);
          // Scroll with proper offset for sticky headers
          const headerOffset = 100;
          
          // Scroll within modal container
          const modalContent = element.closest('.overflow-y-auto');
          if (modalContent) {
            const elementTop = element.offsetTop;
            console.log('[ProfileView] Scrolling modal content to:', elementTop - headerOffset);
            modalContent.scrollTo({
              top: elementTop - headerOffset,
              behavior: 'smooth'
            });
          }
          
          // IMPROVED: Add a more visible highlight effect
          element.style.transition = 'all 0.3s ease-in-out';
          element.style.boxShadow = '0 0 0 4px rgba(147, 51, 234, 0.5)';
          element.style.transform = 'scale(1.02)';
          
          setTimeout(() => {
            element.style.boxShadow = '';
            element.style.transform = '';
          }, 3000);
        } else {
          console.log('[ProfileView] Element not found, retries left:', retries);
          if (retries > 0) {
            // Retry if element not found yet (tab content still loading)
            setTimeout(() => scrollToElement(retries - 1), 500);
          } else {
            console.error('[ProfileView] Failed to find element after all retries:', targetSection);
            console.error('[ProfileView] Current activeTab:', activeTab);
            console.error('[ProfileView] Available elements with IDs:', 
              Array.from(document.querySelectorAll('[id]')).map(el => el.id).filter(Boolean)
            );
          }
        }
      };
      
      // Increased from 800ms to 1200ms to give more time for tab switch
      const timer = setTimeout(() => scrollToElement(), 1200);
      return () => clearTimeout(timer);
    }
  }, [targetSection, activeTab]);

  const handleDeleteAccount = () => {
    // Clear user data from localStorage
    localStorage.removeItem('hitro_current_user');
    
    // Log out user
    setCurrentUser(null);
    
    // Close profile view
    onClose();
    
    // Show confirmation (will be shown on login screen)
    setTimeout(() => {
      alert('Your account has been deleted successfully.');
    }, 100);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <img
              src={displayUser.avatar}
              alt={displayUser.name}
              className="w-16 h-16 rounded-full"
            />
            <div>
              <h2 className="text-2xl text-gray-900">{displayUser.name}</h2>
              <p className="text-sm text-gray-500">{displayUser.email}</p>
              <p className="text-xs text-gray-400 mt-1">
                {t(`label.${displayUser.type}`)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex gap-4 px-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'profile'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <UserIcon className="w-4 h-4" />
              <span className="text-sm font-medium">{t('settings.profile')}</span>
            </button>

            <button
              onClick={() => setActiveTab('preferences')}
              className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'preferences'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span className="text-sm font-medium">{t('settings.preferences')}</span>
            </button>

            {/* ALL USERS */}
            <button
              onClick={() => setActiveTab('availability')}
              className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'availability'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span className="text-sm font-medium">{t('label.availability') || 'Availability'}</span>
            </button>

            <button
              onClick={() => setActiveTab('locations')}
              className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'locations'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span className="text-sm font-medium">My Locations</span>
            </button>

            {/* CLIENT + ADMIN ONLY */}
            {(isClient || isAdmin) && (
              <button
                onClick={() => setActiveTab('brands')}
                className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'brands'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span className="text-sm font-medium">My Brands</span>
              </button>
            )}

            {/* TALENT ONLY */}
            {isTalent && (
              <button
                onClick={() => setActiveTab('gear')}
                className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'gear'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span className="text-sm font-medium">My Gear</span>
              </button>
            )}

            {/* TALENT ONLY - Earnings */}
            {isTalent && (
              <button
                onClick={() => setActiveTab('earnings')}
                className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'earnings'
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span className="text-sm font-medium">{language === 'pl' ? 'Zarobki' : 'Earnings'}</span>
              </button>
            )}

            {/* ALL USERS */}
            <button
              onClick={() => setActiveTab('danger')}
              className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'danger'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm font-medium">Danger Zone</span>
            </button>

            {/* ALL USERS */}
            <button
              onClick={() => setActiveTab('export')}
              className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'export'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Download className="w-4 h-4" />
              <span className="text-sm font-medium">Data Export</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'profile' && <PersonalInfoSection user={displayUser} />}
          {activeTab === 'preferences' && <PreferencesSection />}
          {activeTab === 'availability' && <AvailabilitySection />}
          {activeTab === 'locations' && <MyLocationsSection />}
          {activeTab === 'brands' && (isClient || isAdmin) && <MyBrandsSection />}
          {activeTab === 'gear' && isTalent && <MyGearSection />}
          {activeTab === 'earnings' && isTalent && <EarningsHistorySection user={displayUser} />}
          {activeTab === 'danger' && <DangerZoneSection user={displayUser} onDeleteAccount={handleDeleteAccount} />}
          {activeTab === 'export' && <DataExportSection user={displayUser} />}
        </div>
      </div>
    </div>
  );
}