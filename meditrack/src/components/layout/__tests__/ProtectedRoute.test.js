/**
 * Unit Tests for ProtectedRoute
 *
 * Requirements: 3.1, 3.2, 3.3
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import React from 'react';

// Mock Navigate so we can assert on where it redirects
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    Navigate: ({ to }) => React.createElement('div', { 'data-testid': 'navigate', 'data-to': to }),
  };
});

// Mock AuthContext
vi.mock('../../../context/AuthContext.jsx', () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from '../../../context/AuthContext.jsx';
import ProtectedRoute from '../ProtectedRoute.jsx';

function renderRoute(currentUser, allowedRoles) {
  useAuth.mockReturnValue({ currentUser });
  return render(
    React.createElement(
      MemoryRouter,
      { initialEntries: ['/some-page'] },
      React.createElement(
        ProtectedRoute,
        { allowedRoles },
        React.createElement('div', { 'data-testid': 'children' }, 'protected content')
      )
    )
  );
}

describe('ProtectedRoute', () => {
  it('redirects unauthenticated user to /login', () => {
    // Requirement 3.1 — no currentUser
    const { getByTestId, queryByTestId } = renderRoute(null, ['Admin', 'Doctor', 'Patient']);

    const nav = getByTestId('navigate');
    expect(nav.getAttribute('data-to')).toBe('/login');
    expect(queryByTestId('children')).toBeNull();
  });

  it('redirects authenticated user with wrong role to their dashboard', () => {
    // Requirement 3.2, 3.3 — Patient trying to access Admin-only route
    const patient = { id: 'u1', role: 'Patient', fullName: 'Alice' };
    const { getByTestId, queryByTestId } = renderRoute(patient, ['Admin']);

    const nav = getByTestId('navigate');
    expect(nav.getAttribute('data-to')).toBe('/patient-dashboard');
    expect(queryByTestId('children')).toBeNull();
  });

  it('redirects Doctor away from Admin-only route to doctor dashboard', () => {
    // Requirement 3.3
    const doctor = { id: 'u2', role: 'Doctor', fullName: 'Dr. Bob' };
    const { getByTestId, queryByTestId } = renderRoute(doctor, ['Admin']);

    const nav = getByTestId('navigate');
    expect(nav.getAttribute('data-to')).toBe('/doctor-dashboard');
    expect(queryByTestId('children')).toBeNull();
  });

  it('renders children when user has the correct role', () => {
    // Requirement 3.2, 3.3 — allowed role
    const admin = { id: 'u3', role: 'Admin', fullName: 'Admin User' };
    const { getByTestId, queryByTestId } = renderRoute(admin, ['Admin']);

    expect(queryByTestId('navigate')).toBeNull();
    expect(getByTestId('children')).not.toBeNull();
  });

  it('renders children when allowedRoles is not specified', () => {
    // No role restriction — any authenticated user passes
    const user = { id: 'u4', role: 'Patient', fullName: 'Charlie' };
    const { getByTestId, queryByTestId } = renderRoute(user, undefined);

    expect(queryByTestId('navigate')).toBeNull();
    expect(getByTestId('children')).not.toBeNull();
  });
});
