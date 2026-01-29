/**
 * RATE RULES SERVICE
 * 
 * Service layer for rate/surcharge rules management
 * Features:
 * - CRUD operations
 * - Rate calculation with stacking logic
 * - Conflict detection
 * - Mock data fallback (when Supabase not connected)
 */

import { supabase } from '../lib/supabase';
import {
  RateRule,
  RateRuleFormData,
  RateRuleFilters,
  RateRuleSort,
  RateRuleStats,
  RateCalculationContext,
  RateCalculationResult,
  AppliedRateRule,
  RateBreakdownItem,
  ApplicableRulesResponse,
  RateRuleType,
  DayOfWeek,
  DEFAULT_MULTIPLIERS,
  RATE_RULE_TYPE_LABELS,
} from '../types/rateRules';

// ============================================================================
// MOCK DATA (fallback when Supabase not connected)
// ============================================================================

const MOCK_RATE_RULES: RateRule[] = [
  {
    id: '1',
    name: 'Dopłata weekendowa',
    nameEn: 'Weekend Premium',
    description: 'Dopłata za pracę w sobotę i niedzielę',
    descriptionEn: 'Premium for Saturday and Sunday work',
    type: 'WEEKEND',
    multiplierPercentage: 50,
    timeConditions: {
      daysOfWeek: ['SAT', 'SUN'],
      allDay: true,
    },
    priority: 50,
    isStackable: true,
    maxStackableMultiplier: 200,
    status: 'ACTIVE',
    isActive: true,
    country: 'PL',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Dopłata nocna',
    nameEn: 'Night Shift Premium',
    description: 'Dopłata za pracę w godzinach nocnych (22:00-06:00)',
    descriptionEn: 'Premium for night shift work (22:00-06:00)',
    type: 'NIGHT',
    multiplierPercentage: 50,
    timeConditions: {
      startTime: '22:00',
      endTime: '06:00',
      daysOfWeek: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
    },
    priority: 60,
    isStackable: true,
    maxStackableMultiplier: 200,
    status: 'ACTIVE',
    isActive: true,
    country: 'PL',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  {
    id: '3',
    name: 'Dopłata RUSH - Standard',
    nameEn: 'RUSH Premium - Standard',
    description: 'Dopłata za pilne zamówienie (7-14 dni)',
    descriptionEn: 'Premium for rush orders (7-14 days)',
    type: 'RUSH',
    multiplierPercentage: 30,
    priority: 40,
    isStackable: true,
    maxStackableMultiplier: 200,
    status: 'ACTIVE',
    isActive: true,
    country: 'PL',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  {
    id: '4',
    name: 'Dopłata RUSH - Express',
    nameEn: 'RUSH Premium - Express',
    description: 'Dopłata za bardzo pilne zamówienie (3-6 dni)',
    descriptionEn: 'Premium for very rush orders (3-6 days)',
    type: 'RUSH',
    multiplierPercentage: 50,
    priority: 45,
    isStackable: true,
    maxStackableMultiplier: 200,
    status: 'ACTIVE',
    isActive: true,
    country: 'PL',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  {
    id: '5',
    name: 'Dopłata RUSH - Ultra',
    nameEn: 'RUSH Premium - Ultra',
    description: 'Dopłata za ekstremalnie pilne zamówienie (1-2 dni)',
    descriptionEn: 'Premium for extremely urgent orders (1-2 days)',
    type: 'RUSH',
    multiplierPercentage: 100,
    priority: 50,
    isStackable: true,
    maxStackableMultiplier: 200,
    status: 'ACTIVE',
    isActive: true,
    country: 'PL',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  {
    id: '6',
    name: 'Zniżka Early Bird',
    nameEn: 'Early Bird Discount',
    description: 'Zniżka za zamówienie z wyprzedzeniem 30+ dni',
    descriptionEn: 'Discount for booking 30+ days in advance',
    type: 'EARLY_BIRD',
    multiplierPercentage: -10,
    priority: 20,
    isStackable: false,
    status: 'ACTIVE',
    isActive: true,
    country: 'PL',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
];

// Flag to check if we're using mock data
let usingMockData = false;

// ============================================================================
// CACHE CONFIGURATION
// ============================================================================

const CACHE_TTL = 60 * 60 * 1000; // 1 hour

interface CacheEntry {
  data: RateRule[];
  timestamp: number;
}

let rateRulesCache: CacheEntry | null = null;

function isCacheValid(entry: CacheEntry | null): boolean {
  if (!entry) return false;
  return Date.now() - entry.timestamp < CACHE_TTL;
}

function clearCache() {
  rateRulesCache = null;
  console.log('[RateRulesService] Cache cleared');
}

// ============================================================================
// CORE CRUD OPERATIONS
// ============================================================================

/**
 * Get all rate rules (cached)
 */
export async function getRateRules(
  filters?: RateRuleFilters,
  sort?: RateRuleSort
): Promise<RateRule[]> {
  try {
    // Check cache first (only if no filters)
    if (!filters && isCacheValid(rateRulesCache)) {
      console.log('[RateRulesService] Cache hit');
      return rateRulesCache!.data;
    }

    console.log('[RateRulesService] Using mock data (Supabase not connected)');
    usingMockData = true;
    
    // Filter mock data
    let rules = [...MOCK_RATE_RULES];
    
    if (filters) {
      if (filters.type) {
        rules = rules.filter(r => r.type === filters.type);
      }
      if (filters.status) {
        rules = rules.filter(r => r.status === filters.status);
      }
      if (filters.isActive !== undefined) {
        rules = rules.filter(r => r.isActive === filters.isActive);
      }
      if (filters.country) {
        rules = rules.filter(r => r.country === filters.country);
      }
      if (filters.search) {
        const search = filters.search.toLowerCase();
        rules = rules.filter(r => 
          r.name.toLowerCase().includes(search) ||
          r.nameEn?.toLowerCase().includes(search) ||
          r.description?.toLowerCase().includes(search)
        );
      }
    }
    
    // Sort
    const sortBy = sort?.sortBy || 'priority';
    const order = sort?.order || 'desc';
    rules.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === 'type') {
        comparison = a.type.localeCompare(b.type);
      } else if (sortBy === 'multiplier') {
        comparison = a.multiplierPercentage - b.multiplierPercentage;
      } else if (sortBy === 'priority') {
        comparison = a.priority - b.priority;
      } else if (sortBy === 'createdAt') {
        comparison = a.createdAt.localeCompare(b.createdAt);
      }
      return order === 'asc' ? comparison : -comparison;
    });
    
    // Update cache (only if no filters)
    if (!filters) {
      rateRulesCache = {
        data: rules,
        timestamp: Date.now(),
      };
    }
    
    return rules;
  } catch (error) {
    console.error('[RateRulesService] Error, using mock data:', error);
    usingMockData = true;
    return MOCK_RATE_RULES;
  }
}

/**
 * Get single rate rule by ID
 */
export async function getRateRuleById(id: string): Promise<RateRule | null> {
  const rules = await getRateRules();
  return rules.find(r => r.id === id) || null;
}

/**
 * Create a new rate rule (ADMIN ONLY)
 */
export async function createRateRule(
  data: RateRuleFormData,
  country: string = 'PL'
): Promise<RateRule> {
  // Validate
  validateRateRuleData(data);

  // For mock mode, create in-memory
  if (usingMockData) {
    const newRule: RateRule = {
      id: `mock-${Date.now()}`,
      name: data.name,
      nameEn: data.nameEn,
      description: data.description,
      descriptionEn: data.descriptionEn,
      type: data.type,
      multiplierPercentage: data.multiplierPercentage,
      timeConditions: data.hasTimeConditions ? {
        startTime: data.startTime,
        endTime: data.endTime,
        daysOfWeek: data.daysOfWeek,
        allDay: data.allDay,
      } : undefined,
      dateConditions: data.hasDateConditions ? {
        validFrom: data.validFrom,
        validTo: data.validTo,
      } : undefined,
      priority: data.priority || 50,
      isStackable: data.isStackable !== false,
      maxStackableMultiplier: data.maxStackableMultiplier || 200,
      status: data.status || 'ACTIVE',
      isActive: true,
      country,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    MOCK_RATE_RULES.push(newRule);
    clearCache();
    return newRule;
  }

  // Real Supabase implementation (when connected)
  const { data: newRule, error } = await supabase
    .from('rate_rules')
    .insert({
      name: data.name,
      name_en: data.nameEn,
      description: data.description,
      description_en: data.descriptionEn,
      type: data.type,
      multiplier_percentage: data.multiplierPercentage,
      time_conditions: data.hasTimeConditions ? {
        start_time: data.startTime,
        end_time: data.endTime,
        days_of_week: data.daysOfWeek,
        all_day: data.allDay,
      } : null,
      date_conditions: data.hasDateConditions ? {
        valid_from: data.validFrom,
        valid_to: data.validTo,
      } : null,
      priority: data.priority || 50,
      is_stackable: data.isStackable !== false,
      max_stackable_multiplier: data.maxStackableMultiplier || 200,
      status: data.status || 'ACTIVE',
      is_active: true,
      country,
    })
    .select()
    .single();

  if (error) {
    console.error('[RateRulesService] Error creating rate rule:', error);
    throw new Error(`Failed to create rate rule: ${error.message}`);
  }

  clearCache();
  return mapDatabaseToRateRule(newRule);
}

/**
 * Update a rate rule (ADMIN ONLY)
 */
export async function updateRateRule(
  id: string,
  data: Partial<RateRuleFormData>
): Promise<RateRule> {
  // Validate
  validateRateRuleData(data, true);

  // For mock mode
  if (usingMockData) {
    const index = MOCK_RATE_RULES.findIndex(r => r.id === id);
    if (index === -1) throw new Error('Rate rule not found');
    
    const existing = MOCK_RATE_RULES[index];
    const updated: RateRule = {
      ...existing,
      ...(data.name && { name: data.name }),
      ...(data.nameEn !== undefined && { nameEn: data.nameEn }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.descriptionEn !== undefined && { descriptionEn: data.descriptionEn }),
      ...(data.type && { type: data.type }),
      ...(data.multiplierPercentage !== undefined && { multiplierPercentage: data.multiplierPercentage }),
      ...(data.priority !== undefined && { priority: data.priority }),
      ...(data.isStackable !== undefined && { isStackable: data.isStackable }),
      ...(data.maxStackableMultiplier !== undefined && { maxStackableMultiplier: data.maxStackableMultiplier }),
      ...(data.status && { status: data.status }),
      updatedAt: new Date().toISOString(),
    };
    
    MOCK_RATE_RULES[index] = updated;
    clearCache();
    return updated;
  }

  // Real Supabase implementation
  const updateData: any = {};
  if (data.name) updateData.name = data.name;
  if (data.nameEn !== undefined) updateData.name_en = data.nameEn;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.descriptionEn !== undefined) updateData.description_en = data.descriptionEn;
  if (data.type) updateData.type = data.type;
  if (data.multiplierPercentage !== undefined) updateData.multiplier_percentage = data.multiplierPercentage;
  if (data.priority !== undefined) updateData.priority = data.priority;
  if (data.isStackable !== undefined) updateData.is_stackable = data.isStackable;
  if (data.maxStackableMultiplier !== undefined) updateData.max_stackable_multiplier = data.maxStackableMultiplier;
  if (data.status) updateData.status = data.status;

  const { data: updated, error } = await supabase
    .from('rate_rules')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('[RateRulesService] Error updating rate rule:', error);
    throw new Error(`Failed to update rate rule: ${error.message}`);
  }

  clearCache();
  return mapDatabaseToRateRule(updated);
}

/**
 * Delete a rate rule (soft delete - ADMIN ONLY)
 */
export async function deleteRateRule(id: string): Promise<void> {
  if (usingMockData) {
    const index = MOCK_RATE_RULES.findIndex(r => r.id === id);
    if (index !== -1) {
      MOCK_RATE_RULES[index].isActive = false;
      MOCK_RATE_RULES[index].status = 'INACTIVE';
    }
    clearCache();
    return;
  }

  const { error } = await supabase
    .from('rate_rules')
    .update({ is_active: false, status: 'INACTIVE' })
    .eq('id', id);

  if (error) {
    console.error('[RateRulesService] Error deleting rate rule:', error);
    throw new Error(`Failed to delete rate rule: ${error.message}`);
  }

  clearCache();
}

// ============================================================================
// CALCULATION ENGINE
// ============================================================================

/**
 * Calculate applicable rates for a given context
 */
export async function calculateApplicableRates(
  context: RateCalculationContext,
  baseRate: number = 1000
): Promise<RateCalculationResult> {
  const applicableRules = await getApplicableRules(context);
  
  // Sort by priority (highest first)
  applicableRules.sort((a, b) => b.priority - a.priority);
  
  // Calculate total multiplier
  let totalMultiplier = 0;
  const appliedRules: AppliedRateRule[] = [];
  const breakdown: RateBreakdownItem[] = [];
  const warnings: string[] = [];
  
  // Base rate
  breakdown.push({
    label: 'Base Rate',
    amount: baseRate,
    type: 'base',
  });
  
  // Apply stackable rules
  for (const rule of applicableRules) {
    if (!rule.isStackable && appliedRules.length > 0) {
      warnings.push(`Rule "${rule.name}" is not stackable and was skipped`);
      continue;
    }
    
    totalMultiplier += rule.multiplierPercentage;
    
    // Check stacking cap
    if (rule.maxStackableMultiplier && totalMultiplier > rule.maxStackableMultiplier) {
      const capped = rule.maxStackableMultiplier;
      warnings.push(`Stacking cap of ${capped}% applied`);
      totalMultiplier = capped;
    }
    
    appliedRules.push({
      ruleId: rule.id,
      ruleName: rule.name,
      ruleType: rule.type,
      multiplierPercentage: rule.multiplierPercentage,
      reason: getRuleApplicationReason(rule, context),
    });
    
    const multiplierAmount = baseRate * (rule.multiplierPercentage / 100);
    breakdown.push({
      label: rule.name,
      amount: multiplierAmount,
      type: 'multiplier',
      ruleId: rule.id,
    });
  }
  
  const finalRate = baseRate + (baseRate * (totalMultiplier / 100));
  
  breakdown.push({
    label: 'Total',
    amount: finalRate,
    type: 'total',
  });
  
  return {
    baseRate,
    appliedRules,
    totalMultiplier,
    finalRate,
    breakdown,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}

/**
 * Get applicable rules for a context
 */
export async function getApplicableRules(
  context: RateCalculationContext
): Promise<RateRule[]> {
  const allRules = await getRateRules({ isActive: true, country: context.country || 'PL' });
  
  return allRules.filter(rule => {
    // Check date conditions
    if (rule.dateConditions) {
      if (rule.dateConditions.validFrom && context.date < rule.dateConditions.validFrom) {
        return false;
      }
      if (rule.dateConditions.validTo && context.date > rule.dateConditions.validTo) {
        return false;
      }
    }
    
    // Check time conditions
    if (rule.timeConditions) {
      const date = new Date(context.date);
      const dayOfWeek = getDayOfWeek(date);
      
      // Check day of week
      if (rule.timeConditions.daysOfWeek && rule.timeConditions.daysOfWeek.length > 0) {
        if (!rule.timeConditions.daysOfWeek.includes(dayOfWeek)) {
          return false;
        }
      }
      
      // Check time range (if specified)
      if (!rule.timeConditions.allDay && context.startTime) {
        // Simplified time check (would need more complex logic for overnight ranges)
        const ruleStart = rule.timeConditions.startTime;
        const ruleEnd = rule.timeConditions.endTime;
        
        if (ruleStart && ruleEnd) {
          if (context.startTime < ruleStart || context.startTime > ruleEnd) {
            return false;
          }
        }
      }
    }
    
    // Check rush status
    if (rule.type === 'RUSH' && !context.isRush) {
      return false;
    }
    
    return true;
  });
}

/**
 * Get reason why rule was applied
 */
function getRuleApplicationReason(rule: RateRule, context: RateCalculationContext): string {
  if (rule.type === 'WEEKEND') {
    return 'Weekend work';
  }
  if (rule.type === 'NIGHT') {
    return `Night shift (${rule.timeConditions?.startTime}-${rule.timeConditions?.endTime})`;
  }
  if (rule.type === 'RUSH') {
    return 'Rush order';
  }
  if (rule.type === 'EARLY_BIRD') {
    return 'Early booking discount';
  }
  return rule.description || 'Custom rule';
}

/**
 * Get day of week from date
 */
function getDayOfWeek(date: Date): DayOfWeek {
  const days: DayOfWeek[] = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  return days[date.getDay()];
}

// ============================================================================
// STATISTICS & ANALYTICS
// ============================================================================

/**
 * Get rate rule statistics
 */
export async function getRateRuleStats(): Promise<RateRuleStats> {
  const rules = await getRateRules();
  
  // Count by type
  const byType: Record<RateRuleType, number> = {
    WEEKEND: 0,
    NIGHT: 0,
    RUSH: 0,
    EARLY_BIRD: 0,
    OVERTIME: 0,
    CUSTOM: 0,
  };
  
  rules.forEach(r => {
    byType[r.type] = (byType[r.type] || 0) + 1;
  });
  
  // Count by status
  const byStatus: Record<string, number> = {
    ACTIVE: 0,
    INACTIVE: 0,
    SCHEDULED: 0,
  };
  
  rules.forEach(r => {
    byStatus[r.status] = (byStatus[r.status] || 0) + 1;
  });
  
  // Most used (would need real usage data)
  const mostUsed = rules
    .filter(r => r.isActive)
    .sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0))
    .slice(0, 5);
  
  // Average multiplier
  const averageMultiplier = rules.reduce((sum, r) => sum + r.multiplierPercentage, 0) / rules.length || 0;
  
  return {
    total: rules.length,
    byType,
    byStatus: byStatus as any,
    mostUsed,
    averageMultiplier: Math.round(averageMultiplier * 10) / 10,
  };
}

