import { Task, Talent } from '../../App';
import { calculateCompetencyMatch, CompetencyMatchResult } from '../../utils/taskTypeSystem';
import { AlertTriangle, CheckCircle, Users, BookOpen, RefreshCw, Shield } from 'lucide-react';

type CompetencyMatchPanelProps = {
  task: Task;
  talent: Talent;
  onSwap?: () => void;
  onMentor?: () => void;
  onConvertToExploration?: () => void;
  onAdminApprove?: () => void;
  userRole: 'client' | 'talent' | 'admin';
};

export function CompetencyMatchPanel({
  task,
  talent,
  onSwap,
  onMentor,
  onConvertToExploration,
  onAdminApprove,
  userRole,
}: CompetencyMatchPanelProps) {
  const match = calculateCompetencyMatch(task, talent);

  // Client view: simplified, friendly message
  if (userRole === 'client') {
    if (match.recommendedAction === 'ASSIGN') {
      return (
        <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
          <p className="text-sm text-green-900">
            Perfect match! This talent has the right skills for this task.
          </p>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <Users className="w-5 h-5 text-blue-600 flex-shrink-0" />
        <p className="text-sm text-blue-900">
          We're matching the best team to ensure quality delivery on schedule.
        </p>
      </div>
    );
  }

  // Admin/PM view: detailed info with actions
  return (
    <div className="space-y-4">
      {/* Match Score */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm text-gray-900">Skill Fit Assessment</h4>
        <div className={`
          px-3 py-1 rounded-full text-xs
          ${match.isAboveThreshold 
            ? 'bg-green-100 text-green-700' 
            : 'bg-orange-100 text-orange-700'
          }
        `}>
          {(match.matchScore * 100).toFixed(0)}% Match
        </div>
      </div>

      {/* Progress bar */}
      <div className="relative">
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all ${
              match.isAboveThreshold ? 'bg-green-500' : 'bg-orange-500'
            }`}
            style={{ width: `${match.matchScore * 100}%` }}
          />
        </div>
        <div className="absolute top-0 left-3/4 w-0.5 h-2 bg-gray-400" title="75% threshold" />
      </div>

      {/* Reason */}
      <div className={`
        flex items-start gap-2 p-3 rounded-lg border
        ${match.isAboveThreshold 
          ? 'bg-green-50 border-green-200' 
          : 'bg-orange-50 border-orange-200'
        }
      `}>
        {match.isAboveThreshold ? (
          <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
        )}
        <p className={`text-xs ${
          match.isAboveThreshold ? 'text-green-900' : 'text-orange-900'
        }`}>
          {match.reason}
        </p>
      </div>

      {/* Mismatched Skills */}
      {match.mismatchedSkills.length > 0 && (
        <div className="space-y-2">
          <h5 className="text-xs text-gray-700">Skill Gaps:</h5>
          <div className="space-y-1">
            {match.mismatchedSkills.map((skill, idx) => (
              <div 
                key={idx}
                className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs"
              >
                <span className="text-gray-700">{skill.skillKey}</span>
                <span className={`
                  ${skill.gap >= 2 ? 'text-red-600' : 'text-orange-600'}
                `}>
                  Required: {skill.required} | Talent: {skill.talent} (Gap: {skill.gap})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Actions */}
      {!match.isAboveThreshold && (
        <div className="space-y-2 pt-4 border-t border-gray-200">
          <h5 className="text-xs text-gray-700">Recommended Actions:</h5>
          <div className="grid grid-cols-2 gap-2">
            {match.recommendedAction === 'SWAP' && onSwap && (
              <button
                onClick={onSwap}
                className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-xs"
              >
                <RefreshCw className="w-4 h-4" />
                Swap Talent
              </button>
            )}
            
            {(match.recommendedAction === 'MENTOR' || match.recommendedAction === 'SWAP') && onMentor && (
              <button
                onClick={onMentor}
                className="flex items-center gap-2 px-3 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors text-xs"
              >
                <BookOpen className="w-4 h-4" />
                Add Mentor
              </button>
            )}

            {match.recommendedAction === 'CONVERT_TO_EXPLORATION' && onConvertToExploration && (
              <button
                onClick={onConvertToExploration}
                className="flex items-center gap-2 px-3 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors text-xs col-span-2"
              >
                <Lightbulb className="w-4 h-4" />
                Convert to Exploration Spike
              </button>
            )}

            {(match.recommendedAction === 'ADMIN_APPROVAL' || match.recommendedAction === 'SWAP') && onAdminApprove && (
              <button
                onClick={onAdminApprove}
                className="flex items-center gap-2 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-xs"
              >
                <Shield className="w-4 h-4" />
                Override & Approve
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
