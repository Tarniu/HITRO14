/**
 * COMPENSATION BREAKDOWN
 * 
 * Enhanced display of PM compensation (base fee + success fees)
 */

import { DollarSign, TrendingUp, CheckCircle, Clock, AlertCircle, Zap } from 'lucide-react';
import { PMCompensationComplete, SuccessFee } from '../../types/core';

type CompensationBreakdownProps = {
  compensation: PMCompensationComplete;
  language: 'pl' | 'en';
  showPotential?: boolean; // Show potential bonuses (for pending projects)
  compact?: boolean;
};

export function CompensationBreakdown({ 
  compensation, 
  language, 
  showPotential = true,
  compact = false 
}: CompensationBreakdownProps) {
  const isPending = compensation.status === 'PENDING' || compensation.status === 'IN_PROGRESS';
  const isEvaluated = compensation.status === 'EVALUATION' || compensation.status === 'APPROVED';

  // Success fee icon mapping
  const getFeeIcon = (type: SuccessFee['type']) => {
    switch (type) {
      case 'ON_TIME_DELIVERY':
        return Clock;
      case 'SLA_COMMUNICATION':
        return TrendingUp;
      case 'QUALITY_LOW_CHAOS':
        return CheckCircle;
      case 'CLIENT_SATISFACTION':
        return DollarSign;
    }
  };

  // Success fee label
  const getFeeLabel = (type: SuccessFee['type']) => {
    const labels = {
      pl: {
        ON_TIME_DELIVERY: 'On-Time Delivery',
        SLA_COMMUNICATION: 'SLA Communication',
        QUALITY_LOW_CHAOS: 'Quality Bonus',
        CLIENT_SATISFACTION: 'Client Satisfaction'
      },
      en: {
        ON_TIME_DELIVERY: 'On-Time Delivery',
        SLA_COMMUNICATION: 'SLA Communication',
        QUALITY_LOW_CHAOS: 'Quality Bonus',
        CLIENT_SATISFACTION: 'Client Satisfaction'
      }
    };
    return labels[language][type];
  };

  // Status badge
  const getStatusBadge = (status: SuccessFee['status']) => {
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
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            <div className="text-sm font-medium text-gray-700">
              {language === 'pl' ? 'Wynagrodzenie PM' : 'PM Compensation'}
            </div>
          </div>
          {compensation.baseFee.rushMultiplier && compensation.baseFee.rushMultiplier > 1 && (
            <div className="flex items-center gap-1 px-2 py-1 bg-orange-100 border border-orange-300 rounded-full">
              <Zap className="w-3 h-3 text-orange-600" />
              <span className="text-xs font-semibold text-orange-700">
                {compensation.baseFee.rushMultiplier}x RUSH
              </span>
            </div>
          )}
        </div>

        <div className="text-2xl font-bold text-green-700 mb-1">
          {isPending && showPotential ? (
            <span>
              {compensation.projectedMin.toLocaleString()} - {compensation.projectedMax.toLocaleString()} {compensation.baseFee.currency}
            </span>
          ) : (
            <span>
              {compensation.totalCompensation.toLocaleString()} {compensation.baseFee.currency}
            </span>
          )}
        </div>

        <div className="text-xs text-gray-600">
          {language === 'pl' ? 'Base:' : 'Base:'} {compensation.baseFee.amount.toLocaleString()} {compensation.baseFee.currency}
          {isPending && showPotential && (
            <span className="ml-2">
              + {language === 'pl' ? 'do' : 'up to'} {compensation.totalPotentialSuccessFees.toLocaleString()} {compensation.baseFee.currency} {language === 'pl' ? 'bonusów' : 'bonuses'}
            </span>
          )}
          {isEvaluated && compensation.totalSuccessFees > 0 && (
            <span className="ml-2 text-green-600 font-medium">
              + {compensation.totalSuccessFees.toLocaleString()} {compensation.baseFee.currency} {language === 'pl' ? 'bonusów' : 'bonuses'}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-green-100 to-emerald-100 border-b border-green-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-lg font-semibold text-gray-900">
                {language === 'pl' ? 'Wynagrodzenie PM' : 'PM Compensation'}
              </div>
              <div className="text-sm text-gray-600">
                {isPending 
                  ? (language === 'pl' ? 'Prognoza zarobków' : 'Projected earnings')
                  : (language === 'pl' ? 'Obliczone wynagrodzenie' : 'Calculated compensation')}
              </div>
            </div>
          </div>

          {compensation.baseFee.rushMultiplier && compensation.baseFee.rushMultiplier > 1 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-orange-100 border border-orange-300 rounded-lg">
              <Zap className="w-5 h-5 text-orange-600" />
              <div>
                <div className="text-xs text-orange-600 font-medium">RUSH PROJECT</div>
                <div className="text-sm font-bold text-orange-700">
                  {compensation.baseFee.rushMultiplier}x multiplier
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Base Fee */}
      <div className="px-6 py-4 border-b border-green-200">
        <div className="flex items-baseline justify-between mb-2">
          <div>
            <div className="text-sm text-gray-600 mb-1">
              {language === 'pl' ? 'Base Fee' : 'Base Fee'} ({compensation.baseFee.capacityUnits} units)
            </div>
            <div className="text-xs text-gray-500">
              {compensation.baseFee.calculation}
            </div>
          </div>
          <div className="text-2xl font-bold text-green-700">
            {compensation.baseFee.amount.toLocaleString()} {compensation.baseFee.currency}
          </div>
        </div>

        {compensation.baseFee.rushMultiplier && compensation.baseFee.rushMultiplier > 1 && (
          <div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-800">
            {language === 'pl' ? 'Podstawa przed rush:' : 'Base before rush:'} {compensation.baseFee.baseBeforeRush?.toLocaleString()} {compensation.baseFee.currency} × {compensation.baseFee.rushMultiplier}
          </div>
        )}

        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800">
          ℹ️ {language === 'pl' 
            ? 'Base fee jest gwarantowany niezależnie od bonusów.'
            : 'Base fee is guaranteed regardless of bonuses.'}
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
                          {fee.earnedAmount ? `+${fee.earnedAmount.toLocaleString()}` : '0'} {compensation.baseFee.currency}
                        </div>
                        <div className="mt-1">
                          {getStatusBadge(fee.status)}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="text-sm font-semibold text-gray-700">
                          {language === 'pl' ? 'do' : 'up to'} +{fee.maxAmount.toLocaleString()} {compensation.baseFee.currency}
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
      <div className="px-6 py-4 bg-gradient-to-r from-emerald-100 to-green-100 border-t border-green-300">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-sm font-medium text-gray-700">
              {isPending 
                ? (language === 'pl' ? 'Możliwy zakres:' : 'Potential range:')
                : (language === 'pl' ? 'Całkowite wynagrodzenie:' : 'Total compensation:')}
            </div>
            {!isPending && compensation.totalSuccessFees > 0 && (
              <div className="text-xs text-gray-600 mt-1">
                {compensation.baseFee.amount.toLocaleString()} + {compensation.totalSuccessFees.toLocaleString()} {language === 'pl' ? 'bonusów' : 'bonuses'}
              </div>
            )}
          </div>

          <div className="text-right">
            {isPending ? (
              <div className="text-3xl font-bold text-emerald-700">
                {compensation.projectedMin.toLocaleString()} - {compensation.projectedMax.toLocaleString()}
                <span className="text-lg ml-2">{compensation.baseFee.currency}</span>
              </div>
            ) : (
              <div className="text-3xl font-bold text-emerald-700">
                {compensation.totalCompensation.toLocaleString()}
                <span className="text-lg ml-2">{compensation.baseFee.currency}</span>
              </div>
            )}
            
            {isPending && (
              <div className="text-xs text-gray-600 mt-1">
                {language === 'pl' ? 'Gwarantowane' : 'Guaranteed'}: {compensation.projectedMin.toLocaleString()} {compensation.baseFee.currency}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Info Footer */}
      <div className="px-6 py-3 bg-blue-50 border-t border-blue-200 text-xs text-blue-800">
        💡 {language === 'pl' 
          ? 'Success fees są premiami za quality delivery - nie karami. Base fee otrzymasz zawsze.'
          : 'Success fees are bonuses for quality delivery - not penalties. Base fee is always guaranteed.'}
      </div>
    </div>
  );
}
