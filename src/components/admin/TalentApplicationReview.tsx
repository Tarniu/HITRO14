import { useState } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { TalentApplication, VerificationLevel } from '../../types/talentApplication';
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MapPin, 
  Globe,
  Briefcase,
  Award,
  Calendar,
  Clock,
  Shield,
  CheckCircle,
  XCircle,
  AlertCircle,
  ExternalLink,
  Image,
  TrendingUp,
  Users
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { ApplicationDecisionPanel } from './ApplicationDecisionPanel';

interface TalentApplicationReviewProps {
  application: TalentApplication;
  onClose: () => void;
}

export function TalentApplicationReview({ application, onClose }: TalentApplicationReviewProps) {
  const { language } = useI18n();

  const handleDecisionMade = () => {
    // Reload and go back to queue
    onClose();
  };

  const getVerificationLevelInfo = (level: VerificationLevel) => {
    const levels = {
      0: { 
        label: language === 'pl' ? 'Niezweryfikowany' : 'Unverified',
        color: 'text-gray-600',
        icon: '○',
        description: language === 'pl' ? 'Brak weryfikacji' : 'No verification'
      },
      1: { 
        label: language === 'pl' ? 'Weryfikacja tożsamości' : 'Identity Verified',
        color: 'text-blue-600',
        icon: '◔',
        description: language === 'pl' ? 'Email i telefon zweryfikowane' : 'Email and phone verified'
      },
      2: { 
        label: language === 'pl' ? 'Weryfikacja umiejętności' : 'Skill Verified',
        color: 'text-green-600',
        icon: '◑',
        description: language === 'pl' ? 'Portfolio i umiejętności sprawdzone' : 'Portfolio and skills checked'
      },
      3: { 
        label: language === 'pl' ? 'Certyfikowany HITRO' : 'HITRO Certified',
        color: 'text-purple-600',
        icon: '●',
        description: language === 'pl' ? 'Pełna weryfikacja i rekomendacja' : 'Full verification and recommendation'
      },
    };
    return levels[level];
  };

  const currentLevel = getVerificationLevelInfo(application.verificationLevel);
  const nextLevel = application.verificationLevel < 3 ? getVerificationLevelInfo((application.verificationLevel + 1) as VerificationLevel) : null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={onClose} variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {language === 'pl' ? 'Powrót' : 'Back'}
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {application.firstName} {application.lastName}
                </h1>
                <p className="text-sm text-gray-500">
                  {language === 'pl' ? 'Aplikacja wysłana' : 'Application submitted'}: {new Date(application.submittedAt).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - 2 columns */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* LEFT COLUMN - Profile Snapshot */}
          <div className="lg:col-span-2 space-y-6">
            {/* Identity Section */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                {language === 'pl' ? 'Tożsamość' : 'Identity'}
              </h2>
              
              <div className="space-y-4">
                {/* Avatar and basic info */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                    {application.firstName[0]}{application.lastName[0]}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {application.firstName} {application.lastName}
                    </h3>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-sm text-gray-600 flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {application.city}, {application.country}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Contact verification */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                    <Mail className="w-5 h-5 text-gray-600 mt-0.5" />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-700">{language === 'pl' ? 'Email' : 'Email'}</div>
                      <div className="text-sm text-gray-900 break-all">{application.email}</div>
                      <div className="mt-1">
                        {application.emailVerified ? (
                          <Badge className="bg-green-100 text-green-700 text-xs">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            {language === 'pl' ? 'Zweryfikowany' : 'Verified'}
                          </Badge>
                        ) : (
                          <Badge className="bg-red-100 text-red-700 text-xs">
                            <XCircle className="w-3 h-3 mr-1" />
                            {language === 'pl' ? 'Niezweryfikowany' : 'Unverified'}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                    <Phone className="w-5 h-5 text-gray-600 mt-0.5" />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-700">{language === 'pl' ? 'Telefon' : 'Phone'}</div>
                      <div className="text-sm text-gray-900">{application.phone}</div>
                      <div className="mt-1">
                        {application.phoneVerified ? (
                          <Badge className="bg-green-100 text-green-700 text-xs">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            {language === 'pl' ? 'Zweryfikowany' : 'Verified'}
                          </Badge>
                        ) : (
                          <Badge className="bg-red-100 text-red-700 text-xs">
                            <XCircle className="w-3 h-3 mr-1" />
                            {language === 'pl' ? 'Niezweryfikowany' : 'Unverified'}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Roles & Skills Section */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-purple-600" />
                {language === 'pl' ? 'Role i umiejętności' : 'Roles & Skills'}
              </h2>
              
              <div className="space-y-4">
                {/* Roles */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    {language === 'pl' ? 'Wybrane role' : 'Selected Roles'}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {application.selectedRoles.map(role => (
                      <Badge key={role} className="bg-purple-100 text-purple-700">
                        {role}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Experience level */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    {language === 'pl' ? 'Poziom doświadczenia' : 'Experience Level'}
                  </label>
                  <Badge className="bg-blue-100 text-blue-700">
                    <Award className="w-3 h-3 mr-1" />
                    {application.experienceLevel}
                  </Badge>
                </div>

                {/* Skills */}
                {application.skills.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      {language === 'pl' ? 'Umiejętności' : 'Skills'}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {application.skills.map((skill, idx) => (
                        <Badge key={idx} className="bg-gray-100 text-gray-700">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Portfolio Section */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Image className="w-5 h-5 text-green-600" />
                {language === 'pl' ? 'Portfolio' : 'Portfolio'}
                <Badge className="ml-2 bg-green-100 text-green-700">
                  {application.portfolioLinks.length} {language === 'pl' ? 'prac' : 'works'}
                </Badge>
              </h2>
              
              {application.portfolioLinks.length > 0 ? (
                <div className="space-y-3">
                  {application.portfolioLinks.map(link => (
                    <div key={link.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{link.title}</div>
                        <div className="text-sm text-gray-500">{link.type}</div>
                      </div>
                      <a 
                        href={link.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
                      >
                        {language === 'pl' ? 'Zobacz' : 'View'}
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-400" />
                  <p className="text-sm">{language === 'pl' ? 'Brak portfolio' : 'No portfolio'}</p>
                </div>
              )}
            </div>

            {/* Availability Section */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-orange-600" />
                {language === 'pl' ? 'Dostępność' : 'Availability'}
              </h2>
              
              <div className="space-y-4">
                {/* Weekly schedule */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      {language === 'pl' ? 'Dostępne dni' : 'Available Days'}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {application.availableDays.map(day => (
                        <Badge key={day} className="bg-blue-100 text-blue-700">
                          {day}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      {language === 'pl' ? 'Godzin tygodniowo' : 'Hours per Week'}
                    </label>
                    <div className="text-lg font-semibold text-gray-900">
                      {application.hoursPerWeek}h
                    </div>
                  </div>
                </div>

                {/* Timezone */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    {language === 'pl' ? 'Strefa czasowa' : 'Timezone'}
                  </label>
                  <Badge className="bg-gray-100 text-gray-700">
                    <Globe className="w-3 h-3 mr-1" />
                    {application.timezone}
                  </Badge>
                </div>

                {/* Premium availability */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    {language === 'pl' ? 'Dostępność premium' : 'Premium Availability'}
                  </label>
                  <div className="grid md:grid-cols-2 gap-2">
                    <div className={`p-3 rounded-lg border ${application.availableOnWeekends ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
                      {application.availableOnWeekends ? (
                        <CheckCircle className="w-4 h-4 text-green-600 mb-1" />
                      ) : (
                        <XCircle className="w-4 h-4 text-gray-400 mb-1" />
                      )}
                      <div className="text-sm font-medium text-gray-900">
                        {language === 'pl' ? 'Weekendy' : 'Weekends'}
                      </div>
                      {application.weekendPremiumPercent && (
                        <div className="text-xs text-gray-600">+{application.weekendPremiumPercent}%</div>
                      )}
                    </div>

                    <div className={`p-3 rounded-lg border ${application.availableOnHolidays ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
                      {application.availableOnHolidays ? (
                        <CheckCircle className="w-4 h-4 text-green-600 mb-1" />
                      ) : (
                        <XCircle className="w-4 h-4 text-gray-400 mb-1" />
                      )}
                      <div className="text-sm font-medium text-gray-900">
                        {language === 'pl' ? 'Święta' : 'Holidays'}
                      </div>
                      {application.holidayPremiumPercent && (
                        <div className="text-xs text-gray-600">+{application.holidayPremiumPercent}%</div>
                      )}
                    </div>

                    <div className={`p-3 rounded-lg border ${application.availableAtNight ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
                      {application.availableAtNight ? (
                        <CheckCircle className="w-4 h-4 text-green-600 mb-1" />
                      ) : (
                        <XCircle className="w-4 h-4 text-gray-400 mb-1" />
                      )}
                      <div className="text-sm font-medium text-gray-900">
                        {language === 'pl' ? 'Nocne' : 'Night'}
                      </div>
                      {application.nightPremiumPercent && (
                        <div className="text-xs text-gray-600">+{application.nightPremiumPercent}%</div>
                      )}
                    </div>

                    <div className={`p-3 rounded-lg border ${application.availableForTravel ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
                      {application.availableForTravel ? (
                        <CheckCircle className="w-4 h-4 text-green-600 mb-1" />
                      ) : (
                        <XCircle className="w-4 h-4 text-gray-400 mb-1" />
                      )}
                      <div className="text-sm font-medium text-gray-900">
                        {language === 'pl' ? 'Wyjazdy' : 'Travel'}
                      </div>
                      {application.travelPremiumPercent && (
                        <div className="text-xs text-gray-600">+{application.travelPremiumPercent}%</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Rates Section */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                {language === 'pl' ? 'Stawki' : 'Rates'}
              </h2>
              
              <div className="space-y-4">
                {application.expectedHourlyRate ? (
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      {language === 'pl' ? 'Oczekiwana stawka godzinowa' : 'Expected Hourly Rate'}
                    </label>
                    <div className="text-3xl font-bold text-gray-900">
                      {application.expectedHourlyRate} PLN/h
                    </div>
                    {Number(application.expectedHourlyRate) < 32 && (
                      <div className="mt-2 flex items-center gap-2 text-sm text-red-600">
                        <AlertCircle className="w-4 h-4" />
                        {language === 'pl' ? 'Poniżej minimalnej stawki (32 PLN/h)' : 'Below minimum wage (32 PLN/h)'}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-gray-500">
                    {language === 'pl' ? 'Brak podanej stawki' : 'No rate specified'}
                  </div>
                )}
              </div>
            </div>

            {/* PM Application Section */}
            {application.applyingForPM && (
              <div className="bg-white rounded-lg border border-blue-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  {language === 'pl' ? 'Aplikacja Production Manager' : 'Production Manager Application'}
                  <Badge className="ml-2 bg-blue-100 text-blue-700">PM</Badge>
                </h2>
                
                <div className="space-y-4">
                  {/* Experience */}
                  {application.pmYearsExperience && (
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        {language === 'pl' ? 'Doświadczenie' : 'Experience'}
                      </label>
                      <div className="text-lg font-semibold text-gray-900">
                        {application.pmYearsExperience} {language === 'pl' ? 'lat' : 'years'}
                      </div>
                    </div>
                  )}

                  {/* Agreements */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {application.pmCommunicationAgreed ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <span className="text-sm text-gray-700">
                        {language === 'pl' ? 'Komunikacja i koordynacja zespołu' : 'Communication and team coordination'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {application.pmAvailabilityAgreed ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <span className="text-sm text-gray-700">
                        {language === 'pl' ? 'Rozszerzona dostępność' : 'Extended availability'}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  {application.pmProjectDescription && (
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        {language === 'pl' ? 'Opis podejścia do projektów' : 'Project Approach Description'}
                      </label>
                      <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-900">
                        {application.pmProjectDescription}
                      </div>
                    </div>
                  )}

                  {/* Status */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      {language === 'pl' ? 'Status aplikacji PM' : 'PM Application Status'}
                    </label>
                    <Badge className={
                      application.pmApplicationStatus === 'approved' ? 'bg-green-100 text-green-700' :
                      application.pmApplicationStatus === 'rejected' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }>
                      {application.pmApplicationStatus === 'approved' ? (language === 'pl' ? 'Zatwierdzony' : 'Approved') :
                       application.pmApplicationStatus === 'rejected' ? (language === 'pl' ? 'Odrzucony' : 'Rejected') :
                       (language === 'pl' ? 'Oczekujący' : 'Pending')}
                    </Badge>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN - Decision Panel */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <ApplicationDecisionPanel 
                application={application}
                onDecisionMade={handleDecisionMade}
              />

              {/* Verification Ladder */}
              <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">
                  {language === 'pl' ? 'Drabina weryfikacji' : 'Verification Ladder'}
                </h3>
                <div className="space-y-3">
                  {[0, 1, 2, 3].map(level => {
                    const levelInfo = getVerificationLevelInfo(level as VerificationLevel);
                    const isCurrent = level === application.verificationLevel;
                    const isPast = level < application.verificationLevel;
                    
                    return (
                      <div 
                        key={level}
                        className={`p-3 rounded-lg border-2 ${
                          isCurrent ? 'border-blue-500 bg-blue-50' :
                          isPast ? 'border-green-500 bg-green-50' :
                          'border-gray-200 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-2xl ${levelInfo.color}`}>{levelInfo.icon}</span>
                          <span className={`text-sm font-semibold ${levelInfo.color}`}>
                            Level {level}
                          </span>
                          {isCurrent && (
                            <Badge className="ml-auto bg-blue-600 text-white text-xs">
                              {language === 'pl' ? 'Obecny' : 'Current'}
                            </Badge>
                          )}
                          {isPast && <CheckCircle className="ml-auto w-4 h-4 text-green-600" />}
                        </div>
                        <div className="text-xs text-gray-600 ml-8">
                          {levelInfo.description}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {nextLevel && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="text-xs font-medium text-yellow-800 mb-1">
                      {language === 'pl' ? 'Następny poziom' : 'Next Level'}
                    </div>
                    <div className="text-sm font-semibold text-yellow-900">
                      {nextLevel.label}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}