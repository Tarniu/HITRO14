/**
 * SURCHARGE CALCULATOR UTILITY
 * 
 * Calculates total cost with surcharges from:
 * - Rate rules (weekend, night, rush, etc.)
 * - Holidays (from holiday calendar)
 * - Combined calculations
 */

import { 
  calculateApplicableRates, 
  RateCalculationContext,
  RateCalculationResult 
} from '../services/rateRulesService';
import { 
  isHoliday, 
  IsHolidayResponse 
} from '../services/holidayService';

// ============================================================================
// TYPES
// ============================================================================

export interface SurchargeCalculationInput {
  basePrice: number;
  date: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  duration?: number; // hours
  isRush?: boolean;
  leadTimeDays?: number; // Days between booking and shoot date
  country?: string;
}

export interface SurchargeBreakdownItem {
  id: string;
  label: string;
  labelEn: string;
  type: 'base' | 'rate_rule' | 'holiday' | 'total';
  amount: number;
  percentage?: number;
  source: 'base' | 'weekend' | 'night' | 'rush' | 'holiday' | 'early_bird' | 'custom';
  color: string; // For UI badges
  icon?: string; // Emoji or icon name
}

export interface SurchargeCalculationResult {
  basePrice: number;
  totalSurcharges: number;
  finalPrice: number;
  totalPercentage: number; // Combined surcharge %
  breakdown: SurchargeBreakdownItem[];
  appliedRules: string[]; // IDs of applied rate rules
  appliedHolidays: string[]; // IDs of applied holidays
  warnings: string[]; // Client-facing warnings
  savingsOpportunity?: SavingsOpportunity; // If alternative dates are cheaper
}

export interface SavingsOpportunity {
  message: string;
  messageEn: string;
  potentialSavings: number;
  recommendedDates: string[]; // Alternative dates
}

export interface DateWithCost {
  date: string;
  dayOfWeek: string;
  isWeekend: boolean;
  isHoliday: boolean;
  holidayName?: string;
  surchargePercentage: number;
  estimatedCost: number;
  recommended: boolean;
}

// ============================================================================
// MAIN CALCULATION FUNCTION
// ============================================================================

/**
 * Calculate total cost with all applicable surcharges
 */
