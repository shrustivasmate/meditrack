/**
 * Unit Tests for StorageService
 * Requirements: 13.1, 13.2, 13.3
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { StorageService } from '../StorageService.js';

// Use the jsdom localStorage provided by the test environment.
// Clear it before each test to ensure isolation.
beforeEach(() => {
  localStorage.clear();
});

// ---------------------------------------------------------------------------
// Collection round-trips (Requirements 13.1, 13.2)
// ---------------------------------------------------------------------------

describe('StorageService — users round-trip', () => {
  it('setUsers then getUsers returns the same array', () => {
    const users = [
      { id: 'u1', fullName: 'Alice', email: 'alice@example.com', role: 'Admin' },
      { id: 'u2', fullName: 'Bob',   email: 'bob@example.com',   role: 'Patient' },
    ];
    StorageService.setUsers(users);
    expect(StorageService.getUsers()).toEqual(users);
  });
});

describe('StorageService — patients round-trip', () => {
  it('setPatients then getPatients returns the same array', () => {
    const patients = [
      { id: 'PAT-1', fullName: 'Carol', age: 30, gender: 'Female' },
    ];
    StorageService.setPatients(patients);
    expect(StorageService.getPatients()).toEqual(patients);
  });
});

describe('StorageService — doctors round-trip', () => {
  it('setDoctors then getDoctors returns the same array', () => {
    const doctors = [
      { id: 'DOC-1', fullName: 'Dr. Dave', specialization: 'Cardiology' },
    ];
    StorageService.setDoctors(doctors);
    expect(StorageService.getDoctors()).toEqual(doctors);
  });
});

describe('StorageService — appointments round-trip', () => {
  it('setAppointments then getAppointments returns the same array', () => {
    const appointments = [
      { id: 'APT-1', patientId: 'PAT-1', doctorId: 'DOC-1', status: 'Scheduled', date: '2025-08-01' },
    ];
    StorageService.setAppointments(appointments);
    expect(StorageService.getAppointments()).toEqual(appointments);
  });
});

describe('StorageService — records round-trip', () => {
  it('setRecords then getRecords returns the same array', () => {
    const records = [
      { id: 'REC-1', patientId: 'PAT-1', doctorId: 'DOC-1', diagnosis: 'Flu', visitDate: '2025-07-01' },
    ];
    StorageService.setRecords(records);
    expect(StorageService.getRecords()).toEqual(records);
  });
});

// ---------------------------------------------------------------------------
// Session (Requirements 13.1, 13.2)
// ---------------------------------------------------------------------------

describe('StorageService — session', () => {
  it('setSession then getSession returns the stored session object', () => {
    const session = { userId: 'u1', role: 'Admin' };
    StorageService.setSession(session);
    expect(StorageService.getSession()).toEqual(session);
  });

  it('clearSession then getSession returns null', () => {
    StorageService.setSession({ userId: 'u1', role: 'Patient' });
    StorageService.clearSession();
    // After clear, localStorage.getItem returns null; JSON.parse(null) === null
    expect(StorageService.getSession()).toBeNull();
  });

  it('getSession returns null when nothing has been stored', () => {
    expect(StorageService.getSession()).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Theme (Requirement 15.4 / StorageService interface)
// ---------------------------------------------------------------------------

describe('StorageService — theme', () => {
  it('setTheme then getTheme returns the stored mode', () => {
    StorageService.setTheme('dark');
    expect(StorageService.getTheme()).toBe('dark');
  });

  it('setTheme to "light" then getTheme returns "light"', () => {
    StorageService.setTheme('light');
    expect(StorageService.getTheme()).toBe('light');
  });

  it('getTheme returns "light" as default when nothing has been stored', () => {
    // localStorage is cleared in beforeEach, so key is absent → null ?? 'light'
    expect(StorageService.getTheme()).toBe('light');
  });
});

// ---------------------------------------------------------------------------
// Graceful recovery when localStorage is empty (Requirement 13.3)
// ---------------------------------------------------------------------------

describe('StorageService — graceful recovery on empty localStorage', () => {
  it('getUsers returns [] when localStorage is empty', () => {
    expect(StorageService.getUsers()).toEqual([]);
  });

  it('getPatients returns [] when localStorage is empty', () => {
    expect(StorageService.getPatients()).toEqual([]);
  });

  it('getDoctors returns [] when localStorage is empty', () => {
    expect(StorageService.getDoctors()).toEqual([]);
  });

  it('getAppointments returns [] when localStorage is empty', () => {
    expect(StorageService.getAppointments()).toEqual([]);
  });

  it('getRecords returns [] when localStorage is empty', () => {
    expect(StorageService.getRecords()).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Graceful recovery on invalid JSON (Requirement 13.3)
// ---------------------------------------------------------------------------

describe('StorageService — graceful recovery on corrupt JSON', () => {
  it('getUsers returns [] when localStorage holds invalid JSON', () => {
    localStorage.setItem('meditrack_users', 'NOT_JSON{{{{');
    expect(StorageService.getUsers()).toEqual([]);
  });

  it('getPatients returns [] when localStorage holds invalid JSON', () => {
    localStorage.setItem('meditrack_patients', '{broken');
    expect(StorageService.getPatients()).toEqual([]);
  });

  it('getAppointments returns [] when localStorage holds invalid JSON', () => {
    localStorage.setItem('meditrack_appointments', 'undefined');
    expect(StorageService.getAppointments()).toEqual([]);
  });
});
