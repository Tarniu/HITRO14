/**
 * UPSELL SERVICE CARD
 * 
 * Card z propozycją dodatkowej usługi premium
 * Pokazuje się w kontekście (np. przy niepełnym briefie, chaosie feedbacku, itp.)
 */

import { UpsellService } from '../../types/core';
import { Sparkles, CheckCircle, DollarSign } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

type UpsellServiceCardProps = {
  service: UpsellService;
  onAddToProject: (service: UpsellService) => void;
  currencySymbol?: string;
};

export function UpsellServiceCard({
  service,
  onAddToProject,
  currencySymbol = 'zł'
}: UpsellServiceCardProps) {
  const getPricingLabel = (): string => {
    switch (service.pricingModel) {
      case 'ONE_TIME':
        return 'Jednorazowa opłata';
      case 'PER_PROJECT':
        return 'Za projekt';
      case 'MONTHLY':
        return 'Miesięcznie';
      case 'CUSTOM':
        return 'Do ustalenia';
      default:
        return '';
    }
  };
  
  return (
    <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{service.title}</h3>
            <p className="text-sm text-gray-600">{service.tagline}</p>
          </div>
        </div>
        <Badge className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-medium">
          Dedykowana pomoc
        </Badge>
      </div>
      
      {/* Description */}
      <p className="text-sm text-gray-700 mb-4">
        {service.description}
      </p>
      
      {/* Benefits */}
      <div className="space-y-2 mb-4">
        {service.benefits.map((benefit, index) => (
          <div key={index} className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <span className="text-sm text-gray-700">{benefit}</span>
          </div>
        ))}
      </div>
      
      {/* Pricing */}
      <div className="flex items-center justify-between mb-4 p-3 bg-white rounded-lg border border-purple-200">
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-gray-600" />
          <div>
            <p className="text-xs text-gray-600">{getPricingLabel()}</p>
            <p className="text-xl font-bold text-gray-900">
              {service.price.toLocaleString()} {currencySymbol}
            </p>
          </div>
        </div>
      </div>
      
      {/* CTA */}
      <Button
        onClick={() => onAddToProject(service)}
        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium"
      >
        {service.ctaLabel}
      </Button>
      
      {/* Fine Print */}
      <p className="text-xs text-gray-500 text-center mt-3">
        Koszt zostanie dodany do projektu po Twojej akceptacji
      </p>
    </div>
  );
}
