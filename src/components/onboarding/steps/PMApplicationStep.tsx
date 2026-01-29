import { useState } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { Users, CheckCircle, AlertCircle, Clock, MessageSquare } from 'lucide-react';
import { OnboardingData } from '../TalentOnboardingWizard';

interface PMApplicationStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
  onSkip: () => void;
}

export function PMApplicationStep({ data, onUpdate, onNext, onSkip }: PMApplicationStepProps) {
  const { language } = useI18n();
  
  const [pmYearsExperience, setPmYearsExperience] = useState(data.pmYearsExperience || 0);
  const [pmCommunicationAgreed, setPmCommunicationAgreed] = useState(data.pmCommunicationAgreed || false);
  const [pmAvailabilityAgreed, setPmAvailabilityAgreed] = useState(data.pmAvailabilityAgreed || false);
  const [pmProjectDescription, setPmProjectDescription] = useState(data.pmProjectDescription || '');
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (pmYearsExperience < 2) {
      newErrors.experience = language === 'pl' 
        ? 'Production Manager wymaga minimum 2 lat doświadczenia' 
        : 'Production Manager requires minimum 2 years of experience';
    }

    if (!pmCommunicationAgreed) {
      newErrors.communication = language === 'pl' 
        ? 'Musisz potwierdzić dobre umiejętności komunikacji' 
        : 'You must confirm good communication skills';
    }

    if (!pmAvailabilityAgreed) {
      newErrors.availability = language === 'pl' 
        ? 'Musisz potwierdzić wysoką dostępność' 
        : 'You must confirm high availability';
    }

    if (!pmProjectDescription.trim() || pmProjectDescription.trim().length < 50) {
      newErrors.description = language === 'pl' 
        ? 'Opisz w minimum 2-3 zdaniach (min. 50 znaków)' 
        : 'Describe in at least 2-3 sentences (min. 50 characters)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onUpdate({
        pmYearsExperience,
        pmCommunicationAgreed,
        pmAvailabilityAgreed,
        pmProjectDescription,
        pmApplicationStatus: 'pending',
      });
      onNext();
    }
  };

  const handleExperienceChange = (value: number) => {
    setPmYearsExperience(value);
    onUpdate({ pmYearsExperience: value });
    if (errors.experience && value >= 2) {
      setErrors(prev => ({ ...prev, experience: '' }));
    }
  };

  const meetsRequirements = pmYearsExperience >= 2 && pmCommunicationAgreed && pmAvailabilityAgreed && pmProjectDescription.trim().length >= 50;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full mb-4">
          <Users className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === 'pl' ? 'Aplikacja Production Manager' : 'Production Manager Application'}
        </h2>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Uzupełnij wymagania, aby aplikować na rolę Opiekuna Projektu'
            : 'Complete requirements to apply for Project Coordinator role'}
        </p>
      </div>

      {/* What is PM */}
      <div className="mb-8 p-6 bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg">
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-600" />
          {language === 'pl' ? 'Czym jest Production Manager?' : 'What is a Production Manager?'}
        </h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-indigo-600 mt-0.5">✓</span>
            <span>{language === 'pl' 
              ? 'Koordynujesz projekty od briefu po dostawę' 
              : 'You coordinate projects from brief to delivery'}</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-600 mt-0.5">✓</span>
            <span>{language === 'pl' 
              ? 'Komunikujesz się z klientami i przydzielasz zadania talentom' 
              : 'You communicate with clients and assign tasks to talents'}</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-pink-600 mt-0.5">✓</span>
            <span>{language === 'pl' 
              ? 'Zarabiasz base fee + success bonuses (bez kar)' 
              : 'You earn base fee + success bonuses (no penalties)'}</span>
          </li>
        </ul>
      </div>

      {/* Requirements Form */}
      <div className="space-y-6">
        {/* 1. Years of Experience */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <label className="block text-sm font-medium text-gray-900 mb-3">
            1. {language === 'pl' ? 'Doświadczenie w produkcji filmowej' : 'Experience in film production'}
            <span className="text-red-500 ml-1">*</span>
          </label>
          <select
            value={pmYearsExperience}
            onChange={(e) => handleExperienceChange(Number(e.target.value))}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
              errors.experience ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value={0}>{language === 'pl' ? 'Wybierz...' : 'Select...'}</option>
            <option value={1}>{language === 'pl' ? '0-1 rok (niewystarczające)' : '0-1 year (insufficient)'}</option>
            <option value={2}>{language === 'pl' ? '2-3 lata' : '2-3 years'}</option>
            <option value={4}>{language === 'pl' ? '4-5 lat' : '4-5 years'}</option>
            <option value={6}>{language === 'pl' ? '6-8 lat' : '6-8 years'}</option>
            <option value={9}>{language === 'pl' ? '9+ lat' : '9+ years'}</option>
          </select>
          {errors.experience && (
            <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              {errors.experience}
            </p>
          )}
          {pmYearsExperience >= 2 && (
            <p className="text-green-600 text-sm mt-2 flex items-center gap-1">
              <CheckCircle className="w-4 h-4" />
              {language === 'pl' ? 'Wymaganie spełnione' : 'Requirement met'}
            </p>
          )}
        </div>

        {/* 2. Communication Skills */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="communication"
              checked={pmCommunicationAgreed}
              onChange={(e) => {
                setPmCommunicationAgreed(e.target.checked);
                onUpdate({ pmCommunicationAgreed: e.target.checked });
                if (errors.communication && e.target.checked) {
                  setErrors(prev => ({ ...prev, communication: '' }));
                }
              }}
              className={`mt-1 w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500 ${
                errors.communication ? 'border-red-500' : ''
              }`}
            />
            <div className="flex-1">
              <label htmlFor="communication" className="text-sm font-medium text-gray-900 cursor-pointer">
                2. {language === 'pl' 
                  ? 'Potwierdzam, że mam dobre umiejętności komunikacji i interpersonalne' 
                  : 'I confirm I have good communication and interpersonal skills'}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <p className="text-xs text-gray-600 mt-1">
                {language === 'pl'
                  ? 'PM codziennie komunikuje się z klientami i talentami — jasna i profesjonalna komunikacja jest kluczowa.'
                  : 'PM communicates daily with clients and talents — clear and professional communication is key.'}
              </p>
              {errors.communication && (
                <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.communication}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 3. Availability */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="availability"
              checked={pmAvailabilityAgreed}
              onChange={(e) => {
                setPmAvailabilityAgreed(e.target.checked);
                onUpdate({ pmAvailabilityAgreed: e.target.checked });
                if (errors.availability && e.target.checked) {
                  setErrors(prev => ({ ...prev, availability: '' }));
                }
              }}
              className={`mt-1 w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500 ${
                errors.availability ? 'border-red-500' : ''
              }`}
            />
            <div className="flex-1">
              <label htmlFor="availability" className="text-sm font-medium text-gray-900 cursor-pointer">
                3. {language === 'pl' 
                  ? 'Potwierdzam wysoką dostępność, także poza standardowymi godzinami' 
                  : 'I confirm high availability, including outside standard hours'}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <p className="text-xs text-gray-600 mt-1">
                {language === 'pl'
                  ? 'PM może być kontaktowany w nagłych sytuacjach (deadline, client emergency). Nie codziennie, ale musisz być gotowy.'
                  : 'PM may be contacted in urgent situations (deadline, client emergency). Not daily, but you must be ready.'}
              </p>
              {errors.availability && (
                <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.availability}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 4. Project Management Description */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <label className="block text-sm font-medium text-gray-900 mb-3">
            <MessageSquare className="w-4 h-4 inline mr-2" />
            4. {language === 'pl' 
              ? 'Opisz w 2-3 zdaniach: jak prowadzisz projekt?' 
              : 'Describe in 2-3 sentences: how do you manage a project?'}
            <span className="text-red-500 ml-1">*</span>
          </label>
          <textarea
            value={pmProjectDescription}
            onChange={(e) => {
              setPmProjectDescription(e.target.value);
              onUpdate({ pmProjectDescription: e.target.value });
              if (errors.description && e.target.value.length >= 50) {
                setErrors(prev => ({ ...prev, description: '' }));
              }
            }}
            placeholder={language === 'pl'
              ? 'np. Zaczynam od szczegółowego briefu z klientem, aby zrozumieć cele. Następnie wybieram odpowiednich talentów, tworzę timeline i monitoruję postępy. Utrzymuję stałą komunikację z klientem i zespołem...'
              : 'e.g. I start with a detailed client brief to understand goals. Then I select the right talents, create a timeline, and monitor progress. I maintain constant communication with the client and team...'}
            rows={5}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none ${
              errors.description ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-gray-500">
              {pmProjectDescription.length}/50+ {language === 'pl' ? 'znaków' : 'characters'}
            </p>
            {pmProjectDescription.length >= 50 && (
              <p className="text-green-600 text-xs flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" />
                {language === 'pl' ? 'Wystarczająco szczegółowe' : 'Sufficiently detailed'}
              </p>
            )}
          </div>
          {errors.description && (
            <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              {errors.description}
            </p>
          )}
        </div>
      </div>

      {/* Status Summary */}
      <div className={`mt-8 p-6 rounded-lg border-2 ${
        meetsRequirements 
          ? 'bg-green-50 border-green-200' 
          : 'bg-gray-50 border-gray-200'
      }`}>
        <div className="flex items-start gap-3">
          {meetsRequirements ? (
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
          ) : (
            <Clock className="w-6 h-6 text-gray-400 flex-shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">
              {meetsRequirements
                ? (language === 'pl' ? 'Gotowe do przesłania!' : 'Ready to submit!')
                : (language === 'pl' ? 'Uzupełnij wszystkie wymagania' : 'Complete all requirements')}
            </h4>
            <p className="text-sm text-gray-700 mb-3">
              {meetsRequirements
                ? (language === 'pl' 
                  ? 'Twoja aplikacja zostanie zweryfikowana przez zespół HITRO w ciągu 24-48h. Otrzymasz powiadomienie na email.' 
                  : 'Your application will be reviewed by HITRO team within 24-48h. You\'ll receive email notification.')
                : (language === 'pl'
                  ? 'Wypełnij wszystkie 4 wymagania powyżej, aby przesłać aplikację.'
                  : 'Fill all 4 requirements above to submit the application.')}
            </p>
            {meetsRequirements && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                <Clock className="w-3.5 h-3.5" />
                {language === 'pl' ? 'Status: Oczekuje na weryfikację' : 'Status: Pending review'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="mt-8 flex items-center justify-between gap-4">
        <button
          onClick={onSkip}
          className="px-6 py-3 text-gray-700 hover:text-gray-900 font-medium transition-colors"
        >
          {language === 'pl' ? 'Pomiń teraz' : 'Skip for now'}
        </button>
        <button
          onClick={handleSubmit}
          disabled={!meetsRequirements}
          className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {language === 'pl' ? 'Wyślij aplikację' : 'Submit application'}
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
      </div>

      {/* Help text */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          💡 {language === 'pl'
            ? 'Możesz wrócić do tej aplikacji później w ustawieniach profilu. Nie musisz uzupełniać teraz.'
            : 'You can return to this application later in profile settings. You don\'t have to complete it now.'}
        </p>
      </div>
    </div>
  );
}
