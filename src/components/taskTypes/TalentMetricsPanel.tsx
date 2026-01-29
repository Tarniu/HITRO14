import { Talent, Task } from '../../App';
import { calculateTalentMetrics } from '../../utils/taskTypeSystem';
import { Zap, Award, Target, TrendingUp, Clock, CheckCircle } from 'lucide-react';

type TalentMetricsPanelProps = {
  talent: Talent;
  tasksHistory: Task[];
  userRole: 'client' | 'talent' | 'admin';
  compact?: boolean;
};

export function TalentMetricsPanel({ 
  talent, 
  tasksHistory, 
  userRole,
  compact = false 
}: TalentMetricsPanelProps) {
  const metrics = calculateTalentMetrics(talent, tasksHistory);

  // Client view: simplified, friendly scores
  if (userRole === 'client') {
    return (
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
            <CheckCircle className="w-5 h-5 text-white" />
          </div>
          <div className="text-2xl text-blue-600 mb-1">
            {talent.reliabilityScore || 85}
          </div>
          <div className="text-xs text-gray-600">Reliability</div>
        </div>

        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
            <Award className="w-5 h-5 text-white" />
          </div>
          <div className="text-2xl text-green-600 mb-1">
            {talent.qualityScore || 92}
          </div>
          <div className="text-xs text-gray-600">Quality</div>
        </div>

        <div className="text-center p-3 bg-purple-50 rounded-lg">
          <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-2">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div className="text-2xl text-purple-600 mb-1">
            {talent.rating.toFixed(1)}
          </div>
          <div className="text-xs text-gray-600">Rating</div>
        </div>
      </div>
    );
  }

  // Admin/PM view: detailed metrics
  if (compact) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-blue-600" />
            <span className="text-sm text-gray-700">Speed</span>
          </div>
          <span className="text-sm text-gray-900">{metrics.speed.onTimeRate.toFixed(0)}% on-time</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-green-600" />
            <span className="text-sm text-gray-700">Quality</span>
          </div>
          <span className="text-sm text-gray-900">{(100 - metrics.quality.reworkRate).toFixed(0)}% first-time</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-700">Autonomy</span>
          </div>
          <span className="text-sm text-gray-900">{metrics.autonomy.riskPredictionAccuracy.toFixed(0)}% accurate</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h4 className="text-sm text-gray-900">Performance Metrics</h4>

      {/* Speed Metrics */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-600" />
          <h5 className="text-sm text-gray-700">Speed & Delivery</h5>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <div className="text-xs text-gray-600 mb-1">Cycle Time</div>
            <div className="text-lg text-blue-600">{metrics.speed.cycleTime.toFixed(1)}h</div>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg">
            <div className="text-xs text-gray-600 mb-1">On-Time Rate</div>
            <div className="text-lg text-blue-600">{metrics.speed.onTimeRate.toFixed(0)}%</div>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg">
            <div className="text-xs text-gray-600 mb-1">Tasks/Week</div>
            <div className="text-lg text-blue-600">{metrics.speed.throughputPerWeek.toFixed(1)}</div>
          </div>
        </div>
      </div>

      {/* Quality Metrics */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-green-600" />
          <h5 className="text-sm text-gray-700">Quality</h5>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-green-50 rounded-lg">
            <div className="text-xs text-gray-600 mb-1">First-Time Right</div>
            <div className="text-lg text-green-600">{(100 - metrics.quality.reworkRate).toFixed(0)}%</div>
          </div>
          <div className="p-3 bg-green-50 rounded-lg">
            <div className="text-xs text-gray-600 mb-1">Avg Revisions</div>
            <div className="text-lg text-green-600">{metrics.quality.averageRevisions.toFixed(1)}</div>
          </div>
          <div className="p-3 bg-green-50 rounded-lg">
            <div className="text-xs text-gray-600 mb-1">Defect Rate</div>
            <div className="text-lg text-green-600">{(metrics.quality.defectRate * 100).toFixed(1)}%</div>
          </div>
        </div>
      </div>

      {/* Autonomy Metrics */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-purple-600" />
          <h5 className="text-sm text-gray-700">Autonomy & Communication</h5>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-purple-50 rounded-lg">
            <div className="text-xs text-gray-600 mb-1">Help Requests</div>
            <div className="text-lg text-purple-600">{metrics.autonomy.helpRequestsCount}</div>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg">
            <div className="text-xs text-gray-600 mb-1">Escalation Time</div>
            <div className="text-lg text-purple-600">{metrics.autonomy.averageTimeToEscalate.toFixed(0)}h</div>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg">
            <div className="text-xs text-gray-600 mb-1">Risk Accuracy</div>
            <div className="text-lg text-purple-600">{metrics.autonomy.riskPredictionAccuracy.toFixed(0)}%</div>
          </div>
        </div>
      </div>

      {/* Overall Scores */}
      <div className="pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-700">Overall Scores</span>
          <TrendingUp className="w-4 h-4 text-gray-400" />
        </div>
        
        <div className="space-y-2">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-600">Reliability</span>
              <span className="text-xs text-gray-900">{talent.reliabilityScore || 85}</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500"
                style={{ width: `${talent.reliabilityScore || 85}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-600">Quality</span>
              <span className="text-xs text-gray-900">{talent.qualityScore || 92}</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-green-500"
                style={{ width: `${talent.qualityScore || 92}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-600">Autonomy</span>
              <span className="text-xs text-gray-900">{talent.autonomyScore || 78}</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-purple-500"
                style={{ width: `${talent.autonomyScore || 78}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
