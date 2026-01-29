/**
 * CLIENT COST TRANSPARENCY
 * 
 * Clear, client-friendly breakdown of all costs including surcharges.
 * Shows base price + surcharges with explanations in simple language.
 */

import { DollarSign, AlertCircle, Calendar, Moon, Plane, Info } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import type { CostCalculationResult } from '../../types/cost-engine';

type ClientCostTransparencyProps = {
  basePrice: number;
  costCalculation?: CostCalculationResult;
  currency?: string;
  language?: 'pl' | 'en';
};

export function ClientCostTransparency({
  basePrice,
  costCalculation,
  currency = 'PLN',
  language = 'pl'
}: ClientCostTransparencyProps) {
  const t = {
    pl: {
      title: 'Przejrzysty podział kosztów',
      basePrice: 'Cena podstawowa',
      basePriceDesc: 'Twój pakiet produkcyjny',
      additionalCosts: 'Dodatkowe koszty',
      additionalCostsDesc: 'Dopłaty wynikające z warunków realizacji',
      totalCost: 'Koszt całkowity',
      night: 'Praca nocna',
      weekend: 'Praca w weekend',
      holiday: 'Praca w święto',
      overtime: 'Nadgodziny',
      travel: 'Wyjazd poza miasto',
      whyThisCost: 'Dlaczego ten koszt?',
      nightExp: 'Zdjęcia nocne (22:00-06:00) wymagają dopłaty dla ekipy zgodnie z prawem pracy',
      weekendExp: 'Praca w weekend wiąże się z premią dla ekipy zgodnie ze standardami branży',
      holidayExp: 'Praca w święto państwowe jest regulowana przepisami prawa pracy',
      overtimeExp: 'Praca ponad 8h dziennie wymaga dopłaty zgodnie z Kodeksem Pracy',
      travelExp: 'Realizacja poza miejscem zamieszkania ekipy wymaga rekompensaty',
      fairPricing: 'Uczciwe stawki',
      fairPricingDesc: 'Wszystkie dopłaty są zgodne z polskim prawem pracy i rynkowymi stawkami filmowymi',
      noHiddenFees: 'Brak ukrytych opłat',
      approved: 'Zaakceptowano'
    },
    en: {
      title: 'Transparent cost breakdown',
      basePrice: 'Base price',
      basePriceDesc: 'Your production package',
      additionalCosts: 'Additional costs',
      additionalCostsDesc: 'Surcharges based on production conditions',
      totalCost: 'Total cost',
      night: 'Night work',
      weekend: 'Weekend work',
      holiday: 'Holiday work',
      overtime: 'Overtime',
      travel: 'Out-of-town',
      whyThisCost: 'Why this cost?',
      nightExp: 'Night shoots (22:00-06:00) require crew premium per labor law',
      weekendExp: 'Weekend work includes crew premium per industry standards',
      holidayExp: 'Holiday work is regulated by labor law',
      overtimeExp: 'Work over 8h/day requires premium per Labor Code',
      travelExp: 'Out-of-town production requires crew compensation',
      fairPricing: 'Fair pricing',
      fairPricingDesc: 'All surcharges comply with Polish labor law and film industry rates',
      noHiddenFees: 'No hidden fees',
      approved: 'Approved'
    }
  };

  const txt = t[language];

  // Calculate surcharges from costCalculation
  const surcharges = costCalculation ? {
    night: costCalculation.clientCharge.surcharges.night,
    weekend: costCalculation.clientCharge.surcharges.weekend,
    holiday: costCalculation.clientCharge.surcharges.holiday,
    overtime: costCalculation.clientCharge.surcharges.overtime,
    travel: costCalculation.clientCharge.surcharges.travel,
  } : { night: 0, weekend: 0, holiday: 0, overtime: 0, travel: 0 };

  const totalSurcharges = Object.values(surcharges).reduce((sum, v) => sum + v, 0);
  const totalCost = basePrice + totalSurcharges;

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat(language === 'pl' ? 'pl-PL' : 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const surchargeItems = [
    {
      type: 'night',
      amount: surcharges.night,
      label: txt.night,
      icon: Moon,
      explanation: txt.nightExp,
      color: 'purple'
    },
    {
      type: 'weekend',
      amount: surcharges.weekend,
      label: txt.weekend,
      icon: Calendar,
      explanation: txt.weekendExp,
      color: 'amber'
    },
    {
      type: 'holiday',
      amount: surcharges.holiday,
      label: txt.holiday,
      icon: Calendar,
      explanation: txt.holidayExp,
      color: 'red'
    },
    {
      type: 'overtime',
      amount: surcharges.overtime,
      label: txt.overtime,
      icon: AlertCircle,
      explanation: txt.overtimeExp,
      color: 'orange'
    },
    {
      type: 'travel',
      amount: surcharges.travel,
      label: txt.travel,
      icon: Plane,
      explanation: txt.travelExp,
      color: 'blue'
    },
  ].filter(item => item.amount > 0);

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            {txt.title}
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            {txt.noHiddenFees} • {txt.fairPricing}
          </p>
        </div>
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
          {txt.approved}
        </Badge>
      </div>

      {/* Base Price */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-sm font-medium text-gray-700">{txt.basePrice}</p>
            <p className="text-xs text-gray-500">{txt.basePriceDesc}</p>
          </div>
          <p className="text-2xl font-bold text-blue-900">{formatAmount(basePrice)}</p>
        </div>
      </div>

      {/* Additional Costs */}
      {surchargeItems.length > 0 && (
        <div className="mb-6">
          <div className="mb-3">
            <p className="text-sm font-medium text-gray-700">{txt.additionalCosts}</p>
            <p className="text-xs text-gray-500">{txt.additionalCostsDesc}</p>
          </div>

          <div className="space-y-3">
            {surchargeItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.type}
                  className={`p-4 border-2 rounded-lg bg-${item.color}-50 border-${item.color}-200`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-lg bg-${item.color}-100 flex items-center justify-center`}>
                        <Icon className={`w-4 h-4 text-${item.color}-600`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{item.label}</p>
                      </div>
                    </div>
                    <p className={`text-lg font-bold text-${item.color}-900`}>
                      +{formatAmount(item.amount)}
                    </p>
                  </div>
                  <div className="flex items-start gap-2 ml-10">
                    <Info className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-gray-600">{item.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Total Cost */}
      <div className="pt-4 border-t-2 border-gray-300">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-base font-bold text-gray-900">{txt.totalCost}</p>
            {surchargeItems.length > 0 && (
              <p className="text-xs text-gray-500">
                {txt.basePrice} + {surchargeItems.length} {language === 'pl' ? 'dopłat' : 'surcharges'}
              </p>
            )}
          </div>
          <p className="text-3xl font-bold text-gray-900">{formatAmount(totalCost)}</p>
        </div>
      </div>

      {/* Fair Pricing Badge */}
      <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-green-800">
            <strong>{txt.fairPricing}:</strong> {txt.fairPricingDesc}
          </p>
        </div>
      </div>
    </Card>
  );
}
