import { checkSkillFit } from '../../utils/pricingEngine';
import { AlertTriangle, CheckCircle, Info, RefreshCw, BookOpen } from 'lucide-react';

type SkillFitIndicatorProps = {
  talentSkillLevel: number; // 1-5
  requiredSkillLevel: number; // 1-5
  talentName?: string;
  roleName?: string;
  onSwap?: () => void;
  onMentor?: () => void;
  compact?: boolean;
};

export function SkillFitIndicator({
  talentSkillLevel,
  requiredSkillLevel,
  talentName,
  roleName,
  onSwap,
  onMentor,
  compact = false,
}: SkillFitIndicatorProps) {
  const fit = checkSkillFit({
    talentSkillLevel,
    requiredSkillLevel,
  });

  const getIcon = () => {
    switch (fit.fit) {
      case 'EXCELLENT':
      case 'GOOD':
        return CheckCircle;
      case 'ACCEPTABLE':
        return Info;
      case 'REQUIRES_MENTOR':
      case 'SWAP_REQUIRED':
        return AlertTriangle;
    }
  };

  const getColor = () => {
    switch (fit.fit) {
      case 'EXCELLENT':
      case 'GOOD':
        return 'green';
      case 'ACCEPTABLE':
        return 'yellow';
      case 'REQUIRES_MENTOR':
        return 'orange';
      case 'SWAP_REQUIRED':
        return 'red';
    }
  };

  const Icon = getIcon();
  const color = getColor();

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
          color === 'green'
            ? 'bg-green-100 text-green-700'
            : color === 'yellow'
            ? 'bg-yellow-100 text-yellow-700'
            : color === 'orange'
            ? 'bg-orange-100 text-orange-700'
            : 'bg-red-100 text-red-700'
        }`}
      >
        <Icon className="w-3 h-3" />
        {fit.confidence}% fit
      </div>
    );
  }

  return (
    <div
      className={`border-2 rounded-lg p-4 ${
        color === 'green'
          ? 'border-green-300 bg-green-50'
          : color === 'yellow'
          ? 'border-yellow-300 bg-yellow-50'
          : color === 'orange'
          ? 'border-orange-300 bg-orange-50'
          : 'border-red-300 bg-red-50'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
            color === 'green'
              ? 'bg-green-500'
              : color === 'yellow'
              ? 'bg-yellow-500'
              : color === 'orange'
              ? 'bg-orange-500'
              : 'bg-red-500'
          }`}
        >
          <Icon className="w-5 h-5 text-white" />
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4
              className={`text-sm ${
                color === 'green'
                  ? 'text-green-900'
                  : color === 'yellow'
                  ? 'text-yellow-900'
                  : color === 'orange'
                  ? 'text-orange-900'
                  : 'text-red-900'
              }`}
            >
              Skill Fit: {fit.fit.replace(/_/g, ' ')}
            </h4>
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                color === 'green'
                  ? 'bg-green-200 text-green-800'
                  : color === 'yellow'
                  ? 'bg-yellow-200 text-yellow-800'
                  : color === 'orange'
                  ? 'bg-orange-200 text-orange-800'
                  : 'bg-red-200 text-red-800'
              }`}
            >
              {fit.confidence}% confidence
            </span>
          </div>

          <p
            className={`text-sm mb-3 ${
              color === 'green'
                ? 'text-green-800'
                : color === 'yellow'
                ? 'text-yellow-800'
                : color === 'orange'
                ? 'text-orange-800'
                : 'text-red-800'
            }`}
          >
            {fit.recommendation}
          </p>

          {/* Skill Levels */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div
              className={`p-2 rounded ${
                color === 'green'
                  ? 'bg-green-100'
                  : color === 'yellow'
                  ? 'bg-yellow-100'
                  : color === 'orange'
                  ? 'bg-orange-100'
                  : 'bg-red-100'
              }`}
            >
              <div className="text-xs text-gray-700 mb-1">
                {talentName ? `${talentName}'s Level` : 'Talent Level'}
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <div
                    key={level}
                    className={`w-4 h-4 rounded ${
                      level <= talentSkillLevel
                        ? color === 'green'
                          ? 'bg-green-600'
                          : color === 'yellow'
                          ? 'bg-yellow-600'
                          : color === 'orange'
                          ? 'bg-orange-600'
                          : 'bg-red-600'
                        : 'bg-gray-300'
                    }`}
                  />
                ))}
                <span className="text-xs text-gray-700 ml-1">
                  Level {talentSkillLevel}
                </span>
              </div>
            </div>

            <div
              className={`p-2 rounded ${
                color === 'green'
                  ? 'bg-green-100'
                  : color === 'yellow'
                  ? 'bg-yellow-100'
                  : color === 'orange'
                  ? 'bg-orange-100'
                  : 'bg-red-100'
              }`}
            >
              <div className="text-xs text-gray-700 mb-1">
                {roleName ? `${roleName} Required` : 'Required Level'}
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <div
                    key={level}
                    className={`w-4 h-4 rounded ${
                      level <= requiredSkillLevel ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  />
                ))}
                <span className="text-xs text-gray-700 ml-1">
                  Level {requiredSkillLevel}
                </span>
              </div>
            </div>
          </div>

          {/* Gap Indicator */}
          {talentSkillLevel < requiredSkillLevel && (
            <div
              className={`flex items-center gap-2 p-2 rounded mb-3 ${
                color === 'orange'
                  ? 'bg-orange-100 border border-orange-200'
                  : 'bg-red-100 border border-red-200'
              }`}
            >
              <AlertTriangle
                className={`w-4 h-4 ${
                  color === 'orange' ? 'text-orange-700' : 'text-red-700'
                }`}
              />
              <span
                className={`text-xs ${
                  color === 'orange' ? 'text-orange-900' : 'text-red-900'
                }`}
              >
                Skill gap: {requiredSkillLevel - talentSkillLevel} level(s)
              </span>
            </div>
          )}

          {/* Actions */}
          {(fit.fit === 'SWAP_REQUIRED' || fit.fit === 'REQUIRES_MENTOR' || fit.fit === 'ACCEPTABLE') && (
            <div className="flex gap-2">
              {fit.fit === 'SWAP_REQUIRED' && onSwap && (
                <button
                  onClick={onSwap}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Find Better Match
                </button>
              )}

              {(fit.fit === 'REQUIRES_MENTOR' || fit.fit === 'ACCEPTABLE' || fit.fit === 'SWAP_REQUIRED') && onMentor && (
                <button
                  onClick={onMentor}
                  className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    fit.fit === 'SWAP_REQUIRED'
                      ? 'text-orange-700 bg-orange-100 hover:bg-orange-200'
                      : 'text-indigo-700 bg-indigo-100 hover:bg-indigo-200'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  {fit.fit === 'SWAP_REQUIRED' ? 'Add Mentor (Required)' : 'Add Mentor (Optional)'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
