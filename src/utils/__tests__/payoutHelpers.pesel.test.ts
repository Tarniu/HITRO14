/**
 * Unit tests for PESEL validation
 * 
 * PESEL format: YYMMDDSSSC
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
 */

import { validatePESEL, parsePESELBirthDate } from '../payoutHelpers';

describe('validatePESEL', () => {
  describe('Valid PESEL numbers', () => {
    test('should accept valid PESEL for person born on 1990-05-15', () => {
      // 90051512345 - hypothetical valid PESEL for May 15, 1990
      // Let's calculate: 9*1 + 0*3 + 0*7 + 5*9 + 1*1 + 5*3 + 1*7 + 2*9 + 3*1 + 4*3
      // = 9 + 0 + 0 + 45 + 1 + 15 + 7 + 18 + 3 + 12 = 110
      // checksum = (10 - 110 % 10) % 10 = (10 - 0) % 10 = 0
      const result = validatePESEL('90051512340');
      expect(result.isValid).toBe(true);
    });

    test('should accept valid PESEL for person born on 2000-01-01 (21st century)', () => {
      // 00210100000 - January 1, 2000 (month = 01 + 20 = 21)
      // Checksum: 0*1 + 0*3 + 2*7 + 1*9 + 0*1 + 1*3 + 0*7 + 0*9 + 0*1 + 0*3
      // = 0 + 0 + 14 + 9 + 0 + 3 + 0 + 0 + 0 + 0 = 26
      // checksum = (10 - 26 % 10) % 10 = (10 - 6) % 10 = 4
      const result = validatePESEL('00210100004');
      expect(result.isValid).toBe(true);
    });

    test('should accept valid PESEL with spaces and hyphens', () => {
      const result = validatePESEL('900515 123-40');
      expect(result.isValid).toBe(true);
    });

    test('should accept valid PESEL with leading/trailing whitespace', () => {
      const result = validatePESEL('  90051512340  ');
      expect(result.isValid).toBe(true);
    });

    test('should accept valid PESEL for person born on 1985-12-31', () => {
      // 85123100000 - December 31, 1985
      // Checksum: 8*1 + 5*3 + 1*7 + 2*9 + 3*1 + 1*3 + 0*7 + 0*9 + 0*1 + 0*3
      // = 8 + 15 + 7 + 18 + 3 + 3 + 0 + 0 + 0 + 0 = 54
      // checksum = (10 - 54 % 10) % 10 = (10 - 4) % 10 = 6
      const result = validatePESEL('85123100006');
      expect(result.isValid).toBe(true);
    });

    test('should accept valid PESEL for person born on 2015-06-20 (21st century)', () => {
      // 15262000000 - June 20, 2015 (month = 06 + 20 = 26)
      // Checksum: 1*1 + 5*3 + 2*7 + 6*9 + 2*1 + 0*3 + 0*7 + 0*9 + 0*1 + 0*3
      // = 1 + 15 + 14 + 54 + 2 + 0 + 0 + 0 + 0 + 0 = 86
      // checksum = (10 - 86 % 10) % 10 = (10 - 6) % 10 = 4
      const result = validatePESEL('15262000004');
      expect(result.isValid).toBe(true);
    });
  });

  describe('Invalid PESEL numbers', () => {
    test('should reject empty PESEL', () => {
      const result = validatePESEL('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('PESEL is required');
    });

    test('should reject PESEL with less than 11 digits', () => {
      const result = validatePESEL('123456789');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('PESEL must be exactly 11 digits');
    });

    test('should reject PESEL with more than 11 digits', () => {
      const result = validatePESEL('123456789012');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('PESEL must be exactly 11 digits');
    });

    test('should reject PESEL with letters', () => {
      const result = validatePESEL('9005151234A');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('PESEL must be exactly 11 digits');
    });

    test('should reject PESEL with invalid checksum', () => {
      // Using 90051512340 but changing last digit
      const result = validatePESEL('90051512341');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Invalid PESEL checksum');
    });

    test('should reject PESEL with invalid month', () => {
      // Month 00 is invalid
      const result = validatePESEL('90001500000');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invalid month encoding in PESEL');
    });

    test('should reject PESEL with invalid day (00)', () => {
      const result = validatePESEL('90050000000');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invalid day in PESEL');
    });

    test('should reject PESEL with invalid day (32)', () => {
      const result = validatePESEL('90053200000');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invalid day in PESEL');
    });

    test('should reject PESEL with day 31 in February', () => {
      // February has max 29 days (leap year) or 28
      const result = validatePESEL('90023100000');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Invalid day for');
    });

    test('should reject PESEL with day 31 in April (30-day month)', () => {
      // April has 30 days
      const result = validatePESEL('90043100000');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Invalid day for');
    });

    test('should reject PESEL with invalid month encoding (13)', () => {
      // Month 13 is invalid for 1900s
      const result = validatePESEL('90131500000');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Invalid month encoding in PESEL');
    });
  });

  describe('Century encoding', () => {
    test('should correctly decode 1900s (month 01-12)', () => {
      // 90051512340 = May 15, 1990
      const date = parsePESELBirthDate('90051512340');
      expect(date).not.toBeNull();
      expect(date?.getFullYear()).toBe(1990);
      expect(date?.getMonth()).toBe(4); // May is month 4 (0-indexed)
      expect(date?.getDate()).toBe(15);
    });

    test('should correctly decode 2000s (month + 20)', () => {
      // 00210100004 = January 1, 2000 (month 21 = Jan + 20)
      const date = parsePESELBirthDate('00210100004');
      expect(date).not.toBeNull();
      expect(date?.getFullYear()).toBe(2000);
      expect(date?.getMonth()).toBe(0); // January
      expect(date?.getDate()).toBe(1);
    });

    test('should correctly decode 2000s December (month + 20)', () => {
      // 15322000003 = December 20, 2015 (month 32 = Dec + 20)
      const date = parsePESELBirthDate('15322000003');
      expect(date).not.toBeNull();
      expect(date?.getFullYear()).toBe(2015);
      expect(date?.getMonth()).toBe(11); // December (0-indexed)
      expect(date?.getDate()).toBe(20);
    });

    test('should correctly decode 1800s (month + 80)', () => {
      // 50851500000 = May 15, 1850 (month 85 = May + 80)
      // Calculate checksum: 5*1 + 0*3 + 8*7 + 5*9 + 1*1 + 5*3 + 0*7 + 0*9 + 0*1 + 0*3
      // = 5 + 0 + 56 + 45 + 1 + 15 + 0 + 0 + 0 + 0 = 122
      // checksum = (10 - 122 % 10) % 10 = (10 - 2) % 10 = 8
      const result = validatePESEL('50851500008');
      expect(result.isValid).toBe(true);
      
      const date = parsePESELBirthDate('50851500008');
      expect(date).not.toBeNull();
      expect(date?.getFullYear()).toBe(1850);
      expect(date?.getMonth()).toBe(4); // May
    });

    test('should correctly decode 2100s (month + 40)', () => {
      // 50451500000 = May 15, 2150 (month 45 = May + 40)
      // Calculate checksum: 5*1 + 0*3 + 4*7 + 5*9 + 1*1 + 5*3 + 0*7 + 0*9 + 0*1 + 0*3
      // = 5 + 0 + 28 + 45 + 1 + 15 + 0 + 0 + 0 + 0 = 94
      // checksum = (10 - 94 % 10) % 10 = (10 - 4) % 10 = 6
      const result = validatePESEL('50451500006');
      expect(result.isValid).toBe(true);
      
      const date = parsePESELBirthDate('50451500006');
      expect(date).not.toBeNull();
      expect(date?.getFullYear()).toBe(2150);
      expect(date?.getMonth()).toBe(4); // May
    });
  });

  describe('Checksum algorithm', () => {
    test('should calculate checksum correctly with weights [1,3,7,9,1,3,7,9,1,3]', () => {
      // Manual test: 00000000000 with calculated checksum
      // 0*1 + 0*3 + 0*7 + 0*9 + 0*1 + 0*3 + 0*7 + 0*9 + 0*1 + 0*3 = 0
      // checksum = (10 - 0) % 10 = 0
      // So PESEL would be 00000000000 but month 00 is invalid
      // Let's use 00010100000 (Jan 1, 1900)
      // 0*1 + 0*3 + 0*7 + 1*9 + 0*1 + 1*3 + 0*7 + 0*9 + 0*1 + 0*3 = 9 + 3 = 12
      // checksum = (10 - 12 % 10) % 10 = (10 - 2) % 10 = 8
      const result = validatePESEL('00010100008');
      expect(result.isValid).toBe(true);
    });

    test('should reject when checksum is off by 1', () => {
      // Using valid 00010100008 but changing to 00010100009
      const result = validatePESEL('00010100009');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('checksum');
    });

    test('should handle checksum = 0 correctly', () => {
      // When sum % 10 = 0, checksum should be 0 (not 10)
      // Find a PESEL where this happens
      // 90051512340: sum = 110, 110 % 10 = 0, checksum = (10 - 0) % 10 = 0
      const result = validatePESEL('90051512340');
      expect(result.isValid).toBe(true);
    });
  });

  describe('Edge cases', () => {
    test('should handle leap year correctly (Feb 29, 2000)', () => {
      // 00222900000 = Feb 29, 2000 (month 22 = Feb + 20)
      // 2000 is a leap year
      // Checksum: 0*1 + 0*3 + 2*7 + 2*9 + 2*1 + 9*3 + 0*7 + 0*9 + 0*1 + 0*3
      // = 0 + 0 + 14 + 18 + 2 + 27 + 0 + 0 + 0 + 0 = 61
      // checksum = (10 - 61 % 10) % 10 = (10 - 1) % 10 = 9
      const result = validatePESEL('00222900009');
      expect(result.isValid).toBe(true);
    });

    test('should reject Feb 29 in non-leap year (2001)', () => {
      // 01222900000 = Feb 29, 2001 (month 22 = Feb + 20)
      // 2001 is NOT a leap year
      const result = validatePESEL('01222900000');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Invalid day for');
    });

    test('should reject Feb 30 (always invalid)', () => {
      const result = validatePESEL('00223000000');
      expect(result.isValid).toBe(false);
    });

    test('should handle very old dates (1800s)', () => {
      // Person born in 1850 would be encoded with month + 80
      const result = validatePESEL('50851500008');
      expect(result.isValid).toBe(true);
    });

    test('should handle future dates (2100s)', () => {
      // Person born in 2150 would be encoded with month + 40
      const result = validatePESEL('50451500006');
      expect(result.isValid).toBe(true);
    });
  });
});

describe('parsePESELBirthDate', () => {
  test('should return null for invalid PESEL', () => {
    const date = parsePESELBirthDate('invalid');
    expect(date).toBeNull();
  });

  test('should correctly parse birth date from valid PESEL', () => {
    const date = parsePESELBirthDate('90051512340');
    expect(date).not.toBeNull();
    expect(date?.getFullYear()).toBe(1990);
    expect(date?.getMonth()).toBe(4); // May (0-indexed)
    expect(date?.getDate()).toBe(15);
  });

  test('should parse date with spaces', () => {
    const date = parsePESELBirthDate('900515 12340');
    expect(date).not.toBeNull();
    expect(date?.getFullYear()).toBe(1990);
  });
});
