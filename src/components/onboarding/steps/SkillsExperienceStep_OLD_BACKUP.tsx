import { useState, useEffect } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { Award, Star, BookOpen, Plus, X, Wrench, Briefcase, ChevronDown, ChevronUp, Search, AlertCircle, CheckCircle, Zap } from 'lucide-react';
import { OnboardingData } from '../TalentOnboardingWizard';
import { toast } from 'sonner';

interface SkillsExperienceStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
}

// ============================================================================
// TOOLS CATALOG
// ============================================================================

const ALL_TOOLS = [
  // Video editing
  'DaVinci Resolve', 'Adobe Premiere', 'Final Cut Pro', 'Avid Media Composer',
  // Motion & VFX
  'After Effects', 'Cinema 4D', 'Blender', 'Houdini', 'Nuke',
  // Audio
  'Pro Tools', 'Logic Pro', 'Audition', 'Ableton Live',
  // Design
  'Photoshop', 'Illustrator', 'Figma',
  // Other
  'Unreal Engine', 'Unity', 'Notch',
];

// ============================================================================
// SPECIALTIES CATALOG
// ============================================================================

const ALL_SPECIALTIES = [
  { id: 'ads', labelPL: 'Reklamy (Ads)', labelEN: 'Ads' },
  { id: 'explainers', labelPL: 'Explainers', labelEN: 'Explainers' },
  { id: 'shorts', labelPL: 'Shorts / Reels', labelEN: 'Shorts / Reels' },
  { id: 'documentary', labelPL: 'Dokumentalne', labelEN: 'Documentary' },
  { id: 'podcast', labelPL: 'Podcast', labelEN: 'Podcast' },
  { id: 'social', labelPL: 'Social Media', labelEN: 'Social Media' },
  { id: 'branding', labelPL: 'Branding', labelEN: 'Branding' },
  { id: 'product', labelPL: 'Product Videos', labelEN: 'Product Videos' },
  { id: 'event', labelPL: 'Event Coverage', labelEN: 'Event Coverage' },
  { id: 'corporate', labelPL: 'Corporate', labelEN: 'Corporate' },
  { id: 'music', labelPL: 'Music Video', labelEN: 'Music Video' },
  { id: 'animation', labelPL: 'Animacja 2D/3D', labelEN: 'Animation 2D/3D' },
];

// ============================================================================
// COMPONENT
// ============================================================================

