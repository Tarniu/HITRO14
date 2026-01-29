/**
 * Template Conflict Detector
 * 
 * Wykrywa i analizuje konflikty między project i talent policy templates
 * - Cost discrepancies
 * - Legal compliance issues
 * - Mixed template warnings
 */

import { WorkPolicyTemplate } from '../types/talent';
import { SurchargePolicy } from '../types/surcharge-policy';

export type ConflictSeverity = 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';

export type TemplateConflict = {
  id: string;
  type: 
    | 'PROJECT_OVERRIDE' // Project nadpisuje talent template
    | 'COST_DISCREPANCY' // Różnica kosztów > 20%
    | 'LEGAL_COMPLIANCE' // Naruszenie Kodeksu Pracy
    | 'MIXED_TEMPLATES' // Różne templates w projekcie
    | 'DOWNGRADE_WARNING'; // Project obniża standard talenta
  severity: ConflictSeverity;
  title: string;
  description: string;
  affectedTalents?: string[]; // Talent IDs
  estimatedCostImpact?: number; // PLN
  recommendations: string[];
  canAutoResolve: boolean;
  autoResolveAction?: string;
};

export type ConflictDetectionResult = {
  hasConflicts: boolean;
  conflicts: TemplateConflict[];
  summary: {
    total: number;
    critical: number;
    errors: number;
    warnings: number;
    info: number;
  };
  resolvedTemplate: WorkPolicyTemplate;
  costEstimate?: {
    withConflicts: number;
    withoutConflicts: number;
    difference: number;
  };
};

/**
 * Detect conflicts between project and talent templates
 */
