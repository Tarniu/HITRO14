import { DollarSign, Info } from 'lucide-react';
import { PMCompensation } from '../../types/core';

type CompensationCardProps = {
  compensation: PMCompensation;
  projectValue?: number;
  language?: 'pl' | 'en';
};

export function CompensationCard({ 
  compensation, 
  projectValue,
  language = 'pl' 
}: CompensationCardProps) {
  const currency = compensation.currency || 'PLN';
  
  // Calculate estimated total if percentage-based
  let displayAmount = compensation.amount || 0;
  if (compensation.type === 'PERCENTAGE' && compensation.percentage && projectValue) {
    displayAmount = (projectValue * compensation.percentage) / 100;
  }
  
  const formattedAmount = new Intl.NumberFormat(language === 'pl' ? 'pl-PL' : 'en-US', {
    style: 'currency',
    currency: currency
  }).format(displayAmount);
  
  return (
    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-lg p-5">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
          <DollarSign className="w-6 h-6 text-emerald-700" />
        </div>
        
        <div className="flex-1">
          <h4 className="text-sm font-medium text-emerald-900 mb-1 uppercase tracking-wide">
            {language === 'pl' 
              ? 'Wynagrodzenie za prowadzenie projektu' 
              : 'Project Management Compensation'}
          </h4>
          
          <div className="flex items-baseline gap-2 mb-2">
            <p className="text-3xl font-bold text-emerald-900">
              {formattedAmount}
            </p>
            
            {compensation.type === 'PERCENTAGE' && (
              <span className="text-sm text-emerald-700 font-medium">
                ({compensation.percentage}% {language === 'pl' ? 'wartości projektu' : 'of project value'})
              </span>
            )}
          </div>
          
          {compensation.description && (
            <p className="text-sm text-emerald-800 mb-3">
              {compensation.description}
            </p>
          )}
          
          {/* What's included */}
          <div className="bg-white/60 rounded-lg p-3 text-sm">
            <div className="flex items-start gap-2 mb-2">
              <Info className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
              <p className="text-emerald-900 font-medium">
                {language === 'pl' ? 'Co obejmuje:' : 'What\'s included:'}
              </p>
            </div>
            <ul className="space-y-1 text-emerald-800 ml-6">
              <li>• {language === 'pl' ? 'Koordynacja zespołu produkcyjnego' : 'Production team coordination'}</li>
              <li>• {language === 'pl' ? 'Komunikacja z klientem (SLA 24h)' : 'Client communication (24h SLA)'}</li>
              <li>• {language === 'pl' ? 'Zarządzanie harmonogramem i budżetem' : 'Schedule and budget management'}</li>
              <li>• {language === 'pl' ? 'Weryfikacja briefu i zarządzanie ryzykiem' : 'Brief verification and risk management'}</li>
              <li>• {language === 'pl' ? 'Quality control i odbiór materiałów' : 'Quality control and asset delivery'}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
