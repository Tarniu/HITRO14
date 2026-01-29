import { useState } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import {
  Camera, Film, Scissors, Palette, Mic, Users, Video, Clapperboard,
  Pen, ImageIcon, Volume2, Radio, Plane, Lightbulb, Focus,
  Sparkles, Music, MessageSquare, Megaphone, X, Search, ChevronDown
} from 'lucide-react';
import { OnboardingData } from '../TalentOnboardingWizard';

interface RoleSelectionStepEnhancedProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
}

const ALL_ROLES = [
  // Top 6 (shown as cards)
  { id: 'director', icon: Film, colorClass: 'from-red-500 to-red-600', labelPL: 'Reżyser', labelEN: 'Director', featured: true },
  { id: 'dop', icon: Camera, colorClass: 'from-blue-500 to-blue-600', labelPL: 'Operator / DOP', labelEN: 'DOP / Cinematographer', featured: true },
  { id: 'editor', icon: Scissors, colorClass: 'from-purple-500 to-purple-600', labelPL: 'Montażysta', labelEN: 'Editor', featured: true },
  { id: 'motion_designer', icon: Sparkles, colorClass: 'from-pink-500 to-pink-600', labelPL: 'Motion Designer', labelEN: 'Motion Designer', featured: true },
  { id: 'sound_engineer', icon: Mic, colorClass: 'from-green-500 to-green-600', labelPL: 'Dźwiękowiec', labelEN: 'Sound Engineer', featured: true },
  { id: 'producer', icon: Users, colorClass: 'from-indigo-500 to-indigo-600', labelPL: 'Producent', labelEN: 'Producer', featured: true },
  
  // Extended roles
  { id: 'colorist', icon: Palette, colorClass: 'from-orange-500 to-orange-600', labelPL: 'Kolorysta / Color Grading', labelEN: 'Colorist / Color Grading' },
  { id: 'post_producer', icon: Clapperboard, colorClass: 'from-teal-500 to-teal-600', labelPL: 'Koordynator postprodukcji', labelEN: 'Post Producer' },
  { id: 'screenwriter', icon: Pen, colorClass: 'from-gray-600 to-gray-700', labelPL: 'Scenarzysta / Copywriter', labelEN: 'Screenwriter / Copywriter' },
  { id: 'photographer', icon: ImageIcon, colorClass: 'from-yellow-500 to-yellow-600', labelPL: 'Fotograf / Stills', labelEN: 'Photographer / Stills' },
  { id: 'voice_talent', icon: Radio, colorClass: 'from-purple-400 to-purple-500', labelPL: 'Lektor / Voice', labelEN: 'Voice Talent' },
  { id: 'actor', icon: MessageSquare, colorClass: 'from-rose-500 to-rose-600', labelPL: 'Aktor / Talent on-camera', labelEN: 'Actor / On-camera Talent' },
  { id: 'drone_operator', icon: Plane, colorClass: 'from-sky-500 to-sky-600', labelPL: 'Operator drona', labelEN: 'Drone Operator' },
  { id: 'gaffer', icon: Lightbulb, colorClass: 'from-amber-500 to-amber-600', labelPL: 'Gaffer / Oświetleniowiec', labelEN: 'Gaffer / Lighting' },
  { id: 'first_ac', icon: Focus, colorClass: 'from-cyan-500 to-cyan-600', labelPL: '1st AC / Focus Puller', labelEN: '1st AC / Focus Puller' },
  { id: 'makeup_stylist', icon: Sparkles, colorClass: 'from-fuchsia-500 to-fuchsia-600', labelPL: 'Make-up / Stylistka', labelEN: 'Make-up / Stylist' },
  { id: 'sound_designer', icon: Volume2, colorClass: 'from-emerald-500 to-emerald-600', labelPL: 'Sound Designer / Mix', labelEN: 'Sound Designer / Mix' },
  { id: 'shorts_editor', icon: Video, colorClass: 'from-violet-500 to-violet-600', labelPL: 'Editor (Shorts / Ads)', labelEN: 'Editor (Shorts / Ads)' },
];

