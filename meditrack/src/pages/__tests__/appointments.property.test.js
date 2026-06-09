/**
 * Property 21: Appointment Multi-Field Filter is Correct
 *
 * Validates: Requirements 10.4, 12.2, 12.3
 */

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { filterAppointments } from '../AppointmentsPage.jsx';

const statusArb = fc.constantFrom('Scheduled', 'Completed', 'Cancelled');

const appointmentArb = fc.record({
  id:          fc.string({ minLength: 1, maxLength: 10 }),
  patientName: fc.string({ minLength: 0, maxLength: 30 }),
  doctorName:  fc.string({ minLength: 0, maxLength: 30 }),
  date:        fc.string({ minLength: 0, maxLength: 10 }),
  status:      statusArb,
});

describe('Property 21: Appointment Multi-Field Filter is Correct for Any Query and Status', () => {
  it('result contains only appointments matching query AND status filter', () => {
    fc.assert(
      fc.property(
        fc.array(appointmentArb, { minLength: 0, maxLength: 30 }),
        fc.string({ minLength: 0, maxLength: 15 }),
        fc.oneof(fc.constant(''), statusArb),
        (appointments, query, statusFilter) => {
          const result = filterAppointments(appointments, query, statusFilter);

          const lowerQuery = query.toLowerCase();

          for (const appt of result) {
            // Status must match if filter is active
            if (statusFilter && appt.status !== statusFilter) return false;

            // Query must match at least one field if query is non-empty
            if (query) {
              const matchesPatient = String(appt.patientName ?? '').toLowerCase().includes(lowerQuery);
              const matchesDoctor  = String(appt.doctorName ?? '').toLowerCase().includes(lowerQuery);
              const matchesDate    = String(appt.date ?? '').toLowerCase().includes(lowerQuery);
              if (!matchesPatient && !matchesDoctor && !matchesDate) return false;
            }
          }

          // Verify that no matching appointment is missing from results
          for (const appt of appointments) {
            const statusOk = !statusFilter || appt.status === statusFilter;
            const queryOk  = !query ||
              String(appt.patientName ?? '').toLowerCase().includes(lowerQuery) ||
              String(appt.doctorName ?? '').toLowerCase().includes(lowerQuery) ||
              String(appt.date ?? '').toLowerCase().includes(lowerQuery);

            if (statusOk && queryOk) {
              const inResult = result.some((r) => r.id === appt.id);
              if (!inResult) return false;
            }
          }

          return true;
        }
      ),
      { numRuns: 20 }
    );
  });
});
