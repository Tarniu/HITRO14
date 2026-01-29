import React from 'react';
import { AlertTriangle, AlertCircle, Eye, Clock } from 'lucide-react';
import { RiskState, RiskStatus } from '../../types/risk-engine';
import { Badge } from '../ui/badge';

interface RiskBannerProps {
  risk: RiskStatus;
  compact?: boolean;
  showDetails?: boolean;
}

export function RiskBanner({
  risk,
  compact = false,
  showDetails = true
}: RiskBannerProps) {
  const getStateConfig = (state: RiskState) => {
    switch (state) {
      case 'CRITICAL':
        return {
          bg: 'bg-red-50',
          border: 'border-red-300',
          icon: AlertTriangle,
          iconColor: 'text-red-600',
          textColor: 'text-red-900',
          badge: 'bg-red-600 text-white',
          label: '🔥 CRITICAL',
          message: 'Deadline in jeopardy'
        };
      case 'AT_RISK':
        return {
          bg: 'bg-orange-50',
          border: 'border-orange-300',
          icon: AlertCircle,
          iconColor: 'text-orange-600',
          textColor: 'text-orange-900',
          badge: 'bg-orange-600 text-white',
          label: '⚠️ AT RISK',
          message: 'Action needed to stay on track'
        };
      case 'WATCH':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-300',
          icon: Eye,
          iconColor: 'text-yellow-600',
          textColor: 'text-yellow-900',
          badge: 'bg-yellow-600 text-white',
          label: '👁️ WATCH',
          message: 'Minor concern detected'
        };
      default:
        return {
          bg: 'bg-green-50',
          border: 'border-green-300',
          icon: Clock,
          iconColor: 'text-green-600',
          textColor: 'text-green-900',
          badge: 'bg-green-600 text-white',
          label: '✓ OK',
          message: 'On track'
        };
    }
  };

  const config = getStateConfig(risk.riskState);
  const Icon = config.icon;

  if (compact) {
    return (
      <div className={`p-3 rounded-lg border-2 ${config.bg} ${config.border}`}>
        <div className="flex items-center gap-2">
          <Icon className={`w-5 h-5 ${config.iconColor}`} />
          <div className="flex-1">
            <Badge className={`${config.badge} text-xs`}>
              {config.label}
            </Badge>
            <p className={`text-sm ${config.textColor} mt-1`}>
              {risk.riskReasonDetails}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-4 rounded-lg border-2 ${config.bg} ${config.border}`}>
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-full bg-white flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-6 h-6 ${config.iconColor}`} />
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge className={`${config.badge} text-xs`}>
              {config.label}
            </Badge>
            <span className={`text-xs ${config.textColor}`}>
              {config.message}
            </span>
          </div>

          <p className={`text-sm ${config.textColor} mb-3`}>
            {risk.riskReasonDetails}
          </p>

          {showDetails && (
            <div className="grid grid-cols-3 gap-2 text-xs">
              {/* Progress */}
              {risk.progressPercentage !== undefined && (
                <div className="p-2 bg-white rounded border border-gray-200">
                  <p className="text-gray-600 mb-1">Progress</p>
                  <p className={`font-medium ${config.textColor}`}>
                    {risk.progressPercentage}%
                  </p>
                </div>
              )}

              {/* Time spent */}
              {risk.hoursSpent !== undefined && (
                <div className="p-2 bg-white rounded border border-gray-200">
                  <p className="text-gray-600 mb-1">Time Spent</p>
                  <p className={`font-medium ${config.textColor}`}>
                    {risk.hoursSpent}h
                  </p>
                </div>
              )}

              {/* Deadline */}
              <div className="p-2 bg-white rounded border border-gray-200">
                <p className="text-gray-600 mb-1">
                  {risk.isOverdue ? 'Overdue' : 'Due In'}
                </p>
                <p className={`font-medium ${
                  risk.isOverdue ? 'text-red-700' : config.textColor
                }`}>
                  {risk.isOverdue 
                    ? `${Math.abs(risk.daysUntilDue)}d late`
                    : risk.daysUntilDue === 0
                    ? 'Today'
                    : risk.daysUntilDue === 1
                    ? 'Tomorrow'
                    : `${risk.daysUntilDue}d`
                  }
                </p>
              </div>
            </div>
          )}

          {risk.escalatedAt && (
            <div className="mt-3 p-2 bg-red-100 border border-red-300 rounded">
              <p className="text-xs text-red-900">
                🚨 Escalated {new Date(risk.escalatedAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
