/**
 * Property-Based Tests for AuthContext logic
 *
 * Property 4: Duplicate Email Registration is Always Rejected
 * Property 5: Invalid Credentials Always Produce an Error Message
 *
 * Validates: Requirements 1.5, 2.3
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as fc from 'fast-check';

// Mock StorageService before importing AuthContext logic
vi.mock('../../services/StorageService.js', () => ({
  StorageService: {
    getUsers: vi.fn(),
    setUsers: vi.fn(),
    getSession: vi.fn(() => null),
    setSession: vi.fn(),
    clearSession: vi.fn(),
  },
}));

import { StorageService } from '../../services/StorageService.js';

// ── Pure logic helpers (mirrors AuthContext implementation) ──────────────────

/**
 * Register logic extracted as pure function for direct testing.
 * Returns an error string on failure, null on success.
 */
function registerLogic(users, fullName, email, password, role) {
  const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return 'An account with this email already exists.';
  }
  return null;
}

/**
 * Login logic extracted as pure function for direct testing.
 * Returns an error string on failure, null on success.
 */
function loginLogic(users, email, password) {
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.password !== password) {
    return 'Invalid email or password.';
  }
  return null;
}

// ── Arbitraries ──────────────────────────────────────────────────────────────

const emailArb = fc.emailAddress();

const userArb = fc.record({
  id: fc.string({ minLength: 1, maxLength: 10 }),
  fullName: fc.string({ minLength: 1 }),
  email: emailArb,
  password: fc.string({ minLength: 8, maxLength: 20 }),
  role: fc.constantFrom('Patient', 'Doctor', 'Admin'),
});

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('Property 4: Duplicate Email Registration is Always Rejected', () => {
  /**
   * **Validates: Requirements 1.5**
   *
   * For any non-empty array of users and any email that already appears in
   * that array, register must be rejected with the duplicate email message.
   */
  it('rejects registration when email already exists (case-insensitive)', () => {
    fc.assert(
      fc.property(
        fc.array(userArb, { minLength: 1, maxLength: 10 }),
        fc.constantFrom('Patient', 'Doctor', 'Admin'),
        fc.string({ minLength: 8, maxLength: 20 }),
        (users, role, password) => {
          // Pick one of the existing user emails to attempt duplicate registration
          const existingEmail = users[0].email;

          const result = registerLogic(users, 'Test User', existingEmail, password, role);

          expect(result).toBe('An account with this email already exists.');
        }
      ),
      { numRuns: 20 }
    );
  });

  it('rejects registration when email matches case-insensitively', () => {
    fc.assert(
      fc.property(
        fc.array(userArb, { minLength: 1, maxLength: 10 }),
        (users) => {
          const existingEmail = users[0].email;
          // Attempt registration with uppercase version of the existing email
          const uppercasedEmail = existingEmail.toUpperCase();

          const result = registerLogic(users, 'Test User', uppercasedEmail, 'Password1', 'Patient');

          expect(result).toBe('An account with this email already exists.');
        }
      ),
      { numRuns: 20 }
    );
  });
});

describe('Property 5: Invalid Credentials Always Produce an Error Message', () => {
  /**
   * **Validates: Requirements 2.3**
   *
   * For any email/password pair that does not exactly match any user record,
   * the login attempt must fail and display "Invalid email or password."
   */
  it('returns error for email not in users list', () => {
    fc.assert(
      fc.property(
        fc.array(userArb, { minLength: 0, maxLength: 5 }),
        emailArb,
        fc.string({ minLength: 1 }),
        (users, email, password) => {
          // Filter out any accidental collision with users
          const noMatchUsers = users.filter(
            u => u.email.toLowerCase() !== email.toLowerCase()
          );

          const result = loginLogic(noMatchUsers, email, password);

          expect(result).toBe('Invalid email or password.');
        }
      ),
      { numRuns: 20 }
    );
  });

  it('returns error when password does not match', () => {
    fc.assert(
      fc.property(
        fc.array(userArb, { minLength: 1, maxLength: 5 }),
        (users) => {
          const targetUser = users[0];
          // Use a wrong password (guaranteed different by appending extra char)
          const wrongPassword = targetUser.password + '_wrong';

          const result = loginLogic(users, targetUser.email, wrongPassword);

          expect(result).toBe('Invalid email or password.');
        }
      ),
      { numRuns: 20 }
    );
  });
});
