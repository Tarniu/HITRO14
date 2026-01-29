import React from 'react';
import { Sparkles, Calendar, ChevronRight, X, Info } from 'lucide-react';
import { OfferRecommendation } from '../../types/growth-engine';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface ConciergeOfferBannerProps {
  recommendation: OfferRecommendation;
  onPrimaryAction: () => void;
  onSecondaryAction?: () => void;
  onDismiss: () => void;
}

export function ConciergeOfferBanner({
  recommendation,
  onPrimaryAction,
  onSecondaryAction,
  onDismiss
}: ConciergeOfferBannerProps) {
  const [isDismissing, setIsDismissing] = React.useState(false);

  const getPriorityConfig = () => {
    switch (recommendation.priority) {
      case 'CRITICAL':
        return {
          gradient: 'from-red-50 to-orange-50',
          border: 'border-red-200',
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          badge: { bg: 'bg-red-600', text: 'text-white', label: '🔥 Urgent' }
        };
      case 'HIGH':
        return {
          gradient: 'from-orange-50 to-yellow-50',
          border: 'border-orange-200',
          iconBg: 'bg-orange-100',
          iconColor: 'text-orange-600',
          badge: { bg: 'bg-orange-600', text: 'text-white', label: 'Recommended' }
        };
      default:
        return {
          gradient: 'from-blue-50 to-indigo-50',
          border: 'border-blue-200',
          iconBg: 'bg-blue-100',
          iconColor: 'text-blue-600',
          badge: { bg: 'bg-blue-600', text: 'text-white', label: 'Suggested' }
        };
    }
  };

  const config = getPriorityConfig();

  const handleDismiss = () => {
    setIsDismissing(true);
    setTimeout(() => {
      onDismiss();
    }, 300);
  };

  return (
    <div
      className={`mb-4 p-5 rounded-lg border-2 bg-gradient-to-r ${config.gradient} ${config.border} transition-all ${
        isDismissing ? 'opacity-0 transform translate-y-2' : 'opacity-100'
      }`}
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className={`w-12 h-12 rounded-full ${config.iconBg} flex items-center justify-center flex-shrink-0`}>
          <Sparkles className={`w-6 h-6 ${config.iconColor}`} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="text-base font-medium text-gray-900">
                  {recommendation.personalizedCopy.headline}
                </h4>
                <Badge className={`${config.badge.bg} ${config.badge.text} text-xs`}>
                  {config.badge.label}
                </Badge>
              </div>
            </div>
            
            {/* Dismiss button */}
            {recommendation.canDismiss && (
              <button
                onClick={handleDismiss}
                className="p-1 hover:bg-white/50 rounded transition-colors"
                title={recommendation.dismissLabel}
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            )}
          </div>

          {/* Copy sections */}
          <div className="space-y-2 mb-4">
            {/* What */}
            <div className="flex items-start gap-2">
              <span className="text-sm text-gray-900">
                <strong className="font-medium">What:</strong> {recommendation.personalizedCopy.what}
              </span>
            </div>

            {/* Why */}
            <div className="flex items-start gap-2">
              <span className="text-sm text-gray-700">
                <strong className="font-medium">Why:</strong> {recommendation.personalizedCopy.why}
              </span>
            </div>

            {/* When */}
            {recommendation.personalizedCopy.when && (
              <div className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">
                  {recommendation.personalizedCopy.when}
                </span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Button
              onClick={onPrimaryAction}
              className={`${
                recommendation.priority === 'CRITICAL' ? 'bg-red-600 hover:bg-red-700' :
                recommendation.priority === 'HIGH' ? 'bg-orange-600 hover:bg-orange-700' :
                'bg-blue-600 hover:bg-blue-700'
              } text-white`}
            >
              {recommendation.personalizedCopy.ctaPrimary}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>

            {recommendation.personalizedCopy.ctaSecondary && onSecondaryAction && (
              <Button
                onClick={onSecondaryAction}
                variant="outline"
              >
                {recommendation.personalizedCopy.ctaSecondary}
              </Button>
            )}

            {recommendation.canDismiss && (
              <button
                onClick={handleDismiss}
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                {recommendation.dismissLabel}
              </button>
            )}
          </div>

          {/* Score info (admin only - optional) */}
          {recommendation.score && process.env.NODE_ENV === 'development' && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <details>
                <summary className="text-xs text-gray-600 cursor-pointer hover:text-gray-900">
                  <Info className="w-3 h-3 inline mr-1" />
                  Score breakdown (dev only)
                </summary>
                <div className="mt-2 text-xs text-gray-600 space-y-1">
                  <p>Impact on Delivery: {recommendation.score.impactOnDelivery}/100</p>
                  <p>Client Pain Match: {recommendation.score.clientPainMatch}/100</p>
                  <p>Time Criticality: {recommendation.score.timeCriticality}/100</p>
                  <p>Revenue Potential: {recommendation.score.revenuePotential}/100</p>
                  <p><strong>Total: {recommendation.score.totalScore}/100</strong></p>
                  <p className="mt-2 italic">{recommendation.score.reasoning}</p>
                </div>
              </details>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