export function SkillsExperienceStep({ data, onUpdate, onNext }: SkillsExperienceStepProps) {
  const { language } = useI18n();
  
  // Tools state
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [hardwareNotes, setHardwareNotes] = useState('');
  
  // Specialties state
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [skillProofLink, setSkillProofLink] = useState('');
  const [skillProofNote, setSkillProofNote] = useState('');
  
  // Gamification state
  const [hasShownXPToast, setHasShownXPToast] = useState(false);
  
  // NEW: Loading & offline state
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  
  // Initialize from data
  useEffect(() => {
    // Simulate loading from localStorage/API
    setIsLoading(true);
    
    setTimeout(() => {
      // Load tools
      if (data.selectedTools) {
        setSelectedTools(data.selectedTools);
      }
      if (data.hardwareNotes) {
        setHardwareNotes(data.hardwareNotes);
      }
      
      // Load specialties
      if (data.selectedSpecialties) {
        setSelectedSpecialties(data.selectedSpecialties);
      }
      if (data.skillProofLink) {
        setSkillProofLink(data.skillProofLink);
      }
      if (data.skillProofNote) {
        setSkillProofNote(data.skillProofNote);
      }
      
      setIsLoading(false);
    }, 300); // Small delay to show skeleton
  }, []);
  
  // NEW: Monitor online/offline status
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
  
  // NEW: Auto-save when offline
  useEffect(() => {
    if (isOffline) {
      // Save to localStorage
      const stepData = {
        rolesWithLevels: selectedRolesWithLevels,
        selectedTools,
        hardwareNotes,
        selectedSpecialties,
        skillProofLink,
        skillProofNote,
      };
      localStorage.setItem('skillsStep_offline_backup', JSON.stringify(stepData));
    }
  }, [isOffline, selectedRolesWithLevels, selectedTools, hardwareNotes, selectedSpecialties, skillProofLink, skillProofNote]);
  
  // ============================================================================
  // ROLES LOGIC
  // ============================================================================
  
  const handleRoleToggle = (roleId: string) => {
    const alreadySelected = selectedRolesWithLevels.find(r => r.roleId === roleId);
    
    if (alreadySelected) {
      // Remove role
      const updated = selectedRolesWithLevels.filter(r => r.roleId !== roleId);
      setSelectedRolesWithLevels(updated);
      onUpdate({ rolesWithLevels: updated });
    } else {
      // Add role (max 3)
      if (selectedRolesWithLevels.length >= 3) {
        toast.error(
          language === 'pl' ? 'Maksymalnie 3 role' : 'Maximum 3 roles',
          { description: language === 'pl' ? 'Możesz wybrać maksymalnie 3 role' : 'You can select up to 3 roles' }
        );
        return;
      }
      
      const updated = [...selectedRolesWithLevels, { roleId, level: '' }];
      setSelectedRolesWithLevels(updated);
      onUpdate({ rolesWithLevels: updated });
    }
  };
  
  const handleLevelSelect = (roleId: string, level: string) => {
    const updated = selectedRolesWithLevels.map(r =>
      r.roleId === roleId ? { ...r, level } : r
    );
    setSelectedRolesWithLevels(updated);
    onUpdate({ rolesWithLevels: updated });
  };
  
  // ============================================================================
  // TOOLS LOGIC
  // ============================================================================
  
  const handleToolToggle = (tool: string) => {
    const updated = selectedTools.includes(tool)
      ? selectedTools.filter(t => t !== tool)
      : [...selectedTools, tool];
    setSelectedTools(updated);
    onUpdate({ selectedTools: updated });
  };
  
  const handleHardwareNotesChange = (notes: string) => {
    setHardwareNotes(notes);
    onUpdate({ hardwareNotes: notes });
  };
  
  // ============================================================================
  // SPECIALTIES LOGIC
  // ============================================================================
  
  const handleSpecialtyToggle = (specialtyId: string) => {
    const updated = selectedSpecialties.includes(specialtyId)
      ? selectedSpecialties.filter(s => s !== specialtyId)
      : [...selectedSpecialties, specialtyId];
    setSelectedSpecialties(updated);
    onUpdate({ selectedSpecialties: updated });
  };
  
  const handleSkillProofUpdate = () => {
    onUpdate({
      skillProofLink,
      skillProofNote,
    });
  };
  
  useEffect(() => {
    handleSkillProofUpdate();
  }, [skillProofLink, skillProofNote]);
  
  // ============================================================================
  // VALIDATION
  // ============================================================================
  
  const hardRulesPass = () => {
    // Minimum 1 role
    if (selectedRolesWithLevels.length === 0) return false;
    
    // Maximum 3 roles
    if (selectedRolesWithLevels.length > 3) return false;
    
    // Each role must have level
    const allRolesHaveLevel = selectedRolesWithLevels.every(r => r.level !== '');
    if (!allRolesHaveLevel) return false;
    
    return true;
  };
  
  const softRulesPass = () => {
    // Tools recommended
    const hasTools = selectedTools.length > 0;
    
    // Specialties recommended
    const hasSpecialties = selectedSpecialties.length > 0;
    
    return { hasTools, hasSpecialties };
  };
  
  const isReady = hardRulesPass();
  const { hasTools, hasSpecialties } = softRulesPass();
  
  // ============================================================================
  // GAMIFICATION - Show XP toast when ready
  // ============================================================================
  
  useEffect(() => {
    if (isReady && !hasShownXPToast) {
      toast.success(
        language === 'pl' ? '+15 XP - Profil wypełniony!' : '+15 XP - Profile completed!',
        {
          description: language === 'pl'
            ? 'Twoje umiejętności są skatalogowane. System może teraz dopasowywać najlepsze projekty.'
            : 'Your skills are cataloged. The system can now match the best projects.',
          icon: '✨',
          duration: 4000,
        }
      );
      setHasShownXPToast(true);
    }
  }, [isReady, hasShownXPToast, language]);
  
  // ============================================================================
  // FILTERED ROLES FOR SEARCH
  // ============================================================================
  
  const popularRoles = ALL_ROLES.filter(r => r.isPopular);
  const otherRoles = ALL_ROLES.filter(r => !r.isPopular);
  
  const filteredOtherRoles = otherRoles.filter(role => {
    const label = language === 'pl' ? role.labelPL : role.labelEN;
    return label.toLowerCase().includes(roleSearchQuery.toLowerCase());
  });
  
  // ============================================================================
  // RENDER
  // ============================================================================
  
  // NEW: Loading skeleton
  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Skeleton */}
        <div className="text-center mb-6">
          <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto mb-2 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto animate-pulse"></div>
        </div>
        
        {/* Summary Bar Skeleton */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="h-6 bg-gray-200 rounded w-1/3 animate-pulse"></div>
        </div>
        
        {/* Section A Skeleton */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-4 animate-pulse"></div>
          <div className="grid md:grid-cols-2 gap-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-12 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
        
        {/* Section B Skeleton */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4 animate-pulse"></div>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="h-10 w-32 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
        
        {/* Section C Skeleton */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-4 animate-pulse"></div>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-10 w-28 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* ========================================================================
          OFFLINE BANNER
          ======================================================================== */}
      {isOffline && (
        <div className="sticky top-0 z-20 bg-amber-500 text-white px-4 py-3 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">
                {language === 'pl' ? 'Offline — zapisywanie lokalne' : 'Offline — saving locally'}
              </span>
            </div>
            <p className="text-sm opacity-90">
              {language === 'pl' ? 'Dane są zapisywane na Twoim urządzeniu' : 'Data is being saved on your device'}
            </p>
          </div>
        </div>
      )}
    
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === 'pl' ? 'Role, Narzędzia i Specjalizacje' : 'Roles, Tools & Specializations'}
        </h2>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Pomóż nam szybko znaleźć dla Ciebie idealne projekty'
            : 'Help us quickly find the perfect projects for you'}
        </p>
      </div>
      
      {/* ========================================================================
          STICKY SUMMARY BAR (top position)
          ======================================================================== */}
      <div className="sticky top-0 z-10 bg-white border border-gray-300 rounded-lg p-4 shadow-md">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            {/* Selected Roles Counter */}
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-gray-700">
                {language === 'pl' ? 'Wybrane role:' : 'Selected roles:'}
              </span>
              <span className={`text-sm font-bold ${
                selectedRolesWithLevels.length === 0
                  ? 'text-gray-400'
                  : selectedRolesWithLevels.length <= 3
                  ? 'text-blue-600'
                  : 'text-red-600'
              }`}>
                {selectedRolesWithLevels.length}/3
              </span>
            </div>
            
            {/* Ready Indicator */}
            <div className="flex items-center gap-2">
              {isReady ? (
                <>
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-green-600">
                    {language === 'pl' ? 'Gotowe!' : 'Ready!'}
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span className="text-sm font-medium text-amber-600">
                    {language === 'pl' ? 'Nie gotowe' : 'Not ready'}
                  </span>
                </>
              )}
            </div>
          </div>
          
          {/* Validation Messages */}
          <div className="text-xs text-gray-600">
            {selectedRolesWithLevels.length === 0 && (
              <span>{language === 'pl' ? 'Wybierz min. 1 rolę' : 'Select at least 1 role'}</span>
            )}
            {selectedRolesWithLevels.length > 0 && selectedRolesWithLevels.some(r => !r.level) && (
              <span>{language === 'pl' ? 'Ustaw poziom dla wszystkich ról' : 'Set level for all roles'}</span>
            )}
            {isReady && (
              <span className="text-green-600 font-medium">✓ {language === 'pl' ? 'Spełnione wszystkie wymagania' : 'All requirements met'}</span>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================
          SECTION A: ROLES AND LEVELS
          ======================================================================== */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Briefcase className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            {language === 'pl' ? 'Wybierz role, w których jesteś naprawdę dobry (max 3)' : 'Choose roles where you excel (max 3)'}
          </h3>
          <span className="text-red-500">*</span>
        </div>
        
        <p className="text-sm text-gray-600 mb-4">
          {language === 'pl'
            ? 'Im lepiej ustawisz profil, tym lepsze projekty dostaniesz.'
            : 'The better your profile, the better projects you\'ll get.'}
        </p>

        {/* Popular Roles (Top 6) */}
        <div className="grid md:grid-cols-2 gap-3 mb-4">
          {popularRoles.map(role => {
            const isSelected = selectedRolesWithLevels.some(r => r.roleId === role.id);
            const selectedRole = selectedRolesWithLevels.find(r => r.roleId === role.id);
            
            return (
              <div key={role.id} className="space-y-2">
                {/* Role Chip */}
                <button
                  onClick={() => handleRoleToggle(role.id)}
                  disabled={!isSelected && selectedRolesWithLevels.length >= 3}
                  className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50 shadow-md'
                      : selectedRolesWithLevels.length >= 3
                      ? 'border-gray-200 bg-gray-100 cursor-not-allowed opacity-50'
                      : 'border-gray-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">
                      {language === 'pl' ? role.labelPL : role.labelEN}
                    </span>
                    {isSelected && (
                      <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                </button>
                
                {/* Level Selector (shown only if role is selected) */}
                {isSelected && (
                  <div className="pl-2">
                    <label className="block text-xs font-medium text-gray-700 mb-2">
                      {language === 'pl' ? 'Poziom:' : 'Level:'}
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {EXPERIENCE_LEVELS.map(level => {
                        const isLevelSelected = selectedRole?.level === level.id;
                        return (
                          <button
                            key={level.id}
                            onClick={() => handleLevelSelect(role.id, level.id)}
                            className={`px-2 py-1.5 text-xs rounded border transition-all ${
                              isLevelSelected
                                ? 'border-blue-600 bg-blue-600 text-white font-semibold'
                                : 'border-gray-300 bg-white text-gray-700 hover:border-blue-400'
                            }`}
                          >
                            {language === 'pl' ? level.labelPL : level.labelEN}
                          </button>
                        );
                      })}
                    </div>
                    {!selectedRole?.level && (
                      <div className="flex items-center gap-1 mt-2 text-xs text-amber-600">
                        <AlertCircle className="w-3 h-3" />
                        <span>{language === 'pl' ? 'Wybierz poziom' : 'Select level'}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* More Roles Drawer */}
        <div className="border-t border-gray-200 pt-4">
          <button
            onClick={() => setShowMoreRoles(!showMoreRoles)}
            className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
          >
            {showMoreRoles ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            {language === 'pl' ? 'Pokaż więcej ról' : 'Show more roles'}
          </button>
          
          {showMoreRoles && (
            <div className="mt-4 space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={roleSearchQuery}
                  onChange={(e) => setRoleSearchQuery(e.target.value)}
                  placeholder={language === 'pl' ? 'Szukaj roli...' : 'Search role...'}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              {/* Other Roles Grid */}
              <div className="grid md:grid-cols-2 gap-3">
                {filteredOtherRoles.map(role => {
                  const isSelected = selectedRolesWithLevels.some(r => r.roleId === role.id);
                  const selectedRole = selectedRolesWithLevels.find(r => r.roleId === role.id);
                  
                  return (
                    <div key={role.id} className="space-y-2">
                      <button
                        onClick={() => handleRoleToggle(role.id)}
                        disabled={!isSelected && selectedRolesWithLevels.length >= 3}
                        className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50 shadow-md'
                            : selectedRolesWithLevels.length >= 3
                            ? 'border-gray-200 bg-gray-100 cursor-not-allowed opacity-50'
                            : 'border-gray-200 bg-white hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-900 text-sm">
                            {language === 'pl' ? role.labelPL : role.labelEN}
                          </span>
                          {isSelected && (
                            <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                          )}
                        </div>
                      </button>
                      
                      {isSelected && (
                        <div className="pl-2">
                          <label className="block text-xs font-medium text-gray-700 mb-2">
                            {language === 'pl' ? 'Poziom:' : 'Level:'}
                          </label>
                          <div className="grid grid-cols-4 gap-2">
                            {EXPERIENCE_LEVELS.map(level => {
                              const isLevelSelected = selectedRole?.level === level.id;
                              return (
                                <button
                                  key={level.id}
                                  onClick={() => handleLevelSelect(role.id, level.id)}
                                  className={`px-2 py-1.5 text-xs rounded border transition-all ${
                                    isLevelSelected
                                      ? 'border-blue-600 bg-blue-600 text-white font-semibold'
                                      : 'border-gray-300 bg-white text-gray-700 hover:border-blue-400'
                                  }`}
                                >
                                  {language === 'pl' ? level.labelPL : level.labelEN}
                                </button>
                              );
                            })}
                          </div>
                          {!selectedRole?.level && (
                            <div className="flex items-center gap-1 mt-2 text-xs text-amber-600">
                              <AlertCircle className="w-3 h-3" />
                              <span>{language === 'pl' ? 'Wybierz poziom' : 'Select level'}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        
        {/* Selected Roles Pills */}
        {selectedRolesWithLevels.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs font-medium text-gray-700 mb-2">
              {language === 'pl' ? 'Wybrane role:' : 'Selected roles:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedRolesWithLevels.map(selected => {
                const role = ALL_ROLES.find(r => r.roleId === selected.roleId);
                const level = EXPERIENCE_LEVELS.find(l => l.id === selected.level);
                
                return (
                  <div
                    key={selected.roleId}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-full text-sm font-medium"
                  >
                    <span>
                      {language === 'pl' ? role?.labelPL : role?.labelEN}
                      {level && ` • ${language === 'pl' ? level.labelPL : level.labelEN}`}
                    </span>
                    <button
                      onClick={() => handleRoleToggle(selected.roleId)}
                      className="hover:bg-blue-700 rounded-full p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================
          SECTION B: TOOLS
          ======================================================================== */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Wrench className="w-5 h-5 text-purple-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            {language === 'pl' ? 'Na czym pracujesz?' : 'What do you work with?'}
          </h3>
        </div>

        {/* Tools Badges */}
        <div className="flex flex-wrap gap-2 mb-4">
          {ALL_TOOLS.map(tool => {
            const isSelected = selectedTools.includes(tool);
            return (
              <button
                key={tool}
                onClick={() => handleToolToggle(tool)}
                className={`px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
                  isSelected
                    ? 'border-purple-600 bg-purple-600 text-white'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-purple-400'
                }`}
              >
                {tool}
              </button>
            );
          })}
        </div>

        {/* Hardware Notes (optional) */}
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {language === 'pl' ? 'Hardware / setup (opcjonalnie)' : 'Hardware / setup (optional)'}
          </label>
          <input
            type="text"
            value={hardwareNotes}
            onChange={(e) => handleHardwareNotesChange(e.target.value)}
            placeholder={language === 'pl' ? 'np. Mac M2, 8K workflow, RED komodo' : 'e.g. Mac M2, 8K workflow, RED komodo'}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        {/* Soft warning if no tools selected */}
        {!hasTools && (
          <div className="mt-4 flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-amber-800">
              {language === 'pl'
                ? 'Wybierz min. 1 narzędzie — poprawi dopasowanie ofert.'
                : 'Select at least 1 tool — improves offer matching.'}
            </p>
          </div>
        )}
      </div>

      {/* ========================================================================
          SECTION C: SPECIALTIES & SKILL PROOF
          ======================================================================== */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Star className="w-5 h-5 text-green-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            {language === 'pl' ? 'Specjalizacje (tagi) + opcjonalne potwierdzenie' : 'Specialties (tags) + optional proof'}
          </h3>
        </div>

        {/* Specialty Tags */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            {language === 'pl' ? 'W czym się specjalizujesz?' : 'What do you specialize in?'}
          </label>
          <div className="flex flex-wrap gap-2">
            {ALL_SPECIALTIES.map(specialty => {
              const isSelected = selectedSpecialties.includes(specialty.id);
              return (
                <button
                  key={specialty.id}
                  onClick={() => handleSpecialtyToggle(specialty.id)}
                  className={`px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
                    isSelected
                      ? 'border-green-600 bg-green-600 text-white'
                      : 'border-gray-300 bg-white text-gray-700 hover:border-green-400'
                  }`}
                >
                  {language === 'pl' ? specialty.labelPL : specialty.labelEN}
                </button>
              );
            })}
          </div>
        </div>

        {/* Skill Proof (Optional) */}
        <div className="space-y-3 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <p className="text-sm font-medium text-gray-700">
            {language === 'pl' ? 'Potwierdzenie umiejętności (opcjonalnie)' : 'Skill proof (optional)'}
          </p>
          <p className="text-xs text-gray-600">
            {language === 'pl'
              ? 'To pomaga nam szybciej dać Ci lepsze projekty — nie jest wymagane.'
              : 'This helps us get you better projects faster — not required.'}
          </p>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {language === 'pl' ? 'Link do certyfikatu / kursu' : 'Certificate / course link'}
            </label>
            <input
              type="url"
              value={skillProofLink}
              onChange={(e) => setSkillProofLink(e.target.value)}
              placeholder="https://..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {language === 'pl' ? 'Notatka (1-2 zdania o Twoim doświadczeniu)' : 'Note (1-2 sentences about your experience)'}
            </label>
            <textarea
              value={skillProofNote}
              onChange={(e) => setSkillProofNote(e.target.value)}
              placeholder={language === 'pl' ? 'np. Ukończyłem kurs DaVinci Resolve Advanced w 2023...' : 'e.g. Completed DaVinci Resolve Advanced course in 2023...'}
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
            />
          </div>
        </div>

        {/* Soft warning if no specialties */}
        {!hasSpecialties && (
          <div className="mt-4 flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-amber-800">
              {language === 'pl'
                ? 'Dodaj 1–3 tagi, żeby dostawać trafniejsze oferty.'
                : 'Add 1–3 tags to get more relevant offers.'}
            </p>
          </div>
        )}
      </div>

      {/* ========================================================================
          GAMIFICATION: PRO BADGE UNLOCK CARD
          ======================================================================== */}
      {isReady && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="text-lg font-semibold text-gray-900 mb-1">
                {language === 'pl' ? 'Profil Pro odblokowany' : 'Pro profile unlocked'}
              </h4>
              <p className="text-sm text-gray-700">
                {language === 'pl'
                  ? 'Lepsze dopasowanie ofert i szybsza weryfikacja. System już wie, czego szukasz.'
                  : 'Better offer matching and faster verification. The system now knows what you\'re looking for.'}
              </p>
            </div>
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
          </div>
        </div>
      )}

      {/* Help text */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          💡 {language === 'pl'
            ? 'Wybierz role, w których naprawdę dowozisz. Im lepiej ustawisz profil, tym lepsze projekty dostaniesz.'
            : 'Choose roles where you truly deliver. The better your profile, the better projects you\'ll get.'}
        </p>
      </div>
    </div>
  );
}