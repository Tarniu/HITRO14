/**
 * TALENT COMPENSATION BREAKDOWN
 * 
 * Display talent compensation (base rate + success fees)
 */

import { DollarSign, Award, CheckCircle, Clock, AlertCircle, Zap, TrendingUp } from 'lucide-react';
import { TalentCompensationComplete, TalentSuccessFee } from '../../types/core';

type TalentCompensationBreakdownProps = {
  compensation: TalentCompensationComplete;
  talentName: string;
  language: 'pl' | 'en';
  showPotential?: boolean;
  compact?: boolean;
};

export function TalentCompensationBreakdown({ 
  compensation, 
  talentName,
  language, 
  showPotential = true,
  compact = false 
}: TalentCompensationBreakdownProps) {
  const isPending = compensation.status === 'PENDING' || compensation.status === 'IN_PROGRESS';
  const isEvaluated = compensation.status === 'EVALUATION' || compensation.status === 'APPROVED';

  // Success fee icon mapping
  const getFeeIcon = (type: TalentSuccessFee['type']) => {
    switch (type) {
      case 'FIRST_PASS_APPROVAL':
        return Award;
      case 'LOW_REWORK':
        return TrendingUp;
      case 'ON_TIME_DELIVERY':
        return Clock;
      case 'CLIENT_SATISFACTION':
        return DollarSign;
    }
  };

  // Success fee label
  const getFeeLabel = (type: TalentSuccessFee['type']) => {
    const labels = {
      pl: {
        FIRST_PASS_APPROVAL: 'First-Pass Approval',
        LOW_REWORK: 'Low Rework',
        ON_TIME_DELIVERY: 'On-Time Delivery',
        CLIENT_SATISFACTION: 'Client Satisfaction'
      },
      en: {
        FIRST_PASS_APPROVAL: 'First-Pass Approval',
        LOW_REWORK: 'Low Rework',
        ON_TIME_DELIVERY: 'On-Time Delivery',
        CLIENT_SATISFACTION: 'Client Satisfaction'
      }
    };
    return labels[language][type];
  };

  // Status badge
  const getStatusBadge = (status: TalentSuccessFee['status']) => {
    switch (status) {
      case 'EARNED':
        return <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">✓ {language === 'pl' ? 'Zdobyty' : 'Earned'}</span>;
      case 'PARTIAL':
        return <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full">~ {language === 'pl' ? 'Częściowy' : 'Partial'}</span>;
      case 'MISSED':
        return <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">✗ {language === 'pl' ? 'Nieotrzymany' : 'Missed'}</span>;
      case 'PENDING':
        return <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">⏳ {language === 'pl' ? 'Oczekuje' : 'Pending'}</span>;
    }
  };

  if (compact) {
    return (
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-blue-600" />
            <div className="text-sm font-medium text-gray-700">
              {talentName}
            </div>
          </div>
          {compensation.baseRate.rushMultiplier && compensation.baseRate.rushMultiplier > 1 && (
            <div className="flex items-center gap-1 px-2 py-1 bg-orange-100 border border-orange-300 rounded-full">
              <Zap className="w-3 h-3 text-orange-600" />
              <span className="text-xs font-semibold text-orange-700">
                {compensation.baseRate.rushMultiplier}x
              </span>
            </div>
          )}
        </div>

        <div className="text-2xl font-bold text-blue-700 mb-1">
          {isPending && showPotential ? (
            <span>
              {compensation.projectedMin.toLocaleString()} - {compensation.projectedMax.toLocaleString()} {compensation.baseRate.currency}
            </span>
          ) : (
            <span>
              {compensation.totalCompensation.toLocaleString()} {compensation.baseRate.currency}
            </span>
          )}
        </div>

        <div className="text-xs text-gray-600">
          {compensation.baseRate.calculation}
          {isPending && showPotential && (
            <span className="ml-2">
              + {language === 'pl' ? 'do' : 'up to'} {compensation.totalPotentialSuccessFees.toLocaleString()} {compensation.baseRate.currency}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-blue-100 to-indigo-100 border-b border-blue-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-lg font-semibold text-gray-900">
                {talentName}
              </div>
              <div className="text-sm text-gray-600">
                {compensation.baseRate.role.replace('_', ' ')}
              </div>
            </div>
          </div>

          {compensation.baseRate.rushMultiplier && compensation.baseRate.rushMultiplier > 1 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-orange-100 border border-orange-300 rounded-lg">
              <Zap className="w-5 h-5 text-orange-600" />
              <div>
                <div className="text-xs text-orange-600 font-medium">RUSH</div>
                <div className="text-sm font-bold text-orange-700">
                  {compensation.baseRate.rushMultiplier}x
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Base Rate */}
      <div className="px-6 py-4 border-b border-blue-200">
        <div className="flex items-baseline justify-between mb-2">
          <div>
            <div className="text-sm text-gray-600 mb-1">
              {language === 'pl' ? 'Stawka bazowa' : 'Base Rate'} ({compensation.baseRate.rateType.toLowerCase()})
            </div>
            <div className="text-xs text-gray-500">
              {compensation.baseRate.calculation}
            </div>
          </div>
          <div className="text-2xl font-bold text-blue-700">
            {compensation.baseRate.amount.toLocaleString()} {compensation.baseRate.currency}
          </div>
        </div>

        {compensation.baseRate.rushMultiplier && compensation.baseRate.rushMultiplier > 1 && (
          <div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-800">
            {language === 'pl' ? 'Stawka przed rush:' : 'Rate before rush:'} {compensation.baseRate.baseBeforeRush?.toLocaleString()} {compensation.baseRate.currency} × {compensation.baseRate.rushMultiplier}
          </div>
        )}

        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800">
          ℹ️ {language === 'pl' 
            ? 'Stawka bazowa jest gwarantowana niezależnie od bonusów.'
            : 'Base rate is guaranteed regardless of bonuses.'}
        </div>
      </div>

      {/* Success Fees */}
      <div className="px-6 py-4">
        <div className="text-sm font-medium text-gray-700 mb-3">
          {isPending 
            ? (language === 'pl' ? 'Potencjalne bonusy:' : 'Potential bonuses:')
            : (language === 'pl' ? 'Bonusy za jakość:' : 'Quality bonuses:')}
        </div>

        <div className="space-y-3">
          {compensation.successFees.map((fee, idx) => {
            const Icon = getFeeIcon(fee.type);
            const isEarned = fee.status === 'EARNED' || fee.status === 'PARTIAL';
            
            return (
              <div 
                key={idx}
                className={`p-3 border rounded-lg transition-all ${
                  fee.status === 'EARNED' ? 'bg-green-50 border-green-300' :
                  fee.status === 'PARTIAL' ? 'bg-yellow-50 border-yellow-300' :
                  fee.status === 'MISSED' ? 'bg-red-50 border-red-200' :
                  'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${
                      fee.status === 'EARNED' ? 'text-green-600' :
                      fee.status === 'PARTIAL' ? 'text-yellow-600' :
                      fee.status === 'MISSED' ? 'text-red-600' :
                      'text-gray-500'
                    }`} />
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {getFeeLabel(fee.type)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {fee.basePercentage}% {language === 'pl' ? 'of base' : 'of base'}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    {isEvaluated ? (
                      <>
                        <div className={`text-sm font-semibold ${
                          isEarned ? 'text-green-700' : 'text-gray-500'
                        }`}>
                          {fee.earnedAmount ? `+${fee.earnedAmount.toLocaleString()}` : '0'} {compensation.baseRate.currency}
                        </div>
                        <div className="mt-1">
                          {getStatusBadge(fee.status)}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="text-sm font-semibold text-gray-700">
                          {language === 'pl' ? 'do' : 'up to'} +{fee.maxAmount.toLocaleString()} {compensation.baseRate.currency}
                        </div>
                        <div className="mt-1">
                          {getStatusBadge('PENDING')}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Triggers */}
                <div className="mt-2 space-y-1">
                  {fee.triggers.map((trigger, triggerIdx) => (
                    <div 
                      key={triggerIdx}
                      className="flex items-start gap-2 text-xs"
                    >
                      {trigger.met === true && <CheckCircle className="w-3 h-3 text-green-600 flex-shrink-0 mt-0.5" />}
                      {trigger.met === false && <AlertCircle className="w-3 h-3 text-red-600 flex-shrink-0 mt-0.5" />}
                      {trigger.met === undefined && <span className="w-3 h-3 flex-shrink-0 text-gray-400">•</span>}
                      <span className={
                        trigger.met === true ? 'text-green-700' :
                        trigger.met === false ? 'text-red-700' :
                        'text-gray-600'
                      }>
                        {trigger.condition}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Reason (if evaluated) */}
                {fee.reason && (
                  <div className="mt-2 pt-2 border-t border-gray-200 text-xs text-gray-600">
                    {fee.reason}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Total */}
      <div className="px-6 py-4 bg-gradient-to-r from-indigo-100 to-blue-100 border-t border-blue-300">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-sm font-medium text-gray-700">
              {isPending 
                ? (language === 'pl' ? 'Możliwy zakres:' : 'Potential range:')
                : (language === 'pl' ? 'Całkowite wynagrodzenie:' : 'Total compensation:')}
            </div>
            {!isPending && compensation.totalSuccessFees > 0 && (
              <div className="text-xs text-gray-600 mt-1">
                {compensation.baseRate.amount.toLocaleString()} + {compensation.totalSuccessFees.toLocaleString()} {language === 'pl' ? 'bonusów' : 'bonuses'}
              </div>
            )}
          </div>

          <div className="text-right">
            {isPending ? (
              <div className="text-3xl font-bold text-indigo-700">
                {compensation.projectedMin.toLocaleString()} - {compensation.projectedMax.toLocaleString()}
                <span className="text-lg ml-2">{compensation.baseRate.currency}</span>
              </div>
            ) : (
              <div className="text-3xl font-bold text-indigo-700">
                {compensation.totalCompensation.toLocaleString()}
                <span className="text-lg ml-2">{compensation.baseRate.currency}</span>
              </div>
            )}
            
            {isPending && (
              <div className="text-xs text-gray-600 mt-1">
                {language === 'pl' ? 'Gwarantowane' : 'Guaranteed'}: {compensation.projectedMin.toLocaleString()} {compensation.baseRate.currency}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Info Footer */}
      <div className="px-6 py-3 bg-blue-50 border-t border-blue-200 text-xs text-blue-800">
        💡 {language === 'pl' 
          ? 'Success fees są premiami za quality work - nie karami. Stawka bazowa zawsze gwarantowana.'
          : 'Success fees are bonuses for quality work - not penalties. Base rate always guaranteed.'}
      </div>
    </div>
  );
}
