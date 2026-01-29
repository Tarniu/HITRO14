/**
 * LOAD SCORE BREAKDOWN
 * 
 * Explainable score - shows why project got this complexity rating
 */

import { useState } from 'react';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';
import { LoadScoreBreakdown as LoadScoreData } from '../../services/pmLoadScoreService';

type LoadScoreBreakdownProps = {
  breakdown: LoadScoreData;
  language: 'pl' | 'en';
};

export function LoadScoreBreakdown({ breakdown, language }: LoadScoreBreakdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  const categories = [
    {
      key: 'projectType',
      label: language === 'pl' ? 'Typ projektu & Customizacja' : 'Project Type & Customization',
      points: breakdown.projectType,
      max: 25,
      reason: breakdown.details.projectTypeReason,
      color: 'blue'
    },
    {
      key: 'deadline',
      label: language === 'pl' ? 'Deadline / Rush' : 'Deadline / Rush',
      points: breakdown.deadline,
      max: 25,
      reason: breakdown.details.deadlineReason,
      color: 'red'
    },
    {
      key: 'teamCoordination',
      label: language === 'pl' ? 'Koordynacja ekipy' : 'Team Coordination',
      points: breakdown.teamCoordination,
      max: 20,
      reason: breakdown.details.teamCoordinationReason,
      color: 'purple'
    },
    {
      key: 'feedbackApprovals',
      label: language === 'pl' ? 'Feedback & Approvals' : 'Feedback & Approvals',
      points: breakdown.feedbackApprovals,
      max: 20,
      reason: breakdown.details.feedbackApprovalsReason,
      color: 'orange'
    },
    {
      key: 'missingInputs',
      label: language === 'pl' ? 'Braki wejściowe / Blockers' : 'Missing Inputs / Blockers',
      points: breakdown.missingInputs,
      max: 25,
      reason: breakdown.details.missingInputsReason,
      color: 'amber'
    }
  ];

  const getColorClasses = (color: string, points: number, max: number) => {
    const intensity = points / max;
    
    if (intensity === 0) {
      return 'bg-gray-100 text-gray-600';
    } else if (intensity < 0.3) {
      return `bg-${color}-100 text-${color}-700`;
    } else if (intensity < 0.7) {
      return `bg-${color}-200 text-${color}-800`;
    } else {
      return `bg-${color}-300 text-${color}-900`;
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      {/* Header - Always Visible */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-gradient-to-r from-purple-50 to-blue-50 hover:from-purple-100 hover:to-blue-100 transition-colors flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <Info className="w-5 h-5 text-purple-600" />
          <div className="text-left">
            <div className="text-sm font-semibold text-gray-900">
              {language === 'pl' ? 'Skąd wynika punktacja?' : 'Score breakdown'}
            </div>
            <div className="text-xs text-gray-600">
              {language === 'pl' 
                ? 'Score jest wyjaśnialny — możesz podejrzeć, z czego wynika.'
                : 'Score is explainable — see what contributes to it.'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Total Score Badge */}
          <div className="px-3 py-1 bg-purple-600 text-white rounded-full text-sm font-bold">
            {breakdown.total}/100
          </div>

          {/* Units Badge */}
          <div className={`px-3 py-1 rounded-full text-sm font-bold ${
            breakdown.capacityUnits >= 4 ? 'bg-red-100 text-red-700' :
            breakdown.capacityUnits === 3 ? 'bg-orange-100 text-orange-700' :
            breakdown.capacityUnits === 2 ? 'bg-yellow-100 text-yellow-700' :
            'bg-green-100 text-green-700'
          }`}>
            {breakdown.capacityUnits} unit{breakdown.capacityUnits !== 1 ? 's' : ''}
          </div>

          {isOpen ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </button>

      {/* Expandable Content */}
      {isOpen && (
        <div className="p-4 space-y-3 bg-white">
          {categories.map((category) => (
            <div key={category.key} className="space-y-2">
              {/* Category Label & Points */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  {category.label}
                </span>
                <span className={`text-sm font-bold px-2 py-0.5 rounded ${
                  category.points === 0 ? 'bg-gray-100 text-gray-500' :
                  category.points >= category.max * 0.7 ? 'bg-red-100 text-red-700' :
                  category.points >= category.max * 0.3 ? 'bg-orange-100 text-orange-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {category.points}/{category.max}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`absolute top-0 left-0 h-full transition-all ${
                    category.points === 0 ? 'bg-gray-300' :
                    category.points >= category.max * 0.7 ? 'bg-red-500' :
                    category.points >= category.max * 0.3 ? 'bg-orange-500' :
                    'bg-blue-500'
                  }`}
                  style={{ width: `${(category.points / category.max) * 100}%` }}
                />
              </div>

              {/* Reason */}
              <div className="text-xs text-gray-600 italic pl-2 border-l-2 border-gray-200">
                {category.reason}
              </div>
            </div>
          ))}

          {/* Mapping Explanation */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="text-xs font-medium text-gray-600 mb-2">
              {language === 'pl' ? 'Mapping Score → Units:' : 'Score to Units mapping:'}
            </div>
            <div className="grid grid-cols-5 gap-2 text-xs">
              <div className="text-center p-2 bg-green-50 border border-green-200 rounded">
                <div className="font-bold text-green-700">1</div>
                <div className="text-gray-600">0-20</div>
              </div>
              <div className="text-center p-2 bg-yellow-50 border border-yellow-200 rounded">
                <div className="font-bold text-yellow-700">2</div>
                <div className="text-gray-600">21-40</div>
              </div>
              <div className="text-center p-2 bg-orange-50 border border-orange-200 rounded">
                <div className="font-bold text-orange-700">3</div>
                <div className="text-gray-600">41-60</div>
              </div>
              <div className="text-center p-2 bg-red-50 border border-red-200 rounded">
                <div className="font-bold text-red-700">4</div>
                <div className="text-gray-600">61-80</div>
              </div>
              <div className="text-center p-2 bg-purple-50 border border-purple-200 rounded">
                <div className="font-bold text-purple-700">5</div>
                <div className="text-gray-600">81-100</div>
              </div>
            </div>
          </div>

          {/* Enterprise Warning */}
          {breakdown.capacityUnits === 5 && (
            <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-purple-800">
                  {language === 'pl'
                    ? 'To projekt typu high touch — zalecany 1 na raz dla maksymalnej jakości.'
                    : 'This is a high-touch project — recommended 1 at a time for maximum quality.'}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
