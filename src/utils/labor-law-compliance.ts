/**
 * LABOR LAW COMPLIANCE CHECKER
 * 
 * Validates Employment contracts against Polish Labor Code (Kodeks Pracy):
 * - Minimum wage compliance (Art. 6 KP)
 * - Night work allowances (Art. 151⁵ KP)
 * - Overtime limits (Art. 131, 151 KP)
 * - Rest period requirements (Art. 132, 133 KP)
 * - Sunday/holiday work restrictions (Art. 151⁸ KP)
 */

import { SurchargePolicy, MINIMUM_WAGE_PL_2026, isEmploymentPolicy } from '../types/surcharge-policy';
import type { CostCalculationInput, HourBreakdown } from '../types/cost-engine';

// ============================================================================
// TYPES
// ============================================================================

export type ComplianceViolation = {
  code: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  article: string; // KP article reference
  title: string;
  description: string;
  recommendation: string;
  blocksProduction: boolean;
};

export type ComplianceReport = {
  isCompliant: boolean;
  violations: ComplianceViolation[];
  warnings: ComplianceViolation[];
  info: ComplianceViolation[];
  checkedAt: string;
};

// ============================================================================
// VALIDATORS
// ============================================================================

/**
 * Validate minimum wage compliance
 */
function validateMinimumWage(hourlyRate: number): ComplianceViolation | null {
  const minWage = MINIMUM_WAGE_PL_2026.hourly;
  
  if (hourlyRate < minWage) {
    return {
      code: 'MIN_WAGE_VIOLATION',
      severity: 'CRITICAL',
      article: 'Art. 6 KP',
      title: 'Stawka poniżej minimalnego wynagrodzenia',
      description: `Stawka godzinowa ${hourlyRate.toFixed(2)} PLN jest poniżej minimalnego wynagrodzenia ${minWage.toFixed(2)} PLN/h (${MINIMUM_WAGE_PL_2026.monthly} PLN/mies.).`,
      recommendation: `Zwiększ stawkę do minimum ${minWage.toFixed(2)} PLN/h lub przejdź na umowę B2B.`,
      blocksProduction: true,
    };
  }
  
  return null;
}

/**
 * Validate night work allowance
 */
function validateNightAllowance(
  basePay: number,
  nightAllowance: number,
  policy: SurchargePolicy
): ComplianceViolation | null {
  if (policy.nightRate.type !== 'MINIMUM_PERCENTAGE') {
    return null; // Only applies to Employment
  }
  
  const minAllowance = MINIMUM_WAGE_PL_2026.hourly * (policy.nightRate.value / 100);
  
  if (nightAllowance < minAllowance) {
    return {
      code: 'NIGHT_ALLOWANCE_TOO_LOW',
      severity: 'CRITICAL',
      article: 'Art. 151⁵ KP',
      title: 'Dopłata za pracę nocną poniżej minimum',
      description: `Dopłata ${nightAllowance.toFixed(2)} PLN jest poniżej wymaganego minimum ${minAllowance.toFixed(2)} PLN (${policy.nightRate.value}% minimalnej krajowej).`,
      recommendation: `Zwiększ dopłatę do minimum ${minAllowance.toFixed(2)} PLN/h.`,
      blocksProduction: true,
    };
  }
  
  return null;
}

/**
 * Validate overtime limits
 */
