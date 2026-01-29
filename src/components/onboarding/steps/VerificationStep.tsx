import { useI18n } from '../../../contexts/I18nContext';
import { CheckCircle, User, Mail, Phone, MapPin, Award, Star, Link, Calendar, Clock, Briefcase, Edit2 } from 'lucide-react';
import { OnboardingData } from '../TalentOnboardingWizard';
import { VerificationBadge } from '../components/VerificationBadge';
import { IdentityVerificationCard } from '../components/IdentityVerificationCard';
import { ExperienceProofCard } from '../components/ExperienceProofCard';
import { useState } from 'react';

interface VerificationStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
  onGoToStep: (step: number) => void;
  userId?: string;
}

export function VerificationStep({ data, onUpdate, onNext, onGoToStep, userId }: VerificationStepProps) {
  const { language } = useI18n();

  const getExperienceLevelLabel = (level: string) => {
    const levels: Record<string, { pl: string; en: string }> = {
      junior: { pl: 'Junior (0-2 lata)', en: 'Junior (0-2 years)' },
      mid: { pl: 'Mid (3-5 lat)', en: 'Mid (3-5 years)' },
      senior: { pl: 'Senior (6-10 lat)', en: 'Senior (6-10 years)' },
      expert: { pl: 'Expert (10+ lat)', en: 'Expert (10+ years)' },
    };
    return language === 'pl' ? levels[level]?.pl : levels[level]?.en;
  };

  const getRoleLabel = (roleId: string) => {
    const roles: Record<string, { pl: string; en: string }> = {
      director: { pl: 'Reżyser', en: 'Director' },
      dop: { pl: 'DOP', en: 'DOP' },
      editor: { pl: 'Montażysta', en: 'Editor' },
      colorist: { pl: 'Korektor barwny', en: 'Colorist' },
      sound_engineer: { pl: 'Dźwiękowiec', en: 'Sound Engineer' },
      producer: { pl: 'Producent', en: 'Producer' },
    };
    return language === 'pl' ? roles[roleId]?.pl : roles[roleId]?.en;
  };

  const [verificationStatus, setVerificationStatus] = useState({
    identity: false,
    experience: false,
  });

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-400 to-green-600 rounded-full mb-4">
          <CheckCircle className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === 'pl' ? 'Zweryfikuj swoje dane' : 'Verify Your Information'}
        </h2>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Sprawdź wszystko przed zakończeniem'
            : 'Review everything before completing'}
        </p>
      </div>

      {/* Summary Sections */}
      <div className="space-y-4">
        {/* Personal Info */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <User className="w-5 h-5 text-blue-600" />
              {language === 'pl' ? 'Dane osobowe' : 'Personal Information'}
            </h3>
            <button
              onClick={() => onGoToStep(2)}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <Edit2 className="w-4 h-4" />
              {language === 'pl' ? 'Edytuj' : 'Edit'}
            </button>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-gray-700">
              <User className="w-4 h-4 text-gray-400" />
              <span>{data.fullName || '-'}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Mail className="w-4 h-4 text-gray-400" />
              <span>{data.email || '-'}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Phone className="w-4 h-4 text-gray-400" />
              <span>{data.phone || '-'}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span>{data.city}, {data.country}</span>
            </div>
          </div>
        </div>

        {/* Role */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-purple-600" />
              {language === 'pl' ? 'Rola' : 'Role'}
            </h3>
            <button
              onClick={() => onGoToStep(1)}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <Edit2 className="w-4 h-4" />
              {language === 'pl' ? 'Edytuj' : 'Edit'}
            </button>
          </div>
          <div className="text-sm text-gray-700">
            {data.selectedRole ? getRoleLabel(data.selectedRole) : '-'}
          </div>
        </div>

        {/* Skills & Experience */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-600" />
              {language === 'pl' ? 'Umiejętności' : 'Skills'}
            </h3>
            <button
              onClick={() => onGoToStep(3)}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <Edit2 className="w-4 h-4" />
              {language === 'pl' ? 'Edytuj' : 'Edit'}
            </button>
          </div>
          <div className="space-y-3">
            <div className="text-sm">
              <span className="text-gray-500">{language === 'pl' ? 'Doświadczenie' : 'Experience'}:</span>
              <span className="ml-2 text-gray-900 font-medium">
                {data.experienceLevel ? getExperienceLevelLabel(data.experienceLevel) : '-'}
              </span>
            </div>
            {data.skills && data.skills.length > 0 && (
              <div>
                <div className="text-xs text-gray-500 mb-2">{language === 'pl' ? 'Umiejętności' : 'Skills'}:</div>
                <div className="flex flex-wrap gap-2">
                  {data.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Portfolio */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Link className="w-5 h-5 text-green-600" />
              {language === 'pl' ? 'Portfolio' : 'Portfolio'}
            </h3>
            <button
              onClick={() => onGoToStep(4)}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <Edit2 className="w-4 h-4" />
              {language === 'pl' ? 'Edytuj' : 'Edit'}
            </button>
          </div>
          {data.portfolioLinks && data.portfolioLinks.length > 0 ? (
            <div className="space-y-2">
              {data.portfolioLinks.map((link) => (
                <div key={link.id} className="text-sm">
                  <div className="font-medium text-gray-900">{link.title}</div>
                  <div className="text-blue-600 text-xs truncate">{link.url}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">{language === 'pl' ? 'Nie dodano' : 'Not added'}</p>
          )}
        </div>

        {/* Availability */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              {language === 'pl' ? 'Dostępność' : 'Availability'}
            </h3>
            <button
              onClick={() => onGoToStep(5)}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <Edit2 className="w-4 h-4" />
              {language === 'pl' ? 'Edytuj' : 'Edit'}
            </button>
          </div>
          <div className="space-y-2 text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span>
                {data.availableDays?.length || 0} {language === 'pl' ? 'dni/tydzień' : 'days/week'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <span>{data.hoursPerWeek || 0}h/tydzień</span>
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-orange-600" />
              {language === 'pl' ? 'Preferencje' : 'Preferences'}
            </h3>
            <button
              onClick={() => onGoToStep(6)}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <Edit2 className="w-4 h-4" />
              {language === 'pl' ? 'Edytuj' : 'Edit'}
            </button>
          </div>
          <div className="space-y-2 text-sm text-gray-700">
            <div>
              <span className="text-gray-500">{language === 'pl' ? 'Typy projektów' : 'Project types'}:</span>
              <span className="ml-2">{data.preferredProjectTypes?.length || 0}</span>
            </div>
            <div>
              <span className="text-gray-500">{language === 'pl' ? 'Typy pracy' : 'Work types'}:</span>
              <span className="ml-2">{data.preferredWorkTypes?.length || 0}</span>
            </div>
            {data.minDayRate && (
              <div>
                <span className="text-gray-500">{language === 'pl' ? 'Min. stawka' : 'Min. rate'}:</span>
                <span className="ml-2 font-medium">{data.minDayRate} PLN/dzień</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Verification Cards */}
      <div className="space-y-4 mt-8">
        <IdentityVerificationCard
          email={data.email || ''}
          phone={data.phone || ''}
          userId={userId}
          onVerify={(type, status) => {
            if (type === 'email') onUpdate({ emailVerified: status });
            if (type === 'phone') onUpdate({ phoneVerified: status });
            if (type === 'selfie') onUpdate({ selfieVerified: status });
          }}
        />
        <ExperienceProofCard
          onUpdate={(verificationData) => onUpdate(verificationData)}
        />
      </div>

      {/* Confirmation message */}
      <div className="mt-8 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">
              {language === 'pl' ? 'Wszystko wygląda dobrze?' : 'Everything looks good?'}
            </h4>
            <p className="text-sm text-gray-700">
              {language === 'pl'
                ? 'Kliknij "Zakończ", aby zapisać profil i rozpocząć otrzymywanie ofert. Możesz zawsze wrócić i edytować swoje dane w ustawieniach.'
                : 'Click "Complete" to save your profile and start receiving offers. You can always come back and edit your information in settings.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}