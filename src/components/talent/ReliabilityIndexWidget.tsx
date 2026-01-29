import React from 'react';
import { TrendingUp, TrendingDown, Minus, Award, AlertCircle, CheckCircle } from 'lucide-react';
import { ReliabilityIndex } from '../../types/talent-reliability';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface ReliabilityIndexWidgetProps {
  reliabilityIndex: ReliabilityIndex;
  compact?: boolean;
}

export function ReliabilityIndexWidget({
  reliabilityIndex,
  compact = false
}: ReliabilityIndexWidgetProps) {
  const getTierConfig = (score: number) => {
    if (score >= 90) {
      return {
        tier: 'EXCELLENT',
        color: 'from-green-500 to-emerald-600',
        bg: 'bg-green-50',
        border: 'border-green-200',
        textColor: 'text-green-900',
        icon: Award,
        message: 'Exceptional reliability — trusted for critical projects'
      };
    }
    if (score >= 75) {
      return {
        tier: 'GOOD',
        color: 'from-blue-500 to-indigo-600',
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        textColor: 'text-blue-900',
        icon: CheckCircle,
        message: 'Strong reliability — consistently delivers on time'
      };
    }
    if (score >= 60) {
      return {
        tier: 'STANDARD',
        color: 'from-gray-500 to-gray-600',
        bg: 'bg-gray-50',
        border: 'border-gray-200',
        textColor: 'text-gray-900',
        icon: Minus,
        message: 'Standard reliability — room for improvement'
      };
    }
    return {
      tier: 'NEEDS_IMPROVEMENT',
      color: 'from-orange-500 to-red-600',
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      textColor: 'text-orange-900',
      icon: AlertCircle,
      message: 'Focus on consistent delivery to rebuild trust'
    };
  };

  const config = getTierConfig(reliabilityIndex.currentScore);
  const Icon = config.icon;
  
  const getTrendIcon = () => {
    switch (reliabilityIndex.trend) {
      case 'IMPROVING':
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'DECLINING':
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      default:
        return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  if (compact) {
    return (
      <div className={`p-3 rounded-lg border ${config.bg} ${config.border}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className={`w-5 h-5 ${config.textColor}`} />
            <div>
              <p className="text-xs text-gray-600">Reliability Index</p>
              <p className={`text-lg font-medium ${config.textColor}`}>
                {reliabilityIndex.currentScore}/100
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {getTrendIcon()}
            <Badge className={`${config.bg} ${config.textColor} text-xs`}>
              {config.tier}
            </Badge>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className={`p-5 border-2 ${config.border}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-full ${config.bg} flex items-center justify-center`}>
            <Icon className={`w-6 h-6 ${config.textColor}`} />
          </div>
          <div>
            <h4 className="text-base font-medium text-gray-900">
              Reliability Index
            </h4>
            <div className="flex items-center gap-2">
              <Badge className={`${config.bg} ${config.textColor} text-xs`}>
                {config.tier}
              </Badge>
              <div className="flex items-center gap-1">
                {getTrendIcon()}
                <span className="text-xs text-gray-600 capitalize">
                  {reliabilityIndex.trend.toLowerCase()}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="text-right">
          <p className={`text-3xl font-bold bg-gradient-to-r ${config.color} bg-clip-text text-transparent`}>
            {reliabilityIndex.currentScore}
          </p>
          <p className="text-xs text-gray-600">out of 100</p>
          {reliabilityIndex.previousScore && (
            <p className={`text-xs mt-1 ${
              reliabilityIndex.currentScore > reliabilityIndex.previousScore 
                ? 'text-green-600' 
                : reliabilityIndex.currentScore < reliabilityIndex.previousScore
                ? 'text-red-600'
                : 'text-gray-600'
            }`}>
              {reliabilityIndex.currentScore > reliabilityIndex.previousScore ? '+' : ''}
              {reliabilityIndex.currentScore - reliabilityIndex.previousScore} from last month
            </p>
          )}
        </div>
      </div>

      {/* Message */}
      <div className={`mb-4 p-3 ${config.bg} rounded-lg`}>
        <p className={`text-sm ${config.textColor}`}>
          {config.message}
        </p>
      </div>

      {/* Breakdown */}
      <div className="mb-4">
        <h5 className="text-sm font-medium text-gray-900 mb-3">
          Score Breakdown
        </h5>
        <div className="space-y-3">
          {/* On-Time Delivery */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-600">On-Time Delivery</span>
              <span className="font-medium text-gray-900">
                {reliabilityIndex.breakdown.onTimeDelivery}/40
              </span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 rounded-full transition-all"
                style={{ width: `${(reliabilityIndex.breakdown.onTimeDelivery / 40) * 100}%` }}
              />
            </div>
          </div>

          {/* Response Time */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-600">Response Time</span>
              <span className="font-medium text-gray-900">
                {reliabilityIndex.breakdown.responseTime}/20
              </span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${(reliabilityIndex.breakdown.responseTime / 20) * 100}%` }}
              />
            </div>
          </div>

          {/* Quality Score */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-600">Quality Score</span>
              <span className="font-medium text-gray-900">
                {reliabilityIndex.breakdown.qualityScore}/25
              </span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-purple-500 rounded-full transition-all"
                style={{ width: `${(reliabilityIndex.breakdown.qualityScore / 25) * 100}%` }}
              />
            </div>
          </div>

          {/* Proactivity */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-600">Proactivity</span>
              <span className="font-medium text-gray-900">
                {reliabilityIndex.breakdown.proactivity}/15
              </span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-500 rounded-full transition-all"
                style={{ width: `${(reliabilityIndex.breakdown.proactivity / 15) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Recent incidents */}
      {reliabilityIndex.recentIncidents.length > 0 && (
        <div className="mb-4">
          <h5 className="text-sm font-medium text-gray-900 mb-2">
            Recent Incidents
          </h5>
          <div className="space-y-2">
            {reliabilityIndex.recentIncidents.slice(0, 3).map((incident, index) => (
              <div key={index} className="p-2 bg-orange-50 border border-orange-200 rounded text-xs">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-orange-900">{incident.type.replace(/_/g, ' ')}</p>
                    <p className="text-orange-800 mt-1">{incident.description}</p>
                  </div>
                  <div className="text-right ml-2">
                    <p className="text-red-700 font-medium">{incident.impact} pts</p>
                    <p className="text-orange-600">
                      {new Date(incident.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recovery plan */}
      {reliabilityIndex.recoveryPlan && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h5 className="text-sm font-medium text-blue-900 mb-3">
            🎯 Recovery Plan (Target: {reliabilityIndex.recoveryPlan.targetScore})
          </h5>
          <div className="space-y-2">
            {reliabilityIndex.recoveryPlan.actionsNeeded.map((action, index) => (
              <div key={index} className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-blue-700">{index + 1}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-blue-900">{action.action}</p>
                  <p className="text-xs text-blue-700">
                    +{action.pointsGain} points • {action.timeframe}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          Last updated: {new Date(reliabilityIndex.lastUpdated).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
          })}
        </p>
      </div>
    </Card>
  );
}
