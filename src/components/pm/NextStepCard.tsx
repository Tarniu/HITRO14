import React from 'react';
import { AlertCircle, Clock, ArrowRight, CheckCircle } from 'lucide-react';
import { NextBestAction, NextActionPriority } from '../../types/pm-autopilot';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface NextStepCardProps {
  action: NextBestAction;
  stepNumber: number;
  onTakeAction: () => void;
  compact?: boolean;
}

export function NextStepCard({
  action,
  stepNumber,
  onTakeAction,
  compact = false
}: NextStepCardProps) {
  const getPriorityConfig = (priority: NextActionPriority) => {
    switch (priority) {
      case 'CRITICAL':
        return {
          bg: 'bg-red-50',
          border: 'border-red-300',
          icon: AlertCircle,
          iconColor: 'text-red-600',
          badge: 'bg-red-600 text-white',
          label: 'CRITICAL'
        };
      case 'HIGH':
        return {
          bg: 'bg-orange-50',
          border: 'border-orange-300',
          icon: AlertCircle,
          iconColor: 'text-orange-600',
          badge: 'bg-orange-600 text-white',
          label: 'HIGH'
        };
      case 'MEDIUM':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-300',
          icon: Clock,
          iconColor: 'text-blue-600',
          badge: 'bg-blue-600 text-white',
          label: 'MEDIUM'
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          icon: Clock,
          iconColor: 'text-gray-600',
          badge: 'bg-gray-600 text-white',
          label: 'LOW'
        };
    }
  };

  const config = getPriorityConfig(action.priority);
  const Icon = config.icon;

  if (action.status === 'COMPLETED') {
    return (
      <Card className="p-4 bg-green-50 border-2 border-green-300">
        <div className="flex items-center gap-3">
          <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-green-900">
              ✓ {action.title}
            </p>
            <p className="text-xs text-green-700 mt-0.5">
              Completed {action.completedAt && new Date(action.completedAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (compact) {
    return (
      <button
        onClick={onTakeAction}
        className={`w-full text-left p-4 rounded-lg border-2 transition-all hover:shadow-md ${config.bg} ${config.border}`}
      >
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 font-bold">
            {stepNumber}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h5 className="text-sm font-medium text-gray-900 truncate">
                {action.title}
              </h5>
              <Badge className={`${config.badge} text-xs flex-shrink-0`}>
                {config.label}
              </Badge>
            </div>
            
            <p className="text-xs text-gray-600 line-clamp-2">
              {action.description}
            </p>
            
            <div className="flex items-center gap-3 mt-2 text-xs text-gray-600">
              <span>⏱️ {action.estimatedTime}</span>
              {action.deadlineLabel && (
                <span className={action.isOverdue ? 'text-red-600 font-medium' : ''}>
                  📅 {action.deadlineLabel}
                </span>
              )}
            </div>
          </div>
          
          <ArrowRight className={`w-5 h-5 ${config.iconColor} flex-shrink-0`} />
        </div>
      </button>
    );
  }

  return (
    <Card className={`p-5 border-2 transition-all hover:shadow-lg ${config.bg} ${config.border}`}>
      {/* Step number badge */}
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
          {stepNumber}
        </div>
        
        <div className="flex items-center gap-2">
          <Badge className={`${config.badge} text-xs`}>
            {config.label}
          </Badge>
          {action.isOverdue && (
            <Badge className="bg-red-600 text-white text-xs">
              Overdue
            </Badge>
          )}
        </div>
      </div>

      {/* Title */}
      <h4 className="text-base font-medium text-gray-900 mb-2">
        {action.title}
      </h4>

      {/* Description */}
      <p className="text-sm text-gray-700 mb-4">
        {action.description}
      </p>

      {/* Meta info */}
      <div className="flex items-center gap-4 mb-4 text-xs">
        <div className="flex items-center gap-1">
          <Clock className="w-4 h-4 text-gray-500" />
          <span className="text-gray-600">
            {action.estimatedTime}
          </span>
        </div>
        
        {action.owner && (
          <div className="flex items-center gap-1">
            <span className="text-gray-600">
              Owner: <strong>{action.owner}</strong>
            </span>
          </div>
        )}
        
        {action.deadlineLabel && (
          <div className={`flex items-center gap-1 ${
            action.isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'
          }`}>
            <span>
              {action.isOverdue ? '⚠️' : '📅'} {action.deadlineLabel}
            </span>
          </div>
        )}
      </div>

      {/* Context */}
      {action.context && (
        <div className="mb-4 p-3 bg-white border border-gray-200 rounded">
          {action.context.blockedGate && (
            <p className="text-xs text-gray-700">
              <strong>Blocks:</strong> {action.context.blockedGate.replace(/_/g, ' ')}
            </p>
          )}
          {action.context.relatedRisk && (
            <p className="text-xs text-orange-700 mt-1">
              <strong>Risk:</strong> {action.context.relatedRisk}
            </p>
          )}
        </div>
      )}

      {/* CTA */}
      <Button
        onClick={onTakeAction}
        className={`w-full ${
          action.priority === 'CRITICAL' || action.priority === 'HIGH'
            ? 'bg-blue-600 hover:bg-blue-700'
            : 'bg-gray-600 hover:bg-gray-700'
        } text-white`}
      >
        {action.ctaLabel}
        <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </Card>
  );
}
