/**
 * Property-Based Tests for AppContext
 *
 * Property 12: CRUD Operations Round-Trip Through StorageService
 * Property 19: Cancellation Sets Status to Cancelled
 * Property 20: Reschedule Preserves Scheduled Status for Any Future Date
 *
 * Validates: Requirements 7.2, 8.2, 9.5, 11.4, 13.1, 13.2, 10.1, 10.2
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import * as fc from 'fast-check';
import React from 'react';

// Mock StorageService
vi.mock('../../services/StorageService.js', () => ({
  StorageService: {
    getPatients:      vi.fn(() => []),
    setPatients:      vi.fn(),
    getDoctors:       vi.fn(() => []),
    setDoctors:       vi.fn(),
    getAppointments:  vi.fn(() => []),
    setAppointments:  vi.fn(),
    getRecords:       vi.fn(() => []),
    setRecords:       vi.fn(),
  },
}));

import { StorageService } from '../../services/StorageService.js';
import { AppProvider, useApp } from '../AppContext.jsx';

// ── Wrapper ───────────────────────────────────────────────────────────────────

function wrapper({ children }) {
  return React.createElement(AppProvider, null, children);
}

// ── Arbitraries ───────────────────────────────────────────────────────────────

const patientDataArb = fc.record({
  fullName:   fc.string({ minLength: 1, maxLength: 50 }),
  age:        fc.integer({ min: 1, max: 120 }),
  gender:     fc.constantFrom('Male', 'Female', 'Other'),
  bloodGroup: fc.constantFrom('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
  phone:      fc.stringMatching(/^\d{10}$/),
  address:    fc.string({ minLength: 1, maxLength: 100 }),
});

const doctorDataArb = fc.record({
  fullName:       fc.string({ minLength: 1, maxLength: 50 }),
  specialization: fc.string({ minLength: 1, maxLength: 50 }),
  department:     fc.string({ minLength: 1, maxLength: 50 }),
  phone:          fc.stringMatching(/^\d{10}$/),
  email:          fc.emailAddress(),
});

const appointmentDataArb = fc.record({
  patientId:   fc.string({ minLength: 1, maxLength: 20 }),
  doctorId:    fc.string({ minLength: 1, maxLength: 20 }),
  patientName: fc.string({ minLength: 1, maxLength: 50 }),
  doctorName:  fc.string({ minLength: 1, maxLength: 50 }),
  department:  fc.string({ minLength: 1, maxLength: 50 }),
  date:        fc.string({ minLength: 10, maxLength: 10 }).filter(s => !isNaN(Date.parse(s))),
  time:        fc.stringMatching(/^\d{2}:\d{2}$/),
  status:      fc.constant('Scheduled'),
  notes:       fc.string({ maxLength: 100 }),
});

const recordDataArb = fc.record({
  patientId:    fc.string({ minLength: 1, maxLength: 20 }),
  doctorId:     fc.string({ minLength: 1, maxLength: 20 }),
  patientName:  fc.string({ minLength: 1, maxLength: 50 }),
  doctorName:   fc.string({ minLength: 1, maxLength: 50 }),
  visitDate:    fc.string({ minLength: 10, maxLength: 10 }).filter(s => !isNaN(Date.parse(s))),
  diagnosis:    fc.string({ minLength: 1, maxLength: 100 }),
  prescription: fc.string({ maxLength: 100 }),
  notes:        fc.string({ maxLength: 100 }),
});

// Future date: today + 1..365 days as "YYYY-MM-DD"
const futureDateArb = fc.integer({ min: 1, max: 365 }).map(days => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
});

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('Property 12: CRUD Round-Trip Through StorageService', () => {
  /**
   * **Validates: Requirements 7.2, 8.2, 9.5, 11.4, 13.1, 13.2**
   *
   * After calling add*, StorageService.setX must have been called with an
   * array containing the new entity's fields.
   */

  beforeEach(() => {
    vi.clearAllMocks();
    StorageService.getPatients.mockReturnValue([]);
    StorageService.getDoctors.mockReturnValue([]);
    StorageService.getAppointments.mockReturnValue([]);
    StorageService.getRecords.mockReturnValue([]);
  });

  it('addPatient — StorageService.setPatients is called with the new patient', () => {
    fc.assert(
      fc.property(patientDataArb, (data) => {
        StorageService.getPatients.mockReturnValue([]);
        StorageService.setPatients.mockClear();

        const { result } = renderHook(() => useApp(), { wrapper });

        let added;
        act(() => {
          added = result.current.addPatient(data);
        });

        expect(StorageService.setPatients).toHaveBeenCalledTimes(1);
        const persisted = StorageService.setPatients.mock.calls[0][0];
        expect(persisted).toHaveLength(1);
        expect(persisted[0]).toMatchObject(data);
        expect(persisted[0].id).toMatch(/^PAT-/);
        expect(added).toMatchObject(data);
      }),
      { numRuns: 20 }
    );
  });

  it('addDoctor — StorageService.setDoctors is called with the new doctor', () => {
    fc.assert(
      fc.property(doctorDataArb, (data) => {
        StorageService.getDoctors.mockReturnValue([]);
        StorageService.setDoctors.mockClear();

        const { result } = renderHook(() => useApp(), { wrapper });

        let added;
        act(() => {
          added = result.current.addDoctor(data);
        });

        expect(StorageService.setDoctors).toHaveBeenCalledTimes(1);
        const persisted = StorageService.setDoctors.mock.calls[0][0];
        expect(persisted).toHaveLength(1);
        expect(persisted[0]).toMatchObject(data);
        expect(persisted[0].id).toMatch(/^DOC-/);
        expect(added).toMatchObject(data);
      }),
      { numRuns: 20 }
    );
  });

  it('addAppointment — StorageService.setAppointments is called with the new appointment', () => {
    fc.assert(
      fc.property(appointmentDataArb, (data) => {
        StorageService.getAppointments.mockReturnValue([]);
        StorageService.setAppointments.mockClear();

        const { result } = renderHook(() => useApp(), { wrapper });

        let added;
        act(() => {
          added = result.current.addAppointment(data);
        });

        expect(StorageService.setAppointments).toHaveBeenCalledTimes(1);
        const persisted = StorageService.setAppointments.mock.calls[0][0];
        expect(persisted).toHaveLength(1);
        expect(persisted[0]).toMatchObject(data);
        expect(persisted[0].id).toMatch(/^APT-/);
        expect(added).toMatchObject(data);
      }),
      { numRuns: 20 }
    );
  });

  it('addRecord — StorageService.setRecords is called with the new record', () => {
    fc.assert(
      fc.property(recordDataArb, (data) => {
        StorageService.getRecords.mockReturnValue([]);
        StorageService.setRecords.mockClear();

        const { result } = renderHook(() => useApp(), { wrapper });

        let added;
        act(() => {
          added = result.current.addRecord(data);
        });

        expect(StorageService.setRecords).toHaveBeenCalledTimes(1);
        const persisted = StorageService.setRecords.mock.calls[0][0];
        expect(persisted).toHaveLength(1);
        expect(persisted[0]).toMatchObject(data);
        expect(persisted[0].id).toMatch(/^REC-/);
        expect(added).toMatchObject(data);
      }),
      { numRuns: 20 }
    );
  });
});

