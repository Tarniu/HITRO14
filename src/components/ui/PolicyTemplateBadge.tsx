import { Info } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { WorkPolicyTemplate } from '../../types/talent';

type PolicyTemplateBadgeProps = {
  template: WorkPolicyTemplate | 'mixed';
  size?: 'sm' | 'md' | 'lg';
  showTooltip?: boolean;
  className?: string;
};

const POLICY_TEMPLATE_CONFIG = {
  employment: {
    name: {
      pl: 'Employment (PL baseline)',
      en: 'Employment (PL baseline)'
    },
    shortName: {
      pl: 'Employment',
      en: 'Employment'
    },
    description: {
      pl: 'Baseline zgodny z Kodeksem Pracy (PL)',
      en: 'Legal baseline based on Polish Labor Code'
    },
    tooltip: {
      pl: 'Minimalne wymogi: dodatek nocny, nadgodziny, niedziele/święta',
      en: 'Minimum requirements: night allowance, overtime rules, Sunday/holiday compensation'
    },
    color: 'bg-blue-100 text-blue-700 border-blue-300',
    dotColor: 'bg-blue-500',
  },
  b2b: {
    name: {
      pl: 'B2B Film Market (Default)',
      en: 'B2B Film Market (Default)'
    },
    shortName: {
      pl: 'B2B',
      en: 'B2B'
    },
    description: {
      pl: 'HITRO rate card z rynkowymi mnożnikami',
      en: 'HITRO rate card with market-based multipliers'
    },
    tooltip: {
      pl: 'Konfigurowalne dopłaty za pracę nocną/weekendową/świąteczną/wyjazdową',
      en: 'Configurable premiums for night/weekend/holiday/travel work'
    },
    color: 'bg-green-100 text-green-700 border-green-300',
    dotColor: 'bg-green-500',
  },
  custom: {
    name: {
      pl: 'Custom Contract Template',
      en: 'Custom Contract Template'
    },
    shortName: {
      pl: 'Custom',
      en: 'Custom'
    },
    description: {
      pl: 'Niestandardowy szablon projektu',
      en: 'Project-specific agreement'
    },
    tooltip: {
      pl: 'Niestandardowe reguły wymagają zatwierdzenia admina i audytu',
      en: 'Custom rules require admin approval and audit trail'
    },
    color: 'bg-purple-100 text-purple-700 border-purple-300',
    dotColor: 'bg-purple-500',
  },
  mixed: {
    name: {
      pl: 'Mixed Templates',
      en: 'Mixed Templates'
    },
    shortName: {
      pl: 'Mixed',
      en: 'Mixed'
    },
    description: {
      pl: 'Różne szablony dla różnych talentów',
      en: 'Different templates for different talents'
    },
    tooltip: {
      pl: 'Projekt używa różnych policy templates - koszty liczone per talent',
      en: 'Project uses different policy templates - costs calculated per talent'
    },
    color: 'bg-orange-100 text-orange-700 border-orange-300',
    dotColor: 'bg-orange-500',
  },
};

export function PolicyTemplateBadge({ 
  template, 
  size = 'md', 
  showTooltip = true,
  className = '' 
}: PolicyTemplateBadgeProps) {
  const { language } = useI18n();
  
  const config = POLICY_TEMPLATE_CONFIG[template];
  
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5',
  };

  const dotSizeClasses = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <span className={`
        inline-flex items-center gap-1.5 rounded-full font-medium border
        ${config.color}
        ${sizeClasses[size]}
      `}>
        <span className={`rounded-full ${config.dotColor} ${dotSizeClasses[size]}`} />
        {config.shortName[language]}
      </span>
      
      {showTooltip && (
        <div className="group relative">
          <Info className={`${size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} text-gray-400 cursor-help`} />
          <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block z-50 w-64">
            <div className="bg-gray-900 text-white text-xs rounded-lg p-3 shadow-lg">
              <div className="font-semibold mb-1">{config.name[language]}</div>
              <div className="text-gray-300">{config.tooltip[language]}</div>
              {/* Arrow */}
              <div className="absolute left-1/2 -translate-x-1/2 top-full">
                <div className="border-4 border-transparent border-t-gray-900" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper function to get template display name
export function getPolicyTemplateName(template: WorkPolicyTemplate | 'mixed', language: 'pl' | 'en'): string {
  return POLICY_TEMPLATE_CONFIG[template].name[language];
}

// Helper function to get template description
export function getPolicyTemplateDescription(template: WorkPolicyTemplate | 'mixed', language: 'pl' | 'en'): string {
  return POLICY_TEMPLATE_CONFIG[template].description[language];
}

// Export config for use in other components
export { POLICY_TEMPLATE_CONFIG };
