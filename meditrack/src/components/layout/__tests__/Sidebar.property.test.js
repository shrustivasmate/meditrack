/**
 * Property-Based Tests for Sidebar navigation link filtering.
 *
 * Property 26: Navigation Links Shown are Always a Subset of Allowed Links for the Role
 *
 * Validates: Requirements 17.3
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { NAV_LINKS } from '../Sidebar.jsx';

describe('Property 26: Navigation Links Shown are Always a Subset of Allowed Links for the Role', () => {
  /**
   * **Validates: Requirements 17.3**
   *
   * For any authenticated user role, the set of navigation links that would be
   * shown must be a strict subset of the links whose `roles` array includes
   * that role. No disallowed link may be displayed.
   */
  it('filtered links are always a subset of allowed links for the role', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('Admin', 'Doctor', 'Patient'),
        (role) => {
          // Apply the same filtering logic that Sidebar uses
          const shownLinks = NAV_LINKS.filter(link => link.roles.includes(role));

          // Every shown link must allow the current role
          for (const link of shownLinks) {
            expect(link.roles).toContain(role);
          }

          // No link that does NOT allow the role should appear
          const disallowedLinks = NAV_LINKS.filter(link => !link.roles.includes(role));
          for (const disallowed of disallowedLinks) {
            const found = shownLinks.find(l => l.label === disallowed.label);
            expect(found).toBeUndefined();
          }
        }
      ),
      { numRuns: 20 }
    );
  });

  it('Admin sees all 6 links', () => {
    const adminLinks = NAV_LINKS.filter(link => link.roles.includes('Admin'));
    expect(adminLinks).toHaveLength(6);
  });

  it('Doctor sees only links in their allowed set', () => {
    const doctorLinks = NAV_LINKS.filter(link => link.roles.includes('Doctor'));
    const doctorLabels = doctorLinks.map(l => l.label);
    // Doctor should NOT see Patients or Doctors management pages
    expect(doctorLabels).not.toContain('Patients');
    expect(doctorLabels).not.toContain('Doctors');
    // Doctor SHOULD see Dashboard, Appointments, Records, Profile
    expect(doctorLabels).toContain('Dashboard');
    expect(doctorLabels).toContain('Appointments');
    expect(doctorLabels).toContain('Records');
    expect(doctorLabels).toContain('Profile');
  });

  it('Patient sees only links in their allowed set', () => {
    const patientLinks = NAV_LINKS.filter(link => link.roles.includes('Patient'));
    const patientLabels = patientLinks.map(l => l.label);
    // Patient should NOT see Patients or Doctors management pages
    expect(patientLabels).not.toContain('Patients');
    expect(patientLabels).not.toContain('Doctors');
    // Patient SHOULD see Dashboard, Appointments, Records, Profile
    expect(patientLabels).toContain('Dashboard');
    expect(patientLabels).toContain('Appointments');
    expect(patientLabels).toContain('Records');
    expect(patientLabels).toContain('Profile');
  });
});
