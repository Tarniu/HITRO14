/**
 * OrderWizardV3 Step Mapping Utilities
 * 
 * Maps step names (brand, package, goal, etc.) to step numbers (1-15)
 * for draft recovery and auto-save functionality
 */

export type WizardStepV3 = 
  | 'brand'
  | 'package'
  | 'goal'
  | 'brief'
  | 'productionplan'
  | 'style'
  | 'visualstyle'
  | 'references'
  | 'datetime'
  | 'timeline'
  | 'location'
  | 'functionality'
  | 'summary'
  | 'teamtasks'
  | 'payment';

export const WIZARD_STEPS_V3: WizardStepV3[] = [
  'brand',
  'package',
  'goal',
  'brief',
  'productionplan',
  'style',
  'visualstyle',
  'references',
  'datetime',
  'timeline',
  'location',
  'functionality',
  'summary',
  'teamtasks',
  'payment'
];

export const TOTAL_STEPS_V3 = WIZARD_STEPS_V3.length; // 15

/**
 * Convert step name to step number (1-based)
 */
export function stepNameToNumber(stepName: WizardStepV3): number {
  const index = WIZARD_STEPS_V3.indexOf(stepName);
  return index >= 0 ? index + 1 : 1;
}

/**
 * Convert step number (1-based) to step name
 */
export function stepNumberToName(stepNumber: number): WizardStepV3 {
  const index = stepNumber - 1;
  return WIZARD_STEPS_V3[index] || 'brand';
}

/**
 * Get localized step label
 */
export function getStepLabel(stepNumber: number, language: 'pl' | 'en' = 'pl'): string {
  const labels: Record<number, { pl: string; en: string }> = {
    1: { pl: 'Wybór Brand', en: 'Select Brand' },
    2: { pl: 'Wybór Pakietu', en: 'Select Package' },
    3: { pl: 'Cel Projektu', en: 'Project Goal' },
    4: { pl: 'Brief', en: 'Brief' },
    5: { pl: 'Plan Produkcji', en: 'Production Plan' },
    6: { pl: 'Styl', en: 'Style' },
    7: { pl: 'Styl Wizualny', en: 'Visual Style' },
    8: { pl: 'Referencje', en: 'References' },
    9: { pl: 'Data & Czas', en: 'Date & Time' },
    10: { pl: 'Timeline', en: 'Timeline' },
    11: { pl: 'Lokalizacja', en: 'Location' },
    12: { pl: 'Funkcjonalność', en: 'Functionality' },
    13: { pl: 'Podsumowanie', en: 'Summary' },
    14: { pl: 'Zespół & Zadania', en: 'Team & Tasks' },
    15: { pl: 'Płatność', en: 'Payment' }
  };
  
  return labels[stepNumber]?.[language] || `${language === 'pl' ? 'Krok' : 'Step'} ${stepNumber}`;
}

/**
 * Get step progress percentage
 */
export function getStepProgress(currentStep: WizardStepV3 | number): number {
  const stepNumber = typeof currentStep === 'string' 
    ? stepNameToNumber(currentStep)
    : currentStep;
  
  return Math.round((stepNumber / TOTAL_STEPS_V3) * 100);
}

/**
 * Check if step is valid
 */
export function isValidStep(step: WizardStepV3 | number): boolean {
  if (typeof step === 'string') {
    return WIZARD_STEPS_V3.includes(step);
  }
  return step >= 1 && step <= TOTAL_STEPS_V3;
}
