/**
 * CALENDAR SYNC PROMPT
 * 
 * Komponent do setup synchronizacji kalendarzy (Google/Teams/Apple)
 * dla PM/Producer - aby automatycznie dodawać warsztaty do kalendarza
 */

import { useState } from 'react';
import { Calendar, CheckCircle, AlertCircle, ExternalLink, Plus } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { 
  CalendarProvider, 
  CalendarSync, 
  PMCalendarSettings 
} from '../../types/workshopTypes';

type CalendarSyncPromptProps = {
  userId: string;
  existingSettings?: PMCalendarSettings;
  onConnect: (provider: CalendarProvider) => void;
  onSettingsUpdate?: (settings: PMCalendarSettings) => void;
};

const CALENDAR_PROVIDERS: Array<{
  id: CalendarProvider;
  name: string;
  icon: string;
  color: string;
}> = [
  { 
    id: 'google', 
    name: 'Google Calendar', 
    icon: '📅',
    color: 'from-blue-500 to-blue-600'
  },
  { 
    id: 'microsoft', 
    name: 'Microsoft Teams', 
    icon: '📆',
    color: 'from-blue-600 to-indigo-600'
  },
  { 
    id: 'apple', 
    name: 'Apple Calendar', 
    icon: '📱',
    color: 'from-gray-700 to-gray-900'
  }
];

export function CalendarSyncPrompt({
  userId,
  existingSettings,
  onConnect,
  onSettingsUpdate
}: CalendarSyncPromptProps) {
  const { language } = useI18n();
  const [autoAdd, setAutoAdd] = useState(existingSettings?.autoAddToCalendar ?? true);
  const [sendInvites, setSendInvites] = useState(existingSettings?.sendInvites ?? true);
  
  const hasConnectedCalendar = existingSettings?.calendars?.some(c => c.status === 'connected') || false;
  
  const handleSettingsChange = (updates: Partial<PMCalendarSettings>) => {
    if (!onSettingsUpdate || !existingSettings) return;
    
    onSettingsUpdate({
      ...existingSettings,
      ...updates
    });
  };
  
  return (
    <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-xl p-6">
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center flex-shrink-0">
          <Calendar className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg text-gray-900 font-semibold mb-1">
            {language === 'pl' 
              ? 'Synchronizacja kalendarza' 
              : 'Calendar sync'}
          </h3>
          <p className="text-sm text-gray-600">
            {language === 'pl'
              ? 'Automatycznie dodawaj warsztaty do swojego kalendarza'
              : 'Automatically add workshops to your calendar'}
          </p>
        </div>
      </div>
      
      {/* Status */}
      {hasConnectedCalendar ? (
        <div className="bg-green-100 border border-green-300 rounded-lg p-4 mb-4">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-green-900 mb-1">
                {language === 'pl' 
                  ? 'Kalendarz połączony' 
                  : 'Calendar connected'}
              </p>
              <p className="text-sm text-green-700">
                {existingSettings?.calendars.find(c => c.status === 'connected')?.email || ''}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-blue-100 border border-blue-300 rounded-lg p-4 mb-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-900 mb-1">
                {language === 'pl' 
                  ? 'Kalendarz niezsynchronizowany' 
                  : 'Calendar not synced'}
              </p>
              <p className="text-sm text-blue-700">
                {language === 'pl'
                  ? 'Połącz kalendarz, aby automatycznie dodawać spotkania'
                  : 'Connect calendar to automatically add meetings'}
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Calendar Providers */}
      {!hasConnectedCalendar && (
        <div className="space-y-2 mb-4">
          <p className="text-sm font-medium text-gray-700 mb-3">
            {language === 'pl' ? 'Wybierz kalendarz:' : 'Choose calendar:'}
          </p>
          
          {CALENDAR_PROVIDERS.map(provider => (
            <button
              key={provider.id}
              onClick={() => onConnect(provider.id)}
              className="w-full flex items-center gap-3 p-4 bg-white border-2 border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-all"
            >
              <div className={`w-10 h-10 bg-gradient-to-br ${provider.color} rounded-lg flex items-center justify-center text-xl`}>
                {provider.icon}
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium text-gray-900">
                  {provider.name}
                </p>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-400" />
            </button>
          ))}
        </div>
      )}
      
      {/* Settings */}
      {hasConnectedCalendar && (
        <div className="space-y-3 pt-4 border-t border-purple-200">
          <p className="text-sm font-medium text-gray-700 mb-2">
            {language === 'pl' ? 'Ustawienia:' : 'Settings:'}
          </p>
          
          <label className="flex items-start gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:border-purple-300 transition-colors">
            <input
              type="checkbox"
              checked={autoAdd}
              onChange={(e) => {
                setAutoAdd(e.target.checked);
                handleSettingsChange({ autoAddToCalendar: e.target.checked });
              }}
              className="mt-1 w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
            />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">
                {language === 'pl' 
                  ? 'Automatycznie dodawaj warsztaty' 
                  : 'Auto-add workshops'}
              </p>
              <p className="text-xs text-gray-600 mt-0.5">
                {language === 'pl'
                  ? 'Każdy nowy warsztat zostanie dodany do kalendarza'
                  : 'Each new workshop will be added to calendar'}
              </p>
            </div>
          </label>
          
          <label className="flex items-start gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:border-purple-300 transition-colors">
            <input
              type="checkbox"
              checked={sendInvites}
              onChange={(e) => {
                setSendInvites(e.target.checked);
                handleSettingsChange({ sendInvites: e.target.checked });
              }}
              className="mt-1 w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
            />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">
                {language === 'pl' 
                  ? 'Wysyłaj zaproszenia do klientów' 
                  : 'Send invites to clients'}
              </p>
              <p className="text-xs text-gray-600 mt-0.5">
                {language === 'pl'
                  ? 'Klient dostanie zaproszenie kalendarzowe (.ics)'
                  : 'Client will receive calendar invite (.ics)'}
              </p>
            </div>
          </label>
        </div>
      )}
      
      {/* Help text */}
      <div className="mt-4 pt-4 border-t border-purple-200">
        <p className="text-xs text-gray-500">
          {language === 'pl'
            ? 'Synchronizacja jest bezpieczna i można ją wyłączyć w każdej chwili. Nie mamy dostępu do prywatnych wydarzeń.'
            : "Sync is secure and can be disabled anytime. We don't access private events."}
        </p>
      </div>
    </div>
  );
}