/**
 * BRIEF PREVIEW
 * 
 * 3-line summary of the project brief
 */

import { FileText } from 'lucide-react';
import { Order } from '../../types/core';

type BriefPreviewProps = {
  order: Order;
  language: 'pl' | 'en';
  onExpandClick?: () => void;
};

export function BriefPreview({ order, language, onExpandClick }: BriefPreviewProps) {
  const brief = order.brief;

  // Extract 3 key lines
  const goal = brief?.projectGoal || brief?.description || null;
  const audience = brief?.targetAudience || null;
  const message = brief?.keyMessage || null;

  const hasBrief = goal || audience || message;

  if (!hasBrief) {
    return (
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
          
          <div className="flex-1">
            <div className="font-medium text-orange-900 mb-1">
              {language === 'pl' ? 'Brief nie dostarczony' : 'Brief not provided'}
            </div>
            <div className="text-sm text-orange-700 mb-3">
              {language === 'pl' 
                ? 'Możesz poprosić klienta o uzupełnienie po akceptacji projektu.'
                : 'You can request completion from client after accepting project.'}
            </div>
            {onExpandClick && (
              <button
                onClick={onExpandClick}
                className="text-sm text-orange-700 hover:text-orange-800 font-medium underline"
              >
                {language === 'pl' ? 'Poproś o info →' : 'Request info →'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Truncate text helper
  const truncate = (text: string | null, maxLength: number) => {
    if (!text) return language === 'pl' ? 'Nie podano' : 'Not provided';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        <FileText className="w-5 h-5 text-green-600" />
        <h3 className="font-semibold text-gray-900">
          {language === 'pl' ? 'Podsumowanie briefu' : 'Brief Summary'}
        </h3>
      </div>

      {/* 3 Lines */}
      <div className="space-y-3">
        {/* Goal */}
        <div>
          <div className="text-xs font-medium text-gray-500 uppercase mb-1">
            {language === 'pl' ? 'Cel projektu' : 'Project Goal'}
          </div>
          <div className="text-sm text-gray-900">
            {truncate(goal, 100)}
          </div>
        </div>

        {/* Audience */}
        <div>
          <div className="text-xs font-medium text-gray-500 uppercase mb-1">
            {language === 'pl' ? 'Grupa docelowa' : 'Target Audience'}
          </div>
          <div className="text-sm text-gray-900">
            {truncate(audience, 80)}
          </div>
        </div>

        {/* Key Message */}
        <div>
          <div className="text-xs font-medium text-gray-500 uppercase mb-1">
            {language === 'pl' ? 'Kluczowy przekaz' : 'Key Message'}
          </div>
          <div className="text-sm text-gray-900">
            {truncate(message, 80)}
          </div>
        </div>
      </div>

      {/* Expand Link */}
      {onExpandClick && (
        <button
          onClick={onExpandClick}
          className="w-full pt-3 border-t border-gray-200 text-sm text-purple-600 hover:text-purple-700 font-medium transition-colors text-left"
        >
          {language === 'pl' ? 'Czytaj pełny brief →' : 'Read full brief →'}
        </button>
      )}
    </div>
  );
}
