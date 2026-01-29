/**
 * OUTCOME STRENGTH METER
 * 
 * Pokazuje siłę/kompletność Outcome Plan (WEAK/GOOD/STRONG) + sugestie
 */

import React from 'react';
import { OutcomePlanStrength } from '../../types/core';
import { useI18n } from '../../contexts/I18nContext';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';
import { Card } from '../ui/card';

interface OutcomeStrengthMeterProps {
  strength: OutcomePlanStrength;
  score: number; // 0-100
  reasons: string[];
  missingFields: string[];
  compact?: boolean; // Tryb kompaktowy (tylko badge + score)
}

export function OutcomeStrengthMeter({
  strength,
  score,
  reasons,
  missingFields,
  compact = false
}: OutcomeStrengthMeterProps) {
  const { t, lang } = useI18n();

  const strengthConfig = {
    WEAK: {
      label: lang === 'pl' ? 'Słaby' : 'Weak',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
      icon: AlertCircle,
      progressColor: 'bg-orange-500'
    },
    GOOD: {
      label: lang === 'pl' ? 'Dobry' : 'Good',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      icon: TrendingUp,
      progressColor: 'bg-blue-500'
    },
    STRONG: {
      label: lang === 'pl' ? 'Silny' : 'Strong',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      icon: CheckCircle2,
      progressColor: 'bg-green-500'
    }
  };

  const config = strengthConfig[strength];
  const Icon = config.icon;

  // Compact mode - tylko badge
  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="outline" className={`${config.color} ${config.borderColor}`}>
          <Icon className="w-3 h-3 mr-1" />
          {config.label}
        </Badge>
        <span className="text-sm text-gray-600">{score}/100</span>
      </div>
    );
  }

  // Full mode - karta z details
  return (
    <Card className={`p-4 ${config.bgColor} ${config.borderColor} border`}>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className={`w-5 h-5 ${config.color}`} />
            <h4 className={`${config.color}`}>
              {lang === 'pl' ? 'Siła planu' : 'Plan strength'}: {config.label}
            </h4>
          </div>
          <span className={`text-sm ${config.color}`}>
            {score}/100
          </span>
        </div>

        {/* Progress bar */}
        <div className="space-y-1">
          <Progress value={score} className="h-2" indicatorClassName={config.progressColor} />
        </div>

        {/* Reasons (strengths) */}
        {reasons.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs text-gray-600">
              {lang === 'pl' ? 'Co działa dobrze:' : 'What works well:'}
            </p>
            <ul className="text-xs text-gray-700 space-y-0.5">
              {reasons.map((reason, idx) => (
                <li key={idx} className="flex items-start gap-1">
                  <span className="text-green-600 mt-0.5">✓</span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Missing fields */}
        {missingFields.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs text-gray-600">
              {lang === 'pl' ? 'Brakuje:' : 'Missing:'}
            </p>
            <ul className="text-xs text-orange-700 space-y-0.5">
              {missingFields.map((field, idx) => (
                <li key={idx} className="flex items-start gap-1">
                  <span className="mt-0.5">•</span>
                  <span>{field}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Suggestion for improvement */}
        {strength !== 'STRONG' && (
          <div className="pt-2 border-t border-gray-200">
            <p className="text-xs text-gray-700">
              <strong>{lang === 'pl' ? 'Sugestia:' : 'Suggestion:'}</strong>{' '}
              {strength === 'WEAK' 
                ? (lang === 'pl' 
                    ? 'Uzupełnij brakujące pola lub umów 30-min Outcome Workshop.'
                    : 'Complete missing fields or book 30-min Outcome Workshop.')
                : (lang === 'pl'
                    ? 'Dodaj audience, target geo lub offer angle żeby wzmocnić plan.'
                    : 'Add audience, target geo or offer angle to strengthen plan.')
              }
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}

export default OutcomeStrengthMeter;
