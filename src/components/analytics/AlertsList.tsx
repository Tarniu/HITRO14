/**
 * ALERTS LIST
 * 
 * Display active analytics alerts requiring attention
 */

import React, { useState, useEffect } from 'react';
import { AlertCircle, AlertTriangle, Info, CheckCircle, X } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useI18n } from '../../contexts/I18nContext';
import { AnalyticsAlert } from '../../types/analytics';
import { getActiveAlerts } from '../../services/analyticsService';

export function AlertsList() {
  const { locale } = useI18n();
  const [alerts, setAlerts] = useState<AnalyticsAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
  }, []);

  async function loadAlerts() {
    setLoading(true);
    try {
      const data = await getActiveAlerts();
      setAlerts(data);
    } catch (error) {
      console.error('Failed to load alerts:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAcknowledge(alertId: string) {
    // In production, this would update the alert status
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  }

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
        </div>
      </Card>
    );
  }

  if (alerts.length === 0) {
    return (
      <Card className="p-6 bg-green-50 border-green-200">
        <div className="flex items-center gap-3">
          <CheckCircle className="h-6 w-6 text-green-600" />
          <div>
            <h3 className="font-semibold text-green-900">
              {locale === 'pl' ? 'Brak aktywnych alertów' : 'No Active Alerts'}
            </h3>
            <p className="text-sm text-green-700">
              {locale === 'pl' 
                ? 'Wszystkie metryki w normie ✅'
                : 'All metrics are within normal range ✅'}
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          {locale === 'pl' ? 'Aktywne alerty' : 'Active Alerts'}
        </h2>
        <Badge variant="secondary" className="bg-red-100 text-red-800">
          {alerts.length} {locale === 'pl' ? 'wymagających uwagi' : 'requiring attention'}
        </Badge>
      </div>

      <div className="space-y-3">
        {alerts.map((alert) => (
          <AlertCard
            key={alert.id}
            alert={alert}
            onAcknowledge={handleAcknowledge}
            locale={locale}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// ALERT CARD
// ============================================================================

interface AlertCardProps {
  alert: AnalyticsAlert;
  onAcknowledge: (id: string) => void;
  locale: string;
}

function AlertCard({ alert, onAcknowledge, locale }: AlertCardProps) {
  const getSeverityConfig = () => {
    switch (alert.severity) {
      case 'CRITICAL':
        return {
          icon: AlertCircle,
          bgColor: 'bg-red-50',
          borderColor: 'border-red-300',
          iconColor: 'text-red-600',
          badgeColor: 'bg-red-100 text-red-800',
        };
      case 'WARNING':
        return {
          icon: AlertTriangle,
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-300',
          iconColor: 'text-yellow-600',
          badgeColor: 'bg-yellow-100 text-yellow-800',
        };
      case 'INFO':
        return {
          icon: Info,
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-300',
          iconColor: 'text-blue-600',
          badgeColor: 'bg-blue-100 text-blue-800',
        };
    }
  };

  const config = getSeverityConfig();
  const Icon = config.icon;

  return (
    <Card className={`p-5 ${config.bgColor} border-2 ${config.borderColor}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3 flex-1">
          <Icon className={`h-6 w-6 ${config.iconColor} flex-shrink-0 mt-0.5`} />
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-gray-900">
                {locale === 'pl' ? alert.title : alert.titleEn}
              </h3>
              <Badge className={config.badgeColor}>
                {alert.severity}
              </Badge>
            </div>
            
            <p className="text-sm text-gray-700 mb-2">
              {locale === 'pl' ? alert.message : alert.messageEn}
            </p>

            {/* Metric Details */}
            <div className="flex items-center gap-4 text-sm mb-3">
              <div>
                <span className="text-gray-600">{locale === 'pl' ? 'Metryka:' : 'Metric:'}</span>
                <span className="font-medium text-gray-900 ml-1">{alert.metric}</span>
              </div>
              <div>
                <span className="text-gray-600">{locale === 'pl' ? 'Wartość:' : 'Value:'}</span>
                <span className="font-bold text-gray-900 ml-1">{alert.currentValue}</span>
              </div>
              <div>
                <span className="text-gray-600">{locale === 'pl' ? 'Próg:' : 'Threshold:'}</span>
                <span className="font-medium text-gray-900 ml-1">{alert.threshold}</span>
              </div>
            </div>

            {/* Suggested Actions */}
            {alert.suggestedActions && alert.suggestedActions.length > 0 && (
              <div className="bg-white rounded-lg p-3 border">
                <p className="text-sm font-semibold text-gray-900 mb-2">
                  {locale === 'pl' ? 'Sugerowane działania:' : 'Suggested Actions:'}
                </p>
                <ul className="space-y-1">
                  {alert.suggestedActions.map((action, idx) => (
                    <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-indigo-600 mt-0.5">•</span>
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Dismiss Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onAcknowledge(alert.id)}
          className="ml-4"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Timestamp */}
      <p className="text-xs text-gray-500 mt-3">
        {locale === 'pl' ? 'Wygenerowano:' : 'Generated:'}{' '}
        {new Date(alert.triggeredAt).toLocaleString(locale === 'pl' ? 'pl-PL' : 'en-US')}
      </p>
    </Card>
  );
}