describe('Property 19: Cancellation Sets Status to Cancelled', () => {
  /**
   * **Validates: Requirements 10.1**
   *
   * For any appointment with status === 'Scheduled', after the cancel
   * operation, the appointment's status in StorageService must be 'Cancelled'.
   */

  beforeEach(() => {
    vi.clearAllMocks();
    StorageService.getPatients.mockReturnValue([]);
    StorageService.getDoctors.mockReturnValue([]);
    StorageService.getRecords.mockReturnValue([]);
  });

  it('updateAppointment with status Cancelled persists Cancelled status', () => {
    fc.assert(
      fc.property(
        appointmentDataArb,
        (data) => {
          const existingAppt = {
            id: 'APT-test-001',
            createdAt: new Date().toISOString(),
            ...data,
            status: 'Scheduled',
          };
          StorageService.getAppointments.mockReturnValue([existingAppt]);
          StorageService.setAppointments.mockClear();

          const { result } = renderHook(() => useApp(), { wrapper });

          act(() => {
            result.current.updateAppointment(existingAppt.id, { status: 'Cancelled' });
          });

          expect(StorageService.setAppointments).toHaveBeenCalledTimes(1);
          const persisted = StorageService.setAppointments.mock.calls[0][0];
          const updated = persisted.find(a => a.id === existingAppt.id);
          expect(updated.status).toBe('Cancelled');
        }
      ),
      { numRuns: 20 }
    );
  });
});

describe('Property 20: Reschedule Preserves Scheduled Status for Any Future Date', () => {
  /**
   * **Validates: Requirements 10.2**
   *
   * For any appointment with status === 'Scheduled' and any future date/time,
   * after a reschedule, status must remain 'Scheduled' and date/time must equal new values.
   */

  beforeEach(() => {
    vi.clearAllMocks();
    StorageService.getPatients.mockReturnValue([]);
    StorageService.getDoctors.mockReturnValue([]);
    StorageService.getRecords.mockReturnValue([]);
  });

  it('updateAppointment with new future date preserves Scheduled status', () => {
    fc.assert(
      fc.property(
        appointmentDataArb,
        futureDateArb,
        fc.stringMatching(/^\d{2}:\d{2}$/),
        (data, newDate, newTime) => {
          const existingAppt = {
            id: 'APT-test-002',
            createdAt: new Date().toISOString(),
            ...data,
            status: 'Scheduled',
          };
          StorageService.getAppointments.mockReturnValue([existingAppt]);
          StorageService.setAppointments.mockClear();

          const { result } = renderHook(() => useApp(), { wrapper });

          act(() => {
            result.current.updateAppointment(existingAppt.id, { date: newDate, time: newTime });
          });

          expect(StorageService.setAppointments).toHaveBeenCalledTimes(1);
          const persisted = StorageService.setAppointments.mock.calls[0][0];
          const updated = persisted.find(a => a.id === existingAppt.id);
          expect(updated.status).toBe('Scheduled');
          expect(updated.date).toBe(newDate);
          expect(updated.time).toBe(newTime);
        }
      ),
      { numRuns: 20 }
    );
  });
});
