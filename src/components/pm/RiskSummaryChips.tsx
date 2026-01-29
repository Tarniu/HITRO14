/**
 * RISK SUMMARY CHIPS
 * 
 * Visual indicators of project risk factors
 */

import { AlertTriangle, Clock, FileQuestion, Users, Settings, MapPin, Zap } from 'lucide-react';
import { RiskFlag, getRiskFlagLabel, getRiskFlagColor } from '../../services/pmLoadScoreService';

type RiskSummaryChipsProps = {
  flags: RiskFlag[];
  language: 'pl' | 'en';
  maxVisible?: number;
};

export function RiskSummaryChips({ flags, language, maxVisible = 6 }: RiskSummaryChipsProps) {
  if (flags.length === 0) {
    return (
      <div className="px-3 py-2 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        <span>
          {language === 'pl' ? 'Brak szczególnych ryzyk' : 'No significant risks'}
        </span>
      </div>
    );
  }

  const visibleFlags = flags.slice(0, maxVisible);
  const hiddenCount = flags.length - maxVisible;

  const getIcon = (flag: RiskFlag) => {
    const iconClass = "w-3.5 h-3.5";
    switch (flag) {
      case 'RUSH':
        return <Clock className={iconClass} />;
      case 'BRIEF_MISSING':
        return <FileQuestion className={iconClass} />;
      case 'ASSETS_MISSING':
        return <AlertTriangle className={iconClass} />;
      case 'MANY_APPROVERS':
        return <Users className={iconClass} />;
      case 'CUSTOM_SCOPE':
        return <Settings className={iconClass} />;
      case 'LOCATION_TBD':
        return <MapPin className={iconClass} />;
      case 'HIGH_COMPLEXITY':
        return <Zap className={iconClass} />;
      default:
        return <AlertTriangle className={iconClass} />;
    }
  };

  return (
    <div className="space-y-2">
      <div className="text-xs font-medium text-gray-600">
        {language === 'pl' ? 'Czynniki ryzyka:' : 'Risk factors:'}
      </div>
      
      <div className="flex flex-wrap gap-2">
        {visibleFlags.map((flag) => (
          <div
            key={flag}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getRiskFlagColor(flag)}`}
          >
            {getIcon(flag)}
            <span>{getRiskFlagLabel(flag, language)}</span>
          </div>
        ))}

        {hiddenCount > 0 && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-300">
            <span>+{hiddenCount} {language === 'pl' ? 'więcej' : 'more'}</span>
          </div>
        )}
      </div>
    </div>
  );
}
