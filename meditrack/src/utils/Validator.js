/**
 * Validator utility — field-level and business-rule validation functions.
 *
 * Requirements: 1.2, 1.3, 1.4, 2.4, 7.3, 7.4, 7.5, 8.3, 8.4,
 *               9.2, 9.3, 9.4, 10.3, 11.2, 11.3, 18.3
 */

export const Validator = {
  /** Requirement 1.2, 18.3 — valid email format */
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),

  /** Requirement 1.3 — ≥8 chars, upper, lower, digit */
  password: (v) => v.length >= 8 && /[A-Z]/.test(v) && /[a-z]/.test(v) && /\d/.test(v),

  /** Requirement 1.4, 2.4 — not null/undefined and non-whitespace */
  required: (v) => v !== null && v !== undefined && String(v).trim().length > 0,

  /** Requirement 7.4 — positive integer */
  age: (v) => Number.isInteger(Number(v)) && Number(v) > 0,

  /** Requirement 7.5 — 10–15 digits, optional leading + */
  phone: (v) => /^\+?\d{10,15}$/.test(v),

  /** Requirement 11.3 — parseable date */
  date: (v) => !isNaN(Date.parse(v)),

  /** Requirement 9.2, 10.3 — calendar date not before today */
  dateNotInPast: (v) => {
    const d = new Date(v); d.setHours(0, 0, 0, 0);
    const t = new Date(); t.setHours(0, 0, 0, 0);
    return d >= t;
  },
};
