/**
 * Tax calculation utilities
 * Used for VAT/tax breakdowns in pricing
 */

export const DEFAULT_TAX_RATE = 0.23; // 23% VAT for Poland

export type TaxBreakdown = {
  netAmount: number;      // Amount without tax
  taxAmount: number;      // Tax amount
  grossAmount: number;    // Total including tax
  taxRate: number;        // Tax rate used (e.g., 0.23 for 23%)
};

/**
 * Calculate tax from net amount
 * Example: 1000 PLN net + 23% VAT = 1230 PLN gross
 */
export function calculateTax(netAmount: number, taxRate: number = DEFAULT_TAX_RATE): TaxBreakdown {
  const taxAmount = netAmount * taxRate;
  const grossAmount = netAmount + taxAmount;
  
  return {
    netAmount,
    taxAmount,
    grossAmount,
    taxRate,
  };
}

/**
 * Extract tax from gross amount
 * Example: 1230 PLN gross with 23% VAT = 1000 PLN net + 230 PLN tax
 */
export function extractTax(grossAmount: number, taxRate: number = DEFAULT_TAX_RATE): TaxBreakdown {
  const netAmount = grossAmount / (1 + taxRate);
  const taxAmount = grossAmount - netAmount;
  
  return {
    netAmount,
    taxAmount,
    grossAmount,
    taxRate,
  };
}

/**
 * Format tax rate as percentage
 */
export function formatTaxRate(taxRate: number): string {
  return `${Math.round(taxRate * 100)}%`;
}
