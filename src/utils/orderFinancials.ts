import { Order } from '../App';

/**
 * Comprehensive financial calculations for an order
 * THIS IS THE SINGLE SOURCE OF TRUTH for all financial data
 */
export type OrderFinancials = {
  // Cost breakdown
  costTasks: number; // Sum of all task internal costs
  costTalents: number; // Calculated from talent assignments (rate × hours)
  costGear: number; // Equipment rental
  costLocations: number; // Location fees
  costOther: number; // Insurance, permits, misc
  
  // Totals
  totalInternalCost: number; // Sum of all above costs
  clientPrice: number; // Revenue from client
  
  // Margin
  grossMarginAmount: number; // clientPrice - totalInternalCost
  grossMarginPercent: number; // (grossMarginAmount / clientPrice) × 100
  
  // Additional metrics
  taskCount: number;
  totalHours: number;
};

/**
 * Compute all financial metrics for an order
 * Use this function everywhere - DO NOT calculate finances manually elsewhere
 */
export function computeOrderFinancials(order: Order): OrderFinancials {
  // 1. Task costs - sum of explicit internal costs set by admin
  const costTasks = (order.tasks || []).reduce((sum, task) => sum + (task.internalCost || 0), 0);
  
  // 2. Talent costs - calculated from assignments (rate × hours)
  // This is independent of task.internalCost and shows actual talent expenses
  const talentAssignments = (order.tasks || []).flatMap(task => 
    task.assignments.map(assignment => ({
      rate: assignment.talentRate,
      hours: task.durationEstimate,
      name: assignment.talentName,
      role: assignment.role,
    }))
  );
  
  // Convert daily rate to hourly and multiply by hours
  // Assuming talent.rate is daily rate (8h workday)
  const costTalents = talentAssignments.reduce((sum, assignment) => {
    const dailyRate = assignment.rate;
    const days = assignment.hours / 8;
    return sum + (dailyRate * days);
  }, 0);
  
  // 3. Gear costs - TODO: make this dynamic from order.gearItems when implemented
  // For now, use reasonable estimate based on package
  const costGear = estimateGearCost(order);
  
  // 4. Location costs - TODO: make this dynamic from order.locations when implemented
  // For now, use estimate based on location type
  const costLocations = estimateLocationCost(order);
  
  // 5. Other costs - overhead, insurance, permits, etc.
  // TODO: make this configurable per order
  const costOther = 310; // Standard overhead
  
  // Total internal cost - this is what it ACTUALLY costs us to produce
  const totalInternalCost = costTalents + costGear + costLocations + costOther;
  
  // Client price - what client pays
  const clientPrice = order.totalPrice || order.totalBudget || 0;
  
  // Margin calculations
  const grossMarginAmount = clientPrice - totalInternalCost;
  const grossMarginPercent = clientPrice > 0 ? (grossMarginAmount / clientPrice) * 100 : 0;
  
  // Additional metrics
  const taskCount = order.tasks?.length || 0;
  const totalHours = (order.tasks || []).reduce((sum, task) => sum + task.durationEstimate + task.buffer, 0);
  
  return {
    costTasks,
    costTalents,
    costGear,
    costLocations,
    costOther,
    totalInternalCost,
    clientPrice,
    grossMarginAmount,
    grossMarginPercent,
    taskCount,
    totalHours,
    talentAssignments, // Include for detailed breakdown
  } as any;
}

/**
 * Estimate gear costs based on order package
 * TODO: Replace with actual order.gearItems when implemented
 */
function estimateGearCost(order: Order): number {
  const packageType = order.packageName.toLowerCase();
  
  if (packageType.includes('mini')) {
    return 500; // Basic camera package
  } else if (packageType.includes('advanced')) {
    return 1500; // Full cinema setup
  } else {
    return 850; // Standard package
  }
}

/**
 * Estimate location costs based on location name/type
 * TODO: Replace with actual order.locations when implemented
 */
function estimateLocationCost(order: Order): number {
  const locationName = order.locationName.toLowerCase();
  
  if (locationName.includes('studio')) {
    return 640; // Studio rental
  } else if (locationName.includes('venue')) {
    return 400; // Venue fee
  } else {
    return 0; // Outdoor/free location
  }
}

/**
 * Get margin health status
 */
export function getMarginHealth(marginPercent: number): {
  status: 'excellent' | 'good' | 'warning' | 'critical';
  color: string;
  bgColor: string;
  borderColor: string;
  message: string;
} {
  if (marginPercent >= 30) {
    return {
      status: 'excellent',
      color: 'text-green-700',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-300',
      message: '✓ Excellent margin'
    };
  } else if (marginPercent >= 20) {
    return {
      status: 'good',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      message: '✓ Good margin'
    };
  } else if (marginPercent >= 10) {
    return {
      status: 'warning',
      color: 'text-yellow-700',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-300',
      message: '⚠️ Below target'
    };
  } else {
    return {
      status: 'critical',
      color: 'text-red-700',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-300',
      message: '⚠️ Critical - margin too low'
    };
  }
}