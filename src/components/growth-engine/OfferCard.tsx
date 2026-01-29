import React from 'react';
import { Sparkles, ArrowRight, CheckCircle, Calendar } from 'lucide-react';
import { OfferRecommendation } from '../../types/growth-engine';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface OfferCardProps {
  recommendation: OfferRecommendation;
  onAction: () => void;
  compact?: boolean;
}

export function OfferCard({
  recommendation,
  onAction,
  compact = false
}: OfferCardProps) {
  const offer = recommendation.offer;
  
  const getTypeColor = () => {
    switch (offer.type) {
      case 'UPSELL':
        return { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-200' };
      case 'CROSS_SELL':
        return { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' };
      case 'DOWN_SELL':
        return { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200' };
    }
  };

  const typeColor = getTypeColor();
  
  // Get pricing display
  const getPricingDisplay = () => {
    if (offer.pricingModel === 'FIXED' && offer.fixedPrice) {
      return `${offer.fixedPrice} ${offer.currency}`;
    }
    if (offer.pricingModel === 'TIERED' && offer.tiers && offer.tiers.length > 0) {
      const minPrice = Math.min(...offer.tiers.map(t => t.price));
      const maxPrice = Math.max(...offer.tiers.map(t => t.price));
      return minPrice === maxPrice ? `${minPrice} ${offer.tiers[0].currency}` : `${minPrice}-${maxPrice} ${offer.tiers[0].currency}`;
    }
    return 'Quote required';
  };

  if (compact) {
    return (
      <Card className={`p-4 border-2 ${typeColor.border} hover:shadow-md transition-all cursor-pointer`} onClick={onAction}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h5 className="text-sm font-medium text-gray-900">
                {offer.name}
              </h5>
              <Badge className={`${typeColor.bg} ${typeColor.text} text-xs`}>
                {offer.type.replace(/_/g, ' ')}
              </Badge>
            </div>
            <p className="text-xs text-gray-600 mb-2">
              {offer.shortDescription}
            </p>
            <p className="text-sm font-medium text-gray-900">
              {getPricingDisplay()}
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
        </div>
      </Card>
    );
  }

  return (
    <Card className={`p-5 border-2 ${typeColor.border} hover:shadow-lg transition-all`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h4 className="text-base font-medium text-gray-900">
              {offer.name}
            </h4>
            <Badge className={`${typeColor.bg} ${typeColor.text} text-xs mt-1`}>
              {offer.type.replace(/_/g, ' ')}
            </Badge>
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-700 mb-4">
        {offer.longDescription || offer.shortDescription}
      </p>

      {/* What's included */}
      {offer.includes && offer.includes.length > 0 && (
        <div className="mb-4">
          <h5 className="text-xs font-medium text-gray-900 mb-2">
            What's included:
          </h5>
          <ul className="space-y-1">
            {offer.includes.slice(0, 4).map((item, index) => (
              <li key={index} className="flex items-start gap-2 text-xs text-gray-700">
                <CheckCircle className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />
                <span>{item}</span>
              </li>
            ))}
            {offer.includes.length > 4 && (
              <li className="text-xs text-gray-600">
                +{offer.includes.length - 4} more
              </li>
            )}
          </ul>
        </div>
      )}

      {/* Pricing */}
      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-baseline justify-between">
          <span className="text-xs text-gray-600">Price</span>
          <span className="text-lg font-medium text-gray-900">
            {getPricingDisplay()}
          </span>
        </div>
        {offer.pricingModel === 'TIERED' && (
          <p className="text-xs text-gray-600 mt-1">
            Multiple durations available
          </p>
        )}
      </div>

      {/* Lead time */}
      {offer.leadTime && (
        <div className="mb-4 flex items-center gap-2 text-xs text-gray-600">
          <Calendar className="w-3 h-3" />
          <span>
            Available in {offer.leadTime.typical} hours
            {offer.leadTime.urgent && ' (urgent slots available)'}
          </span>
        </div>
      )}

      {/* Personalized copy */}
      {recommendation.personalizedCopy && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            <strong className="font-medium">Why now:</strong> {recommendation.personalizedCopy.why}
          </p>
        </div>
      )}

      {/* Action */}
      <Button
        onClick={onAction}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
      >
        {recommendation.personalizedCopy?.ctaPrimary || 'Learn More'}
        <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </Card>
  );
}
