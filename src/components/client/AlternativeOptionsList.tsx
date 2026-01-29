/**
 * ALTERNATIVE OPTIONS LIST
 * 
 * Display list of alternative scenarios with savings
 */

import React from 'react';
import {
  Check,
  TrendingDown,
  AlertCircle,
  ChevronRight,
  Star,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { AlternativeScenario } from '../../types/clientApproval';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '../ui/collapsible';

interface AlternativeOptionsListProps {
  alternatives: AlternativeScenario[];
  selectedId?: string;
  onSelect: (scenario: AlternativeScenario) => void;
  locale: string;
}

export function AlternativeOptionsList({
  alternatives,
  selectedId,
  onSelect,
  locale,
}: AlternativeOptionsListProps) {
  return (
    <div className="space-y-3">
      {alternatives.map((alt) => (
        <AlternativeOptionCard
          key={alt.id}
          alternative={alt}
          isSelected={alt.id === selectedId}
          onSelect={() => onSelect(alt)}
          locale={locale}
        />
      ))}
    </div>
  );
}

// ============================================================================
// ALTERNATIVE OPTION CARD
// ============================================================================

interface AlternativeOptionCardProps {
  alternative: AlternativeScenario;
  isSelected: boolean;
  onSelect: () => void;
  locale: string;
}

function AlternativeOptionCard({
  alternative,
  isSelected,
  onSelect,
  locale,
}: AlternativeOptionCardProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const hasSavings = alternative.savings > 0;
  const isRecommended = alternative.recommended;

  return (
    <Card
      className={`p-5 cursor-pointer transition-all ${
        isSelected
          ? 'ring-2 ring-indigo-500 bg-indigo-50'
          : 'hover:shadow-md'
      } ${
        isRecommended
          ? 'border-2 border-green-400'
          : hasSavings
          ? 'border-2 border-blue-300'
          : 'border-gray-200'
      }`}
      onClick={onSelect}
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {isRecommended && (
                <Star className="h-5 w-5 text-green-600 fill-green-600" />
              )}
              <h3 className="font-bold text-gray-900">
                {locale === 'pl' ? alternative.title : alternative.titleEn}
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              {locale === 'pl' ? alternative.description : alternative.descriptionEn}
            </p>
          </div>

          {/* Selection Indicator */}
          {isSelected && (
            <div className="ml-4 flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
                <Check className="h-5 w-5 text-white" />
              </div>
            </div>
          )}
        </div>

        {/* Cost & Savings */}
        <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
          <div>
            <p className="text-sm text-gray-600 mb-1">
              {locale === 'pl' ? 'Nowy koszt:' : 'New cost:'}
            </p>
            <p className="text-2xl font-bold text-gray-900">
              ${alternative.newCost.toLocaleString()}
            </p>
          </div>

          {hasSavings && (
            <div className="text-right">
              <Badge className="bg-green-600 text-white text-base px-3 py-1">
                <TrendingDown className="h-4 w-4 mr-1" />
                −${alternative.savings.toLocaleString()}
              </Badge>
              <p className="text-xs text-green-700 mt-1">
                {alternative.savingsPercentage}% {locale === 'pl' ? 'oszczędności' : 'savings'}
              </p>
            </div>
          )}
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2">
          {isRecommended && (
            <Badge className="bg-green-100 text-green-800">
              ⭐ {locale === 'pl' ? 'Polecane' : 'Recommended'}
            </Badge>
          )}
          
          <Badge
            variant="secondary"
            className={
              alternative.riskLevel === 'LOW'
                ? 'bg-green-100 text-green-800'
                : alternative.riskLevel === 'MEDIUM'
                ? 'bg-yellow-100 text-yellow-800'
                : 'bg-red-100 text-red-800'
            }
          >
            {locale === 'pl' ? 'Ryzyko:' : 'Risk:'} {alternative.riskLevel}
          </Badge>

          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            {locale === 'pl' ? 'Wykonalność:' : 'Feasibility:'} {alternative.feasibilityScore}%
          </Badge>

          {alternative.requiresPMApproval && (
            <Badge variant="secondary" className="bg-purple-100 text-purple-800">
              {locale === 'pl' ? 'Wymaga akceptacji PM' : 'Requires PM Approval'}
            </Badge>
          )}
        </div>

        {/* Expandable Pros/Cons */}
        <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              {isExpanded ? (
                <>{locale === 'pl' ? 'Ukryj szczegóły' : 'Hide details'}</>
              ) : (
                <>{locale === 'pl' ? 'Pokaż szczegóły' : 'Show details'}</>
              )}
              <ChevronRight
                className={`h-4 w-4 ml-2 transition-transform ${
                  isExpanded ? 'rotate-90' : ''
                }`}
              />
            </Button>
          </CollapsibleTrigger>

          <CollapsibleContent className="mt-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Pros */}
              <Card className="p-4 bg-green-50 border-green-200">
                <h4 className="font-semibold text-green-900 mb-2 flex items-center gap-2">
                  <Check className="h-4 w-4" />
                  {locale === 'pl' ? 'Zalety' : 'Pros'}
                </h4>
                <ul className="space-y-1">
                  {(locale === 'pl' ? alternative.pros : alternative.prosEn).map((pro, idx) => (
                    <li key={idx} className="text-sm text-green-800 flex items-start gap-2">
                      <span className="text-green-600 mt-0.5">✓</span>
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              {/* Cons */}
              <Card className="p-4 bg-red-50 border-red-200">
                <h4 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  {locale === 'pl' ? 'Wady' : 'Cons'}
                </h4>
                <ul className="space-y-1">
                  {(locale === 'pl' ? alternative.cons : alternative.consEn).map((con, idx) => (
                    <li key={idx} className="text-sm text-red-800 flex items-start gap-2">
                      <span className="text-red-600 mt-0.5">⚠</span>
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            {/* Implementation Steps */}
            {alternative.implementationSteps && alternative.implementationSteps.length > 0 && (
              <Card className="p-4 bg-blue-50 border-blue-200 mt-4">
                <h4 className="font-semibold text-blue-900 mb-2">
                  {locale === 'pl' ? 'Kroki wdrożenia:' : 'Implementation Steps:'}
                </h4>
                <ol className="list-decimal list-inside space-y-1">
                  {alternative.implementationSteps.map((step, idx) => (
                    <li key={idx} className="text-sm text-blue-800">
                      {step}
                    </li>
                  ))}
                </ol>
                {alternative.estimatedTimeToImplement && (
                  <p className="text-xs text-blue-600 mt-2">
                    ⏱️ {locale === 'pl' ? 'Szacowany czas:' : 'Estimated time:'}{' '}
                    {alternative.estimatedTimeToImplement}
                  </p>
                )}
              </Card>
            )}

            {/* Specific Changes */}
            {alternative.changes && (
              <Card className="p-4 bg-gray-50 border-gray-200 mt-4">
                <h4 className="font-semibold text-gray-900 mb-2">
                  {locale === 'pl' ? 'Konkretne zmiany:' : 'Specific Changes:'}
                </h4>
                <div className="space-y-2 text-sm">
                  {alternative.changes.newDate && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        {locale === 'pl' ? 'Nowa data:' : 'New date:'}
                      </span>
                      <span className="font-medium text-gray-900">
                        {alternative.changes.newDate}
                      </span>
                    </div>
                  )}
                  {alternative.changes.newLocation && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        {locale === 'pl' ? 'Nowa lokalizacja:' : 'New location:'}
                      </span>
                      <span className="font-medium text-gray-900">
                        {alternative.changes.newLocation}
                      </span>
                    </div>
                  )}
                  {alternative.changes.newDuration && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        {locale === 'pl' ? 'Nowy czas trwania:' : 'New duration:'}
                      </span>
                      <span className="font-medium text-gray-900">
                        {alternative.changes.newDuration}{' '}
                        {locale === 'pl' ? 'godzin' : 'hours'}
                      </span>
                    </div>
                  )}
                  {alternative.changes.newDayCount && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        {locale === 'pl' ? 'Liczba dni:' : 'Number of days:'}
                      </span>
                      <span className="font-medium text-gray-900">
                        {alternative.changes.newDayCount}{' '}
                        {locale === 'pl' ? 'dni' : 'days'}
                      </span>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </CollapsibleContent>
        </Collapsible>

        {/* Select Button */}
        {!isSelected && (
          <Button
            variant={isRecommended ? 'default' : 'outline'}
            className="w-full"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
          >
            {locale === 'pl' ? 'Wybierz tę opcję' : 'Select this option'}
          </Button>
        )}
      </div>
    </Card>
  );
}
