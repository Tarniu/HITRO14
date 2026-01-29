import { Calendar, Clock, MessageCircle, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { ActivityLogEntry } from '../../types/core';

type IntroCallActivityCardProps = {
  activityLog: ActivityLogEntry[];
};

export function IntroCallActivityCard({ activityLog }: IntroCallActivityCardProps) {
  const { language } = useI18n();

  // Filter for intro call activities
  const introCallActivities = activityLog.filter(entry => 
    entry.action === 'INTRO_CALL_SCHEDULED' ||
    entry.action === 'INTRO_CALL_RESCHEDULED' ||
    entry.action === 'INTRO_CALL_CANCELED'
  );

  if (introCallActivities.length === 0) {
    return null;
  }

  // Get the latest activity to determine current status
  const latestActivity = introCallActivities[introCallActivities.length - 1];
  const isCanceled = latestActivity.action === 'INTRO_CALL_CANCELED';
  const isScheduled = latestActivity.action === 'INTRO_CALL_SCHEDULED' || latestActivity.action === 'INTRO_CALL_RESCHEDULED';

  const getIcon = (action: string) => {
    switch (action) {
      case 'INTRO_CALL_SCHEDULED':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'INTRO_CALL_RESCHEDULED':
        return <RefreshCw className="w-4 h-4 text-blue-600" />;
      case 'INTRO_CALL_CANCELED':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Calendar className="w-4 h-4 text-gray-600" />;
    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'INTRO_CALL_SCHEDULED':
        return language === 'pl' ? 'Rozmowa umówiona' : 'Call scheduled';
      case 'INTRO_CALL_RESCHEDULED':
        return language === 'pl' ? 'Rozmowa przełożona' : 'Call rescheduled';
      case 'INTRO_CALL_CANCELED':
        return language === 'pl' ? 'Rozmowa anulowana' : 'Call canceled';
      default:
        return action;
    }
  };

  const getStatusBadge = () => {
    if (isCanceled) {
      return (
        <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs">
          {language === 'pl' ? 'Anulowana' : 'Canceled'}
        </span>
      );
    }
    if (isScheduled) {
      return (
        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
          {language === 'pl' ? 'Zaplanowana' : 'Scheduled'}
        </span>
      );
    }
    return null;
  };

  return (
    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-blue-600" />
          <h4 className="text-sm text-blue-900">
            {language === 'pl' ? 'Rozmowa wprowadzająca z producentem' : 'Intro call with producer'}
          </h4>
        </div>
        {getStatusBadge()}
      </div>

      {/* Latest call info */}
      {latestActivity.metadata && isScheduled && (
        <div className="mb-3 p-3 bg-white rounded border border-blue-100">
          <div className="flex items-center gap-2 mb-1 text-sm text-gray-900">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span>
              {new Date(latestActivity.metadata.callDate || latestActivity.metadata.newDate).toLocaleDateString(
                language === 'pl' ? 'pl-PL' : 'en-US',
                { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
              )}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <Clock className="w-4 h-4 text-blue-600" />
            <span>
              {latestActivity.metadata.timeSlot === 'morning' 
                ? (language === 'pl' ? 'Rano (9:00 - 12:00)' : 'Morning (9:00 AM - 12:00 PM)')
                : latestActivity.metadata.timeSlot === 'afternoon'
                ? (language === 'pl' ? 'Po południu (12:00 - 17:00)' : 'Afternoon (12:00 PM - 5:00 PM)')
                : (language === 'pl' ? 'Wieczór (17:00 - 20:00)' : 'Evening (5:00 PM - 8:00 PM)')}
            </span>
          </div>
          {latestActivity.metadata.callType && (
            <div className="flex items-center gap-2 text-sm text-gray-700 mt-1">
              <MessageCircle className="w-4 h-4 text-blue-600" />
              <span>
                {latestActivity.metadata.callType === 'video'
                  ? (language === 'pl' ? 'Wideorozmowa' : 'Video call')
                  : latestActivity.metadata.callType === 'phone'
                  ? (language === 'pl' ? 'Rozmowa telefoniczna' : 'Phone call')
                  : (language === 'pl' ? 'Spotkanie osobiste' : 'In-person meeting')}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Activity history */}
      {introCallActivities.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-blue-800 mb-2">
            {language === 'pl' ? 'Historia:' : 'History:'}
          </p>
          {introCallActivities.map((entry) => (
            <div key={entry.id} className="flex items-start gap-2 text-xs">
              {getIcon(entry.action)}
              <div className="flex-1">
                <p className="text-gray-900">{getActionLabel(entry.action)}</p>
                <p className="text-gray-600">
                  {entry.description}
                </p>
                <p className="text-gray-500">
                  {new Date(entry.timestamp).toLocaleString(
                    language === 'pl' ? 'pl-PL' : 'en-US',
                    { 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    }
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
