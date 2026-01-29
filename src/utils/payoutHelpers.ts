/**
 * HITRO v1.0.0 "Concierge" — Payout & Legal Helpers
 * NIP/IBAN validation, soft-gate logic, payout readiness checks
 */

import { OnboardingData } from '../components/onboarding/TalentOnboardingWizard';

export type SettlementType = 'b2b' | 'uod' | 'other';
export type PayoutMethod = 'bank_transfer' | 'wise' | 'paypal' | 'stripe';

/**
 * Validate Polish NIP (Tax ID)
 * Format: 10 digits with checksum validation
 */
export function validateNIP(nip: string): { isValid: boolean; error?: string } {
  if (!nip) {
    return { isValid: false, error: 'NIP is required' };
  }

  // Remove spaces and hyphens
  const cleaned = nip.replace(/[\s-]/g, '');

  // Check if it's 10 digits
  if (!/^\d{10}$/.test(cleaned)) {
    return { isValid: false, error: 'NIP must be 10 digits' };
  }

  // Checksum validation (weighted sum algorithm)
  const weights = [6, 5, 7, 2, 3, 4, 5, 6, 7];
  let sum = 0;

  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleaned[i]) * weights[i];
  }

  const checksum = sum % 11;
  const lastDigit = parseInt(cleaned[9]);

  if (checksum !== lastDigit) {
    return { isValid: false, error: 'Invalid NIP checksum' };
  }

  return { isValid: true };
}

/**
 * Format NIP for display (XXX-XXX-XX-XX)
 */
