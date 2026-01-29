/**
 * Talent Performance Metrics Component
 * Displays reliability score, performance history, and ratings for talent profiles
 */

import { TalentProfile } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import {
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Clock,
  Star,
  Award,
  AlertTriangle,
} from 'lucide-react';
import {
  calculateReliabilityScore,
  getReliabilityBadge,
  assessTalentRisk,
} from '../utils/taskAccountability';

type TalentPerformanceMetricsProps = {
  talent: TalentProfile;
  variant?: 'full' | 'compact' | 'badge-only';
  showRiskFlags?: boolean;
};

export function TalentPerformanceMetrics({
  talent,
  variant = 'full',
  showRiskFlags = false,
}: TalentPerformanceMetricsProps) {
  const reliabilityScore = talent.reliabilityScore || calculateReliabilityScore(talent);
  const reliabilityBadge = getReliabilityBadge(reliabilityScore);
  const tasksTotal = talent.tasksTotal || 0;
  const tasksDoneOnTime = talent.tasksDoneOnTime || 0;
  const tasksDoneLate = talent.tasksDoneLate || 0;
  const onTimePercentage = tasksTotal > 0 ? (tasksDoneOnTime / tasksTotal) * 100 : 0;
  const riskAssessment = assessTalentRisk(talent);
  
  // Badge-only variant
  if (variant === 'badge-only') {
    return (
      <Badge className={`${reliabilityBadge.bgColor} ${reliabilityBadge.color}`}>
        <Award className="w-3 h-3 mr-1" />
        {reliabilityScore}/100 - {reliabilityBadge.label}
      </Badge>
    );
  }
  
  // Compact variant
  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${reliabilityBadge.bgColor}`}>
            <Award className={`w-6 h-6 ${reliabilityBadge.color}`} />
          </div>
          <div>
            <p className="text-sm text-gray-600">Reliability Score</p>
            <p className={`text-xl ${reliabilityBadge.color}`}>
              {reliabilityScore}/100
            </p>
          </div>
        </div>
        
        {tasksTotal > 0 && (
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1 text-green-700">
              <CheckCircle className="w-4 h-4" />
              <span>{tasksDoneOnTime} on time</span>
            </div>
            {tasksDoneLate > 0 && (
              <div className="flex items-center gap-1 text-yellow-700">
                <Clock className="w-4 h-4" />
                <span>{tasksDoneLate} late</span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
  
  // Full variant
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg text-gray-900 mb-1">Performance & Reliability</h3>
          <p className="text-sm text-gray-600">
            Oparte na historii {tasksTotal} {tasksTotal === 1 ? 'zadania' : 'zadań'}
          </p>
        </div>
        
        <Badge className={`${reliabilityBadge.bgColor} ${reliabilityBadge.color} text-base px-3 py-1`}>
          {reliabilityBadge.label}
        </Badge>
      </div>
      
      {/* Reliability Score */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Reliability Score</span>
          <span className={`text-2xl ${reliabilityBadge.color}`}>
            {reliabilityScore}/100
          </span>
        </div>
        <Progress value={reliabilityScore} className="h-3" />
        <p className="text-xs text-gray-500 mt-1">
          70% waga terminowość, 30% waga ocen klienta/admina
        </p>
      </div>
      
      {/* Task completion stats */}
      {tasksTotal > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="p-4 bg-green-50 border-green-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-sm text-gray-700">Na czas</span>
              </div>
            </div>
            <p className="text-2xl text-green-700 mb-1">{tasksDoneOnTime}</p>
            <p className="text-xs text-green-600">{onTimePercentage.toFixed(1)}% zadań</p>
          </Card>
          
          <Card className="p-4 bg-yellow-50 border-yellow-200">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-yellow-600" />
                <span className="text-sm text-gray-700">Spóźnione</span>
              </div>
            </div>
            <p className="text-2xl text-yellow-700 mb-1">{tasksDoneLate}</p>
            {tasksDoneLate > 0 && talent.avgLatenessHours && (
              <p className="text-xs text-yellow-600">
                Średnio {talent.avgLatenessHours.toFixed(1)}h opóźnienia
              </p>
            )}
          </Card>
        </div>
      )}
      
      {/* Ratings */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-4 h-4 text-gray-600" />
            <span className="text-sm text-gray-600">Ocena klienta</span>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-xl text-gray-900">
              {(talent.avgClientRating || 0).toFixed(1)}
            </p>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= (talent.avgClientRating || 0)
                      ? 'text-yellow-500 fill-yellow-500'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
        
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-4 h-4 text-gray-600" />
            <span className="text-sm text-gray-600">Ocena admina</span>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-xl text-gray-900">
              {(talent.avgAdminRating || 0).toFixed(1)}
            </p>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= (talent.avgAdminRating || 0)
                      ? 'text-blue-500 fill-blue-500'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Risk assessment */}
      {showRiskFlags && riskAssessment.flags.length > 0 && (
        <Card className={`p-4 ${
          riskAssessment.riskLevel === 'high' ? 'bg-red-50 border-red-300' :
          riskAssessment.riskLevel === 'medium' ? 'bg-yellow-50 border-yellow-300' :
          'bg-gray-50'
        }`}>
          <div className="flex items-start gap-3">
            <AlertTriangle className={`w-5 h-5 flex-shrink-0 ${
              riskAssessment.riskLevel === 'high' ? 'text-red-600' :
              riskAssessment.riskLevel === 'medium' ? 'text-yellow-600' :
              'text-gray-600'
            }`} />
            <div>
              <p className={`text-sm font-medium mb-2 ${
                riskAssessment.riskLevel === 'high' ? 'text-red-900' :
                riskAssessment.riskLevel === 'medium' ? 'text-yellow-900' :
                'text-gray-900'
              }`}>
                Risk Level: {riskAssessment.riskLevel.toUpperCase()}
              </p>
              <ul className="space-y-1">
                {riskAssessment.flags.map((flag, idx) => (
                  <li key={idx} className="text-xs text-gray-700">
                    • {flag}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}
      
      {/* Performance history preview */}
      {talent.performanceHistory && talent.performanceHistory.length > 0 && (
        <div className="mt-6 pt-6 border-t">
          <h4 className="text-sm text-gray-900 mb-3">Ostatnie projekty</h4>
          <div className="space-y-2">
            {talent.performanceHistory.slice(0, 3).map((record, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  {record.wasOnTime ? (
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                  ) : (
                    <Clock className="w-4 h-4 text-yellow-600 flex-shrink-0" />
                  )}
                  <span className="text-gray-700 truncate">{record.taskName}</span>
                </div>
                {record.clientRating && (
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                    <span className="text-gray-600">{record.clientRating}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* New talent message */}
      {tasksTotal === 0 && (
        <div className="text-center py-8">
          <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-sm text-gray-600">
            Brak historii zadań. Reliability score będzie obliczony po pierwszych projektach.
          </p>
        </div>
      )}
    </Card>
  );
}
