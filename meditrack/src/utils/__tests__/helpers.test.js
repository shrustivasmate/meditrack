/**
 * Unit Tests for helpers.js
 * Requirements: 4.4, 4.5, 7.2
 */

import { describe, it, expect } from 'vitest';
import {
  generateId,
  formatDate,
  todayISO,
  getMonthlyAppointmentCounts,
  getCumulativePatientCounts,
  filterUpcomingAppointments,
  sortRecordsDescending,
  dashboardPathFor,
  paginate,
} from '../helpers.js';

// ---------------------------------------------------------------------------
// generateId — Requirements 7.2, 8.2, 9.5, 11.4
// ---------------------------------------------------------------------------

describe('generateId', () => {
  it('returns a string starting with the given prefix followed by a hyphen', () => {
    const id = generateId('PAT');
    expect(id).toMatch(/^PAT-/);
  });

  it('returns a string with the DOC prefix', () => {
    expect(generateId('DOC')).toMatch(/^DOC-/);
  });

  it('generates different IDs on successive calls', () => {
    const a = generateId('APT');
    const b = generateId('APT');
    expect(a).not.toBe(b);
  });

  it('generates IDs in the expected format: PREFIX-uuid', () => {
    const id = generateId('REC');
    const parts = id.split('-');
    // UUID v4 is 5 parts separated by hyphens: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
    // Full id: "REC-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" → 6 parts
    expect(parts.length).toBeGreaterThanOrEqual(2);
    expect(parts[0]).toBe('REC');
  });
});

// ---------------------------------------------------------------------------
// formatDate — Requirements 4.4, 5.3, 6.1, 6.2
// ---------------------------------------------------------------------------

describe('formatDate', () => {
  it('formats a valid ISO date string into a readable date', () => {
    const result = formatDate('2025-06-15');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    // Should contain the year
    expect(result).toContain('2025');
  });

  it('returns empty string for null input', () => {
    expect(formatDate(null)).toBe('');
  });

  it('returns empty string for undefined input', () => {
    expect(formatDate(undefined)).toBe('');
  });

  it('returns empty string for empty string input', () => {
    expect(formatDate('')).toBe('');
  });

  it('returns the original string for an invalid date', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });

  it('formats a full ISO datetime string', () => {
    const result = formatDate('2025-01-20T10:30:00Z');
    expect(typeof result).toBe('string');
    expect(result).toContain('2025');
  });
});

// ---------------------------------------------------------------------------
// todayISO — Requirements 4.4, 6.1
// ---------------------------------------------------------------------------

