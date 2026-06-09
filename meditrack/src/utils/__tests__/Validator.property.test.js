/**
 * Property-Based Tests for Validator
 *
 * Property 1:  Email Validation is Correct for All Inputs
 * Property 2:  Password Validation Requires All Three Character Classes and Minimum Length
 * Property 3:  Required Field Validation Identifies All Empty Fields
 * Property 14: Age Validation Rejects All Non-Positive Values
 * Property 15: Phone Validation Accepts Only Valid Formats
 * Property 18: Appointment Date Validation Rejects All Past Dates
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { Validator } from '../Validator.js';

// ---------------------------------------------------------------------------
// Property 1: Email Validation is Correct for All Inputs
// **Validates: Requirements 1.2, 18.3**
// ---------------------------------------------------------------------------

describe('Property 1: Email Validation is Correct for All Inputs', () => {
  it('Validator.email(s) matches the reference regex for any arbitrary string', () => {
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    fc.assert(
      fc.property(
        fc.string(),
        (s) => {
          expect(Validator.email(s)).toBe(EMAIL_RE.test(s));
        }
      ),
      { numRuns: 25 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 2: Password Validation Requires All Three Character Classes and Minimum Length
// **Validates: Requirements 1.3**
// ---------------------------------------------------------------------------

describe('Property 2: Password Validation Requires All Three Character Classes and Minimum Length', () => {
  it('Validator.password(s) matches the reference rule for any arbitrary string', () => {
    fc.assert(
      fc.property(
        fc.string(),
        (s) => {
          const expected =
            s.length >= 8 &&
            /[A-Z]/.test(s) &&
            /[a-z]/.test(s) &&
            /\d/.test(s);
          expect(Validator.password(s)).toBe(expected);
        }
      ),
      { numRuns: 25 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 3: Required Field Validation Identifies All Empty Fields
// **Validates: Requirements 1.4, 2.4**
// ---------------------------------------------------------------------------

describe('Property 3: Required Field Validation Identifies All Empty Fields', () => {
  it('returns false for empty string', () => {
    expect(Validator.required('')).toBe(false);
  });

  it('returns false for whitespace-only strings', () => {
    fc.assert(
      fc.property(
        // Generate non-empty arrays of whitespace chars, joined into a string
        fc
          .array(fc.constantFrom(' ', '\t', '\n', '\r'), { minLength: 1 })
          .map((chars) => chars.join('')),
        (s) => {
          expect(Validator.required(s)).toBe(false);
        }
      ),
      { numRuns: 20 }
    );
  });

  it('returns true for strings with at least one non-whitespace character', () => {
    fc.assert(
      fc.property(
        // Generate strings that contain at least one visible character
        fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
        (s) => {
          expect(Validator.required(s)).toBe(true);
        }
      ),
      { numRuns: 20 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 14: Age Validation Rejects All Non-Positive Values
// **Validates: Requirements 7.4**
// ---------------------------------------------------------------------------

describe('Property 14: Age Validation Rejects All Non-Positive Values', () => {
  it('returns false for all integers <= 0', () => {
    fc.assert(
      fc.property(
        fc.integer({ max: 0 }),
        (n) => {
          expect(Validator.age(n)).toBe(false);
        }
      ),
      { numRuns: 20 }
    );
  });

  it('returns true for all positive integers', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1 }),
        (n) => {
          expect(Validator.age(n)).toBe(true);
        }
      ),
      { numRuns: 20 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 15: Phone Validation Accepts Only Valid Formats
// **Validates: Requirements 7.5**
// ---------------------------------------------------------------------------

describe('Property 15: Phone Validation Accepts Only Valid Formats', () => {
  it('Validator.phone(s) matches the reference regex for any arbitrary string', () => {
    const PHONE_RE = /^\+?\d{10,15}$/;

    fc.assert(
      fc.property(
        fc.string(),
        (s) => {
          expect(Validator.phone(s)).toBe(PHONE_RE.test(s));
        }
      ),
      { numRuns: 20 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 18: Appointment Date Validation Rejects All Past Dates
// **Validates: Requirements 9.2, 10.3**
// ---------------------------------------------------------------------------

describe('Property 18: Appointment Date Validation Rejects All Past Dates', () => {
  it('returns false for any date string strictly before today', () => {
    // Build the midnight timestamp for today once per test run
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayMs = today.getTime();

    // Generate arbitrary calendar dates before today
    const pastDateArb = fc
      .integer({ min: 1, max: todayMs - 86_400_000 }) // at least 1 day before today
      .map((ms) => {
        const d = new Date(ms);
        // Format as YYYY-MM-DD to avoid time-zone drift
        return d.toISOString().slice(0, 10);
      });

    fc.assert(
      fc.property(pastDateArb, (dateStr) => {
        expect(Validator.dateNotInPast(dateStr)).toBe(false);
      }),
      { numRuns: 20 }
    );
  });

  it('returns true for today', () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    expect(Validator.dateNotInPast(todayStr)).toBe(true);
  });

  it('returns true for any future date string', () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayMs = today.getTime();

    const futureDateArb = fc
      .integer({ min: todayMs + 86_400_000, max: todayMs + 365 * 86_400_000 * 10 })
      .map((ms) => new Date(ms).toISOString().slice(0, 10));

    fc.assert(
      fc.property(futureDateArb, (dateStr) => {
        expect(Validator.dateNotInPast(dateStr)).toBe(true);
      }),
      { numRuns: 20 }
    );
  });
});