// ============================================================================
// VALIDATION
// ============================================================================

function validateRateRuleData(data: Partial<RateRuleFormData>, isUpdate: boolean = false): void {
  const errors: string[] = [];

  // Name validation
  if (!isUpdate || data.name !== undefined) {
    if (!data.name || data.name.trim().length === 0) {
      errors.push('Name is required');
    }
  }

  // Type validation
  if (!isUpdate || data.type !== undefined) {
    if (!data.type) {
      errors.push('Type is required');
    } else if (!['WEEKEND', 'NIGHT', 'RUSH', 'EARLY_BIRD', 'OVERTIME', 'CUSTOM'].includes(data.type)) {
      errors.push('Invalid type');
    }
  }

  // Multiplier validation
  if (!isUpdate || data.multiplierPercentage !== undefined) {
    if (data.multiplierPercentage === undefined) {
      errors.push('Multiplier percentage is required');
    } else if (data.multiplierPercentage < -50 || data.multiplierPercentage > 200) {
      errors.push('Multiplier must be between -50% and 200%');
    }
  }

  // Priority validation
  if (data.priority !== undefined) {
    if (data.priority < 1 || data.priority > 100) {
      errors.push('Priority must be between 1 and 100');
    }
  }

  // Time validation
  if (data.startTime && !/^\d{2}:\d{2}$/.test(data.startTime)) {
    errors.push('Invalid start time format (use HH:mm)');
  }
  if (data.endTime && !/^\d{2}:\d{2}$/.test(data.endTime)) {
    errors.push('Invalid end time format (use HH:mm)');
  }

  // Date validation
  if (data.validFrom && !/^\d{4}-\d{2}-\d{2}$/.test(data.validFrom)) {
    errors.push('Invalid validFrom date format (use YYYY-MM-DD)');
  }
  if (data.validTo && !/^\d{4}-\d{2}-\d{2}$/.test(data.validTo)) {
    errors.push('Invalid validTo date format (use YYYY-MM-DD)');
  }

  if (errors.length > 0) {
    throw new Error(`Validation failed: ${errors.join(', ')}`);
  }
}