export function RoleSelectionStepEnhanced({ data, onUpdate, onNext }: RoleSelectionStepEnhancedProps) {
  const { language } = useI18n();
  const [selectedRoles, setSelectedRoles] = useState<string[]>(data.selectedRoles || []);
  const [showMoreRoles, setShowMoreRoles] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [applyingForPM, setApplyingForPM] = useState(data.applyingForPM || false);

  const MAX_ROLES = 3;
  const featuredRoles = ALL_ROLES.filter(r => r.featured);
  const moreRoles = ALL_ROLES.filter(r => !r.featured);

  const filteredMoreRoles = searchQuery
    ? moreRoles.filter(role =>
        (language === 'pl' ? role.labelPL : role.labelEN)
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      )
    : moreRoles;

  const handleRoleToggle = (roleId: string) => {
    let newRoles: string[];
    
    if (selectedRoles.includes(roleId)) {
      newRoles = selectedRoles.filter(r => r !== roleId);
    } else {
      if (selectedRoles.length >= MAX_ROLES) {
        return; // Max reached
      }
      newRoles = [...selectedRoles, roleId];
    }
    
    setSelectedRoles(newRoles);
    onUpdate({ selectedRoles: newRoles });

    // Auto-enable PM toggle if producer selected
    if (roleId === 'producer' && !selectedRoles.includes('producer')) {
      setApplyingForPM(true);
      onUpdate({ applyingForPM: true });
    }
  };

  const handleRemoveRole = (roleId: string) => {
    const newRoles = selectedRoles.filter(r => r !== roleId);
    setSelectedRoles(newRoles);
    onUpdate({ selectedRoles: newRoles });
  };

  const handlePMToggle = (value: boolean) => {
    setApplyingForPM(value);
    onUpdate({ applyingForPM: value });
  };

  const getIconForRole = (roleId: string) => {
    return ALL_ROLES.find(r => r.id === roleId)?.icon || Users;
  };

  const getLabelForRole = (roleId: string) => {
    const role = ALL_ROLES.find(r => r.id === roleId);
    return language === 'pl' ? role?.labelPL : role?.labelEN;
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === 'pl' ? 'Czym się zajmujesz?' : 'What do you do?'}
        </h2>
        <p className="text-gray-600 mb-2">
          {language === 'pl'
            ? 'Wybierz od 1 do 3 ról w produkcji filmowej'
            : 'Select 1 to 3 roles in film production'}
        </p>
        <p className="text-sm text-gray-500">
          {language === 'pl'
            ? `Wybrano: ${selectedRoles.length}/${MAX_ROLES}`
            : `Selected: ${selectedRoles.length}/${MAX_ROLES}`}
        </p>
      </div>

      {/* Selected Roles Pills */}
      {selectedRoles.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2 justify-center">
          {selectedRoles.map((roleId) => {
            const Icon = getIconForRole(roleId);
            return (
              <div
                key={roleId}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full"
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">{getLabelForRole(roleId)}</span>
                <button
                  onClick={() => handleRemoveRole(roleId)}
                  className="hover:bg-blue-200 rounded-full p-0.5 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Featured Role Cards Grid */}
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        {featuredRoles.map((role) => {
          const Icon = role.icon;
          const isSelected = selectedRoles.includes(role.id);
          const isDisabled = !isSelected && selectedRoles.length >= MAX_ROLES;
          
          return (
            <button
              key={role.id}
              onClick={() => handleRoleToggle(role.id)}
              disabled={isDisabled}
              className={`
                relative p-6 rounded-lg border-2 transition-all text-left
                ${isSelected
                  ? 'border-blue-600 bg-blue-50 shadow-lg scale-105'
                  : isDisabled
                  ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                }
              `}
              title={isDisabled && !isSelected ? (language === 'pl' ? 'Maksymalnie 3 role — możesz zmienić później' : 'Maximum 3 roles — you can change later') : ''}
            >
              {/* Selected indicator */}
              {isSelected && (
                <div className="absolute top-3 right-3 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}

              {/* Icon */}
              <div className={`w-12 h-12 bg-gradient-to-r ${role.colorClass} rounded-lg flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6 text-white" />
              </div>

              {/* Label */}
              <div className="font-semibold text-gray-900 text-sm">
                {language === 'pl' ? role.labelPL : role.labelEN}
              </div>
            </button>
          );
        })}
      </div>

      {/* More Roles Button/Drawer */}
      <div className="mb-8">
        <button
          onClick={() => setShowMoreRoles(!showMoreRoles)}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
        >
          <Search className="w-4 h-4" />
          {language === 'pl' ? 'Więcej ról' : 'More roles'}
          <ChevronDown className={`w-4 h-4 transition-transform ${showMoreRoles ? 'rotate-180' : ''}`} />
        </button>

        {showMoreRoles && (
          <div className="mt-4 border border-gray-200 rounded-lg p-4 bg-gray-50">
            {/* Search */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'pl' ? 'Szukaj roli...' : 'Search role...'}
              className="w-full px-4 py-2 mb-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            {/* More Roles Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-96 overflow-y-auto">
              {filteredMoreRoles.map((role) => {
                const Icon = role.icon;
                const isSelected = selectedRoles.includes(role.id);
                const isDisabled = !isSelected && selectedRoles.length >= MAX_ROLES;

                return (
                  <button
                    key={role.id}
                    onClick={() => handleRoleToggle(role.id)}
                    disabled={isDisabled}
                    className={`
                      flex items-center gap-3 p-3 rounded-lg border transition-all text-left text-sm
                      ${isSelected
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : isDisabled
                        ? 'border-gray-200 bg-gray-100 opacity-50 cursor-not-allowed'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                      }
                    `}
                  >
                    <div className={`w-8 h-8 bg-gradient-to-r ${role.colorClass} rounded flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-medium text-xs">
                      {language === 'pl' ? role.labelPL : role.labelEN}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* PM Application Toggle */}
      {(selectedRoles.includes('producer') || applyingForPM) && (
        <div className="mb-8 p-6 bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg">
          <div className="flex items-start gap-4">
            <input
              type="checkbox"
              id="pm-toggle"
              checked={applyingForPM}
              onChange={(e) => handlePMToggle(e.target.checked)}
              className="mt-1 w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
            />
            <div className="flex-1">
              <label htmlFor="pm-toggle" className="font-semibold text-gray-900 cursor-pointer">
                {language === 'pl'
                  ? 'Aplikuję jako Production Manager (Opiekun projektu)'
                  : 'Apply as Production Manager (Project Coordinator)'}
              </label>
              <p className="text-sm text-gray-600 mt-1">
                {language === 'pl'
                  ? 'Production Manager koordynuje projekty, kontaktuje się z klientami i przydziela zadania talentom. Wymaga doświadczenia i wysokiej dostępności.'
                  : 'Production Manager coordinates projects, communicates with clients, and assigns tasks to talents. Requires experience and high availability.'}
              </p>
              {applyingForPM && (
                <div className="mt-3 text-xs text-indigo-700 bg-indigo-100 px-3 py-2 rounded">
                  ℹ️ {language === 'pl'
                    ? 'Dodatkowe wymagania PM pojawią się w kolejnych krokach.'
                    : 'Additional PM requirements will appear in next steps.'}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {!selectedRoles.includes('producer') && !applyingForPM && (
        <div className="mb-8 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <button
            onClick={() => handlePMToggle(true)}
            className="text-sm text-gray-700 hover:text-gray-900 flex items-center gap-2"
          >
            <Users className="w-4 h-4" />
            {language === 'pl'
              ? 'Chcesz też aplikować jako Production Manager?'
              : 'Want to also apply as Production Manager?'}
          </button>
        </div>
      )}

      {/* Help text */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center mb-6">
        <p className="text-sm text-gray-600">
          {language === 'pl'
            ? 'Możesz dodać więcej ról później w ustawieniach profilu.'
            : 'You can add more roles later in profile settings.'}
        </p>
      </div>
    </div>
  );
}