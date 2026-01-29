/**
 * RISK CHIPS ROW
 * 
 * Displays 2-6 risk chips based on order flags
 * Each chip is clickable and shows tooltip
 */

import { AlertTriangle, Zap, FileQuestion, MapPin, Users, Scale } from 'lucide-react';
import { Order } from '../../types/core';
import { useState } from 'react';

type RiskChipsRowProps = {
  order: Order;
  language: 'pl' | 'en';
  onChipClick?: (riskType: string) => void;
};

type RiskChip = {
  type: string;
  label: string;
  icon: React.ElementType;
  color: 'orange' | 'red' | 'gray';
  tooltip: string;
};

export function RiskChipsRow({ order, language, onChipClick }: RiskChipsRowProps) {
  const [hoveredChip, setHoveredChip] = useState<string | null>(null);

  // Generate risk chips based on order data
  const generateRisks = (): RiskChip[] => {
    const risks: RiskChip[] = [];

    // 1. Rush
    if (order.rushDelivery) {
      risks.push({
        type: 'RUSH',
        label: language === 'pl' ? 'Rush' : 'Rush',
        icon: Zap,
        color: 'orange',
        tooltip: language === 'pl' 
          ? 'Pilna realizacja - wymagany szybki turnaround' 
          : 'Urgent delivery - fast turnaround required'
      });
    }

    // 2. Brief incomplete
    if (order.briefQuality === 'INCOMPLETE' || !order.brief) {
      risks.push({
        type: 'BRIEF_INCOMPLETE',
        label: language === 'pl' ? 'Brief niekompletny' : 'Brief incomplete',
        icon: FileQuestion,
        color: 'orange',
        tooltip: language === 'pl'
          ? 'Brief wymaga uzupełnienia - możliwe opóźnienia'
          : 'Brief needs completion - potential delays'
      });
    }

    // 3. Assets missing
    if (!order.brandAssets || order.brandAssets.length === 0 || order.clientMaterialsStatus === 'MISSING') {
      risks.push({
        type: 'ASSETS_MISSING',
        label: language === 'pl' ? 'Brak materiałów' : 'Assets missing',
        icon: FileQuestion,
        color: 'red',
        tooltip: language === 'pl'
          ? 'Brak brand assets lub materiałów klienta'
          : 'Missing brand assets or client materials'
      });
    }

    // 4. Location TBD
    if (order.locationStatus === 'TBD' || !order.location) {
      risks.push({
        type: 'LOCATION_TBD',
        label: language === 'pl' ? 'Lokalizacja TBD' : 'Location TBD',
        icon: MapPin,
        color: 'orange',
        tooltip: language === 'pl'
          ? 'Lokalizacja nie potwierdzona - wymaga ustalenia'
          : 'Location not confirmed - needs clarification'
      });
    }

    // 5. Many approvers
    if (order.approvers && order.approvers.length > 3) {
      risks.push({
        type: 'MANY_APPROVERS',
        label: language === 'pl' ? 'Wielu decydentów' : 'Many approvers',
        icon: Users,
        color: 'gray',
        tooltip: language === 'pl'
          ? `${order.approvers.length} osób zatwierdzających - dłuższy feedback loop`
          : `${order.approvers.length} approvers - longer feedback loop`
      });
    }

    // 6. Licensing unclear
    if (order.legalRequirements === 'PENDING' || order.musicLicensingStatus === 'PENDING') {
      risks.push({
        type: 'LICENSING_UNCLEAR',
        label: language === 'pl' ? 'Licensing niejasny' : 'Licensing unclear',
        icon: Scale,
        color: 'orange',
        tooltip: language === 'pl'
          ? 'Wymagania prawne lub licencyjne do uzgodnienia'
          : 'Legal or licensing requirements to clarify'
      });
    }

    // Limit to 6 chips max (prioritize by severity)
    const priorityOrder = ['ASSETS_MISSING', 'RUSH', 'BRIEF_INCOMPLETE', 'LOCATION_TBD', 'LICENSING_UNCLEAR', 'MANY_APPROVERS'];
    return risks
      .sort((a, b) => priorityOrder.indexOf(a.type) - priorityOrder.indexOf(b.type))
      .slice(0, 6);
  };

  const risks = generateRisks();

  if (risks.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-2 text-green-700">
          <div className="w-6 h-6 bg-green-200 rounded-full flex items-center justify-center">
            ✓
          </div>
          <span className="font-medium">
            {language === 'pl' ? 'Brak znaczących ryzyk' : 'No significant risks'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="text-sm font-medium text-gray-700">
        {language === 'pl' ? 'Flagi ryzyka:' : 'Risk flags:'}
      </div>

      <div className="flex flex-wrap gap-2">
        {risks.map((risk) => {
          const Icon = risk.icon;
          const colorClasses = {
            orange: 'bg-orange-100 border-orange-300 text-orange-700 hover:bg-orange-200',
            red: 'bg-red-100 border-red-300 text-red-700 hover:bg-red-200',
            gray: 'bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200'
          };

          return (
            <div key={risk.type} className="relative">
              <button
                onClick={() => onChipClick?.(risk.type)}
                onMouseEnter={() => setHoveredChip(risk.type)}
                onMouseLeave={() => setHoveredChip(null)}
                className={`
                  inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium
                  border transition-colors
                  ${colorClasses[risk.color]}
                `}
              >
                <Icon className="w-4 h-4" />
                <span>{risk.label}</span>
              </button>

              {/* Tooltip */}
              {hoveredChip === risk.type && (
                <div className="absolute left-0 top-full mt-2 w-64 bg-gray-900 text-white text-xs rounded-lg p-3 shadow-lg z-10">
                  <div className="font-medium mb-1">
                    {language === 'pl' ? 'Dlaczego to jest ryzyko:' : 'Why this is risky:'}
                  </div>
                  <div className="text-gray-300">{risk.tooltip}</div>
                  {/* Arrow */}
                  <div className="absolute -top-1 left-4 w-2 h-2 bg-gray-900 rotate-45"></div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="text-xs text-gray-500 italic">
        {risks.length} {language === 'pl' 
          ? 'potencjalnych ryzyk wykrytych' 
          : 'potential risks detected'}
      </div>
    </div>
  );
}
