import { useState, useEffect } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { Star, Wrench, AlertCircle, CheckCircle, Zap } from 'lucide-react';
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
  
  // Loading & offline state
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  
  // Initialize from data
  useEffect(() => {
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
    }, 300);
  }, []);
  
  // Monitor online/offline status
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
  
  // Auto-save when offline
  useEffect(() => {
    if (isOffline && !isLoading) {
      const stepData = {
        selectedTools,
        hardwareNotes,
        selectedSpecialties,
        skillProofLink,
        skillProofNote,
      };
      localStorage.setItem('skillsStep_offline_backup', JSON.stringify(stepData));
    }
  }, [isOffline, selectedTools, hardwareNotes, selectedSpecialties, skillProofLink, skillProofNote, isLoading]);
  
  // Auto-update wizard state
  useEffect(() => {
    if (!isLoading) {
      onUpdate({
        selectedTools,
        hardwareNotes,
        selectedSpecialties,
        skillProofLink,
        skillProofNote,
      });
    }
  }, [selectedTools, hardwareNotes, selectedSpecialties, skillProofLink, skillProofNote, isLoading]);
  
  // ============================================================================
  // TOOLS LOGIC
  // ============================================================================
  
  const handleToolToggle = (tool: string) => {
    const updated = selectedTools.includes(tool)
      ? selectedTools.filter(t => t !== tool)
      : [...selectedTools, tool];
    setSelectedTools(updated);
  };
  
  const handleHardwareNotesChange = (notes: string) => {
    setHardwareNotes(notes);
  };
  
  // ============================================================================
  // SPECIALTIES LOGIC
  // ============================================================================
  
  const handleSpecialtyToggle = (specialtyId: string) => {
    const updated = selectedSpecialties.includes(specialtyId)
      ? selectedSpecialties.filter(s => s !== specialtyId)
      : [...selectedSpecialties, specialtyId];
    setSelectedSpecialties(updated);
  };
  
  // ============================================================================
  // VALIDATION
  // ============================================================================
  
  const hardRulesPass = () => {
    // No hard rules - all fields optional
    // Role is selected in Step 2, not here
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
  // GAMIFICATION - Show XP toast when conditions met
  // ============================================================================
  
  useEffect(() => {
    if (hasTools && hasSpecialties && !hasShownXPToast) {
      toast.success(
        language === 'pl' ? 'Profil skompletowany' : 'Profile completed',
        {
          description: language === 'pl'
            ? 'Twoje umiejętności są skatalogowane. System może teraz dopasowywać najlepsze projekty.'
            : 'Your skills are cataloged. The system can now match the best projects.',
          duration: 4000,
        }
      );
      setHasShownXPToast(true);
    }
  }, [hasTools, hasSpecialties, hasShownXPToast, language]);
  
  // ============================================================================
  // RENDER
  // ============================================================================
  
  // Loading skeleton
  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center mb-6">
          <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto mb-2 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto animate-pulse"></div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4 animate-pulse"></div>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="h-10 w-32 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
        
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
      {/* OFFLINE BANNER */}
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
          {language === 'pl' ? 'Narzędzia i Specjalizacje' : 'Tools & Specializations'}
        </h2>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Pomóż nam szybko znaleźć dla Ciebie idealne projekty'
            : 'Help us quickly find the perfect projects for you'}
        </p>
      </div>

      {/* SECTION: TOOLS */}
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

        {/* Hardware Notes */}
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

        {/* Soft warning */}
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

      {/* SECTION: SPECIALTIES */}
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

        {/* Skill Proof */}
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

        {/* Soft warning */}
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

      {/* GAMIFICATION: PRO BADGE */}
      {hasTools && hasSpecialties && (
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
            ? 'Twoja rola została wybrana w kroku 2. Tutaj określasz narzędzia i specjalizacje.'
            : 'Your role was selected in step 2. Here you specify tools and specializations.'}
        </p>
      </div>
    </div>
  );
}
