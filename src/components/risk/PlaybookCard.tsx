import React from 'react';
import { Clock, DollarSign, Award, CheckCircle, ArrowRight } from 'lucide-react';
import { Playbook, PlaybookType } from '../../types/risk-engine';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface PlaybookCardProps {
  playbook: Playbook;
  onApply: () => void;
  recommended?: boolean;
  compact?: boolean;
}

export function PlaybookCard({
  playbook,
  onApply,
  recommended = false,
  compact = false
}: PlaybookCardProps) {
  const getTypeIcon = (type: PlaybookType) => {
    switch (type) {
      case 'TIMEBOX':
        return '⏱️';
      case 'MENTOR':
        return '🎓';
      case 'SWAP':
        return '🔄';
      case 'PARALLELIZE':
        return '⚡';
      case 'SCOPE_CUT':
        return '✂️';
      case 'EXTEND_DEADLINE':
        return '📅';
      case 'ESCALATE':
        return '🚨';
    }
  };

  const getImpactColor = (impact: string) => {
    if (impact.includes('Saves') || impact.includes('faster') || impact.includes('No cost')) {
      return 'text-green-700';
    }
    if (impact.includes('Adds') || impact.includes('+')) {
      return 'text-orange-700';
    }
    return 'text-gray-700';
  };

  if (compact) {
    return (
      <button
        onClick={onApply}
        className={`w-full text-left p-4 rounded-lg border-2 transition-all hover:shadow-md ${
          recommended 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-200 hover:border-blue-300'
        }`}
      >
        <div className="flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">{getTypeIcon(playbook.type)}</span>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h5 className="text-sm font-medium text-gray-900">
                {playbook.name}
              </h5>
              {recommended && (
                <Badge className="bg-blue-600 text-white text-xs">
                  Recommended
                </Badge>
              )}
            </div>
            <p className="text-xs text-gray-600 mb-2">
              {playbook.description}
            </p>
            <div className="flex items-center gap-3 text-xs">
              <span className={getImpactColor(playbook.impact.timeImpact)}>
                ⏱️ {playbook.impact.timeImpact}
              </span>
              <span className={getImpactColor(playbook.impact.costImpact)}>
                💵 {playbook.impact.costImpact}
              </span>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
        </div>
      </button>
    );
  }

  return (
    <Card className={`p-5 border-2 transition-all ${
      recommended 
        ? 'border-blue-500 bg-blue-50' 
        : 'border-gray-200'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <span className="text-3xl">{getTypeIcon(playbook.type)}</span>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-base font-medium text-gray-900">
                {playbook.name}
              </h4>
              {recommended && (
                <Badge className="bg-blue-600 text-white text-xs">
                  Recommended
                </Badge>
              )}
            </div>
            <p className="text-sm text-gray-600">
              {playbook.description}
            </p>
          </div>
        </div>
      </div>

      {/* When to use */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-xs font-medium text-blue-900 mb-1">
          When to use:
        </p>
        <p className="text-sm text-blue-800">
          {playbook.whenToUse}
        </p>
      </div>

      {/* Impact */}
      <div className="mb-4">
        <h5 className="text-xs font-medium text-gray-900 mb-2">
          Expected Impact:
        </h5>
        <div className="grid grid-cols-3 gap-2">
          <div className="p-2 bg-white border border-gray-200 rounded">
            <div className="flex items-center gap-1 mb-1">
              <Clock className="w-3 h-3 text-gray-500" />
              <p className="text-xs text-gray-600">Time</p>
            </div>
            <p className={`text-xs font-medium ${getImpactColor(playbook.impact.timeImpact)}`}>
              {playbook.impact.timeImpact}
            </p>
          </div>

          <div className="p-2 bg-white border border-gray-200 rounded">
            <div className="flex items-center gap-1 mb-1">
              <DollarSign className="w-3 h-3 text-gray-500" />
              <p className="text-xs text-gray-600">Cost</p>
            </div>
            <p className={`text-xs font-medium ${getImpactColor(playbook.impact.costImpact)}`}>
              {playbook.impact.costImpact}
            </p>
          </div>

          <div className="p-2 bg-white border border-gray-200 rounded">
            <div className="flex items-center gap-1 mb-1">
              <Award className="w-3 h-3 text-gray-500" />
              <p className="text-xs text-gray-600">Quality</p>
            </div>
            <p className={`text-xs font-medium ${getImpactColor(playbook.impact.qualityImpact)}`}>
              {playbook.impact.qualityImpact}
            </p>
          </div>
        </div>
      </div>

      {/* Steps */}
      <div className="mb-4">
        <h5 className="text-xs font-medium text-gray-900 mb-3">
          Steps ({playbook.steps.length}):
        </h5>
        <div className="space-y-2">
          {playbook.steps.map((step) => (
            <div key={step.stepNumber} className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-medium text-blue-700">
                  {step.stepNumber}
                </span>
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-gray-900">
                  {step.title}
                </p>
                <p className="text-xs text-gray-600 mt-0.5">
                  {step.description} ({step.estimatedTime})
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Success criteria */}
      {playbook.successCriteria.length > 0 && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <h5 className="text-xs font-medium text-green-900 mb-2">
            Success Criteria:
          </h5>
          <ul className="space-y-1">
            {playbook.successCriteria.map((criteria, index) => (
              <li key={index} className="flex items-start gap-2 text-xs text-green-800">
                <CheckCircle className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />
                <span>{criteria}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Alternatives */}
      {playbook.alternatives && playbook.alternatives.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-gray-600">
            <strong>Alternatives:</strong> {playbook.alternatives.join(', ')}
          </p>
        </div>
      )}

      {/* Action */}
      <Button
        onClick={onApply}
        className={`w-full ${
          recommended 
            ? 'bg-blue-600 hover:bg-blue-700' 
            : 'bg-gray-600 hover:bg-gray-700'
        } text-white`}
      >
        Apply This Playbook
        <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </Card>
  );
}
