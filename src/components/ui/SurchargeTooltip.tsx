/**
 * SURCHARGE TOOLTIP
 * 
 * Explainer tooltips for surcharges (holiday, weekend, night, travel)
 * Shows legal basis, calculation examples, and why the premium exists
 */

import { Info, HelpCircle } from 'lucide-react';
import * as Popover from '@radix-ui/react-popover';

export type SurchargeType = 'holiday' | 'weekend' | 'night' | 'travel';

interface SurchargeTooltipProps {
  type: SurchargeType;
  trigger?: 'icon' | 'badge'; // Icon (?) or full badge
  className?: string;
}

// Content database
const SURCHARGE_EXPLANATIONS: Record<SurchargeType, {
  title: string;
  icon: string;
  premium: number;
  legalBasis: string;
  explanation: string;
  example: string;
  color: string;
  link?: string;
}> = {
  holiday: {
    title: 'Święto państwowe',
    icon: '🔴',
    premium: 100,
    legalBasis: 'Kodeks Pracy Art. 151 §1',
    explanation: 'Praca w dni wolne od pracy wymaga podwójnego wynagrodzenia zgodnie z polskim prawem pracy.',
    example: 'Stawka podstawowa: 180 PLN/h\nSze świętem: 360 PLN/h (+100%)',
    color: 'red',
    link: 'https://www.prawo.pl/akty/dz-u-2023-1465'
  },
  weekend: {
    title: 'Weekend (sobota/niedziela)',
    icon: '📅',
    premium: 35,
    legalBasis: 'Standard branży filmowej B2B',
    explanation: 'Praca w weekendy to rynkowa premia stosowana w branży filmowej dla umów B2B.',
    example: 'Stawka podstawowa: 180 PLN/h\nW weekend: 243 PLN/h (+35%)',
    color: 'orange'
  },
  night: {
    title: 'Praca nocna (22:00-06:00)',
    icon: '🌙',
    premium: 20,
    legalBasis: 'Kodeks Pracy Art. 151 §5',
    explanation: 'Praca w godzinach nocnych (22:00-06:00) wymaga dodatku nocnego minimum 20% zgodnie z prawem.',
    example: 'Stawka podstawowa: 180 PLN/h\nW nocy: 216 PLN/h (+20%)',
    color: 'purple',
    link: 'https://www.prawo.pl/akty/dz-u-2023-1465'
  },
  travel: {
    title: 'Wyjazd (poza miasto)',
    icon: '✈️',
    premium: 50,
    legalBasis: 'Standard branży + rozporządzenie o delegacjach',
    explanation: 'Wyjazdy wyjazdowe obejmują: premię +50% do stawki podstawowej + kilometrówkę + dietę + nocleg.',
    example: 'Kilometrówka: 120 km × 2.50 PLN = 300 PLN\nDieta: 120 PLN/dzień\nNocleg: wg faktury\nPremia: +50% do stawki',
    color: 'blue'
  }
};

export function SurchargeTooltip({ type, trigger = 'icon', className = '' }: SurchargeTooltipProps) {
  const content = SURCHARGE_EXPLANATIONS[type];

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        {trigger === 'icon' ? (
          <button
            className={`inline-flex items-center justify-center w-4 h-4 text-gray-400 hover:text-gray-600 transition-colors ${className}`}
            aria-label={`Wyjaśnienie: ${content.title}`}
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        ) : (
          <button
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all hover:shadow-md ${className}`}
            style={{
              backgroundColor: getColorBg(content.color),
              color: getColorText(content.color),
            }}
          >
            <span>{content.icon}</span>
            <span>+{content.premium}%</span>
            <Info className="w-3 h-3 opacity-60" />
          </button>
        )}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          className="w-80 rounded-lg shadow-xl border-2 bg-white z-50"
          sideOffset={5}
          style={{
            borderColor: getColorBorder(content.color),
          }}
        >
          <div className="p-5">
            {/* Header */}
            <div className="flex items-start gap-3 mb-4">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                style={{
                  backgroundColor: getColorBg(content.color),
                }}
              >
                {content.icon}
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-gray-900 mb-0.5">{content.title}</h4>
                <p
                  className="text-xs font-medium"
                  style={{
                    color: getColorText(content.color),
                  }}
                >
                  Dopłata: +{content.premium}%
                </p>
              </div>
            </div>

            {/* Legal Basis */}
            <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-xs font-medium text-gray-700 mb-1">📜 Podstawa prawna:</p>
              <p className="text-xs text-gray-600">{content.legalBasis}</p>
            </div>

            {/* Explanation */}
            <div className="mb-4">
              <p className="text-xs font-medium text-gray-700 mb-1">💡 Dlaczego?</p>
              <p className="text-xs text-gray-600 leading-relaxed">{content.explanation}</p>
            </div>

            {/* Example */}
            <div
              className="p-3 rounded-lg border-2"
              style={{
                backgroundColor: getColorBg(content.color),
                borderColor: getColorBorder(content.color),
              }}
            >
              <p className="text-xs font-medium text-gray-700 mb-2">📊 Przykład kalkulacji:</p>
              <div className="space-y-1">
                {content.example.split('\n').map((line, idx) => (
                  <p key={idx} className="text-xs text-gray-700 font-mono">
                    {line}
                  </p>
                ))}
              </div>
            </div>

            {/* Link */}
            {content.link && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <a
                  href={content.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
                >
                  <span>Czytaj więcej w Dzienniku Ustaw →</span>
                </a>
              </div>
            )}
          </div>

          <Popover.Arrow
            className="fill-white"
            style={{
              filter: `drop-shadow(0 -2px 0 ${getColorBorder(content.color)})`,
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

// ============================================================================
// Helper Functions
// ============================================================================

function getColorBg(color: string): string {
  const colors: Record<string, string> = {
    red: '#FEF2F2',
    orange: '#FFF7ED',
    purple: '#FAF5FF',
    blue: '#EFF6FF',
  };
  return colors[color] || colors.blue;
}

function getColorText(color: string): string {
  const colors: Record<string, string> = {
    red: '#991B1B',
    orange: '#9A3412',
    purple: '#6B21A8',
    blue: '#1E40AF',
  };
  return colors[color] || colors.blue;
}

function getColorBorder(color: string): string {
  const colors: Record<string, string> = {
    red: '#FCA5A5',
    orange: '#FDBA74',
    purple: '#D8B4FE',
    blue: '#93C5FD',
  };
  return colors[color] || colors.blue;
}

// ============================================================================
// Alternative: Inline Tooltip (for tight spaces)
// ============================================================================

interface InlineSurchargeInfoProps {
  type: SurchargeType;
}

export function InlineSurchargeInfo({ type }: InlineSurchargeInfoProps) {
  const content = SURCHARGE_EXPLANATIONS[type];

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-600">{content.title}</span>
      <SurchargeTooltip type={type} trigger="icon" />
    </div>
  );
}
