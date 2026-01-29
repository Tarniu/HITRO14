/**
 * COST IMPACT COMPARISON
 * 
 * Side-by-side comparison of different scenarios
 * Visual bar chart showing cost differences
 */

import React from 'react';
import { Check, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { AlternativeScenario, CostComparison } from '../../types/clientApproval';

interface CostImpactComparisonProps {
  comparison: CostComparison;
  alternatives: AlternativeScenario[];
  selectedId?: string;
  onSelect: (scenario: AlternativeScenario) => void;
  locale: string;
}

export function CostImpactComparison({
  comparison,
  alternatives,
  selectedId,
  onSelect,
  locale,
}: CostImpactComparisonProps) {
  // Find max cost for scaling bars
  const maxCost = Math.max(...comparison.scenarios.map(s => s.cost));
  
  // Find current (accept) scenario
  const currentScenario = comparison.scenarios.find(
    s => s.id === comparison.currentScenario
  );

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-blue-50 border-blue-200">
          <p className="text-sm text-blue-700 mb-1">
            {locale === 'pl' ? 'Koszt oryginalny:' : 'Original Cost:'}
          </p>
          <p className="text-2xl font-bold text-blue-900">
            ${currentScenario?.cost.toLocaleString() || '0'}
          </p>
        </Card>

        <Card className="p-4 bg-green-50 border-green-200">
          <p className="text-sm text-green-700 mb-1">
            {locale === 'pl' ? 'Najlepsze oszczędności:' : 'Best Savings:'}
          </p>
          <p className="text-2xl font-bold text-green-900">
            ${Math.max(...comparison.scenarios.map(s => s.savings)).toLocaleString()}
          </p>
        </Card>

        <Card className="p-4 bg-purple-50 border-purple-200">
          <p className="text-sm text-purple-700 mb-1">
            {locale === 'pl' ? 'Liczba opcji:' : 'Number of Options:'}
          </p>
          <p className="text-2xl font-bold text-purple-900">
            {comparison.scenarios.length}
          </p>
        </Card>
      </div>

      {/* Comparison Chart */}
      <Card className="p-6">
        <h3 className="font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Porównanie kosztów' : 'Cost Comparison'}
        </h3>

        <div className="space-y-4">
          {comparison.scenarios.map((scenario) => {
            const alt = alternatives.find(a => a.id === scenario.id);
            if (!alt) return null;

            const isSelected = selectedId === scenario.id;
            const isBest = scenario.id === comparison.bestSavingsScenario;
            const isRecommended = scenario.recommended;

            const barWidth = maxCost > 0 ? (scenario.cost / maxCost) * 100 : 0;

            return (
              <div
                key={scenario.id}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-indigo-50 border-indigo-500'
                    : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => onSelect(alt)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900">
                      {scenario.name}
                    </h4>
                    {isRecommended && (
                      <Badge className="bg-green-100 text-green-800">
                        {locale === 'pl' ? 'Polecane' : 'Recommended'}
                      </Badge>
                    )}
                    {isBest && scenario.savings > 0 && (
                      <Badge className="bg-blue-100 text-blue-800">
                        {locale === 'pl' ? 'Najwięcej oszczędności' : 'Most Savings'}
                      </Badge>
                    )}
                  </div>

                  {isSelected && (
                    <Check className="h-5 w-5 text-indigo-600" />
                  )}
                </div>

                {/* Cost Bar */}
                <div className="mb-3">
                  <div className="w-full h-8 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        scenario.savings > 0
                          ? 'bg-gradient-to-r from-green-400 to-green-600'
                          : scenario.savings < 0
                          ? 'bg-gradient-to-r from-red-400 to-red-600'
                          : 'bg-gradient-to-r from-gray-400 to-gray-600'
                      }`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>

                {/* Cost Details */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-xs text-gray-600">
                        {locale === 'pl' ? 'Koszt:' : 'Cost:'}
                      </p>
                      <p className="text-lg font-bold text-gray-900">
                        ${scenario.cost.toLocaleString()}
                      </p>
                    </div>

                    {scenario.savings !== 0 && (
                      <div>
                        <p className="text-xs text-gray-600">
                          {locale === 'pl' ? 'Zmiana:' : 'Change:'}
                        </p>
                        <div className="flex items-center gap-1">
                          {scenario.savings > 0 ? (
                            <>
                              <TrendingDown className="h-4 w-4 text-green-600" />
                              <p className="text-lg font-bold text-green-600">
                                −${scenario.savings.toLocaleString()}
                              </p>
                            </>
                          ) : scenario.savings < 0 ? (
                            <>
                              <TrendingUp className="h-4 w-4 text-red-600" />
                              <p className="text-lg font-bold text-red-600">
                                +${Math.abs(scenario.savings).toLocaleString()}
                              </p>
                            </>
                          ) : (
                            <>
                              <Minus className="h-4 w-4 text-gray-600" />
                              <p className="text-lg font-bold text-gray-600">
                                $0
                              </p>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {!isSelected && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(alt);
                      }}
                    >
                      {locale === 'pl' ? 'Wybierz' : 'Select'}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Detailed Comparison Table */}
      <Card className="p-6">
        <h3 className="font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Szczegółowe porównanie' : 'Detailed Comparison'}
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-2 text-sm font-semibold text-gray-900">
                  {locale === 'pl' ? 'Opcja' : 'Option'}
                </th>
                <th className="text-right py-3 px-2 text-sm font-semibold text-gray-900">
                  {locale === 'pl' ? 'Koszt' : 'Cost'}
                </th>
                <th className="text-right py-3 px-2 text-sm font-semibold text-gray-900">
                  {locale === 'pl' ? 'Oszczędności' : 'Savings'}
                </th>
                <th className="text-center py-3 px-2 text-sm font-semibold text-gray-900">
                  {locale === 'pl' ? 'Zalety' : 'Pros'}
                </th>
                <th className="text-center py-3 px-2 text-sm font-semibold text-gray-900">
                  {locale === 'pl' ? 'Wady' : 'Cons'}
                </th>
              </tr>
            </thead>
            <tbody>
              {comparison.scenarios.map((scenario) => {
                const isSelected = selectedId === scenario.id;
                
                return (
                  <tr
                    key={scenario.id}
                    className={`border-b cursor-pointer hover:bg-gray-50 ${
                      isSelected ? 'bg-indigo-50' : ''
                    }`}
                    onClick={() => {
                      const alt = alternatives.find(a => a.id === scenario.id);
                      if (alt) onSelect(alt);
                    }}
                  >
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        {isSelected && (
                          <Check className="h-4 w-4 text-indigo-600" />
                        )}
                        <span className="text-sm font-medium text-gray-900">
                          {scenario.name}
                        </span>
                        {scenario.recommended && (
                          <Badge className="bg-green-100 text-green-800 text-xs">
                            ★
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <span className="text-sm font-semibold text-gray-900">
                        ${scenario.cost.toLocaleString()}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      {scenario.savings > 0 ? (
                        <span className="text-sm font-semibold text-green-600">
                          −${scenario.savings.toLocaleString()}
                        </span>
                      ) : scenario.savings < 0 ? (
                        <span className="text-sm font-semibold text-red-600">
                          +${Math.abs(scenario.savings).toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-600">—</span>
                      )}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {scenario.pros.length}
                      </Badge>
                    </td>
                    <td className="py-3 px-2 text-center">
                      <Badge variant="secondary" className="bg-red-100 text-red-800">
                        {scenario.cons.length}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Info */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <p className="text-sm text-blue-800">
          <strong>{locale === 'pl' ? 'Wskazówka:' : 'Tip:'}</strong>{' '}
          {locale === 'pl'
            ? 'Kliknij na dowolną opcję, aby ją wybrać. Opcja "Polecane" została wybrana przez nasz system jako najlepsza równowaga między ceną a jakością.'
            : 'Click on any option to select it. The "Recommended" option has been selected by our system as the best balance between price and quality.'}
        </p>
      </Card>
    </div>
  );
}