export async function calculateWithSurcharges(
  input: SurchargeCalculationInput
): Promise<SurchargeCalculationResult> {
  const breakdown: SurchargeBreakdownItem[] = [];
  const appliedRules: string[] = [];
  const appliedHolidays: string[] = [];
  const warnings: string[] = [];
  
  // 1. Base price
  breakdown.push({
    id: 'base',
    label: 'Cena bazowa',
    labelEn: 'Base Price',
    type: 'base',
    amount: input.basePrice,
    source: 'base',
    color: 'gray',
  });
  
  let totalSurcharges = 0;
  
  // 2. Check for holidays
  const holidayCheck = await isHoliday(input.date, input.country || 'PL');
  if (holidayCheck.isHoliday && holidayCheck.holiday) {
    const holidaySurcharge = input.basePrice * (holidayCheck.holiday.premiumPercentage / 100);
    totalSurcharges += holidaySurcharge;
    
    breakdown.push({
      id: `holiday-${holidayCheck.holiday.id}`,
      label: `Święto: ${holidayCheck.holiday.name}`,
      labelEn: `Holiday: ${holidayCheck.holiday.nameEn || holidayCheck.holiday.name}`,
      type: 'holiday',
      amount: holidaySurcharge,
      percentage: holidayCheck.holiday.premiumPercentage,
      source: 'holiday',
      color: 'red',
      icon: '🔴',
    });
    
    appliedHolidays.push(holidayCheck.holiday.id);
    
    warnings.push(
      `⚠️ Data ${input.date} to ${holidayCheck.holiday.name}. Dopłata +${holidayCheck.holiday.premiumPercentage}%.`
    );
  }
  
  // 3. Apply rate rules
  const rateContext: RateCalculationContext = {
    date: input.date,
    startTime: input.startTime,
    endTime: input.endTime,
    duration: input.duration,
    isRush: input.isRush,
    country: input.country || 'PL',
  };
  
  const rateResult = await calculateApplicableRates(rateContext, input.basePrice);
  
  // Add each applied rule to breakdown
  for (const appliedRule of rateResult.appliedRules) {
    const ruleAmount = input.basePrice * (appliedRule.multiplierPercentage / 100);
    
    // Don't double-count if holiday already applied and rule is for same thing
    const isDuplicate = holidayCheck.isHoliday && appliedRule.ruleType === 'WEEKEND';
    
    if (!isDuplicate) {
      totalSurcharges += ruleAmount;
      
      breakdown.push({
        id: `rule-${appliedRule.ruleId}`,
        label: appliedRule.ruleName,
        labelEn: appliedRule.ruleName,
        type: 'rate_rule',
        amount: ruleAmount,
        percentage: appliedRule.multiplierPercentage,
        source: mapRuleTypeToSource(appliedRule.ruleType),
        color: getRuleColor(appliedRule.ruleType),
        icon: getRuleIcon(appliedRule.ruleType),
      });
      
      appliedRules.push(appliedRule.ruleId);
      
      // Add warnings for significant surcharges
      if (appliedRule.multiplierPercentage >= 50) {
        warnings.push(
          `💰 ${appliedRule.ruleName}: +${appliedRule.multiplierPercentage}%`
        );
      }
    }
  }
  
  // 4. Check for rush order warnings
  if (input.isRush && input.leadTimeDays !== undefined) {
    if (input.leadTimeDays < 3) {
      warnings.push(
        `🚨 Bardzo pilne zamówienie (${input.leadTimeDays} dni)! Rozważ wcześniejsze planowanie.`
      );
    }
  }
  
  // 5. Final total
  const finalPrice = input.basePrice + totalSurcharges;
  const totalPercentage = (totalSurcharges / input.basePrice) * 100;
  
  breakdown.push({
    id: 'total',
    label: 'Razem do zapłaty',
    labelEn: 'Total Amount',
    type: 'total',
    amount: finalPrice,
    percentage: totalPercentage,
    source: 'base',
    color: 'green',
  });
  
  // 6. Check for savings opportunity
  const savingsOpportunity = await findSavingsOpportunity(input);
  
  return {
    basePrice: input.basePrice,
    totalSurcharges,
    finalPrice,
    totalPercentage: Math.round(totalPercentage),
    breakdown,
    appliedRules,
    appliedHolidays,
    warnings,
    savingsOpportunity,
  };
}

// ============================================================================
// ALTERNATIVE DATES FINDER
// ============================================================================

/**
 * Find alternative dates with lower surcharges
 */
export async function findSavingsOpportunity(
  input: SurchargeCalculationInput
): Promise<SavingsOpportunity | undefined> {
  // Only suggest alternatives if current date has surcharges
  const currentResult = await calculateWithSurcharges(input);
  
  if (currentResult.totalSurcharges === 0) {
    return undefined; // Already optimal
  }
  
  // Find alternative dates within ±7 days
  const alternatives = await findAlternativeDates(input, 7);
  
  // Filter to only cheaper dates
  const cheaperDates = alternatives.filter(
    alt => alt.estimatedCost < currentResult.finalPrice
  );
  
  if (cheaperDates.length === 0) {
    return undefined; // No cheaper alternatives
  }
  
  // Get best alternative (cheapest)
  const best = cheaperDates.reduce((prev, curr) => 
    curr.estimatedCost < prev.estimatedCost ? curr : prev
  );
  
  const savings = currentResult.finalPrice - best.estimatedCost;
  
  return {
    message: `Zaoszczędź ${formatCurrency(savings)} wybierając inną datę!`,
    messageEn: `Save ${formatCurrency(savings)} by choosing a different date!`,
    potentialSavings: savings,
    recommendedDates: cheaperDates.slice(0, 3).map(d => d.date),
  };
}

/**
 * Find alternative dates around selected date
 */
