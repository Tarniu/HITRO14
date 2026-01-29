import { TrendingUp, Clock, CheckCircle, Award, Zap } from 'lucide-react';
import { MomentumScore } from '../../types/nudges';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface MomentumWidgetProps {
  score: MomentumScore;
  compact?: boolean;
  showKudos?: boolean;
}

export function MomentumWidget({ score, compact = false, showKudos = true }: MomentumWidgetProps) {
  const getReliabilityColor = (reliability: number) => {
    if (reliability >= 90) return 'text-green-600';
    if (reliability >= 75) return 'text-blue-600';
    if (reliability >= 60) return 'text-yellow-600';
    return 'text-orange-600';
  };

  const getReliabilityBg = (reliability: number) => {
    if (reliability >= 90) return 'bg-green-50 border-green-200';
    if (reliability >= 75) return 'bg-blue-50 border-blue-200';
    if (reliability >= 60) return 'bg-yellow-50 border-yellow-200';
    return 'bg-orange-50 border-orange-200';
  };

  const getMomentumColor = (momentum?: 'GREEN' | 'YELLOW' | 'RED') => {
    switch (momentum) {
      case 'GREEN': return 'bg-green-500';
      case 'YELLOW': return 'bg-yellow-500';
      case 'RED': return 'bg-red-500';
      default: return 'bg-gray-300';
    }
  };

  const formatAvgTime = (hours: number) => {
    if (hours < 1) return `${Math.round(hours * 60)} min`;
    if (hours < 24) return `${Math.round(hours * 10) / 10}h`;
    const days = Math.floor(hours / 24);
    const remainingHours = Math.round(hours % 24);
    return `${days}d ${remainingHours}h`;
  };

  const getEncouragementMessage = (reliability: number, streak: number) => {
    if (reliability >= 95 && streak >= 10) {
      return "Outstanding partnership — thank you! 🌟";
    }
    if (reliability >= 90) {
      return "Excellent momentum — this helps everyone! ✨";
    }
    if (reliability >= 75) {
      return "Great responsiveness — keep it up! 👏";
    }
    if (streak >= 5) {
      return `${streak}-action streak — nice! 🔥`;
    }
    return "Every quick response moves the project forward!";
  };

  const recentKudos = score.kudosReceived.slice(0, 3);

  if (compact) {
    return (
      <Card className={`p-4 border ${getReliabilityBg(score.responseReliability)}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-white border-2 flex items-center justify-center ${
              score.responseReliability >= 90 ? 'border-green-500' :
              score.responseReliability >= 75 ? 'border-blue-500' :
              'border-yellow-500'
            }`}>
              <TrendingUp className={`w-5 h-5 ${getReliabilityColor(score.responseReliability)}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                {score.responseReliability}% Response Reliability
              </p>
              <p className="text-xs text-gray-600">
                Avg: {formatAvgTime(score.avgResponseTime)}
              </p>
            </div>
          </div>
          {score.currentStreak > 0 && (
            <Badge className="bg-orange-100 text-orange-800 flex items-center gap-1">
              <Zap className="w-3 h-3" />
              {score.currentStreak} streak
            </Badge>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card className={`p-6 border-2 ${getReliabilityBg(score.responseReliability)}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl bg-white border-2 flex items-center justify-center ${
            score.responseReliability >= 90 ? 'border-green-500' :
            score.responseReliability >= 75 ? 'border-blue-500' :
            'border-yellow-500'
          }`}>
            <TrendingUp className={`w-6 h-6 ${getReliabilityColor(score.responseReliability)}`} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-900">Project Pulse</h3>
            <p className="text-xs text-gray-600">Your collaboration metrics</p>
          </div>
        </div>
        {score.deliveryMomentum && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600">Momentum</span>
            <div className={`w-3 h-3 rounded-full ${getMomentumColor(score.deliveryMomentum)}`} />
          </div>
        )}
      </div>

      {/* Main Metrics */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center">
          <div className={`text-3xl font-medium mb-1 ${getReliabilityColor(score.responseReliability)}`}>
            {score.responseReliability}%
          </div>
          <p className="text-xs text-gray-600">Response Reliability</p>
        </div>

        <div className="text-center">
          <div className="text-3xl font-medium text-gray-900 mb-1">
            {formatAvgTime(score.avgResponseTime)}
          </div>
          <p className="text-xs text-gray-600">Avg Response Time</p>
        </div>

        <div className="text-center">
          <div className="text-3xl font-medium text-gray-900 mb-1">
            {score.onTimeConfirmations}/{score.totalConfirmations}
          </div>
          <p className="text-xs text-gray-600">On-time Confirms</p>
        </div>
      </div>

      {/* Streak */}
      {score.currentStreak > 0 && (
        <div className="mb-6 p-3 bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-orange-600" />
              <p className="text-sm text-orange-900">
                <strong>{score.currentStreak}-action streak!</strong>
              </p>
            </div>
            <Badge className="bg-orange-100 text-orange-800 text-xs">
              Keep going 🔥
            </Badge>
          </div>
        </div>
      )}

      {/* Delivery Metrics (Talent only) */}
      {score.userType === 'talent' && score.onTimeDeliveries !== undefined && (
        <div className="mb-6 p-4 bg-white rounded-lg border border-gray-200">
          <h4 className="text-xs text-gray-600 mb-3">Delivery Performance</h4>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-medium text-green-600 mb-1">
                {score.onTimeDeliveries}
              </div>
              <p className="text-xs text-gray-600">On-time</p>
            </div>
            <div>
              <div className="text-2xl font-medium text-yellow-600 mb-1">
                {score.lateDeliveries}
              </div>
              <p className="text-xs text-gray-600">Late</p>
            </div>
            <div>
              <div className="text-2xl font-medium text-red-600 mb-1">
                {score.noShows}
              </div>
              <p className="text-xs text-gray-600">No-shows</p>
            </div>
          </div>
        </div>
      )}

      {/* Encouragement */}
      <div className="mb-6 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
        <p className="text-sm text-gray-700 text-center">
          {getEncouragementMessage(score.responseReliability, score.currentStreak)}
        </p>
      </div>

      {/* Recent Kudos */}
      {showKudos && recentKudos.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-4 h-4 text-purple-600" />
            <h4 className="text-xs text-gray-600">Recent Recognition</h4>
          </div>
          <div className="space-y-2">
            {recentKudos.map((kudo) => (
              <div
                key={kudo.id}
                className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs text-purple-900">{kudo.message}</p>
                    <p className="text-xs text-purple-700 mt-1">
                      {new Date(kudo.earnedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          Last updated: {new Date(score.lastUpdated).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </Card>
  );
}
