import { CheckCircle, AlertTriangle, XCircle, Users, Wrench, TrendingUp } from 'lucide-react';
import { SkillFit } from '../../types/talent-commitment';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface SkillFitPanelProps {
  skillFit: SkillFit;
  onFindBetterMatch?: () => void;
  onAddMentor?: () => void;
  showActions?: boolean;
}

export function SkillFitPanel({ 
  skillFit, 
  onFindBetterMatch, 
  onAddMentor,
  showActions = true 
}: SkillFitPanelProps) {
  const getMatchColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-blue-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getMatchBg = (score: number) => {
    if (score >= 90) return 'bg-green-50 border-green-200';
    if (score >= 70) return 'bg-blue-50 border-blue-200';
    if (score >= 50) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  const getMatchIcon = (score: number) => {
    if (score >= 90) return CheckCircle;
    if (score >= 70) return CheckCircle;
    if (score >= 50) return AlertTriangle;
    return XCircle;
  };

  const getRecommendation = () => {
    if (skillFit.canDoPrimary) {
      return {
        icon: CheckCircle,
        color: 'text-green-600',
        bg: 'bg-green-50 border-green-200',
        message: 'Excellent match — can deliver as primary talent',
        action: null
      };
    }
    if (skillFit.needsMentor) {
      return {
        icon: Users,
        color: 'text-blue-600',
        bg: 'bg-blue-50 border-blue-200',
        message: 'Can deliver with mentor support',
        action: 'ADD_MENTOR'
      };
    }
    if (skillFit.shouldSwap) {
      return {
        icon: AlertTriangle,
        color: 'text-red-600',
        bg: 'bg-red-50 border-red-200',
        message: 'Recommend finding better match or extensive mentoring',
        action: 'SWAP'
      };
    }
    return null;
  };

  const recommendation = getRecommendation();
  const MatchIcon = getMatchIcon(skillFit.matchScore);

  return (
    <Card className={`p-6 border-2 ${getMatchBg(skillFit.matchScore)}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl bg-white border-2 flex items-center justify-center ${
            skillFit.matchScore >= 90 ? 'border-green-500' :
            skillFit.matchScore >= 70 ? 'border-blue-500' :
            skillFit.matchScore >= 50 ? 'border-yellow-500' :
            'border-red-500'
          }`}>
            <MatchIcon className={`w-6 h-6 ${getMatchColor(skillFit.matchScore)}`} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-900">Skill Fit Analysis</h3>
            <p className="text-xs text-gray-600">{skillFit.taskName}</p>
          </div>
        </div>
        <Badge className={`text-lg px-4 py-2 ${
          skillFit.matchScore >= 90 ? 'bg-green-100 text-green-800' :
          skillFit.matchScore >= 70 ? 'bg-blue-100 text-blue-800' :
          skillFit.matchScore >= 50 ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {skillFit.matchScore}%
        </Badge>
      </div>

      {/* Task Difficulty */}
      <div className="mb-6 flex items-center gap-2">
        <span className="text-xs text-gray-600">Task Difficulty:</span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((level) => (
            <div
              key={level}
              className={`w-8 h-2 rounded ${
                level <= skillFit.difficulty
                  ? skillFit.difficulty >= 4 ? 'bg-red-400' :
                    skillFit.difficulty >= 3 ? 'bg-yellow-400' :
                    'bg-green-400'
                  : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
        <span className="text-xs text-gray-700 font-medium">
          {skillFit.difficulty}/5
        </span>
      </div>

      {/* Skill Gaps */}
      {skillFit.skillGaps.length > 0 && (
        <div className="mb-6">
          <h4 className="text-xs text-gray-600 mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Skill Gaps
          </h4>
          <div className="space-y-2">
            {skillFit.skillGaps.map((gap, index) => (
              <div
                key={index}
                className="p-3 bg-white rounded-lg border border-gray-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-900 font-medium">{gap.skill}</span>
                  <Badge className={`text-xs ${
                    gap.gap >= 2 ? 'bg-red-100 text-red-800' :
                    gap.gap >= 1 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    Gap: {gap.gap} level{gap.gap > 1 ? 's' : ''}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">Required:</span>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <div
                          key={level}
                          className={`w-6 h-1.5 rounded ${
                            level <= gap.required ? 'bg-blue-400' : 'bg-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-gray-700">{gap.required}/5</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">Current:</span>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <div
                          key={level}
                          className={`w-6 h-1.5 rounded ${
                            level <= gap.current ? 'bg-green-400' : 'bg-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-gray-700">{gap.current}/5</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tool Gaps */}
      {skillFit.toolGaps.length > 0 && (
        <div className="mb-6">
          <h4 className="text-xs text-gray-600 mb-3 flex items-center gap-2">
            <Wrench className="w-4 h-4" />
            Missing Tools
          </h4>
          <div className="flex flex-wrap gap-2">
            {skillFit.toolGaps.map((tool, index) => (
              <Badge key={index} className="bg-orange-100 text-orange-800">
                <XCircle className="w-3 h-3 mr-1" />
                {tool}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Recommendation */}
      {recommendation && (
        <div className={`p-4 border rounded-lg ${recommendation.bg}`}>
          <div className="flex items-start gap-3">
            <recommendation.icon className={`w-5 h-5 ${recommendation.color} mt-0.5 flex-shrink-0`} />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900 mb-1">
                Recommendation
              </p>
              <p className="text-sm text-gray-700">
                {recommendation.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      {showActions && (
        <div className="mt-6 flex gap-3">
          {recommendation?.action === 'SWAP' && onFindBetterMatch && (
            <Button
              onClick={onFindBetterMatch}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Users className="w-4 h-4 mr-2" />
              Find Better Match
            </Button>
          )}
          {recommendation?.action === 'ADD_MENTOR' && onAddMentor && (
            <Button
              onClick={onAddMentor}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Users className="w-4 h-4 mr-2" />
              Add Mentor
            </Button>
          )}
          {skillFit.canDoPrimary && (
            <Button
              disabled
              className="flex-1 bg-green-100 text-green-800 cursor-default"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Ready to Proceed
            </Button>
          )}
        </div>
      )}

      {/* Required Skills (for reference) */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h4 className="text-xs text-gray-600 mb-3">Required Skills</h4>
        <div className="flex flex-wrap gap-2">
          {skillFit.requiredSkills.map((req, index) => (
            <Badge key={index} className="bg-gray-100 text-gray-800">
              {req.skill} (min {req.minLevel}/5)
            </Badge>
          ))}
        </div>
      </div>
    </Card>
  );
}