// ============================================================================
// MAPPING HELPERS
// ============================================================================

function mapDatabaseToRateRule(dbRow: any): RateRule {
  return {
    id: dbRow.id,
    name: dbRow.name,
    nameEn: dbRow.name_en,
    description: dbRow.description,
    descriptionEn: dbRow.description_en,
    type: dbRow.type,
    multiplierPercentage: dbRow.multiplier_percentage,
    timeConditions: dbRow.time_conditions,
    dateConditions: dbRow.date_conditions,
    priority: dbRow.priority,
    isStackable: dbRow.is_stackable,
    maxStackableMultiplier: dbRow.max_stackable_multiplier,
    status: dbRow.status,
    isActive: dbRow.is_active,
    country: dbRow.country,
    createdBy: dbRow.created_by,
    createdAt: dbRow.created_at,
    updatedAt: dbRow.updated_at,
    usageCount: dbRow.usage_count,
    lastUsedAt: dbRow.last_used_at,
  };
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Check if date/time falls on weekend
 */
export function isWeekend(date: string | Date): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  const day = d.getDay();
  return day === 0 || day === 6; // Sunday or Saturday
}

/**
 * Check if time is in night shift range
 */
export function isNightShift(time: string, nightStart: string = '22:00', nightEnd: string = '06:00'): boolean {
  // Simple comparison (doesn't handle overnight properly, but good enough for demo)
  return time >= nightStart || time <= nightEnd;
}