export function formatNIP(nip: string): string {
  const cleaned = nip.replace(/[\s-]/g, '');
  if (cleaned.length !== 10) return nip;

  return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6, 8)}-${cleaned.slice(8, 10)}`;
}

/**
 * Validate Polish PESEL (Personal ID)
 * Format: 11 digits with checksum validation
 */
/**
 * Validate PESEL (Polish national identification number)
 * 
 * PESEL format: YYMMDDSSSC where:
 * - YY: last 2 digits of birth year
 * - MM: birth month (encoded by century)
 * - DD: birth day
 * - SSS: serial number
 * - C: checksum digit
 * 
 * Month encoding by century:
 * - 1800-1899: month + 80
 * - 1900-1999: month (01-12)
 * - 2000-2099: month + 20
 * - 2100-2199: month + 40
 * - 2200-2299: month + 60
 * 
 * Checksum algorithm: weights [1,3,7,9,1,3,7,9,1,3]
 * 
 * @param pesel - PESEL number to validate
 * @returns Validation result with error message if invalid
 */
export function validatePESEL(pesel: string): { isValid: boolean; error?: string } {
  if (!pesel) {
    return { isValid: false, error: 'PESEL is required' };
  }

  // Remove spaces, hyphens, and trim
  const cleaned = pesel.trim().replace(/[\s-]/g, '');

  // Check if it's exactly 11 digits
  if (!/^\d{11}$/.test(cleaned)) {
    return { isValid: false, error: 'PESEL must be exactly 11 digits' };
  }

  // Extract components
  const year2digit = parseInt(cleaned.substring(0, 2));
  const monthEncoded = parseInt(cleaned.substring(2, 4));
  const day = parseInt(cleaned.substring(4, 6));

  // Decode century and month
  let year: number;
  let month: number;

  if (monthEncoded >= 1 && monthEncoded <= 12) {
    // 1900-1999
    year = 1900 + year2digit;
    month = monthEncoded;
  } else if (monthEncoded >= 21 && monthEncoded <= 32) {
    // 2000-2099
    year = 2000 + year2digit;
    month = monthEncoded - 20;
  } else if (monthEncoded >= 41 && monthEncoded <= 52) {
    // 2100-2199
    year = 2100 + year2digit;
    month = monthEncoded - 40;
  } else if (monthEncoded >= 61 && monthEncoded <= 72) {
    // 2200-2299
    year = 2200 + year2digit;
    month = monthEncoded - 60;
  } else if (monthEncoded >= 81 && monthEncoded <= 92) {
    // 1800-1899
    year = 1800 + year2digit;
    month = monthEncoded - 80;
  } else {
    return { isValid: false, error: 'Invalid month encoding in PESEL' };
  }

  // Validate month
  if (month < 1 || month > 12) {
    return { isValid: false, error: 'Invalid month in PESEL' };
  }

  // Validate day
  if (day < 1 || day > 31) {
    return { isValid: false, error: 'Invalid day in PESEL' };
  }

  // Validate day for specific month
  // Note: Date() expects 0-indexed month, but we have 1-indexed month
  // Using Date(year, month, 0) gets the last day of the previous month
  // So we use Date(year, month, 0) which gives us the last day of our target month
  const daysInMonth = new Date(year, month, 0).getDate();
  if (day > daysInMonth) {
    return { isValid: false, error: `Invalid day for ${month}/${year} (max ${daysInMonth} days)` };
  }

  // Checksum validation (weighted sum algorithm)
  // Weights: 1, 3, 7, 9, 1, 3, 7, 9, 1, 3 (for first 10 digits)
  const weights = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];
  let sum = 0;

  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleaned[i]) * weights[i];
  }

  // Calculate checksum: (10 - (sum mod 10)) mod 10
  const calculatedChecksum = (10 - (sum % 10)) % 10;
  const providedChecksum = parseInt(cleaned[10]);

  if (calculatedChecksum !== providedChecksum) {
    return { 
      isValid: false, 
      error: `Invalid PESEL checksum (expected ${calculatedChecksum}, got ${providedChecksum})` 
    };
  }

  return { isValid: true };
}

/**
 * Parse PESEL to extract birth date
 * Returns null if PESEL is invalid
 */
export function parsePESELBirthDate(pesel: string): Date | null {
  const validation = validatePESEL(pesel);
  if (!validation.isValid) return null;

  const cleaned = pesel.trim().replace(/[\s-]/g, '');
  const year2digit = parseInt(cleaned.substring(0, 2));
  const monthEncoded = parseInt(cleaned.substring(2, 4));
  const day = parseInt(cleaned.substring(4, 6));

  let year: number;
  let month: number;

  if (monthEncoded >= 1 && monthEncoded <= 12) {
    year = 1900 + year2digit;
    month = monthEncoded;
  } else if (monthEncoded >= 21 && monthEncoded <= 32) {
    year = 2000 + year2digit;
    month = monthEncoded - 20;
  } else if (monthEncoded >= 41 && monthEncoded <= 52) {
    year = 2100 + year2digit;
    month = monthEncoded - 40;
  } else if (monthEncoded >= 61 && monthEncoded <= 72) {
    year = 2200 + year2digit;
    month = monthEncoded - 60;
  } else if (monthEncoded >= 81 && monthEncoded <= 92) {
    year = 1800 + year2digit;
    month = monthEncoded - 80;
  } else {
    return null;
  }

  return new Date(year, month - 1, day);
}

/**
 * Validate IBAN (International Bank Account Number)
 * Supports PL IBAN (28 characters: PL + 26 digits)
 */
export function validateIBAN(iban: string): { isValid: boolean; error?: string } {
  if (!iban) {
    return { isValid: false, error: 'IBAN is required' };
  }

  // Remove spaces
  const cleaned = iban.replace(/\s/g, '').toUpperCase();

  // Check PL IBAN format (PL + 26 digits)
  if (!cleaned.startsWith('PL')) {
    return { isValid: false, error: 'Only Polish IBANs are supported (PL)' };
  }

  if (cleaned.length !== 28) {
    return { isValid: false, error: 'Polish IBAN must be 28 characters (PL + 26 digits)' };
  }

  if (!/^PL\d{26}$/.test(cleaned)) {
    return { isValid: false, error: 'Invalid IBAN format' };
  }

  // IBAN checksum validation (mod-97 algorithm)
  // Move first 4 chars to end
  const rearranged = cleaned.slice(4) + cleaned.slice(0, 4);

  // Convert letters to numbers (A=10, B=11, ..., Z=35)
  let numericString = '';
  for (const char of rearranged) {
    if (/[A-Z]/.test(char)) {
      numericString += (char.charCodeAt(0) - 55).toString();
    } else {
      numericString += char;
    }
  }

  // Calculate mod 97
  let remainder = BigInt(numericString) % BigInt(97);

  if (remainder !== BigInt(1)) {
    return { isValid: false, error: 'Invalid IBAN checksum' };
  }

  return { isValid: true };
}

/**
 * Format IBAN for display (PL XX XXXX XXXX XXXX XXXX XXXX XXXX)
 */
export function formatIBAN(iban: string): string {
  const cleaned = iban.replace(/\s/g, '').toUpperCase();
  if (!cleaned.startsWith('PL') || cleaned.length !== 28) return iban;

  // PL XX XXXX XXXX XXXX XXXX XXXX XXXX
  return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(4, 8)} ${cleaned.slice(8, 12)} ${cleaned.slice(12, 16)} ${cleaned.slice(16, 20)} ${cleaned.slice(20, 24)} ${cleaned.slice(24, 28)}`;
}

