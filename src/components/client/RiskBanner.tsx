/**
 * RISK BANNER - Proaktywny banner dla projektów wymagających decyzji
 * 
 * Pokazuje się tylko gdy projekt jest "at risk"
 * Z 2-3 action buttons: Przesuń termin, Potnij zakres, Dodaj mentora, Działamy dalej
 * Ton: spokojny, wspierający, proaktywny (jak concierge)
 */

import { AlertTriangle, Calendar, Scissors, UserPlus, ArrowRight } from 'lucide-react';
import { Order } from '../../types/core';

type RiskLevel = 'hidden' | 'warning' | 'at-risk';

type RecoverySolution = {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  variant: 'primary' | 'secondary' | 'ghost';
  onClick: () => void;
};

type RiskBannerProps = {
  order?: Order;
  riskLevel: RiskLevel;
  riskTitle?: string;
  riskDescription?: string;
  solutions?: RecoverySolution[];
};

export function RiskBanner({
  order,
  riskLevel,
  riskTitle = 'Projekt wymaga decyzji, żeby dowieźć termin',
  riskDescription = 'Zespół czeka na Twoją odpowiedź. Jeśli nie możesz teraz odpowiedzieć, zaproponujemy alternatywy.',
  solutions = [],
}: RiskBannerProps) {
  if (riskLevel === 'hidden') return null;

  const getBannerColors = () => {
    switch (riskLevel) {
      case 'at-risk':
        return {
          bg: 'bg-gradient-to-r from-orange-50 to-red-50',
          border: 'border-orange-300',
          iconBg: 'bg-orange-100',
          iconColor: 'text-orange-600',
          titleColor: 'text-orange-900',
          descColor: 'text-orange-700',
        };
      case 'warning':
        return {
          bg: 'bg-gradient-to-r from-yellow-50 to-amber-50',
          border: 'border-yellow-300',
          iconBg: 'bg-yellow-100',
          iconColor: 'text-yellow-600',
          titleColor: 'text-yellow-900',
          descColor: 'text-yellow-700',
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          iconBg: 'bg-gray-100',
          iconColor: 'text-gray-600',
          titleColor: 'text-gray-900',
          descColor: 'text-gray-700',
        };
    }
  };

  const colors = getBannerColors();

  // Default solutions if none provided
  const defaultSolutions: RecoverySolution[] = [
    {
      id: 'reschedule',
      label: 'Przesuń termin',
      description: 'Ustal nową datę dostawy',
      icon: <Calendar className="w-5 h-5" />,
      variant: 'primary',
      onClick: () => console.log('Reschedule clicked'),
    },
    {
      id: 'scope-cut',
      label: 'Potnij zakres',
      description: 'Dostarcz najpilniejsze elementy',
      icon: <Scissors className="w-5 h-5" />,
      variant: 'secondary',
      onClick: () => console.log('Scope cut clicked'),
    },
    {
      id: 'continue',
      label: 'Działajcie dalej',
      description: 'Kontynuuj bez mojego feedbacku',
      icon: <ArrowRight className="w-5 h-5" />,
      variant: 'ghost',
      onClick: () => console.log('Continue clicked'),
    },
  ];

  const displayedSolutions = solutions.length > 0 ? solutions : defaultSolutions;

  return (
    <div
      className={`
        ${colors.bg} border-2 ${colors.border} rounded-xl p-6 mb-6
      `}
    >
      <div className="flex items-start gap-4 mb-4">
        <div className={`flex-shrink-0 w-12 h-12 ${colors.iconBg} rounded-full flex items-center justify-center`}>
          <AlertTriangle className={`w-6 h-6 ${colors.iconColor}`} />
        </div>
        <div className="flex-1">
          <h3 className={`text-lg font-bold ${colors.titleColor} mb-1`}>
            {riskTitle}
          </h3>
          <p className={`text-sm ${colors.descColor}`}>
            {riskDescription}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {displayedSolutions.map((solution) => (
          <button
            key={solution.id}
            onClick={solution.onClick}
            className={`
              flex items-center gap-3 p-4 rounded-lg transition-all
              ${
                solution.variant === 'primary'
                  ? 'bg-orange-600 text-white hover:bg-orange-700'
                  : solution.variant === 'secondary'
                  ? 'bg-white text-gray-900 border-2 border-gray-300 hover:border-orange-400 hover:bg-orange-50'
                  : 'bg-white/50 text-gray-700 border border-gray-200 hover:bg-white hover:border-gray-300'
              }
            `}
          >
            <div className="flex-shrink-0">{solution.icon}</div>
            <div className="flex-1 text-left">
              <p className="font-semibold text-sm">{solution.label}</p>
              <p className={`text-xs ${solution.variant === 'primary' ? 'text-white/80' : 'text-gray-600'}`}>
                {solution.description}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
