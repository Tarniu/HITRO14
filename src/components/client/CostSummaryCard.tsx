/**
 * COST SUMMARY CARD
 * 
 * Displays breakdown of order costs with surcharges
 * Shows in Client Mission Control for quick cost visibility
 */

import { Order } from '../../types/core';
import { Card } from '../ui/card';
import { TrendingUp, ArrowRight, Info } from 'lucide-react';
import { useState } from 'react';
import { SurchargeTooltip, SurchargeType } from '../ui/SurchargeTooltip';

interface CostSummaryCardProps {
  order: Order;
  onViewDetails?: () => void; // Navigate to Payments tab
}

export function CostSummaryCard({ order, onViewDetails }: CostSummaryCardProps) {
  const [showBreakdown, setShowBreakdown] = useState(false);

  // Calculate surcharges based on order details
  const getSurcharges = () => {
    const surcharges: { type: string; label: string; amount: number; color: string }[] = [];
    
    // Check for holiday/weekend (from shootDate)
    if (order.shootDate) {
      const isHoliday = checkIfHoliday(order.shootDate);
      const isWeekend = checkIfWeekend(order.shootDate);
      
      if (isHoliday) {
        const amount = calculateSurcharge(order.totalPrice || 0, 100); // +100%
        surcharges.push({
          type: 'holiday',
          label: 'Święto państwowe',
          amount,
          color: 'text-red-600 bg-red-50'
        });
      } else if (isWeekend) {
        const amount = calculateSurcharge(order.totalPrice || 0, 35); // +35%
        surcharges.push({
          type: 'weekend',
          label: 'Weekend',
          amount,
          color: 'text-orange-600 bg-orange-50'
        });
      }
    }

    // Check for night shoot (example: if package name contains "night" or custom field)
    // TODO: This should check actual start/end times when available
    const hasNightShoot = order.packageName?.toLowerCase().includes('noc') || 
                          order.packageName?.toLowerCase().includes('night');
    
    if (hasNightShoot) {
      const amount = calculateSurcharge(order.totalPrice || 0, 20); // +20%
      surcharges.push({
        type: 'night',
        label: 'Nocne zdjęcia (22:00-06:00)',
        amount,
        color: 'text-purple-600 bg-purple-50'
      });
    }

    // Check for travel (example: if location is set and >80km)
    // TODO: This should check actual distance when available
    if (order.location && order.location !== 'Studio') {
      const amount = 500; // Example fixed fee for travel
      surcharges.push({
        type: 'travel',
        label: 'Wyjazd (poza miasto)',
        amount,
        color: 'text-blue-600 bg-blue-50'
      });
    }

    return surcharges;
  };

  const surcharges = getSurcharges();
  const basePrice = order.totalPrice || 0;
  const totalSurcharges = surcharges.reduce((sum, s) => sum + s.amount, 0);
  const totalPrice = basePrice + totalSurcharges;

  // If no surcharges, show simplified view
  if (surcharges.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">💰 Podsumowanie kosztów</h3>
            <p className="text-sm text-gray-600">Standardowy pakiet bez dopłat</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between py-3 border-b border-gray-200">
            <span className="text-gray-700">Pakiet: {order.packageName}</span>
            <span className="text-lg font-bold text-gray-900">{formatPrice(basePrice)}</span>
          </div>

          {onViewDetails && (
            <button
              onClick={onViewDetails}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
            >
              <span>Zobacz szczegóły w Płatnościach</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-5 h-5 text-amber-600" />
            <h3 className="text-lg font-bold text-gray-900">💰 Podsumowanie kosztów</h3>
          </div>
          <p className="text-sm text-gray-600">Z dodatkowymi dopłatami za nietypowe warunki</p>
        </div>
        
        <button
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="flex items-center gap-1 text-xs text-amber-700 hover:text-amber-800 transition-colors"
        >
          <Info className="w-3.5 h-3.5" />
          <span>{showBreakdown ? 'Ukryj' : 'Pokaż'} szczegóły</span>
        </button>
      </div>

      <div className="space-y-3">
        {/* Base Price */}
        <div className="flex items-center justify-between py-2">
          <span className="text-gray-700">Pakiet podstawowy: {order.packageName}</span>
          <span className="font-semibold text-gray-900">{formatPrice(basePrice)}</span>
        </div>

        {/* Surcharges Breakdown */}
        {showBreakdown && (
          <div className="py-3 border-t border-amber-200 space-y-2">
            <p className="text-xs font-medium text-gray-700 mb-2">Dopłaty:</p>
            {surcharges.map((s, idx) => (
              <div key={idx} className="flex items-center justify-between pl-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                  <span className="text-sm text-gray-600">{s.label}</span>
                  <SurchargeTooltip type={s.type as SurchargeType} trigger="icon" />
                </div>
                <span className="text-sm font-medium text-amber-700">+{formatPrice(s.amount)}</span>
              </div>
            ))}
          </div>
        )}

        {/* Surcharge Summary (if collapsed) */}
        {!showBreakdown && surcharges.length > 0 && (
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-2">
              <span className="text-gray-700">Dopłaty</span>
              <div className="flex gap-1">
                {surcharges.map((s, idx) => (
                  <div
                    key={idx}
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${s.color}`}
                    title={s.label}
                  >
                    {s.type === 'holiday' && '🔴'}
                    {s.type === 'weekend' && '📅'}
                    {s.type === 'night' && '🌙'}
                    {s.type === 'travel' && '✈️'}
                  </div>
                ))}
              </div>
            </div>
            <span className="font-semibold text-amber-700">+{formatPrice(totalSurcharges)}</span>
          </div>
        )}

        {/* Total */}
        <div className="flex items-center justify-between pt-3 border-t-2 border-amber-300">
          <span className="text-lg font-bold text-gray-900">Razem:</span>
          <span className="text-2xl font-bold text-amber-600">{formatPrice(totalPrice)}</span>
        </div>

        {/* Info Note */}
        <div className="pt-2 text-xs text-gray-600">
          ℹ️ Dopłaty są zgodne z polskim prawem pracy i standardami branży filmowej
        </div>

        {/* CTA */}
        {onViewDetails && (
          <button
            onClick={onViewDetails}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 mt-3 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors"
          >
            <span>Zobacz szczegóły w Płatnościach</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </Card>
  );
}

// ============================================================================
// HELPERS
// ============================================================================

function formatPrice(amount: number, currency: string = 'PLN'): string {
  return `${amount.toLocaleString('pl-PL')} ${currency}`;
}

function calculateSurcharge(baseAmount: number, percentage: number): number {
  // For now, simplified calculation
  // In real system, this should query rate rules from database
  return Math.round((baseAmount * percentage) / 100);
}

function checkIfHoliday(dateStr: string): boolean {
  // Polish holidays 2025-2027 (same as DateTimeSelection)
  const holidays = [
    '2025-01-01', '2025-01-06', '2025-04-20', '2025-04-21',
    '2025-05-01', '2025-05-03', '2025-06-08', '2025-06-19',
    '2025-08-15', '2025-11-01', '2025-11-11', '2025-12-25', '2025-12-26',
    '2026-01-01', '2026-01-06', '2026-04-05', '2026-04-06',
    '2026-05-01', '2026-05-03', '2026-05-24', '2026-06-04',
    '2026-08-15', '2026-11-01', '2026-11-11', '2026-12-25', '2026-12-26',
    '2027-01-01', '2027-01-06', '2027-03-28', '2027-03-29',
    '2027-05-01', '2027-05-03', '2027-05-16', '2027-05-27',
    '2027-08-15', '2027-11-01', '2027-11-11', '2027-12-25', '2027-12-26',
  ];
  
  return holidays.includes(dateStr);
}

function checkIfWeekend(dateStr: string): boolean {
  const date = new Date(dateStr);
  const day = date.getDay();
  return day === 0 || day === 6; // Sunday or Saturday
}