/**
 * Check if payout setup is complete and ready
 */
export function isPayoutReady(payoutSetup?: OnboardingData['payoutSetup']): boolean {
  if (!payoutSetup) return false;

  const { settlementType, payoutMethod, iban } = payoutSetup;

  // Must have settlement type
  if (!settlementType) return false;

  // Must have payout method
  if (!payoutMethod) return false;

  // Must have IBAN for bank transfer
  if (payoutMethod === 'bank_transfer' && !iban) return false;

  // Validate IBAN if present
  if (iban) {
    const validation = validateIBAN(iban);
    if (!validation.isValid) return false;
  }

  // Check settlement-specific fields
  if (settlementType === 'b2b') {
    const { companyName, nip, companyAddress } = payoutSetup;
    if (!companyName || !nip || !companyAddress) return false;

    // Validate NIP
    const nipValidation = validateNIP(nip);
    if (!nipValidation.isValid) return false;
  }

  if (settlementType === 'uod') {
    const { fullLegalName, personalAddress } = payoutSetup;
    if (!fullLegalName || !personalAddress) return false;

    // PESEL is optional for UoD (some people don't have it)
  }

  return true;
}

/**
 * Get missing payout fields (for checklist)
 */
export function getMissingPayoutFields(
  payoutSetup?: OnboardingData['payoutSetup'],
  language: 'pl' | 'en' = 'pl'
): string[] {
  const missing: string[] = [];

  if (!payoutSetup) {
    missing.push(language === 'pl' ? 'Typ rozliczenia' : 'Settlement type');
    missing.push(language === 'pl' ? 'Metoda wypłaty' : 'Payout method');
    missing.push(language === 'pl' ? 'Dane do faktury/umowy' : 'Invoice/contract data');
    return missing;
  }

  const { settlementType, payoutMethod, iban } = payoutSetup;

  if (!settlementType) {
    missing.push(language === 'pl' ? 'Typ rozliczenia' : 'Settlement type');
  }

  if (!payoutMethod) {
    missing.push(language === 'pl' ? 'Metoda wypłaty' : 'Payout method');
  }

  if (settlementType === 'b2b') {
    if (!payoutSetup.companyName) missing.push(language === 'pl' ? 'Nazwa firmy' : 'Company name');
    if (!payoutSetup.nip) missing.push('NIP');
    if (!payoutSetup.companyAddress) missing.push(language === 'pl' ? 'Adres firmy' : 'Company address');
  }

  if (settlementType === 'uod') {
    if (!payoutSetup.fullLegalName) missing.push(language === 'pl' ? 'Imię i nazwisko' : 'Full legal name');
    if (!payoutSetup.personalAddress) missing.push(language === 'pl' ? 'Adres' : 'Address');
  }

  if (payoutMethod === 'bank_transfer' && !iban) {
    missing.push('IBAN');
  }

  return missing;
}

/**
 * Check if legal consents are complete
 */
export function areLegalConsentsComplete(legalConsents?: OnboardingData['legalConsents']): boolean {
  if (!legalConsents) return false;

  return !!(
    legalConsents.talentTermsAgreed &&
    legalConsents.privacyPolicyAgreed &&
    legalConsents.payoutTermsAgreed &&
    legalConsents.licensingAcknowledged
  );
}

/**
 * Get XP reward for completing payout setup
 */
export function getPayoutSetupXP(payoutSetup?: OnboardingData['payoutSetup']): number {
  if (!isPayoutReady(payoutSetup)) {
    return 0; // No XP if not complete
  }

  return 10; // +10 XP for payout ready
}

/**
 * Legal documents metadata
 */
