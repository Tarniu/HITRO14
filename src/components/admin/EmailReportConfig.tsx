/**
 * EMAIL REPORT CONFIGURATION
 * 
 * Configure automated email reports for PM analytics
 */

import { useState } from 'react';
import { Mail, Clock, Users, Calendar, CheckCircle, Send } from 'lucide-react';
import { toast } from 'sonner';

type EmailReportConfigProps = {
  language: 'pl' | 'en';
};

type ReportFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY';
type ReportRecipient = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export function EmailReportConfig({ language }: EmailReportConfigProps) {
  const [isEnabled, setIsEnabled] = useState(true);
  const [frequency, setFrequency] = useState<ReportFrequency>('WEEKLY');
  const [dayOfWeek, setDayOfWeek] = useState(1); // Monday
  const [timeOfDay, setTimeOfDay] = useState('09:00');
  const [recipients, setRecipients] = useState<ReportRecipient[]>([
    { id: '1', name: 'Admin Team', email: 'admin@hitro.pl', role: 'Admin' },
    { id: '2', name: 'Operations Manager', email: 'ops@hitro.pl', role: 'Operations' }
  ]);
  const [includeKPIs, setIncludeKPIs] = useState(true);
  const [includePMPerformance, setIncludePMPerformance] = useState(true);
  const [includeDeclineReasons, setIncludeDeclineReasons] = useState(true);
  const [includePredictions, setIncludePredictions] = useState(true);
  const [includeAnomalies, setIncludeAnomalies] = useState(true);

  const [newRecipientEmail, setNewRecipientEmail] = useState('');
  const [newRecipientName, setNewRecipientName] = useState('');

  const handleSaveConfig = () => {
    // TODO: Backend call to save configuration
    console.log('Saving email report config:', {
      isEnabled,
      frequency,
      dayOfWeek,
      timeOfDay,
      recipients,
      sections: {
        includeKPIs,
        includePMPerformance,
        includeDeclineReasons,
        includePredictions,
        includeAnomalies
      }
    });

    toast.success(
      language === 'pl' ? 'Konfiguracja zapisana' : 'Configuration saved',
      {
        description: language === 'pl' 
          ? 'Raporty email będą wysyłane według nowych ustawień'
          : 'Email reports will be sent according to new settings'
      }
    );
  };

  const handleTestEmail = () => {
    // TODO: Backend call to send test email
    toast.success(
      language === 'pl' ? 'Test email wysłany' : 'Test email sent',
      {
        description: language === 'pl'
          ? 'Sprawdź skrzynkę odbiorczą'
          : 'Check your inbox'
      }
    );
  };

  const handleAddRecipient = () => {
    if (!newRecipientEmail || !newRecipientName) {
      toast.error(language === 'pl' ? 'Wypełnij wszystkie pola' : 'Fill all fields');
      return;
    }

    const newRecipient: ReportRecipient = {
      id: Date.now().toString(),
      name: newRecipientName,
      email: newRecipientEmail,
      role: 'Custom'
    };

    setRecipients([...recipients, newRecipient]);
    setNewRecipientEmail('');
    setNewRecipientName('');
    
    toast.success(language === 'pl' ? 'Odbiorca dodany' : 'Recipient added');
  };

  const handleRemoveRecipient = (id: string) => {
    setRecipients(recipients.filter(r => r.id !== id));
    toast.success(language === 'pl' ? 'Odbiorca usunięty' : 'Recipient removed');
  };

  const daysOfWeek = [
    { value: 0, label: language === 'pl' ? 'Niedziela' : 'Sunday' },
    { value: 1, label: language === 'pl' ? 'Poniedziałek' : 'Monday' },
    { value: 2, label: language === 'pl' ? 'Wtorek' : 'Tuesday' },
    { value: 3, label: language === 'pl' ? 'Środa' : 'Wednesday' },
    { value: 4, label: language === 'pl' ? 'Czwartek' : 'Thursday' },
    { value: 5, label: language === 'pl' ? 'Piątek' : 'Friday' },
    { value: 6, label: language === 'pl' ? 'Sobota' : 'Saturday' }
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-lg">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Mail className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">
                {language === 'pl' ? 'Automatyczne raporty email' : 'Automated Email Reports'}
              </h3>
              <p className="text-sm text-gray-500">
                {language === 'pl' 
                  ? 'Konfiguruj wysyłkę raportów PM Analytics'
                  : 'Configure PM Analytics report delivery'}
              </p>
            </div>
          </div>

          {/* Enable/Disable Toggle */}
          <label className="flex items-center gap-3 cursor-pointer">
            <span className="text-sm text-gray-700">
              {language === 'pl' ? 'Włączone' : 'Enabled'}
            </span>
            <div className="relative">
              <input
                type="checkbox"
                checked={isEnabled}
                onChange={(e) => setIsEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </div>
          </label>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Frequency & Timing */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-900 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            {language === 'pl' ? 'Częstotliwość wysyłki' : 'Delivery Frequency'}
          </h4>

          <div className="grid grid-cols-3 gap-4">
            {/* Frequency */}
            <div>
              <label className="block text-xs text-gray-500 mb-2">
                {language === 'pl' ? 'Częstotliwość' : 'Frequency'}
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as ReportFrequency)}
                disabled={!isEnabled}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-100 disabled:text-gray-400"
              >
                <option value="DAILY">{language === 'pl' ? 'Codziennie' : 'Daily'}</option>
                <option value="WEEKLY">{language === 'pl' ? 'Co tydzień' : 'Weekly'}</option>
                <option value="MONTHLY">{language === 'pl' ? 'Co miesiąc' : 'Monthly'}</option>
              </select>
            </div>

            {/* Day of Week (for weekly) */}
            {frequency === 'WEEKLY' && (
              <div>
                <label className="block text-xs text-gray-500 mb-2">
                  {language === 'pl' ? 'Dzień tygodnia' : 'Day of Week'}
                </label>
                <select
                  value={dayOfWeek}
                  onChange={(e) => setDayOfWeek(parseInt(e.target.value))}
                  disabled={!isEnabled}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-100 disabled:text-gray-400"
                >
                  {daysOfWeek.map(day => (
                    <option key={day.value} value={day.value}>{day.label}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Time of Day */}
            <div>
              <label className="block text-xs text-gray-500 mb-2">
                {language === 'pl' ? 'Godzina wysyłki' : 'Time of Day'}
              </label>
              <input
                type="time"
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(e.target.value)}
                disabled={!isEnabled}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-100 disabled:text-gray-400"
              />
            </div>
          </div>
        </div>

        {/* Recipients */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-900 flex items-center gap-2">
            <Users className="w-4 h-4" />
            {language === 'pl' ? 'Odbiorcy' : 'Recipients'}
          </h4>

          {/* Recipient List */}
          <div className="space-y-2">
            {recipients.map(recipient => (
              <div key={recipient.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <Mail className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">{recipient.name}</div>
                    <div className="text-xs text-gray-500">{recipient.email}</div>
                  </div>
                </div>
                <button
                  onClick={() => handleRemoveRecipient(recipient.id)}
                  disabled={!isEnabled}
                  className="px-3 py-1 text-xs text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                >
                  {language === 'pl' ? 'Usuń' : 'Remove'}
                </button>
              </div>
            ))}
          </div>

          {/* Add Recipient */}
          <div className="flex gap-3">
            <input
              type="text"
              placeholder={language === 'pl' ? 'Imię i nazwisko' : 'Name'}
              value={newRecipientName}
              onChange={(e) => setNewRecipientName(e.target.value)}
              disabled={!isEnabled}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-100"
            />
            <input
              type="email"
              placeholder={language === 'pl' ? 'Email' : 'Email'}
              value={newRecipientEmail}
              onChange={(e) => setNewRecipientEmail(e.target.value)}
              disabled={!isEnabled}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:bg-gray-100"
            />
            <button
              onClick={handleAddRecipient}
              disabled={!isEnabled}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors disabled:bg-gray-300"
            >
              {language === 'pl' ? 'Dodaj' : 'Add'}
            </button>
          </div>
        </div>

        {/* Report Sections */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-900 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {language === 'pl' ? 'Zawartość raportu' : 'Report Content'}
          </h4>

          <div className="space-y-2">
            <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
              <input
                type="checkbox"
                checked={includeKPIs}
                onChange={(e) => setIncludeKPIs(e.target.checked)}
                disabled={!isEnabled}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900">
                  {language === 'pl' ? 'KPI i metryki ogólne' : 'KPIs & Overall Metrics'}
                </div>
                <div className="text-xs text-gray-500">
                  {language === 'pl' ? 'Acceptance rate, decline rate, response time, etc.' : 'Acceptance rate, decline rate, response time, etc.'}
                </div>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
              <input
                type="checkbox"
                checked={includePMPerformance}
                onChange={(e) => setIncludePMPerformance(e.target.checked)}
                disabled={!isEnabled}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900">
                  {language === 'pl' ? 'Performance PM (Top 5)' : 'PM Performance (Top 5)'}
                </div>
                <div className="text-xs text-gray-500">
                  {language === 'pl' ? 'Leaderboard z reliability scores' : 'Leaderboard with reliability scores'}
                </div>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
              <input
                type="checkbox"
                checked={includeDeclineReasons}
                onChange={(e) => setIncludeDeclineReasons(e.target.checked)}
                disabled={!isEnabled}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900">
                  {language === 'pl' ? 'Analiza powodów odrzucenia' : 'Decline Reasons Breakdown'}
                </div>
                <div className="text-xs text-gray-500">
                  {language === 'pl' ? 'Top powody decline z procentami' : 'Top decline reasons with percentages'}
                </div>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
              <input
                type="checkbox"
                checked={includePredictions}
                onChange={(e) => setIncludePredictions(e.target.checked)}
                disabled={!isEnabled}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900">
                  {language === 'pl' ? 'Predykcje AI (7 dni)' : 'AI Predictions (7 days)'}
                </div>
                <div className="text-xs text-gray-500">
                  {language === 'pl' ? 'Prognoza acceptance rate i rekomendacje' : 'Acceptance rate forecast & recommendations'}
                </div>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
              <input
                type="checkbox"
                checked={includeAnomalies}
                onChange={(e) => setIncludeAnomalies(e.target.checked)}
                disabled={!isEnabled}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900">
                  {language === 'pl' ? 'Wykryte anomalie' : 'Detected Anomalies'}
                </div>
                <div className="text-xs text-gray-500">
                  {language === 'pl' ? 'Nietypowe wzorce i alerty' : 'Unusual patterns and alerts'}
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <button
            onClick={handleTestEmail}
            disabled={!isEnabled}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {language === 'pl' ? 'Wyślij test' : 'Send Test'}
          </button>

          <button
            onClick={handleSaveConfig}
            disabled={!isEnabled}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300"
          >
            <CheckCircle className="w-4 h-4" />
            {language === 'pl' ? 'Zapisz konfigurację' : 'Save Configuration'}
          </button>
        </div>

        {/* Next Send Time */}
        {isEnabled && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-sm text-blue-900">
              <Calendar className="w-4 h-4" />
              <span className="font-medium">
                {language === 'pl' ? 'Następna wysyłka:' : 'Next scheduled send:'}
              </span>
              <span>
                {frequency === 'WEEKLY' 
                  ? `${daysOfWeek.find(d => d.value === dayOfWeek)?.label}, ${timeOfDay}`
                  : frequency === 'DAILY'
                  ? `${language === 'pl' ? 'Codziennie o' : 'Daily at'} ${timeOfDay}`
                  : `${language === 'pl' ? '1. dnia miesiąca o' : '1st of month at'} ${timeOfDay}`}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