function validateOvertimeLimits(
  totalHours: number,
  weeklyHours?: number,
  monthlyOvertimeHours?: number
): ComplianceViolation[] {
  const violations: ComplianceViolation[] = [];
  
  // Daily limit: 8h normal work (Art. 129 KP)
  if (totalHours > 8) {
    violations.push({
      code: 'OVERTIME_DAILY',
      severity: 'WARNING',
      article: 'Art. 129, 151 KP',
      title: 'Przekroczenie standardowego czasu pracy',
      description: `Praca powyżej 8h dziennie (${totalHours}h) wymaga dopłat za nadgodziny.`,
      recommendation: 'Upewnij się, że naliczono dopłaty za nadgodziny zgodnie z Art. 151¹ KP.',
      blocksProduction: false,
    });
  }
  
  // Daily maximum: 13h including overtime (Art. 131 § 2 KP)
  if (totalHours > 13) {
    violations.push({
      code: 'DAILY_LIMIT_EXCEEDED',
      severity: 'CRITICAL',
      article: 'Art. 131 § 2 KP',
      title: 'Przekroczenie maksymalnego czasu pracy',
      description: `Praca ${totalHours}h dziennie przekracza maksymalny limit 13h (8h + 5h nadgodzin).`,
      recommendation: 'Podziel pracę na dwa dni lub zmniejsz czas zdjęciowy.',
      blocksProduction: true,
    });
  }
  
  // Weekly limit: 48h average (Art. 129 § 2 KP)
  if (weeklyHours && weeklyHours > 48) {
    violations.push({
      code: 'WEEKLY_AVERAGE_EXCEEDED',
      severity: 'WARNING',
      article: 'Art. 129 § 2 KP',
      title: 'Przekroczenie średniego tygodniowego czasu pracy',
      description: `Średni tygodniowy czas pracy ${weeklyHours}h przekracza 48h w okresie rozliczeniowym.`,
      recommendation: 'Zmniejsz tygodniowy czas pracy lub wydłuż okres rozliczeniowy.',
      blocksProduction: false,
    });
  }
  
  // Monthly overtime limit: 150h per year (Art. 151³ KP)
  if (monthlyOvertimeHours && monthlyOvertimeHours > 150 / 12) {
    violations.push({
      code: 'MONTHLY_OVERTIME_LIMIT',
      severity: 'WARNING',
      article: 'Art. 151³ KP',
      title: 'Zbliżenie do limitu nadgodzin',
      description: `Nadgodziny w tym miesiącu (${monthlyOvertimeHours.toFixed(1)}h) zbliżają się do rocznego limitu (150h/rok = 12.5h/mies.).`,
      recommendation: 'Monitoruj łączną liczbę nadgodzin w roku.',
      blocksProduction: false,
    });
  }
  
  return violations;
}

/**
 * Validate rest period requirements
 */
function validateRestPeriods(
  endTime: string,
  nextShootStartTime?: string
): ComplianceViolation[] {
  const violations: ComplianceViolation[] = [];
  
  if (!nextShootStartTime) {
    return violations; // Cannot validate without next shoot date
  }
  
  // Calculate hours between shoots
  const end = new Date(`2026-01-01T${endTime}:00`);
  const nextStart = new Date(`2026-01-01T${nextShootStartTime}:00`);
  let hoursBetween = (nextStart.getTime() - end.getTime()) / (1000 * 60 * 60);
  
  if (hoursBetween < 0) {
    hoursBetween += 24; // Next day
  }
  
  // Minimum 11h daily rest (Art. 132 KP)
  if (hoursBetween < 11) {
    violations.push({
      code: 'INSUFFICIENT_DAILY_REST',
      severity: 'CRITICAL',
      article: 'Art. 132 KP',
      title: 'Niewystarczający dobowy odpoczynek',
      description: `Przerwa między dniami zdjęciowymi (${hoursBetween.toFixed(1)}h) jest krótsza niż wymagane 11h.`,
      recommendation: 'Przesuń następny dzień zdjęciowy lub zakończ wcześniej obecny dzień.',
      blocksProduction: true,
    });
  }
  
  // Minimum 35h weekly rest (Art. 133 KP) - simplified check
  if (hoursBetween < 35) {
    violations.push({
      code: 'INSUFFICIENT_WEEKLY_REST',
      severity: 'WARNING',
      article: 'Art. 133 KP',
      title: 'Możliwe naruszenie tygodniowego odpoczynku',
      description: `Jeśli to koniec tygodnia, pracownik musi mieć 35h nieprzerwanego odpoczynku.`,
      recommendation: 'Upewnij się, że talent ma 35h odpoczynku tygodniowo.',
      blocksProduction: false,
    });
  }
  
  return violations;
}

/**
 * Validate Sunday/holiday work restrictions
 */
function validateSundayHolidayWork(
  isSunday: boolean,
  isHoliday: boolean,
  compensatoryDayOffProvided: boolean,
  policy: SurchargePolicy
): ComplianceViolation[] {
  const violations: ComplianceViolation[] = [];
  
  if ((isSunday || isHoliday) && !compensatoryDayOffProvided) {
    violations.push({
      code: 'MISSING_COMPENSATORY_DAY_OFF',
      severity: 'CRITICAL',
      article: 'Art. 151⁸ KP',
      title: 'Brak dnia wolnego w zamian',
      description: `Praca w ${isSunday ? 'niedzielę' : 'święto'} wymaga zapewnienia dnia wolnego w zamian w ciągu ${policy.dayOffDeadlineDays} dni.`,
      recommendation: `Zaplanuj dzień wolny dla talentu w ciągu najbliższych ${policy.dayOffDeadlineDays} dni lub zmień termin zdjęć.`,
      blocksProduction: true,
    });
  }
  
  return violations;
}

