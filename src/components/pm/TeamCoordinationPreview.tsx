/**
 * TEAM COORDINATION PREVIEW
 * 
 * Mini card showing team needs and coordination level
 */

import { Users, TrendingUp } from 'lucide-react';
import { Order } from '../../types/core';

type TeamCoordinationPreviewProps = {
  order: Order;
  language: 'pl' | 'en';
};

export function TeamCoordinationPreview({ order, language }: TeamCoordinationPreviewProps) {
  // Calculate roles needed
  const rolesCount = order.crewRequirements?.length || 0;
  const rolesLabel = rolesCount === 0 
    ? (language === 'pl' ? 'TBD' : 'TBD')
    : rolesCount === 1 
    ? '1'
    : rolesCount <= 3
    ? `2-3`
    : `4+`;

  // Suggested talents (if any pre-selected)
  const suggestedTalents = order.selectedTalents?.slice(0, 2) || [];

  // Coordination level based on team size and complexity
  const getCoordinationLevel = () => {
    const factors = [
      rolesCount > 3 ? 1 : 0,
      order.customScope ? 1 : 0,
      order.rushDelivery ? 1 : 0,
      (order.approvers?.length || 0) > 2 ? 1 : 0
    ];
    const score = factors.reduce((sum, val) => sum + val, 0);

    if (score >= 3) {
      return {
        level: language === 'pl' ? 'Wysoki' : 'High',
        color: 'red',
        description: language === 'pl' 
          ? 'Duży zespół + złożona koordynacja'
          : 'Large team + complex coordination'
      };
    } else if (score >= 2) {
      return {
        level: language === 'pl' ? 'Średni' : 'Medium',
        color: 'orange',
        description: language === 'pl'
          ? 'Standardowa koordynacja zespołu'
          : 'Standard team coordination'
      };
    } else {
      return {
        level: language === 'pl' ? 'Niski' : 'Low',
        color: 'green',
        description: language === 'pl'
          ? 'Mały zespół lub prosta koordynacja'
          : 'Small team or simple coordination'
      };
    }
  };

  const coordination = getCoordinationLevel();

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Users className="w-5 h-5 text-blue-600" />
        <h3 className="font-semibold text-gray-900">
          {language === 'pl' ? 'Potrzeby zespołu' : 'Team Needs'}
        </h3>
      </div>

      {/* Roles Needed */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-600">
          {language === 'pl' ? 'Role wymagane (szacunek):' : 'Roles needed (estimate):'}
        </span>
        <span className="font-semibold text-gray-900">
          {rolesLabel} {language === 'pl' ? 'osób' : 'crew'}
        </span>
      </div>

      {/* Suggested Talents */}
      {suggestedTalents.length > 0 ? (
        <div>
          <div className="text-sm text-gray-600 mb-2">
            {language === 'pl' ? 'Sugerowane talenty:' : 'Suggested talents:'}
          </div>
          <div className="space-y-2">
            {suggestedTalents.map((talent, idx) => (
              <div key={idx} className="flex items-center gap-2 text-sm">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-blue-400 rounded-full flex items-center justify-center text-white font-medium">
                  {talent.role.charAt(0)}
                </div>
                <div>
                  <div className="font-medium text-gray-900">{talent.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-sm text-gray-500 italic">
          {language === 'pl' 
            ? 'Dopasowanie talentów nastąpi po akceptacji'
            : 'Talent matching happens after acceptance'}
        </div>
      )}

      {/* Coordination Level */}
      <div className="pt-3 border-t border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-600">
              {language === 'pl' ? 'Poziom koordynacji:' : 'Coordination level:'}
            </span>
          </div>

          <span className={`
            px-3 py-1 rounded-full text-sm font-medium
            ${coordination.color === 'red' ? 'bg-red-100 text-red-700 border border-red-300' :
              coordination.color === 'orange' ? 'bg-orange-100 text-orange-700 border border-orange-300' :
              'bg-green-100 text-green-700 border border-green-300'}
          `}>
            {coordination.level}
          </span>
        </div>
        
        <div className="text-xs text-gray-500">
          {coordination.description}
        </div>
      </div>
    </div>
  );
}