export function detectTemplateConflicts(params: {
  projectTemplate?: WorkPolicyTemplate;
  talents: Array<{
    id: string;
    name: string;
    template: WorkPolicyTemplate;
    baseRate: number;
  }>;
  estimatedHours?: number;
  language?: 'pl' | 'en';
}): ConflictDetectionResult {
  const { projectTemplate, talents, estimatedHours = 8, language = 'pl' } = params;
  const conflicts: TemplateConflict[] = [];

  // Check 1: Mixed templates (different templates across talents)
  const uniqueTemplates = new Set(talents.map((t) => t.template));
  if (uniqueTemplates.size > 1) {
    conflicts.push({
      id: 'conflict-mixed-templates',
      type: 'MIXED_TEMPLATES',
      severity: 'WARNING',
      title: language === 'pl' ? 'Mieszane policy templates' : 'Mixed policy templates',
      description:
        language === 'pl'
          ? `Projekt używa ${uniqueTemplates.size} różnych policy templates. Może to komplikować rozliczenia i Change Orders.`
          : `Project uses ${uniqueTemplates.size} different policy templates. This may complicate billing and Change Orders.`,
      affectedTalents: talents.map((t) => t.id),
      recommendations: [
        language === 'pl'
          ? 'Rozważ ustawienie jednego project-level template dla spójności'
          : 'Consider setting one project-level template for consistency',
        language === 'pl'
          ? 'Upewnij się że klient rozumie różne stawki dopłat per talent'
          : 'Ensure client understands different surcharge rates per talent',
      ],
      canAutoResolve: true,
      autoResolveAction: 'SET_PROJECT_TEMPLATE_B2B',
    });
  }

  // Check 2: Project override conflicts
  if (projectTemplate) {
    talents.forEach((talent) => {
      if (talent.template !== projectTemplate) {
        // Check if it's a downgrade (Employment -> B2B or B2B -> Custom with lower rates)
        const isDowngrade = 
          (talent.template === 'employment' && projectTemplate === 'b2b') ||
          (talent.template === 'b2b' && projectTemplate === 'custom');

        conflicts.push({
          id: `conflict-override-${talent.id}`,
          type: isDowngrade ? 'DOWNGRADE_WARNING' : 'PROJECT_OVERRIDE',
          severity: isDowngrade ? 'WARNING' : 'INFO',
          title:
            language === 'pl'
              ? `Projekt nadpisuje template talenta: ${talent.name}`
              : `Project overrides talent template: ${talent.name}`,
          description:
            language === 'pl'
              ? `Talent preferuje ${talent.template.toUpperCase()}, ale projekt wymusza ${projectTemplate.toUpperCase()}.${
                  isDowngrade ? ' To może być obniżenie standardu.' : ''
                }`
              : `Talent prefers ${talent.template.toUpperCase()}, but project enforces ${projectTemplate.toUpperCase()}.${
                  isDowngrade ? ' This may be a downgrade.' : ''
                }`,
          affectedTalents: [talent.id],
          recommendations: isDowngrade
            ? [
                language === 'pl'
                  ? 'Skonsultuj z talentem przed obniżeniem standardu rozliczeń'
                  : 'Consult with talent before downgrading billing standard',
                language === 'pl'
                  ? 'Rozważ użycie talent template zamiast project override'
                  : 'Consider using talent template instead of project override',
              ]
            : [
                language === 'pl'
                  ? 'Upewnij się że talent został poinformowany o project template'
                  : 'Ensure talent was informed about project template',
              ],
          canAutoResolve: false,
        });
      }
    });
  }

  // Check 3: Legal compliance (Employment template requirements)
  const employmentTalents = talents.filter((t) => {
    const effectiveTemplate = projectTemplate || t.template;
    return effectiveTemplate === 'employment';
  });

  if (employmentTalents.length > 0 && projectTemplate === 'b2b') {
    conflicts.push({
      id: 'conflict-legal-employment',
      type: 'LEGAL_COMPLIANCE',
      severity: 'CRITICAL',
      title:
        language === 'pl'
          ? 'Naruszenie wymogów Employment'
          : 'Employment requirements violation',
      description:
        language === 'pl'
          ? `${employmentTalents.length} talent(ów) ma Employment contract, ale projekt wymusza B2B template. To narusza Kodeks Pracy.`
          : `${employmentTalents.length} talent(s) have Employment contract, but project enforces B2B template. This violates Labor Code.`,
      affectedTalents: employmentTalents.map((t) => t.id),
      recommendations: [
        language === 'pl'
          ? 'KRYTYCZNE: Usuń project template override dla talentów z Employment'
          : 'CRITICAL: Remove project template override for Employment talents',
        language === 'pl'
          ? 'System automatycznie wymusi Employment template dla tych talentów'
          : 'System will automatically enforce Employment template for these talents',
      ],
      canAutoResolve: true,
      autoResolveAction: 'ENFORCE_EMPLOYMENT_FOR_CONTRACTS',
    });
  }

  // Check 4: Cost discrepancy (if project template changes costs significantly)
  if (projectTemplate) {
    let totalWithProject = 0;
    let totalWithoutProject = 0;

    talents.forEach((talent) => {
      const withProject = estimateCost(projectTemplate, talent.baseRate, estimatedHours);
      const withoutProject = estimateCost(talent.template, talent.baseRate, estimatedHours);
      
      totalWithProject += withProject;
      totalWithoutProject += withoutProject;
    });

    const difference = totalWithProject - totalWithoutProject;
    const percentageDiff = Math.abs((difference / totalWithoutProject) * 100);

    if (percentageDiff > 20) {
      conflicts.push({
        id: 'conflict-cost-discrepancy',
        type: 'COST_DISCREPANCY',
        severity: percentageDiff > 50 ? 'ERROR' : 'WARNING',
        title:
          language === 'pl'
            ? 'Znacząca różnica kosztów'
            : 'Significant cost discrepancy',
        description:
          language === 'pl'
            ? `Project template zmienia szacowane koszty o ${percentageDiff.toFixed(0)}% (${difference > 0 ? '+' : ''}${difference.toLocaleString()} PLN).`
            : `Project template changes estimated costs by ${percentageDiff.toFixed(0)}% (${difference > 0 ? '+' : ''}${difference.toLocaleString()} PLN).`,
        estimatedCostImpact: Math.abs(difference),
        recommendations: [
          language === 'pl'
            ? 'Przejrzyj Change Orders przed zatwierdzeniem'
            : 'Review Change Orders before approval',
          language === 'pl'
            ? 'Upewnij się że klient jest świadomy zmiany kosztów'
            : 'Ensure client is aware of cost change',
        ],
        canAutoResolve: false,
      });
    }
  }

  // Calculate summary
  const summary = {
    total: conflicts.length,
    critical: conflicts.filter((c) => c.severity === 'CRITICAL').length,
    errors: conflicts.filter((c) => c.severity === 'ERROR').length,
    warnings: conflicts.filter((c) => c.severity === 'WARNING').length,
    info: conflicts.filter((c) => c.severity === 'INFO').length,
  };

  // Determine resolved template (highest priority wins)
  const resolvedTemplate = projectTemplate || (talents.length > 0 ? talents[0].template : 'b2b');

  return {
    hasConflicts: conflicts.length > 0,
    conflicts,
    summary,
    resolvedTemplate,
  };
}

/**
 * Estimate cost for a template (simplified)
 */
function estimateCost(
  template: WorkPolicyTemplate,
  baseRate: number,
  hours: number
): number {
  let total = baseRate * hours;

  // Add typical premiums (simplified)
  if (template === 'employment') {
    total += total * 0.2; // ~20% average premiums
  } else if (template === 'b2b') {
    total += total * 0.5; // ~50% average premiums
  } else if (template === 'custom') {
    total += total * 0.75; // ~75% average premiums (assuming high)
  }

  return total;
}

/**
 * Auto-resolve conflicts where possible
 */
export function autoResolveConflicts(
  conflicts: TemplateConflict[]
): {
  resolved: TemplateConflict[];
  remaining: TemplateConflict[];
  actions: string[];
} {
  const resolved: TemplateConflict[] = [];
  const remaining: TemplateConflict[] = [];
  const actions: string[] = [];

  conflicts.forEach((conflict) => {
    if (conflict.canAutoResolve && conflict.autoResolveAction) {
      resolved.push(conflict);
      actions.push(conflict.autoResolveAction);
    } else {
      remaining.push(conflict);
    }
  });

  return { resolved, remaining, actions };
}

/**
 * Get conflict badge color
 */
export function getConflictBadgeColor(severity: ConflictSeverity): string {
  switch (severity) {
    case 'CRITICAL':
      return 'red';
    case 'ERROR':
      return 'orange';
    case 'WARNING':
      return 'amber';
    case 'INFO':
      return 'blue';
    default:
      return 'gray';
  }
}
