/**
 * ALERT THRESHOLDS CONFIGURATION
 * 
 * Configure automatic alerts based on metric thresholds
 */

import { useState } from 'react';
import { Bell, AlertTriangle, CheckCircle, Mail, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

type AlertThresholdsConfigProps = {
  language: 'pl' | 'en';
};

type ThresholdAlert = {
  id: string;
  metric: string;
  condition: 'BELOW' | 'ABOVE';
  threshold: number;
  enabled: boolean;
  notifyEmail: boolean;
  notifySlack: boolean;
  recipients: string[];
};

export function AlertThresholdsConfig({ language }: AlertThresholdsConfigProps) {
  const [alerts, setAlerts] = useState<ThresholdAlert[]>([
    {
      id: '1',
      metric: 'ACCEPTANCE_RATE',
      condition: 'BELOW',
      threshold: 70,
      enabled: true,
      notifyEmail: true,
      notifySlack: false,
      recipients: ['admin@hitro.pl']
    },
    {
      id: '2',
      metric: 'DECLINE_RATE',
      condition: 'ABOVE',
      threshold: 30,
      enabled: true,
      notifyEmail: true,
      notifySlack: true,
      recipients: ['admin@hitro.pl', 'ops@hitro.pl']
    },
    {
      id: '3',
      metric: 'EXPIRY_RATE',
      condition: 'ABOVE',
      threshold: 10,
      enabled: true,
      notifyEmail: false,
      notifySlack: true,
      recipients: ['ops@hitro.pl']
    },
    {
      id: '4',
      metric: 'AVG_RESPONSE_TIME',
      condition: 'ABOVE',
      threshold: 120,
      enabled: false,
      notifyEmail: true,
      notifySlack: false,
      recipients: ['admin@hitro.pl']
    },
    {
      id: '5',
      metric: 'CAPACITY_UTILIZATION',
      condition: 'ABOVE',
      threshold: 90,
      enabled: true,
      notifyEmail: true,
      notifySlack: true,
      recipients: ['admin@hitro.pl', 'ops@hitro.pl', 'hr@hitro.pl']
    }
  ]);

  const metricLabels: Record<string, { pl: string; en: string; unit: string }> = {
    'ACCEPTANCE_RATE': { pl: 'Acceptance Rate', en: 'Acceptance Rate', unit: '%' },
    'DECLINE_RATE': { pl: 'Decline Rate', en: 'Decline Rate', unit: '%' },
    'EXPIRY_RATE': { pl: 'Expiry Rate', en: 'Expiry Rate', unit: '%' },
    'AVG_RESPONSE_TIME': { pl: 'Średni czas odpowiedzi', en: 'Average Response Time', unit: 'min' },
    'CAPACITY_UTILIZATION': { pl: 'Wykorzystanie capacity', en: 'Capacity Utilization', unit: '%' }
  };

  const handleToggleAlert = (id: string) => {
    setAlerts(alerts.map(alert => 
      alert.id === id ? { ...alert, enabled: !alert.enabled } : alert
    ));
    toast.success(language === 'pl' ? 'Alert zaktualizowany' : 'Alert updated');
  };

  const handleUpdateThreshold = (id: string, threshold: number) => {
    setAlerts(alerts.map(alert => 
      alert.id === id ? { ...alert, threshold } : alert
    ));
  };

  const handleToggleChannel = (id: string, channel: 'email' | 'slack') => {
    setAlerts(alerts.map(alert => {
      if (alert.id === id) {
        if (channel === 'email') {
          return { ...alert, notifyEmail: !alert.notifyEmail };
        } else {
          return { ...alert, notifySlack: !alert.notifySlack };
        }
      }
      return alert;
    }));
  };

  const handleSave = () => {
    // TODO: Backend call to save thresholds
    console.log('Saving alert thresholds:', alerts);
    toast.success(
      language === 'pl' ? 'Progi alertów zapisane' : 'Alert thresholds saved',
      {
        description: language === 'pl' 
          ? 'System będzie monitorował metryki i wysyłał powiadomienia'
          : 'System will monitor metrics and send notifications'
      }
    );
  };

  const handleTestAlert = (alert: ThresholdAlert) => {
    toast.info(
      language === 'pl' ? 'Test alert wysłany' : 'Test alert sent',
      {
        description: `${metricLabels[alert.metric][language]} ${alert.condition === 'BELOW' ? '<' : '>'} ${alert.threshold}${metricLabels[alert.metric].unit}`
      }
    );
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-orange-50 to-red-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
              <Bell className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">
                {language === 'pl' ? 'Progi alertów' : 'Alert Thresholds'}
              </h3>
              <p className="text-sm text-gray-500">
                {language === 'pl' 
                  ? 'Automatyczne powiadomienia przy przekroczeniu wartości'
                  : 'Automatic notifications when thresholds are exceeded'}
              </p>
            </div>
          </div>

          {/* Active Count */}
          <div className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold">
            {alerts.filter(a => a.enabled).length} {language === 'pl' ? 'aktywne' : 'active'}
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="p-6 space-y-4">
        {alerts.map((alert) => (
          <div 
            key={alert.id}
            className={`border-2 rounded-lg p-4 transition-all ${
              alert.enabled 
                ? 'border-orange-200 bg-orange-50/30' 
                : 'border-gray-200 bg-gray-50'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              {/* Metric Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={alert.enabled}
                      onChange={() => handleToggleAlert(alert.id)}
                      className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500"
                    />
                    <span className={`font-medium ${alert.enabled ? 'text-gray-900' : 'text-gray-400'}`}>
                      {metricLabels[alert.metric][language]}
                    </span>
                  </label>

                  {alert.enabled && (
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      {language === 'pl' ? 'Aktywny' : 'Active'}
                    </span>
                  )}
                </div>

                {/* Threshold Configuration */}
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">
                    {language === 'pl' ? 'Alert gdy' : 'Alert when'}:
                  </span>
                  <select
                    value={alert.condition}
                    onChange={(e) => {
                      setAlerts(alerts.map(a => 
                        a.id === alert.id ? { ...a, condition: e.target.value as 'BELOW' | 'ABOVE' } : a
                      ));
                    }}
                    disabled={!alert.enabled}
                    className="px-2 py-1 border border-gray-300 rounded text-sm disabled:bg-gray-100 disabled:text-gray-400"
                  >
                    <option value="BELOW">{language === 'pl' ? 'spadnie poniżej' : 'drops below'}</option>
                    <option value="ABOVE">{language === 'pl' ? 'wzrośnie powyżej' : 'rises above'}</option>
                  </select>
                  <input
                    type="number"
                    value={alert.threshold}
                    onChange={(e) => handleUpdateThreshold(alert.id, parseFloat(e.target.value))}
                    disabled={!alert.enabled}
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm disabled:bg-gray-100 disabled:text-gray-400"
                  />
                  <span className="text-sm text-gray-600">{metricLabels[alert.metric].unit}</span>
                </div>
              </div>

              {/* Test Button */}
              <button
                onClick={() => handleTestAlert(alert)}
                disabled={!alert.enabled}
                className="px-3 py-1 text-xs border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                {language === 'pl' ? 'Test' : 'Test'}
              </button>
            </div>

            {/* Notification Channels */}
            {alert.enabled && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="text-xs text-gray-500 mb-2">
                  {language === 'pl' ? 'Kanały powiadomień:' : 'Notification channels:'}
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={alert.notifyEmail}
                      onChange={() => handleToggleChannel(alert.id, 'email')}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <Mail className={`w-4 h-4 ${alert.notifyEmail ? 'text-blue-600' : 'text-gray-400'}`} />
                    <span className={`text-sm ${alert.notifyEmail ? 'text-gray-700' : 'text-gray-400'}`}>
                      Email
                    </span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={alert.notifySlack}
                      onChange={() => handleToggleChannel(alert.id, 'slack')}
                      className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                    />
                    <MessageSquare className={`w-4 h-4 ${alert.notifySlack ? 'text-purple-600' : 'text-gray-400'}`} />
                    <span className={`text-sm ${alert.notifySlack ? 'text-gray-700' : 'text-gray-400'}`}>
                      Slack
                    </span>
                  </label>
                </div>

                {/* Recipients */}
                <div className="mt-2 flex flex-wrap gap-1">
                  {alert.recipients.map((recipient, idx) => (
                    <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      {recipient}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Save Button */}
      <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors flex items-center gap-2"
        >
          <CheckCircle className="w-4 h-4" />
          {language === 'pl' ? 'Zapisz progi alertów' : 'Save Alert Thresholds'}
        </button>
      </div>

      {/* Info Box */}
      <div className="px-6 py-4 bg-blue-50 border-t border-blue-200">
        <div className="flex items-start gap-2 text-sm text-blue-900">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-medium mb-1">
              {language === 'pl' ? 'Jak to działa?' : 'How it works?'}
            </div>
            <div className="text-blue-800">
              {language === 'pl'
                ? 'System monitoruje metryki co 30 sekund. Gdy wartość przekroczy próg, wysyłane są powiadomienia na wybrane kanały. Alerty grupowane są w 15-minutowych oknach aby uniknąć spamu.'
                : 'System monitors metrics every 30 seconds. When a value exceeds the threshold, notifications are sent to selected channels. Alerts are grouped in 15-minute windows to avoid spam.'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
