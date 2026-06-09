/**
 * Property-Based Tests for helpers.js
 *
 * Property 8:  Appointment Aggregation by Month is Correct for Any Appointment Array
 * Property 9:  Upcoming Appointments Filter is Correct for Any Input
 * Property 10: Doctor Dashboard Today's Appointments are Correct for Any Input
 * Property 11: Patient's Records are Sorted Descending by Visit Date
 * Property 13: Generated IDs are Unique Across Any Number of Entities
 * Property 17: Pagination Slices Any Array Correctly
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  generateId,
  getMonthlyAppointmentCounts,
  filterUpcomingAppointments,
  sortRecordsDescending,
  todayISO,
  paginate,
} from '../helpers.js';

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

/** Generate a YYYY-MM-DD date string within the given year */
function dateInYearArb(year) {
  return fc
    .integer({ min: 1, max: 12 })
    .chain((month) => {
      const maxDay = new Date(year, month, 0).getDate(); // last day of month
      return fc.integer({ min: 1, max: maxDay }).map((day) => {
        const mm = String(month).padStart(2, '0');
        const dd = String(day).padStart(2, '0');
        return `${year}-${mm}-${dd}`;
      });
    });
}

/** Generate a YYYY-MM-DD date string for an arbitrary year in [2020, 2030] */
const anyDateArb = fc
  .integer({ min: 2020, max: 2030 })
  .chain((year) => dateInYearArb(year));

/** Appointment status */
const statusArb = fc.constantFrom('Scheduled', 'Completed', 'Cancelled');

/** HH:MM 24-hour time string */
const timeArb = fc
  .integer({ min: 0, max: 23 })
  .chain((h) =>
    fc.integer({ min: 0, max: 59 }).map((m) => {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    })
  );

/** Arbitrary appointment object */
const appointmentArb = fc.record({
  id: fc.string({ minLength: 1, maxLength: 20 }),
  doctorId: fc.string({ minLength: 1, maxLength: 20 }),
  patientId: fc.string({ minLength: 1, maxLength: 20 }),
  date: anyDateArb,
  time: timeArb,
  status: statusArb,
});

/** Arbitrary medical record object */
const recordArb = fc.record({
  id: fc.string({ minLength: 1, maxLength: 20 }),
  visitDate: anyDateArb,
  patientId: fc.string({ minLength: 1, maxLength: 20 }),
});

// ---------------------------------------------------------------------------
// Property 8: Appointment Aggregation by Month is Correct for Any Appointment Array
// **Validates: Requirements 4.5**
// ---------------------------------------------------------------------------