export const LEGAL_DOCUMENTS = {
  talentTerms: {
    titlePL: 'Talent Terms & Conditions',
    titleEN: 'Talent Terms & Conditions',
    summaryPL: [
      'Zasady współpracy i wynagrodzenia',
      'Polityka anulacji i zmian',
      'Odpowiedzialność i ubezpieczenia',
    ],
    summaryEN: [
      'Collaboration and payment rules',
      'Cancellation and changes policy',
      'Liability and insurance',
    ],
    url: '/legal/talent-terms',
  },
  privacyPolicy: {
    titlePL: 'Privacy Policy',
    titleEN: 'Privacy Policy',
    summaryPL: [
      'Jak przetwarzamy Twoje dane osobowe',
      'Twoje prawa (RODO)',
      'Bezpieczeństwo danych',
    ],
    summaryEN: [
      'How we process your personal data',
      'Your rights (GDPR)',
      'Data security',
    ],
    url: '/legal/privacy',
  },
  payoutTerms: {
    titlePL: 'Payout Terms',
    titleEN: 'Payout Terms',
    summaryPL: [
      'Terminy wypłat (net 7/14/30)',
      'Metody wypłaty i waluty',
      'Opłaty i prowizje',
    ],
    summaryEN: [
      'Payout terms (net 7/14/30)',
      'Payout methods and currencies',
      'Fees and commissions',
    ],
    url: '/legal/payout-terms',
  },
  nda: {
    titlePL: 'NDA (Umowa o poufności)',
    titleEN: 'NDA (Non-Disclosure Agreement)',
    summaryPL: [
      'Ochrona informacji poufnych klienta',
      'Zakaz ujawniania detali projektu',
      'Sankcje za naruszenie',
    ],
    summaryEN: [
      'Client confidential information protection',
      'Project details non-disclosure',
      'Breach penalties',
    ],
    url: '/legal/nda',
  },
  licensing: {
    titlePL: 'Licensing & Usage Rights',
    titleEN: 'Licensing & Usage Rights',
    summaryPL: [
      'Wynagrodzenie i licencje zgodnie z zakresem użycia (pola eksploatacji)',
      'Klient kupuje określone prawa do materiału (np. social media, TV, worldwide)',
      'Szczegóły licencji mogą się różnić per projekt',
    ],
    summaryEN: [
      'Compensation and licenses according to usage scope (exploitation fields)',
      'Client purchases specific rights to material (e.g., social media, TV, worldwide)',
      'License details may vary per project',
    ],
    url: '/legal/licensing',
  },
};

/**
 * Get settlement type label
 */
export function getSettlementTypeLabel(type: SettlementType, language: 'pl' | 'en'): string {
  const labels = {
    b2b: { pl: 'B2B (Faktura)', en: 'B2B (Invoice)' },
    uod: { pl: 'UoD (Umowa o dzieło)', en: 'Contract for Specific Work' },
    other: { pl: 'Inne', en: 'Other' },
  };

  return labels[type][language];
}

/**
 * Get payout method label
 */
export function getPayoutMethodLabel(method: PayoutMethod, language: 'pl' | 'en'): string {
  const labels = {
    bank_transfer: { pl: 'Przelew bankowy', en: 'Bank transfer' },
    wise: 'Wise',
    paypal: 'PayPal',
    stripe: 'Stripe',
  };

  const label = labels[method];
  return typeof label === 'string' ? label : label[language];
}

/**
 * Validate payout setup and return detailed results
 */
export function validatePayoutSetup(payoutSetup?: OnboardingData['payoutSetup']): {
  isValid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!payoutSetup) {
    warnings.push('Payout setup not started');
    return { isValid: false, errors, warnings };
  }

  const { settlementType, payoutMethod, iban, nip, pesel } = payoutSetup;

  // Settlement type validation
  if (!settlementType) {
    errors.push('Settlement type is required');
  }

  // Payout method validation
  if (!payoutMethod) {
    errors.push('Payout method is required');
  }

  // IBAN validation for bank transfer
  if (payoutMethod === 'bank_transfer') {
    if (!iban) {
      errors.push('IBAN is required for bank transfer');
    } else {
      const ibanValidation = validateIBAN(iban);
      if (!ibanValidation.isValid) {
        errors.push(ibanValidation.error || 'Invalid IBAN');
      }
    }
  }

  // B2B validation
  if (settlementType === 'b2b') {
    if (!payoutSetup.companyName) errors.push('Company name is required');
    if (!nip) {
      errors.push('NIP is required for B2B');
    } else {
      const nipValidation = validateNIP(nip);
      if (!nipValidation.isValid) {
        errors.push(nipValidation.error || 'Invalid NIP');
      }
    }
    if (!payoutSetup.companyAddress) errors.push('Company address is required');
  }

  // UoD validation
  if (settlementType === 'uod') {
    if (!payoutSetup.fullLegalName) errors.push('Full legal name is required');
    if (!payoutSetup.personalAddress) errors.push('Personal address is required');
    
    // PESEL is optional but validate if provided
    if (pesel) {
      const peselValidation = validatePESEL(pesel);
      if (!peselValidation.isValid) {
        warnings.push(peselValidation.error || 'Invalid PESEL');
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
