import { useState } from 'react';
import { Calendar, Clock, AlertCircle, CheckCircle, X } from 'lucide-react';
import { ConsultationStatus } from '../../types/userProfile';
import { User } from '../../types/core';

interface ConsultationsTabbedViewProps {
  consultations: ConsultationStatus[];
  user: User;
  language: 'pl' | 'en';
  onViewDetails?: (consultation: ConsultationStatus) => void;
  onJoinCall?: (consultation: ConsultationStatus) => void;
  onRunningLate?: (consultation: ConsultationStatus) => void;
  onResolve?: (consultation: ConsultationStatus) => void;
  renderConsultationCard: (consultation: ConsultationStatus) => React.ReactNode;
}

type TabType = 'upcoming' | 'past' | 'missed';

export function ConsultationsTabbedView({
  consultations,
  user,
  language,
  onViewDetails,
  onJoinCall,
  onRunningLate,
  onResolve,
  renderConsultationCard
}: ConsultationsTabbedViewProps) {
  const [activeTab, setActiveTab] = useState<TabType>('upcoming');

  // Categorize consultations
  const now = new Date();

  const upcomingConsultations = consultations.filter((c) => {
    if (!c.scheduledDateTime) return false;
    const scheduled = new Date(c.scheduledDateTime);
    return (
      scheduled >= now &&
      (c.status === 'CONFIRMED' || c.status === 'SCHEDULED_AWAITING_CONFIRMATION')
    );
  });

  const pastConsultations = consultations.filter((c) => {
    if (!c.scheduledDateTime) return false;
    const scheduled = new Date(c.scheduledDateTime);
    return (
      scheduled < now &&
      (c.status === 'COMPLETED' || c.status === 'CANCELLED')
    );
  });

  const missedConsultations = consultations.filter((c) => {
    return (
      c.status === 'MISSED_CLIENT_NO_SHOW' ||
      c.status === 'MISSED_CONSULTANT_NO_SHOW' ||
      c.status === 'MISSED_BOTH_ABSENT' ||
      c.status === 'DISPUTED' ||
      (c.status === 'NO_SHOW' && c.wasNoShow) // Legacy support
    );
  });

  // Count action-required items (missed + not resolved)
  const actionRequiredCount = missedConsultations.filter((c) => {
    // If has reschedule proposal that's accepted, it's resolved
    if (c.rescheduleProposal?.status === 'ACCEPTED') return false;
    // If status is still missed, needs action
    return true;
  }).length;

  const tabs = [
    {
      id: 'upcoming' as TabType,
      label: language === 'pl' ? 'Nadchodzące' : 'Upcoming',
      count: upcomingConsultations.length,
      icon: Calendar,
      color: 'blue',
    },
    {
      id: 'past' as TabType,
      label: language === 'pl' ? 'Przeszłe' : 'Past',
      count: pastConsultations.length,
      icon: CheckCircle,
      color: 'gray',
    },
    {
      id: 'missed' as TabType,
      label: language === 'pl' ? 'Nieodbyte' : 'Missed',
      count: missedConsultations.length,
      icon: AlertCircle,
      color: 'red',
      badge: actionRequiredCount > 0 ? actionRequiredCount : undefined,
    },
  ];

  const activeConsultations =
    activeTab === 'upcoming'
      ? upcomingConsultations
      : activeTab === 'past'
      ? pastConsultations
      : missedConsultations;

  return (
    <div className="space-y-6">
      {/* Tabs Header */}
      <div className="border-b border-gray-200">
        <div className="flex items-center gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-6 py-3 text-sm font-medium transition-all ${
                  isActive
                    ? 'text-gray-900 border-b-2 border-indigo-600'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive
                        ? tab.color === 'red'
                          ? 'text-red-600'
                          : tab.color === 'blue'
                          ? 'text-indigo-600'
                          : 'text-gray-600'
                        : 'text-gray-400'
                    }`}
                  />
                  <span>{tab.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      isActive
                        ? tab.color === 'red'
                          ? 'bg-red-100 text-red-800'
                          : tab.color === 'blue'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-gray-100 text-gray-800'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                  {tab.badge && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                      {tab.badge}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="space-y-4">
        {activeConsultations.length === 0 ? (
          <div className="text-center py-12">
            <div
              className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                activeTab === 'missed'
                  ? 'bg-green-100'
                  : activeTab === 'upcoming'
                  ? 'bg-blue-100'
                  : 'bg-gray-100'
              }`}
            >
              {activeTab === 'missed' ? (
                <CheckCircle className="w-8 h-8 text-green-600" />
              ) : activeTab === 'upcoming' ? (
                <Calendar className="w-8 h-8 text-blue-600" />
              ) : (
                <Clock className="w-8 h-8 text-gray-400" />
              )}
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {activeTab === 'upcoming' &&
                (language === 'pl'
                  ? 'Brak zaplanowanych konsultacji'
                  : 'No upcoming consultations')}
              {activeTab === 'past' &&
                (language === 'pl'
                  ? 'Brak historii konsultacji'
                  : 'No consultation history')}
              {activeTab === 'missed' &&
                (language === 'pl'
                  ? 'Wszystko w porządku! 🎉'
                  : 'All good! 🎉')}
            </h3>
            <p className="text-sm text-gray-600">
              {activeTab === 'upcoming' &&
                (language === 'pl'
                  ? 'Zarezerwuj konsultację, aby rozpocząć'
                  : 'Book a consultation to get started')}
              {activeTab === 'past' &&
                (language === 'pl'
                  ? 'Twoje ukończone konsultacje pojawią się tutaj'
                  : 'Your completed consultations will appear here')}
              {activeTab === 'missed' &&
                (language === 'pl'
                  ? 'Brak nieodebranych konsultacji'
                  : 'No missed consultations')}
            </p>
          </div>
        ) : (
          <>
            {/* Action Required Banner (only for missed tab) */}
            {activeTab === 'missed' && actionRequiredCount > 0 && (
              <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-red-900 mb-1">
                      {language === 'pl'
                        ? `${actionRequiredCount} ${
                            actionRequiredCount === 1
                              ? 'konsultacja wymaga'
                              : 'konsultacje wymagają'
                          } akcji`
                        : `${actionRequiredCount} ${
                            actionRequiredCount === 1
                              ? 'consultation requires'
                              : 'consultations require'
                          } action`}
                    </h4>
                    <p className="text-xs text-red-700">
                      {language === 'pl'
                        ? 'Wybierz opcję dla każdej: przełóż lub poproś o zwrot'
                        : 'Choose an option for each: reschedule or request refund'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Consultations List */}
            <div className="space-y-4">
              {activeConsultations.map((consultation) =>
                renderConsultationCard(consultation)
              )}
            </div>
          </>
        )}
      </div>

      {/* Tab-specific footer info */}
      {activeConsultations.length > 0 && (
        <div className="pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            {activeTab === 'upcoming' &&
              (language === 'pl'
                ? `${upcomingConsultations.length} ${
                    upcomingConsultations.length === 1
                      ? 'zaplanowana konsultacja'
                      : 'zaplanowane konsultacje'
                  }`
                : `${upcomingConsultations.length} ${
                    upcomingConsultations.length === 1
                      ? 'scheduled consultation'
                      : 'scheduled consultations'
                  }`)}
            {activeTab === 'past' &&
              (language === 'pl'
                ? `${pastConsultations.length} ${
                    pastConsultations.length === 1
                      ? 'ukończona konsultacja'
                      : 'ukończone konsultacje'
                  }`
                : `${pastConsultations.length} ${
                    pastConsultations.length === 1
                      ? 'completed consultation'
                      : 'completed consultations'
                  }`)}
            {activeTab === 'missed' &&
              (language === 'pl'
                ? `${missedConsultations.length} ${
                    missedConsultations.length === 1
                      ? 'nieodbyta konsultacja'
                      : 'nieodbyte konsultacje'
                  }`
                : `${missedConsultations.length} ${
                    missedConsultations.length === 1
                      ? 'missed consultation'
                      : 'missed consultations'
                  }`)}
          </p>
        </div>
      )}
    </div>
  );
}
