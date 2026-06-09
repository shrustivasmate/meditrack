/**
 * Property-Based Tests for ProtectedRoute
 *
 * Property 6: ProtectedRoute Redirects Unauthenticated Users for All Protected Routes
 * Property 7: ProtectedRoute Enforces Role Restrictions
 *
 * Validates: Requirements 3.1, 3.2, 3.3
 */

import { describe, it, expect, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as fc from 'fast-check';
import React from 'react';

// ── Mocks ─────────────────────────────────────────────────────────────────────

// We mock react-router-dom's Navigate to a test double that records its "to" prop.
// We still need MemoryRouter for context, so we only replace Navigate.
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    Navigate: ({ to }) => React.createElement('div', { 'data-testid': 'navigate', 'data-to': to }),
  };
});

// Mock AuthContext – we control currentUser via the mock return value per test.
vi.mock('../../../context/AuthContext.jsx', () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from '../../../context/AuthContext.jsx';
import ProtectedRoute from '../ProtectedRoute.jsx';
import { dashboardPathFor } from '../../../utils/helpers.js';

// ── Arbitraries ───────────────────────────────────────────────────────────────

// Routes that are NOT public
const protectedPathArb = fc.oneof(
  fc.constantFrom(
    '/admin-dashboard',
    '/doctor-dashboard',
    '/patient-dashboard',
    '/patients',
    '/doctors',
    '/appointments',
    '/records',
    '/profile',
  )
);

const allRoles = ['Admin', 'Doctor', 'Patient'];

// ── Helpers ───────────────────────────────────────────────────────────────────

function renderRoute(path, currentUser, allowedRoles) {
  useAuth.mockReturnValue({ currentUser });
  const { getByTestId, queryByTestId } = render(
    React.createElement(
      MemoryRouter,
      { initialEntries: [path] },
      React.createElement(
        ProtectedRoute,
        { allowedRoles },
        React.createElement('div', { 'data-testid': 'children' }, 'content')
      )
    )
  );
  return { getByTestId, queryByTestId };
}

// ── Property 6 ────────────────────────────────────────────────────────────────

describe('Property 6: ProtectedRoute Redirects Unauthenticated Users for All Protected Routes', () => {
  /**
   * **Validates: Requirements 3.1**
   *
   * For any protected route path, an unauthenticated user (currentUser = null)
   * must be redirected to /login.
   */
  it('redirects unauthenticated user to /login for any protected path', () => {
    fc.assert(
      fc.property(protectedPathArb, (path) => {
        const { getByTestId } = renderRoute(path, null, allRoles);
        try {
          const nav = getByTestId('navigate');
          expect(nav.getAttribute('data-to')).toBe('/login');
        } finally {
          cleanup();
        }
      }),
      { numRuns: 5 }
    );
  });
});

// ── Property 7 ────────────────────────────────────────────────────────────────

describe('Property 7: ProtectedRoute Enforces Role Restrictions', () => {
  /**
   * **Validates: Requirements 3.2, 3.3**
   *
   * For any route restricted to a set of roles R, a user whose role is NOT in R
   * must be redirected to their own dashboard and never see the requested content.
   */
  it('redirects user with disallowed role to their dashboard', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...allRoles),
        fc.constantFrom(...allRoles),
        (userRole, allowedRole) => {
          const restricted = [allowedRole].filter(r => r !== userRole);
          if (restricted.length === 0) return;

          const user = { id: '1', role: userRole, fullName: 'Test User' };
          const { getByTestId, queryByTestId } = renderRoute(
            '/some-protected-path',
            user,
            restricted
          );

          try {
            const nav = getByTestId('navigate');
            expect(nav.getAttribute('data-to')).toBe(dashboardPathFor(userRole));
            expect(queryByTestId('children')).toBeNull();
          } finally {
            cleanup();
          }
        }
      ),
      { numRuns: 5 }
    );
  });

  it('renders children when user role is in allowedRoles', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...allRoles),
        (userRole) => {
          const user = { id: '1', role: userRole, fullName: 'Test User' };
          const { queryByTestId } = renderRoute('/some-path', user, [userRole]);

          try {
            expect(queryByTestId('navigate')).toBeNull();
            expect(queryByTestId('children')).not.toBeNull();
          } finally {
            cleanup();
          }
        }
      ),
      { numRuns: 5 }
    );
  });
});
