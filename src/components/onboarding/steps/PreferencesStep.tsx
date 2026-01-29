import { useState } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { Briefcase, DollarSign, MapPin, Heart, Info, AlertTriangle, FileText, Shield, HelpCircle } from 'lucide-react';
import { OnboardingData } from '../TalentOnboardingWizard';
import { WorkPolicyTemplate } from '../../../types/talent';
import { PolicyTemplateBadge, POLICY_TEMPLATE_CONFIG } from '../../ui/PolicyTemplateBadge';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../../ui/accordion';

interface PreferencesStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
}

const PROJECT_TYPES = [
  { id: 'commercial', labelPL: 'Reklamy', labelEN: 'Commercials' },
  { id: 'corporate', labelPL: 'Video korporacyjne', labelEN: 'Corporate Videos' },
  { id: 'music_video', labelPL: 'Teledyski', labelEN: 'Music Videos' },
  { id: 'documentary', labelPL: 'Dokumentalne', labelEN: 'Documentaries' },
  { id: 'feature_film', labelPL: 'Filmy fabularne', labelEN: 'Feature Films' },
  { id: 'tv_series', labelPL: 'Seriale TV', labelEN: 'TV Series' },
  { id: 'short_film', labelPL: 'Krótkie metraże', labelEN: 'Short Films' },
  { id: 'social_media', labelPL: 'Social Media', labelEN: 'Social Media' },
];

const WORK_TYPES = [
  { id: 'remote', labelPL: 'Zdalna', labelEN: 'Remote' },
  { id: 'on_location', labelPL: 'Na planie', labelEN: 'On Location' },
  { id: 'hybrid', labelPL: 'Hybrydowa', labelEN: 'Hybrid' },
];

