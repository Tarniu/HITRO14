import { useState } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { Camera, Film, Scissors, Palette, Mic, Users } from 'lucide-react';
import { OnboardingData } from '../TalentOnboardingWizard';

interface RoleSelectionStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
}

const ROLES = [
  { id: 'director', icon: Film, colorClass: 'from-red-500 to-red-600', labelPL: 'Reżyser', labelEN: 'Director' },
  { id: 'dop', icon: Camera, colorClass: 'from-blue-500 to-blue-600', labelPL: 'DOP', labelEN: 'DOP' },
  { id: 'editor', icon: Scissors, colorClass: 'from-purple-500 to-purple-600', labelPL: 'Montażysta', labelEN: 'Editor' },
  { id: 'colorist', icon: Palette, colorClass: 'from-orange-500 to-orange-600', labelPL: 'Korektor barwny', labelEN: 'Colorist' },
  { id: 'sound_engineer', icon: Mic, colorClass: 'from-green-500 to-green-600', labelPL: 'Dźwiękowiec', labelEN: 'Sound Engineer' },
  { id: 'producer', icon: Users, colorClass: 'from-indigo-500 to-indigo-600', labelPL: 'Producent', labelEN: 'Producer' },
];

export function RoleSelectionStep({ data, onUpdate, onNext }: RoleSelectionStepProps) {
  const { language } = useI18n();
  const [selectedRole, setSelectedRole] = useState<string>(data.selectedRole || '');

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId);
    onUpdate({ selectedRole: roleId });
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === 'pl' ? 'Czym się zajmujesz?' : 'What do you do?'}
        </h2>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Wybierz swoją główną rolę w produkcji filmowej'
            : 'Select your main role in film production'}
        </p>
      </div>

      {/* Role Cards Grid */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        {ROLES.map((role) => {
          const Icon = role.icon;
          const isSelected = selectedRole === role.id;
          
          return (
            <button
              key={role.id}
              onClick={() => handleRoleSelect(role.id)}
              className={`
                relative p-6 rounded-lg border-2 transition-all text-left
                ${isSelected
                  ? 'border-blue-600 bg-blue-50 shadow-lg scale-105'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                }
              `}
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
              <div className="font-semibold text-gray-900">
                {language === 'pl' ? role.labelPL : role.labelEN}
              </div>
            </button>
          );
        })}
      </div>

      {/* Help text */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
        <p className="text-sm text-gray-600">
          {language === 'pl'
            ? 'Nie widzisz swojej roli? Nie martw się — będziesz mógł dodać więcej później.'
            : "Don't see your role? Don't worry — you can add more later."}
        </p>
      </div>

      {/* Next button (in case user wants to skip footer) */}
      {selectedRole && (
        <div className="mt-6 text-center">
          <button
            onClick={onNext}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
          >
            {language === 'pl' ? 'Dalej' : 'Next'}
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}