// ============================================================================
// MAIN COMPLIANCE CHECK
// ============================================================================

/**
 * Comprehensive labor law compliance check
 */
export function checkLaborLawCompliance(
  input: CostCalculationInput,
  hourlyBreakdown?: HourBreakdown[],
  nextShootDate?: string
): ComplianceReport {
  const violations: ComplianceViolation[] = [];
  
  // Only check Employment contracts
  if (!isEmploymentPolicy(input.policy)) {
    return {
      isCompliant: true,
      violations: [],
      warnings: [],
      info: [{
        code: 'NOT_EMPLOYMENT',
        severity: 'INFO',
        article: 'N/A',
        title: 'Umowa B2B',
        description: 'Kodeks Pracy nie ma zastosowania do umów B2B. Obowiązują stawki rynkowe.',
        recommendation: 'Upewnij się, że stawki są zgodne ze standardami branży filmowej.',
        blocksProduction: false,
      }],
      checkedAt: new Date().toISOString(),
    };
  }
  
  // 1. Minimum wage
  const minWageViolation = validateMinimumWage(input.talentBaseRateHourly);
  if (minWageViolation) {
    violations.push(minWageViolation);
  }
  
  // 2. Night allowance (if applicable)
  if (hourlyBreakdown) {
    for (const hour of hourlyBreakdown) {
      if (hour.isNightHour) {
        const nightViolation = validateNightAllowance(
          hour.basePay,
          hour.nightAllowance,
          input.policy
        );
        if (nightViolation) {
          violations.push(nightViolation);
          break; // Only report once
        }
      }
    }
  }
  
  // 3. Overtime limits
  const totalHours = hourlyBreakdown ? hourlyBreakdown.length : 0;
  const overtimeViolations = validateOvertimeLimits(
    totalHours,
    input.weeklyHours,
    input.monthlyOvertimeHours
  );
  violations.push(...overtimeViolations);
  
  // 4. Rest periods
  if (input.endTime && nextShootDate) {
    const restViolations = validateRestPeriods(input.endTime, nextShootDate);
    violations.push(...restViolations);
  }
  
  // 5. Sunday/holiday work
  const isSunday = input.date ? new Date(input.date).getDay() === 0 : false;
  const sundayHolidayViolations = validateSundayHolidayWork(
    isSunday,
    input.isHoliday || false,
    input.compensatoryDayOffProvided || false,
    input.policy
  );
  violations.push(...sundayHolidayViolations);
  
  // Categorize violations
  const critical = violations.filter(v => v.severity === 'CRITICAL');
  const warnings = violations.filter(v => v.severity === 'WARNING');
  const info = violations.filter(v => v.severity === 'INFO');
  
  return {
    isCompliant: critical.length === 0,
    violations: critical,
    warnings,
    info,
    checkedAt: new Date().toISOString(),
  };
}

/**
 * Quick compliance check (returns boolean)
 */
export function isLaborLawCompliant(input: CostCalculationInput): boolean {
  const report = checkLaborLawCompliance(input);
  return report.isCompliant;
}

/**
 * Get human-readable compliance summary
 */
export function getComplianceSummary(report: ComplianceReport, language: 'pl' | 'en' = 'pl'): string {
  if (report.isCompliant && report.warnings.length === 0) {
    return language === 'pl'
      ? '✅ Wszystkie wymogi Kodeksu Pracy spełnione'
      : '✅ All Labor Code requirements met';
  }
  
  if (report.violations.length > 0) {
    return language === 'pl'
      ? `❌ ${report.violations.length} krytycznych naruszeń Kodeksu Pracy`
      : `❌ ${report.violations.length} critical Labor Code violations`;
  }
  
  if (report.warnings.length > 0) {
    return language === 'pl'
      ? `⚠️ ${report.warnings.length} ostrzeżeń dotyczących Kodeksu Pracy`
      : `⚠️ ${report.warnings.length} Labor Code warnings`;
  }
  
  return language === 'pl' ? 'ℹ️ Sprawdź szczegóły' : 'ℹ️ Check details';
}
