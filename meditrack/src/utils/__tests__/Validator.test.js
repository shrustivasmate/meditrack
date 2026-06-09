/**
 * Unit Tests for Validator
 * Requirements: 1.2, 1.3, 1.4, 7.4, 7.5, 9.2
 */

import { describe, it, expect } from 'vitest';
import { Validator } from '../Validator.js';

// ---------------------------------------------------------------------------
// email — Requirement 1.2, 18.3
// ---------------------------------------------------------------------------

describe('Validator.email', () => {
  it('accepts a standard email address', () => {
    expect(Validator.email('user@example.com')).toBe(true);
  });

  it('accepts email with subdomain', () => {
    expect(Validator.email('user@mail.example.co.uk')).toBe(true);
  });

  it('accepts email with plus alias', () => {
    expect(Validator.email('user+tag@example.com')).toBe(true);
  });

  it('rejects empty string', () => {
    expect(Validator.email('')).toBe(false);
  });

  it('rejects address without @', () => {
    expect(Validator.email('userexample.com')).toBe(false);
  });

  it('rejects address without domain dot', () => {
    expect(Validator.email('user@examplecom')).toBe(false);
  });

  it('rejects address with space in local part', () => {
    expect(Validator.email('us er@example.com')).toBe(false);
  });

  it('rejects address with leading @', () => {
    expect(Validator.email('@example.com')).toBe(false);
  });

  it('rejects address with space in domain', () => {
    expect(Validator.email('user@ex ample.com')).toBe(false);
  });

  it('rejects plain string with no structure', () => {
    expect(Validator.email('notanemail')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// password — Requirement 1.3
// ---------------------------------------------------------------------------

describe('Validator.password', () => {
  it('accepts a valid password with all required character classes', () => {
    expect(Validator.password('Abcdefg1')).toBe(true);
  });

  it('accepts a longer valid password', () => {
    expect(Validator.password('SecurePass123')).toBe(true);
  });

  it('rejects a password shorter than 8 characters', () => {
    expect(Validator.password('Ab1cdef')).toBe(false); // 7 chars
  });

  it('rejects a password without uppercase letter', () => {
    expect(Validator.password('abcdefg1')).toBe(false);
  });

  it('rejects a password without lowercase letter', () => {
    expect(Validator.password('ABCDEFG1')).toBe(false);
  });

  it('rejects a password without a digit', () => {
    expect(Validator.password('Abcdefgh')).toBe(false);
  });

  it('rejects an empty string', () => {
    expect(Validator.password('')).toBe(false);
  });

  it('accepts exactly 8-character password meeting all criteria', () => {
    expect(Validator.password('Abcdef1!')).toBe(true); // uppercase, lower, digit, 8 chars
  });
});

// ---------------------------------------------------------------------------
// required — Requirement 1.4, 2.4
// ---------------------------------------------------------------------------

describe('Validator.required', () => {
  it('returns true for a non-empty string', () => {
    expect(Validator.required('hello')).toBe(true);
  });

  it('returns true for a string with surrounding whitespace but non-empty content', () => {
    expect(Validator.required('  hello  ')).toBe(true);
  });

  it('returns false for an empty string', () => {
    expect(Validator.required('')).toBe(false);
  });

  it('returns false for a whitespace-only string', () => {
    expect(Validator.required('   ')).toBe(false);
  });

  it('returns false for null', () => {
    expect(Validator.required(null)).toBe(false);
  });

  it('returns false for undefined', () => {
    expect(Validator.required(undefined)).toBe(false);
  });

  it('returns true for the number 0 (truthy content as string)', () => {
    // String(0).trim() === '0', length 1 > 0
    expect(Validator.required(0)).toBe(true);
  });

  it('returns true for the number 42', () => {
    expect(Validator.required(42)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// age — Requirement 7.4
// ---------------------------------------------------------------------------

describe('Validator.age', () => {
  it('returns true for a positive integer', () => {
    expect(Validator.age(25)).toBe(true);
  });

  it('returns true for age 1', () => {
    expect(Validator.age(1)).toBe(true);
  });

  it('returns true for a numeric string representing a positive integer', () => {
    expect(Validator.age('30')).toBe(true);
  });

  it('returns false for 0', () => {
    expect(Validator.age(0)).toBe(false);
  });

  it('returns false for a negative integer', () => {
    expect(Validator.age(-5)).toBe(false);
  });

  it('returns false for a float', () => {
    expect(Validator.age(25.5)).toBe(false);
  });

  it('returns false for a non-numeric string', () => {
    expect(Validator.age('abc')).toBe(false);
  });

  it('returns false for empty string', () => {
    expect(Validator.age('')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// phone — Requirement 7.5
// ---------------------------------------------------------------------------

describe('Validator.phone', () => {
  it('accepts a 10-digit phone number', () => {
    expect(Validator.phone('1234567890')).toBe(true);
  });

  it('accepts a 15-digit phone number', () => {
    expect(Validator.phone('123456789012345')).toBe(true);
  });

  it('accepts phone with leading +', () => {
    expect(Validator.phone('+1234567890')).toBe(true);
  });

  it('accepts international format with + and 12 digits', () => {
    expect(Validator.phone('+441234567890')).toBe(true);
  });

  it('rejects phone with only 9 digits', () => {
    expect(Validator.phone('123456789')).toBe(false);
  });

  it('rejects phone with 16 digits', () => {
    expect(Validator.phone('1234567890123456')).toBe(false);
  });

  it('rejects phone with letters', () => {
    expect(Validator.phone('12345abc90')).toBe(false);
  });

  it('rejects phone with dashes', () => {
    expect(Validator.phone('123-456-7890')).toBe(false);
  });

  it('rejects an empty string', () => {
    expect(Validator.phone('')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// date — Requirement 11.3
// ---------------------------------------------------------------------------

describe('Validator.date', () => {
  it('accepts a valid ISO date string', () => {
    expect(Validator.date('2025-06-15')).toBe(true);
  });

  it('accepts a valid ISO datetime string', () => {
    expect(Validator.date('2025-06-15T10:30:00Z')).toBe(true);
  });

  it('rejects an empty string', () => {
    expect(Validator.date('')).toBe(false);
  });

  it('rejects a non-date string', () => {
    expect(Validator.date('not-a-date')).toBe(false);
  });

  it('rejects a random string', () => {
    expect(Validator.date('hello world')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// dateNotInPast — Requirement 9.2, 10.3
// ---------------------------------------------------------------------------

describe('Validator.dateNotInPast', () => {
  it('accepts today\'s date', () => {
    const today = new Date().toISOString().slice(0, 10);
    expect(Validator.dateNotInPast(today)).toBe(true);
  });

  it('accepts a future date', () => {
    const future = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    expect(Validator.dateNotInPast(future)).toBe(true);
  });

  it('rejects yesterday', () => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    expect(Validator.dateNotInPast(yesterday)).toBe(false);
  });

  it('rejects a date from the far past', () => {
    expect(Validator.dateNotInPast('2000-01-01')).toBe(false);
  });

  it('accepts a date one year from now', () => {
    const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    expect(Validator.dateNotInPast(nextYear)).toBe(true);
  });
});