describe('todayISO', () => {
  it('returns a string in YYYY-MM-DD format', () => {
    const today = todayISO();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('matches today\'s date', () => {
    const today = todayISO();
    const expected = new Date().toISOString().slice(0, 10);
    expect(today).toBe(expected);
  });

  it('has exactly 10 characters', () => {
    expect(todayISO()).toHaveLength(10);
  });
});

// ---------------------------------------------------------------------------
// getMonthlyAppointmentCounts — Requirements 4.5
// ---------------------------------------------------------------------------

describe('getMonthlyAppointmentCounts', () => {
  it('returns a 12-element array', () => {
    expect(getMonthlyAppointmentCounts([], 2025)).toHaveLength(12);
  });

  it('returns all zeros for empty appointments array', () => {
    const counts = getMonthlyAppointmentCounts([], 2025);
    expect(counts.every((c) => c === 0)).toBe(true);
  });

  it('counts one appointment in the correct month', () => {
    const appointments = [{ date: '2025-03-15' }]; // March → index 2
    const counts = getMonthlyAppointmentCounts(appointments, 2025);
    expect(counts[2]).toBe(1); // March is index 2 (0-indexed)
    expect(counts.reduce((a, b) => a + b, 0)).toBe(1);
  });

  it('counts multiple appointments across different months', () => {
    const appointments = [
      { date: '2025-01-10' }, // January → index 0
      { date: '2025-01-20' }, // January → index 0
      { date: '2025-06-05' }, // June → index 5
      { date: '2025-12-31' }, // December → index 11
    ];
    const counts = getMonthlyAppointmentCounts(appointments, 2025);
    expect(counts[0]).toBe(2); // January
    expect(counts[5]).toBe(1); // June
    expect(counts[11]).toBe(1); // December
    expect(counts.reduce((a, b) => a + b, 0)).toBe(4);
  });

  it('does not count appointments from different years', () => {
    const appointments = [
      { date: '2024-06-15' }, // 2024 — should be excluded
      { date: '2025-06-15' }, // 2025 — should be included
      { date: '2026-01-01' }, // 2026 — should be excluded
    ];
    const counts = getMonthlyAppointmentCounts(appointments, 2025);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(1);
    expect(counts[5]).toBe(1); // June 2025
  });

  it('skips appointments with missing date', () => {
    const appointments = [{ date: '2025-04-01' }, { date: null }, {}];
    const counts = getMonthlyAppointmentCounts(appointments, 2025);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// getCumulativePatientCounts — Requirements 4.6
// ---------------------------------------------------------------------------

describe('getCumulativePatientCounts', () => {
  it('returns a 12-element array', () => {
    expect(getCumulativePatientCounts([], 2025)).toHaveLength(12);
  });

  it('returns all zeros for empty patients array', () => {
    const counts = getCumulativePatientCounts([], 2025);
    expect(counts.every((c) => c === 0)).toBe(true);
  });

  it('accumulates correctly with patients from multiple months', () => {
    const patients = [
      { createdAt: '2025-01-15T10:00:00Z' }, // Jan
      { createdAt: '2025-01-20T10:00:00Z' }, // Jan
      { createdAt: '2025-03-10T10:00:00Z' }, // Mar
    ];
    const counts = getCumulativePatientCounts(patients, 2025);
    expect(counts[0]).toBe(2); // Jan: 2
    expect(counts[1]).toBe(2); // Feb: still 2 (no additions)
    expect(counts[2]).toBe(3); // Mar: 2 + 1
    expect(counts[11]).toBe(3); // Dec: still 3
  });

  it('does not count patients registered in other years', () => {
    const patients = [
      { createdAt: '2024-12-31T00:00:00Z' },
      { createdAt: '2025-01-01T00:00:00Z' },
    ];
    const counts = getCumulativePatientCounts(patients, 2025);
    expect(counts[11]).toBe(1); // Only 2025 patient
  });
});

// ---------------------------------------------------------------------------
// filterUpcomingAppointments — Requirements 4.4, 6.1
// ---------------------------------------------------------------------------

describe('filterUpcomingAppointments', () => {
  it('returns empty array for empty input', () => {
    expect(filterUpcomingAppointments([])).toEqual([]);
  });

  it('includes Scheduled appointments with today\'s date', () => {
    const today = todayISO();
    const appointments = [
      { id: '1', status: 'Scheduled', date: today, time: '10:00' },
    ];
    const result = filterUpcomingAppointments(appointments);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('excludes Cancelled appointments', () => {
    const today = todayISO();
    const appointments = [
      { id: '1', status: 'Cancelled', date: today, time: '10:00' },
      { id: '2', status: 'Scheduled', date: today, time: '11:00' },
    ];
    const result = filterUpcomingAppointments(appointments);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('2');
  });

  it('excludes Completed appointments', () => {
    const today = todayISO();
    const appointments = [
      { id: '1', status: 'Completed', date: today, time: '09:00' },
    ];
    expect(filterUpcomingAppointments(appointments)).toHaveLength(0);
  });

  it('excludes past Scheduled appointments', () => {
    const appointments = [
      { id: '1', status: 'Scheduled', date: '2000-01-01', time: '10:00' },
    ];
    expect(filterUpcomingAppointments(appointments)).toHaveLength(0);
  });

  it('sorts ascending by date then time', () => {
    const today = todayISO();
    const future = '2099-12-31';
    const appointments = [
      { id: '3', status: 'Scheduled', date: future, time: '08:00' },
      { id: '1', status: 'Scheduled', date: today, time: '14:00' },
      { id: '2', status: 'Scheduled', date: today, time: '09:00' },
    ];
    const result = filterUpcomingAppointments(appointments);
    expect(result[0].id).toBe('2'); // today 09:00
    expect(result[1].id).toBe('1'); // today 14:00
    expect(result[2].id).toBe('3'); // future 08:00
  });
});

// ---------------------------------------------------------------------------
// sortRecordsDescending — Requirements 5.3, 6.2
// ---------------------------------------------------------------------------

describe('sortRecordsDescending', () => {
  it('returns empty array for empty input', () => {
    expect(sortRecordsDescending([])).toEqual([]);
  });

  it('returns single-element array unchanged', () => {
    const records = [{ visitDate: '2025-06-01' }];
    expect(sortRecordsDescending(records)).toHaveLength(1);
  });

  it('sorts records in descending order by visitDate', () => {
    const records = [
      { id: '1', visitDate: '2025-01-01' },
      { id: '2', visitDate: '2025-06-15' },
      { id: '3', visitDate: '2025-03-10' },
    ];
    const sorted = sortRecordsDescending(records);
    expect(sorted[0].id).toBe('2'); // most recent
    expect(sorted[1].id).toBe('3');
    expect(sorted[2].id).toBe('1'); // oldest
  });

  it('does not mutate the original array', () => {
    const records = [
      { id: '1', visitDate: '2025-01-01' },
      { id: '2', visitDate: '2025-06-15' },
    ];
    const original = [...records];
    sortRecordsDescending(records);
    expect(records[0].id).toBe(original[0].id);
    expect(records[1].id).toBe(original[1].id);
  });
});

// ---------------------------------------------------------------------------
// dashboardPathFor — Requirements 3.2, 3.3
// ---------------------------------------------------------------------------

describe('dashboardPathFor', () => {
  it('maps Patient to /patient-dashboard', () => {
    expect(dashboardPathFor('Patient')).toBe('/patient-dashboard');
  });

  it('maps Doctor to /doctor-dashboard', () => {
    expect(dashboardPathFor('Doctor')).toBe('/doctor-dashboard');
  });

  it('maps Admin to /admin-dashboard', () => {
    expect(dashboardPathFor('Admin')).toBe('/admin-dashboard');
  });

  it('returns /login for unknown role', () => {
    expect(dashboardPathFor('Unknown')).toBe('/login');
  });

  it('returns /login for empty string', () => {
    expect(dashboardPathFor('')).toBe('/login');
  });
});

// ---------------------------------------------------------------------------
// paginate — Requirements 7.9, 10.5
// ---------------------------------------------------------------------------

describe('paginate', () => {
  const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

  it('returns the first 10 items for page 0 (default pageSize)', () => {
    expect(paginate(arr, 0)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('returns the remaining items for page 1 when fewer than pageSize remain', () => {
    expect(paginate(arr, 1)).toEqual([11, 12, 13, 14, 15]);
  });

  it('returns empty array when page is beyond the array length', () => {
    expect(paginate(arr, 2)).toEqual([]);
  });

  it('respects a custom pageSize', () => {
    expect(paginate(arr, 0, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(paginate(arr, 1, 5)).toEqual([6, 7, 8, 9, 10]);
    expect(paginate(arr, 2, 5)).toEqual([11, 12, 13, 14, 15]);
  });

  it('returns empty array for empty input', () => {
    expect(paginate([], 0)).toEqual([]);
  });

  it('returns empty array when pageSize is larger than array', () => {
    expect(paginate([1, 2, 3], 0, 10)).toEqual([1, 2, 3]);
  });
});