export async function findAlternativeDates(
  input: SurchargeCalculationInput,
  daysRange: number = 7
): Promise<DateWithCost[]> {
  const baseDate = new Date(input.date);
  const alternatives: DateWithCost[] = [];
  
  // Check dates before and after
  for (let offset = -daysRange; offset <= daysRange; offset++) {
    if (offset === 0) continue; // Skip current date
    
    const altDate = new Date(baseDate);
    altDate.setDate(baseDate.getDate() + offset);
    const altDateStr = altDate.toISOString().split('T')[0];
    
    // Skip past dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (altDate < today) continue;
    
    // Calculate cost for this date
    const altInput = { ...input, date: altDateStr };
    const result = await calculateWithSurcharges(altInput);
    
    // Check if it's a holiday
    const holidayCheck = await isHoliday(altDateStr, input.country || 'PL');
    
    alternatives.push({
      date: altDateStr,
      dayOfWeek: getDayOfWeekName(altDate),
      isWeekend: isWeekendDate(altDate),
      isHoliday: holidayCheck.isHoliday,
      holidayName: holidayCheck.holiday?.name,
      surchargePercentage: result.totalPercentage,
      estimatedCost: result.finalPrice,
      recommended: result.totalSurcharges === 0, // Recommend dates with no surcharges
    });
  }
  
  // Sort by cost (cheapest first)
  alternatives.sort((a, b) => a.estimatedCost - b.estimatedCost);
  
  return alternatives;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function mapRuleTypeToSource(ruleType: string): SurchargeBreakdownItem['source'] {
  const mapping: Record<string, SurchargeBreakdownItem['source']> = {
    WEEKEND: 'weekend',
    NIGHT: 'night',
    RUSH: 'rush',
    EARLY_BIRD: 'early_bird',
    OVERTIME: 'custom',
    CUSTOM: 'custom',
  };
  return mapping[ruleType] || 'custom';
}

function getRuleColor(ruleType: string): string {
  const mapping: Record<string, string> = {
    WEEKEND: 'blue',
    NIGHT: 'purple',
    RUSH: 'red',
    EARLY_BIRD: 'green',
    OVERTIME: 'orange',
    CUSTOM: 'gray',
  };
  return mapping[ruleType] || 'gray';
}

function getRuleIcon(ruleType: string): string {
  const mapping: Record<string, string> = {
    WEEKEND: '📅',
    NIGHT: '🌙',
    RUSH: '⚡',
    EARLY_BIRD: '🐦',
    OVERTIME: '⏰',
    CUSTOM: '⭐',
  };
  return mapping[ruleType] || '⭐';
}

function isWeekendDate(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6; // Sunday or Saturday
}

function getDayOfWeekName(date: Date): string {
  const days = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];
  return days[date.getDay()];
}

function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

// ============================================================================
// QUICK CHECK FUNCTIONS
// ============================================================================

/**
 * Quick check if date has any surcharges (without full calculation)
 */
export async function hasAnySurcharges(
  date: string,
  isRush?: boolean,
  country?: string
): Promise<boolean> {
  // Check holiday
  const holidayCheck = await isHoliday(date, country || 'PL');
  if (holidayCheck.isHoliday) return true;
  
  // Check weekend
  const dateObj = new Date(date);
  if (isWeekendDate(dateObj)) return true;
  
  // Check rush
  if (isRush) return true;
  
  return false;
}

/**
 * Get surcharge badge color for UI
 */
export function getSurchargeSeverityColor(percentage: number): string {
  if (percentage === 0) return 'green';
  if (percentage < 30) return 'yellow';
  if (percentage < 75) return 'orange';
  return 'red';
}

/**
 * Get surcharge severity label
 */
export function getSurchargeSeverityLabel(percentage: number): { pl: string; en: string } {
  if (percentage === 0) return { pl: 'Bez dopłat', en: 'No surcharges' };
  if (percentage < 30) return { pl: 'Niewielka dopłata', en: 'Low surcharge' };
  if (percentage < 75) return { pl: 'Średnia dopłata', en: 'Medium surcharge' };
  return { pl: 'Wysoka dopłata', en: 'High surcharge' };
}