export function PreferencesStep({ data, onUpdate, onNext }: PreferencesStepProps) {
  const { language } = useI18n();
  
  const [preferredProjectTypes, setPreferredProjectTypes] = useState<string[]>(data.preferredProjectTypes || []);
  const [preferredWorkTypes, setPreferredWorkTypes] = useState<string[]>(data.preferredWorkTypes || []);
  const [travelPreference, setTravelPreference] = useState<'local_only' | 'can_travel' | 'prefer_travel'>(
    data.travelPreference || 'local_only'
  );
  const [workPolicyTemplate, setWorkPolicyTemplate] = useState<WorkPolicyTemplate>(
    data.workPolicyTemplate || 'b2b'
  );
  const [showPolicyExplanation, setShowPolicyExplanation] = useState(false);

  // Check for logical conflicts
  const hasRemoteWork = preferredWorkTypes.includes('remote');
  const hasOnLocation = preferredWorkTypes.includes('on_location');
  const isOpenToTravel = data.availableForTravel || false; // From previous step

  // Conflict detection
  const hasConflict = (hasRemoteWork && travelPreference === 'prefer_travel' && !hasOnLocation);
  
  const handleProjectTypeToggle = (typeId: string) => {
    const newTypes = preferredProjectTypes.includes(typeId)
      ? preferredProjectTypes.filter(t => t !== typeId)
      : [...preferredProjectTypes, typeId];
    setPreferredProjectTypes(newTypes);
    onUpdate({ preferredProjectTypes: newTypes });
  };

  const handleWorkTypeToggle = (typeId: string) => {
    const newTypes = preferredWorkTypes.includes(typeId)
      ? preferredWorkTypes.filter(t => t !== typeId)
      : [...preferredWorkTypes, typeId];
    setPreferredWorkTypes(newTypes);
    onUpdate({ preferredWorkTypes: newTypes });
  };

  const handleTravelPreferenceChange = (value: 'local_only' | 'can_travel' | 'prefer_travel') => {
    setTravelPreference(value);
    onUpdate({ 
      travelPreference: value,
      willingToTravel: value !== 'local_only', // Legacy compatibility
    });
  };

  const handleWorkPolicyTemplateChange = (value: WorkPolicyTemplate) => {
    setWorkPolicyTemplate(value);
    onUpdate({ workPolicyTemplate: value });
  };

  const canProceed = preferredProjectTypes.length > 0 && preferredWorkTypes.length > 0;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === 'pl' ? 'Preferencje pracy' : 'Work Preferences'}
        </h2>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Pomóż nam dopasować idealne projekty'
            : 'Help us match the perfect projects'}
        </p>
      </div>

      {/* Preferred Project Types */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          <Briefcase className="w-4 h-4 inline mr-2" />
          {language === 'pl' ? 'Preferowane typy projektów' : 'Preferred Project Types'}
          <span className="text-red-500 ml-1">*</span>
        </label>
        <div className="grid md:grid-cols-3 gap-3">
          {PROJECT_TYPES.map((type) => {
            const isSelected = preferredProjectTypes.includes(type.id);
            return (
              <button
                key={type.id}
                onClick={() => handleProjectTypeToggle(type.id)}
                className={`p-4 rounded-lg border-2 text-sm font-medium transition-all ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                {language === 'pl' ? type.labelPL : type.labelEN}
              </button>
            );
          })}
        </div>
      </div>

      {/* Work Type */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          <Heart className="w-4 h-4 inline mr-2" />
          {language === 'pl' ? 'Typ pracy' : 'Work Type'}
          <span className="text-red-500 ml-1">*</span>
        </label>
        <div className="grid md:grid-cols-3 gap-3">
          {WORK_TYPES.map((type) => {
            const isSelected = preferredWorkTypes.includes(type.id);
            return (
              <button
                key={type.id}
                onClick={() => handleWorkTypeToggle(type.id)}
                className={`p-4 rounded-lg border-2 font-medium transition-all ${
                  isSelected
                    ? 'border-purple-600 bg-purple-50 text-purple-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                {language === 'pl' ? type.labelPL : type.labelEN}
              </button>
            );
          })}
        </div>
      </div>

      {/* Work Policy Template */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm font-medium text-gray-700">
            <FileText className="w-4 h-4 inline mr-2" />
            {language === 'pl' ? 'Schemat rozliczeń i dopłat' : 'Work Policy Template'}
          </label>
          <button
            onClick={() => setShowPolicyExplanation(!showPolicyExplanation)}
            className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
            {language === 'pl' ? 'Jak to działa?' : 'How does it work?'}
          </button>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          {language === 'pl'
            ? 'Wybierz schemat naliczania dopłat (weekend/święta/noc/wyjazdy). Wpływa na Twoje rozliczenia.'
            : 'Choose how surcharges are calculated (weekend/holiday/night/travel). Affects your payouts.'}
        </p>
        
        {/* Explanation Accordion */}
        {showPolicyExplanation && (
          <div className="mb-4 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-4">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="differences" className="border-b-0">
                <AccordionTrigger className="text-base font-semibold text-gray-900 py-2">
                  {language === 'pl' ? '📊 Kluczowe różnice' : '📊 Key Differences'}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-gray-700 space-y-3">
                  <div className="bg-white rounded-lg p-4 border border-blue-100">
                    <div className="flex items-start gap-3 mb-3">
                      <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">
                          {language === 'pl' ? 'Employment (PL Baseline)' : 'Employment (PL Baseline)'}
                        </h4>
                        <ul className="space-y-1 text-sm text-gray-600">
                          <li>• {language === 'pl' ? 'Stałe zatrudnienie i przewidywalność' : 'Stable employment and predictability'}</li>
                          <li>• {language === 'pl' ? 'Dyspozycyjność w określonych godzinach' : 'Availability during set hours'}</li>
                          <li>• {language === 'pl' ? 'Rozliczenia pracownicze (payroll)' : 'Payroll-based compensation'}</li>
                          <li>• {language === 'pl' ? 'Gwarantowane minimalne dopłaty prawne' : 'Guaranteed legal minimum surcharges'}</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg p-4 border border-green-100">
                    <div className="flex items-start gap-3">
                      <Briefcase className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">
                          {language === 'pl' ? 'B2B Film Market Default' : 'B2B Film Market Default'}
                        </h4>
                        <ul className="space-y-1 text-sm text-gray-600">
                          <li>• {language === 'pl' ? 'Freelance i elastyczność' : 'Freelance and flexibility'}</li>
                          <li>• {language === 'pl' ? 'Większa zmienność projektów' : 'Higher project variability'}</li>
                          <li>• {language === 'pl' ? 'Rozliczanie per projekt lub task' : 'Project or task-based billing'}</li>
                          <li>• {language === 'pl' ? 'Potencjalnie wyższy dochód' : 'Potentially higher income'}</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="examples" className="border-b-0">
                <AccordionTrigger className="text-base font-semibold text-gray-900 py-2">
                  {language === 'pl' ? '💡 Kiedy który wybrać?' : '💡 When to choose which?'}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-gray-700 space-y-3">
                  <div className="space-y-3">
                    {/* Example 1 */}
                    <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
                      <h5 className="font-semibold text-gray-900 mb-2">
                        {language === 'pl' ? '🎬 Scenariusz 1: Nowy talent na rynku' : '🎬 Scenario 1: New talent on the market'}
                      </h5>
                      <p className="text-sm text-gray-600 mb-2">
                        {language === 'pl'
                          ? 'Dopiero zaczynasz karierę w filmie i chcesz stabilności, przewidywalnych zarobków oraz ochrony prawnej.'
                          : 'You\'re starting your film career and want stability, predictable income, and legal protection.'}
                      </p>
                      <div className="text-xs font-medium text-blue-700 bg-blue-50 rounded px-2 py-1 inline-block">
                        ✓ {language === 'pl' ? 'Wybierz Employment' : 'Choose Employment'}
                      </div>
                    </div>

                    {/* Example 2 */}
                    <div className="bg-white rounded-lg p-4 border-l-4 border-green-500">
                      <h5 className="font-semibold text-gray-900 mb-2">
                        {language === 'pl' ? '🚀 Scenariusz 2: Doświadczony freelancer' : '🚀 Scenario 2: Experienced freelancer'}
                      </h5>
                      <p className="text-sm text-gray-600 mb-2">
                        {language === 'pl'
                          ? 'Masz doświadczenie, pracujesz na wielu projektach jednocześnie i chcesz maksymalnej elastyczności oraz potencjalnie wyższych stawek.'
                          : 'You have experience, work on multiple projects simultaneously, and want maximum flexibility with potentially higher rates.'}
                      </p>
                      <div className="text-xs font-medium text-green-700 bg-green-50 rounded px-2 py-1 inline-block">
                        ✓ {language === 'pl' ? 'Wybierz B2B' : 'Choose B2B'}
                      </div>
                    </div>

                    {/* Example 3 */}
                    <div className="bg-white rounded-lg p-4 border-l-4 border-amber-500">
                      <h5 className="font-semibold text-gray-900 mb-2">
                        {language === 'pl' ? '🎯 Scenariusz 3: Długoterminowy projekt serialowy' : '🎯 Scenario 3: Long-term series project'}
                      </h5>
                      <p className="text-sm text-gray-600 mb-2">
                        {language === 'pl'
                          ? 'Pracujesz przy serialu przez kilka miesięcy, potrzebujesz stabilności i pewności rozliczeń zgodnie z prawem pracy.'
                          : 'You\'re working on a TV series for several months, need stability and compensation certainty according to labor law.'}
                      </p>
                      <div className="text-xs font-medium text-blue-700 bg-blue-50 rounded px-2 py-1 inline-block">
                        ✓ {language === 'pl' ? 'Wybierz Employment' : 'Choose Employment'}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <p className="text-xs text-amber-800">
                      <Info className="w-3.5 h-3.5 inline mr-1" />
                      {language === 'pl'
                        ? 'Możesz później zmienić schemat w ustawieniach profilu. Wybierz to, co najlepiej pasuje do Twojej obecnej sytuacji.'
                        : 'You can change the scheme later in your profile settings. Choose what best fits your current situation.'}
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        )}
        
        <div className="space-y-3">
          {/* Employment */}
          <button
            onClick={() => handleWorkPolicyTemplateChange('employment')}
            className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
              workPolicyTemplate === 'employment'
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-900">
                  {POLICY_TEMPLATE_CONFIG.employment.name[language]}
                </span>
              </div>
              <PolicyTemplateBadge template="employment" size="sm" showTooltip={false} />
            </div>
            <p className="text-sm text-gray-600">
              {POLICY_TEMPLATE_CONFIG.employment.description[language]}
            </p>
          </button>
          
          {/* B2B */}
          <button
            onClick={() => handleWorkPolicyTemplateChange('b2b')}
            className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
              workPolicyTemplate === 'b2b'
                ? 'border-green-600 bg-green-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-green-600" />
                <span className="font-semibold text-gray-900">
                  {POLICY_TEMPLATE_CONFIG.b2b.name[language]}
                </span>
              </div>
              <PolicyTemplateBadge template="b2b" size="sm" showTooltip={false} />
            </div>
            <p className="text-sm text-gray-600">
              {POLICY_TEMPLATE_CONFIG.b2b.description[language]}
            </p>
            <div className="mt-2 text-xs text-green-700 bg-green-100 rounded px-2 py-1 inline-block">
              {language === 'pl' ? '✨ Rekomendowany dla filmu' : '✨ Recommended for film'}
            </div>
          </button>
        </div>
        
        {/* Employment Info Card */}
        {workPolicyTemplate === 'employment' && (
          <div className="mt-4 bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-blue-900 mb-1">
                  {language === 'pl' 
                    ? 'Legal baseline Kodeksu Pracy (PL)'
                    : 'Legal baseline based on Polish Labor Code'}
                </p>
                <p className="text-sm text-blue-800">
                  {language === 'pl'
                    ? 'Ten schemat wymusza minimalne wymogi prawne: dodatek nocny (min. 20%), nadgodziny (50-100%), niedziele/święta (100%). Nie obniżamy stawek poniżej minimum.'
                    : 'This template enforces legal minimums: night allowance (min. 20%), overtime (50-100%), Sunday/holidays (100%). We do not reduce rates below minimum.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Willing to Travel */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          <MapPin className="w-4 h-4 inline mr-2" />
          {language === 'pl' ? 'Gotowość do podróży' : 'Willing to Travel'}
        </label>
        <div className="grid md:grid-cols-2 gap-3">
          <button
            onClick={() => handleTravelPreferenceChange('can_travel')}
            className={`p-4 rounded-lg border-2 font-medium transition-all ${
              travelPreference === 'can_travel'
                ? 'border-green-600 bg-green-50 text-green-700'
                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
            }`}
          >
            ✈️ {language === 'pl' ? 'Tak, mogę podróżować' : 'Yes, I can travel'}
          </button>
          <button
            onClick={() => handleTravelPreferenceChange('local_only')}
            className={`p-4 rounded-lg border-2 font-medium transition-all ${
              travelPreference === 'local_only'
                ? 'border-orange-600 bg-orange-50 text-orange-700'
                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
            }`}
          >
            🏠 {language === 'pl' ? 'Wolę pracę lokalną' : 'I prefer local work'}
          </button>
          <button
            onClick={() => handleTravelPreferenceChange('prefer_travel')}
            className={`p-4 rounded-lg border-2 font-medium transition-all ${
              travelPreference === 'prefer_travel'
                ? 'border-blue-600 bg-blue-50 text-blue-700'
                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
            }`}
          >
            🚀 {language === 'pl' ? 'Preferuję podróżować' : 'I prefer to travel'}
          </button>
        </div>
        {hasConflict && (
          <div className="mt-2 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>
              {language === 'pl'
                ? 'Wybierając pracę zdalną i preferencję podróżowania, musisz również wybrać pracę na planie.'
                : 'Selecting remote work and travel preference, you must also select on-location work.'}
            </span>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6 mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">
          {language === 'pl' ? 'Twoje preferencje' : 'Your Preferences'}
        </h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-center gap-2">
            <span className="text-blue-600">✓</span>
            <span>
              {preferredProjectTypes.length} {language === 'pl' ? 'typów projektów' : 'project types'}
            </span>
          </li>
          <li className="flex items-center gap-2">
            <span className="text-purple-600">✓</span>
            <span>
              {preferredWorkTypes.length} {language === 'pl' ? 'typów pracy' : 'work types'}
            </span>
          </li>
          {data.expectedHourlyRate && (
            <li className="flex items-center gap-2">
              <span className="text-green-600">✓</span>
              <span>
                {language === 'pl' ? 'Oczekiwana stawka' : 'Expected rate'}: {data.expectedHourlyRate} PLN/godzina
              </span>
            </li>
          )}
          <li className="flex items-center gap-2">
            <span className="text-gray-600">✓</span>
            <span>
              {language === 'pl' ? 'Schemat umowy' : 'Work Policy Template'}: {POLICY_TEMPLATE_CONFIG[workPolicyTemplate].name[language]}
            </span>
          </li>
          <li className="flex items-center gap-2">
            <span className="text-orange-600">✓</span>
            <span>
              {travelPreference === 'local_only'
                ? (language === 'pl' ? 'Praca lokalna' : 'Local work')
                : travelPreference === 'can_travel'
                ? (language === 'pl' ? 'Gotowy do podróży' : 'Willing to travel')
                : (language === 'pl' ? 'Preferuję podróżować' : 'I prefer to travel')}
            </span>
          </li>
        </ul>
      </div>

      {/* Help text */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-amber-800">
          💡 {language === 'pl'
            ? 'Te preferencje pomogą nam dopasować najlepsze projekty. Możesz je zawsze zmienić w ustawieniach.'
            : 'These preferences help us match the best projects. You can always change them in settings.'}
        </p>
      </div>

      {/* Info about matching logic */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          💡 {language === 'pl'
            ? 'System zawsze preferuje lokalnych talentów (niższe koszty podróży). Wyjazdy proponujemy tylko gdy jakość > cena lub brak lokalnych talentów.'
            : 'System always prefers local talents (lower travel costs). Travel is only proposed when quality > price or no local talents available.'}
        </p>
      </div>

      {/* Removed Next button - using WizardFooter instead */}
    </div>
  );
}