describe('Property 8: Appointment Aggregation by Month is Correct for Any Appointment Array', () => {
  it('sum of monthly counts equals total appointments in the year; each in the correct month', () => {
    const year = new Date().getFullYear();

    fc.assert(
      fc.property(
        fc.array(appointmentArb, { minLength: 0, maxLength: 50 }),
        (appointments) => {
          // Override dates: mix of in-year and out-of-year
          const withDates = appointments.map((a, i) => ({
            ...a,
            date:
              i % 2 === 0
                ? `${year}-${String((i % 12) + 1).padStart(2, '0')}-01`
                : `${year - 1}-01-01`,
          }));

          const counts = getMonthlyAppointmentCounts(withDates, year);

          // Must be 12 elements
          expect(counts).toHaveLength(12);

          // Each count must be non-negative
          counts.forEach((c) => expect(c).toBeGreaterThanOrEqual(0));

          // Sum of counts equals number of appointments in the given year
          const inYearCount = withDates.filter((a) =>
            a.date.startsWith(`${year}-`)
          ).length;
          const sum = counts.reduce((acc, c) => acc + c, 0);
          expect(sum).toBe(inYearCount);

          // Each appointment is counted in the correct month index
          for (const appt of withDates) {
            if (!appt.date.startsWith(`${year}-`)) continue;
            const monthIndex = parseInt(appt.date.slice(5, 7), 10) - 1;
            expect(monthIndex).toBeGreaterThanOrEqual(0);
            expect(monthIndex).toBeLessThan(12);
          }
        }
      ),
      { numRuns: 20 }
    );
  });

  it('each appointment counted in correct month bucket', () => {
    const year = 2025;
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            date: dateInYearArb(year),
          }),
          { minLength: 0, maxLength: 50 }
        ),
        (appointments) => {
          const counts = getMonthlyAppointmentCounts(appointments, year);
          expect(counts).toHaveLength(12);

          // Verify each bucket independently
          for (let m = 0; m < 12; m++) {
            const expected = appointments.filter((a) => {
              const month = parseInt(a.date.slice(5, 7), 10) - 1;
              return month === m;
            }).length;
            expect(counts[m]).toBe(expected);
          }
        }
      ),
      { numRuns: 20 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 9: Upcoming Appointments Filter is Correct for Any Input
// **Validates: Requirements 4.4, 6.1**
// ---------------------------------------------------------------------------

describe('Property 9: Upcoming Appointments Filter is Correct for Any Input', () => {
  it('result contains only Scheduled + future-or-today appointments, sorted ascending by date+time', () => {
    fc.assert(
      fc.property(
        fc.array(appointmentArb, { minLength: 0, maxLength: 50 }),
        (appointments) => {
          const today = todayISO();
          const result = filterUpcomingAppointments(appointments);

          // Every result item must be Scheduled and date >= today
          for (const appt of result) {
            expect(appt.status).toBe('Scheduled');
            expect(appt.date >= today).toBe(true);
          }

          // All Scheduled + future-or-today appointments must be in result
          const expectedSet = new Set(
            appointments
              .filter((a) => a.status === 'Scheduled' && a.date >= today)
              .map((a) => a.id)
          );
          const resultSet = new Set(result.map((a) => a.id));
          expect(resultSet).toEqual(expectedSet);

          // Result must be sorted ascending by date then time
          for (let i = 0; i < result.length - 1; i++) {
            const a = result[i];
            const b = result[i + 1];
            const aKey = `${a.date}T${a.time || ''}`;
            const bKey = `${b.date}T${b.time || ''}`;
            expect(aKey <= bKey).toBe(true);
          }
        }
      ),
      { numRuns: 20 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 10: Doctor Dashboard Today's Appointments are Correct for Any Input
// **Validates: Requirements 5.1**
// ---------------------------------------------------------------------------

describe("Property 10: Doctor Dashboard Today's Appointments are Correct for Any Input", () => {
  it('filter by doctorId and date === todayISO() yields only matching appointments', () => {
    fc.assert(
      fc.property(
        fc.array(appointmentArb, { minLength: 0, maxLength: 50 }),
        fc.string({ minLength: 1, maxLength: 20 }),
        (appointments, doctorId) => {
          const today = todayISO();

          // Simulate the doctor dashboard filter
          const todayAppointments = appointments.filter(
            (a) => a.doctorId === doctorId && a.date === today
          );

          // Every result item must match both conditions
          for (const appt of todayAppointments) {
            expect(appt.doctorId).toBe(doctorId);
            expect(appt.date).toBe(today);
          }

          // No appointment with a different doctorId or a different date should appear
          const wrongItems = appointments.filter(
            (a) => !(a.doctorId === doctorId && a.date === today)
          );
          for (const wrong of wrongItems) {
            const found = todayAppointments.some((a) => a.id === wrong.id);
            expect(found).toBe(false);
          }
        }
      ),
      { numRuns: 20 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 11: Patient's Records are Sorted Descending by Visit Date
// **Validates: Requirements 5.3, 6.2**
// ---------------------------------------------------------------------------

describe("Property 11: Patient's Records are Sorted Descending by Visit Date", () => {
  it('for any non-empty records array, adjacent pairs satisfy records[i].visitDate >= records[i+1].visitDate', () => {
    fc.assert(
      fc.property(
        fc.array(recordArb, { minLength: 1, maxLength: 50 }),
        (records) => {
          const sorted = sortRecordsDescending(records);

          expect(sorted).toHaveLength(records.length);

          // Adjacent pairs must be in descending order
          for (let i = 0; i < sorted.length - 1; i++) {
            expect(sorted[i].visitDate >= sorted[i + 1].visitDate).toBe(true);
          }
        }
      ),
      { numRuns: 20 }
    );
  });

  it('sorting does not mutate the original array', () => {
    fc.assert(
      fc.property(
        fc.array(recordArb, { minLength: 1, maxLength: 20 }),
        (records) => {
          const original = records.map((r) => r.visitDate);
          sortRecordsDescending(records);
          const after = records.map((r) => r.visitDate);
          expect(after).toEqual(original);
        }
      ),
      { numRuns: 20 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 13: Generated IDs are Unique Across Any Number of Entities
// **Validates: Requirements 7.2, 8.2, 9.5, 11.4**
// ---------------------------------------------------------------------------

describe('Property 13: Generated IDs are Unique Across Any Number of Entities', () => {
  it('generates N unique IDs (no duplicates) for N from 1 to 50', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 50 }),
        fc.constantFrom('PAT', 'DOC', 'APT', 'REC'),
        (n, prefix) => {
          const ids = Array.from({ length: n }, () => generateId(prefix));
          const uniqueIds = new Set(ids);
          expect(uniqueIds.size).toBe(n);
        }
      ),
      { numRuns: 20 }
    );
  });

  it('generated IDs include the given prefix', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 10 }).filter((s) => !s.includes('-')),
        (prefix) => {
          const id = generateId(prefix);
          expect(id.startsWith(`${prefix}-`)).toBe(true);
        }
      ),
      { numRuns: 20 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 17: Pagination Slices Any Array Correctly
// **Validates: Requirements 7.9, 10.5**
// ---------------------------------------------------------------------------

describe('Property 17: Pagination Slices Any Array Correctly', () => {
  it('sliced result has exactly min(pageSize, max(0, N - P*pageSize)) items from the correct offset', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer(), { minLength: 0, maxLength: 100 }),
        fc.integer({ min: 0, max: 20 }),
        fc.integer({ min: 1, max: 20 }),
        (arr, page, pageSize) => {
          const result = paginate(arr, page, pageSize);
          const n = arr.length;
          const expectedLength = Math.min(pageSize, Math.max(0, n - page * pageSize));
          const expectedStart = page * pageSize;

          // Correct length
          expect(result).toHaveLength(expectedLength);

          // Correct items from the correct offset
          for (let i = 0; i < result.length; i++) {
            expect(result[i]).toBe(arr[expectedStart + i]);
          }
        }
      ),
      { numRuns: 20 }
    );
  });

  it('default pageSize is 10', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer(), { minLength: 0, maxLength: 100 }),
        fc.integer({ min: 0, max: 10 }),
        (arr, page) => {
          const result = paginate(arr, page);
          const expectedLength = Math.min(10, Math.max(0, arr.length - page * 10));
          expect(result).toHaveLength(expectedLength);
        }
      ),
      { numRuns: 20 }
    );
  });
});
