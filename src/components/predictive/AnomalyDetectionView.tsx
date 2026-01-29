/**
 * ANOMALY DETECTION VIEW
 * 
 * Real-time anomaly alerts and suspicious expense detection
 */

import React, { useState } from 'react';
import {
  AlertTriangle,
  Shield,
  TrendingUp,
  Clock,
  DollarSign,
  CheckCircle,
  XCircle,
  Eye,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { useI18n } from '../../contexts/I18nContext';
import { ExpenseAnomaly } from '../../types/predictive';

interface AnomalyDetectionViewProps {
  anomalies: ExpenseAnomaly[];
  onResolve?: (anomalyId: string, action: 'APPROVE' | 'REJECT') => void;
}

export function AnomalyDetectionView({ anomalies, onResolve }: AnomalyDetectionViewProps) {
  const { locale } = useI18n();
  const [selectedAnomaly, setSelectedAnomaly] = useState<ExpenseAnomaly | null>(null);

  const criticalAnomalies = anomalies.filter(a => a.severity === 'CRITICAL');
  const highAnomalies = anomalies.filter(a => a.severity === 'HIGH');
  const mediumAnomalies = anomalies.filter(a => a.severity === 'MEDIUM');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Shield className="h-6 w-6 text-red-600" />
            {locale === 'pl' ? 'Wykrywanie Anomalii' : 'Anomaly Detection'}
          </h2>
          <p className="text-gray-600 mt-1">
            {locale === 'pl'
              ? 'Automatyczne wykrywanie nietypowych wydatków'
              : 'Automated detection of unusual expenses'}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-gray-600">{locale === 'pl' ? 'Wykryte anomalie' : 'Detected Anomalies'}</p>
            <p className="text-2xl font-bold text-gray-900">{anomalies.length}</p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 border-2 border-red-200 bg-red-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-700 mb-1">
                {locale === 'pl' ? 'Krytyczne' : 'Critical'}
              </p>
              <p className="text-3xl font-bold text-red-900">{criticalAnomalies.length}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
        </Card>

        <Card className="p-4 border-2 border-orange-200 bg-orange-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-orange-700 mb-1">
                {locale === 'pl' ? 'Wysokie' : 'High'}
              </p>
              <p className="text-3xl font-bold text-orange-900">{highAnomalies.length}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-orange-600" />
          </div>
        </Card>

        <Card className="p-4 border-2 border-yellow-200 bg-yellow-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-700 mb-1">
                {locale === 'pl' ? 'Średnie' : 'Medium'}
              </p>
              <p className="text-3xl font-bold text-yellow-900">{mediumAnomalies.length}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-yellow-600" />
          </div>
        </Card>
      </div>

      {/* Critical Anomalies */}
      {criticalAnomalies.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            {locale === 'pl' ? 'Wymagają natychmiastowej uwagi' : 'Require Immediate Attention'}
          </h3>

          <div className="space-y-3">
            {criticalAnomalies.map((anomaly) => (
              <AnomalyCard
                key={anomaly.id}
                anomaly={anomaly}
                locale={locale}
                onResolve={onResolve}
                onViewDetails={() => setSelectedAnomaly(anomaly)}
              />
            ))}
          </div>
        </div>
      )}

      {/* High Priority */}
      {highAnomalies.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            {locale === 'pl' ? 'Wysoki priorytet' : 'High Priority'}
          </h3>

          <div className="space-y-3">
            {highAnomalies.map((anomaly) => (
              <AnomalyCard
                key={anomaly.id}
                anomaly={anomaly}
                locale={locale}
                onResolve={onResolve}
                onViewDetails={() => setSelectedAnomaly(anomaly)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Medium Priority */}
      {mediumAnomalies.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            {locale === 'pl' ? 'Średni priorytet' : 'Medium Priority'}
          </h3>

          <div className="space-y-3">
            {mediumAnomalies.map((anomaly) => (
              <AnomalyCard
                key={anomaly.id}
                anomaly={anomaly}
                locale={locale}
                onResolve={onResolve}
                onViewDetails={() => setSelectedAnomaly(anomaly)}
              />
            ))}
          </div>
        </div>
      )}

      {anomalies.length === 0 && (
        <Card className="p-12 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {locale === 'pl' ? 'Brak anomalii' : 'No Anomalies Detected'}
          </h3>
          <p className="text-gray-600">
            {locale === 'pl'
              ? 'Wszystkie wydatki są zgodne ze wzorcami'
              : 'All expenses match historical patterns'}
          </p>
        </Card>
      )}
    </div>
  );
}

// ============================================================================
// ANOMALY CARD
// ============================================================================

interface AnomalyCardProps {
  anomaly: ExpenseAnomaly;
  locale: string;
  onResolve?: (anomalyId: string, action: 'APPROVE' | 'REJECT') => void;
  onViewDetails?: () => void;
}

function AnomalyCard({ anomaly, locale, onResolve, onViewDetails }: AnomalyCardProps) {
  const severityColors = {
    CRITICAL: 'border-red-300 bg-red-50',
    HIGH: 'border-orange-300 bg-orange-50',
    MEDIUM: 'border-yellow-300 bg-yellow-50',
    LOW: 'border-blue-300 bg-blue-50',
  };

  const anomalyTypeLabels: Record<string, { pl: string; en: string }> = {
    AMOUNT_SPIKE: { pl: 'Skok kwoty', en: 'Amount Spike' },
    AMOUNT_DROP: { pl: 'Spadek kwoty', en: 'Amount Drop' },
    FREQUENCY_SPIKE: { pl: 'Częstotliwość', en: 'Frequency Spike' },
    CATEGORY_UNUSUAL: { pl: 'Nietypowa kategoria', en: 'Unusual Category' },
    VENDOR_UNUSUAL: { pl: 'Nietypowy dostawca', en: 'Unusual Vendor' },
    TIME_UNUSUAL: { pl: 'Nietypowy czas', en: 'Unusual Time' },
    DUPLICATE_LIKELY: { pl: 'Prawdopodobny duplikat', en: 'Likely Duplicate' },
    FRAUD_SUSPECTED: { pl: 'Podejrzenie oszustwa', en: 'Fraud Suspected' },
  };

  const typeLabel = anomalyTypeLabels[anomaly.anomalyType] || { pl: anomaly.anomalyType, en: anomaly.anomalyType };

  return (
    <Card className={`p-6 border-2 ${severityColors[anomaly.severity]}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge className={`${
              anomaly.severity === 'CRITICAL' ? 'bg-red-600' :
              anomaly.severity === 'HIGH' ? 'bg-orange-600' :
              anomaly.severity === 'MEDIUM' ? 'bg-yellow-600' :
              'bg-blue-600'
            } text-white`}>
              {anomaly.severity}
            </Badge>

            <Badge variant="outline">
              {locale === 'pl' ? typeLabel.pl : typeLabel.en}
            </Badge>

            <Badge variant="secondary" className="ml-auto">
              {locale === 'pl' ? 'Anomalia:' : 'Score:'} {anomaly.anomalyScore}/100
            </Badge>
          </div>

          <p className="font-semibold text-gray-900 mb-1">
            {locale === 'pl' ? anomaly.reason : anomaly.reasonEn}
          </p>

          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <DollarSign className="h-4 w-4" />
              {locale === 'pl' ? 'Wartość:' : 'Value:'} ${anomaly.details.actualValue.toLocaleString()}
            </span>
            <span className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4" />
              {anomaly.details.deviation.toFixed(1)}σ {locale === 'pl' ? 'od średniej' : 'from mean'}
            </span>
            {anomaly.details.expectedValue && (
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {locale === 'pl' ? 'Oczekiwano:' : 'Expected:'} ${anomaly.details.expectedValue.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Anomaly Score Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
          <span>{locale === 'pl' ? 'Poziom anomalii' : 'Anomaly Level'}</span>
          <span>{anomaly.anomalyScore}/100</span>
        </div>
        <Progress
          value={anomaly.anomalyScore}
          className="h-2"
        />
      </div>

      {/* Similar Expenses */}
      {anomaly.similarExpenses.length > 0 && (
        <div className="mb-4">
          <p className="text-sm font-medium text-gray-700 mb-2">
            {locale === 'pl' ? 'Podobne wydatki:' : 'Similar Expenses:'}
          </p>
          <div className="space-y-1">
            {anomaly.similarExpenses.slice(0, 3).map((similar) => (
              <div key={similar.expenseId} className="flex items-center justify-between text-sm bg-white bg-opacity-50 p-2 rounded">
                <span className="text-gray-700">
                  {new Date(similar.date).toLocaleDateString()} • ${similar.amount.toLocaleString()}
                </span>
                <Badge variant="secondary" className="text-xs">
                  {(similar.similarity * 100).toFixed(0)}% {locale === 'pl' ? 'podobny' : 'similar'}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2">
        {anomaly.recommendation === 'FLAG_FOR_REVIEW' && (
          <Button
            size="sm"
            variant="outline"
            onClick={onViewDetails}
            className="flex-1"
          >
            <Eye className="h-4 w-4 mr-2" />
            {locale === 'pl' ? 'Szczegóły' : 'Details'}
          </Button>
        )}

        {onResolve && (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onResolve(anomaly.id, 'REJECT')}
              className="flex-1"
            >
              <XCircle className="h-4 w-4 mr-2" />
              {locale === 'pl' ? 'Odrzuć' : 'Reject'}
            </Button>

            <Button
              size="sm"
              onClick={() => onResolve(anomaly.id, 'APPROVE')}
              className="flex-1"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              {locale === 'pl' ? 'Zatwierdź mimo anomalii' : 'Approve Anyway'}
            </Button>
          </>
        )}
      </div>

      {anomaly.flaggedForReview && (
        <div className="mt-3 p-2 bg-yellow-100 border border-yellow-300 rounded text-xs text-yellow-800">
          ⚠️ {locale === 'pl'
            ? 'Automatycznie oznaczono do przeglądu'
            : 'Automatically flagged for review'}
        </div>
      )}
    </Card>
  );
}
