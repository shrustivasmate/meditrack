/**
 * Property-Based Tests for StorageService
 *
 * Property 24: StorageService Deserializes Null/Invalid JSON to Empty Array
 * Validates: Requirements 13.3
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as fc from 'fast-check';

// We import getCollection indirectly via the exported StorageService methods.
// To test the internal getCollection behavior, we exercise it through
// StorageService getters which all delegate to getCollection.
import { StorageService } from '../StorageService.js';

/**
 * **Validates: Requirements 13.3**
 *
 * Property 24: For any localStorage key that holds null or a string that is
 * not valid JSON, StorageService.getCollection must return [] and must not throw.
 */
describe('Property 24: StorageService Deserializes Null/Invalid JSON to Empty Array', () => {
  // The collection getter methods that delegate to getCollection
  const collectionGetters = [
    { name: 'getUsers',        key: 'meditrack_users',        fn: () => StorageService.getUsers() },
    { name: 'getPatients',     key: 'meditrack_patients',     fn: () => StorageService.getPatients() },
    { name: 'getDoctors',      key: 'meditrack_doctors',      fn: () => StorageService.getDoctors() },
    { name: 'getAppointments', key: 'meditrack_appointments', fn: () => StorageService.getAppointments() },
    { name: 'getRecords',      key: 'meditrack_records',      fn: () => StorageService.getRecords() },
  ];

  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('returns [] and does not throw when localStorage returns null for any collection key', () => {
    // null is what localStorage.getItem returns for missing keys
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });

    fc.assert(
      fc.property(
        fc.constantFrom(...collectionGetters),
        (getter) => {
          let result;
          expect(() => { result = getter.fn(); }).not.toThrow();
          expect(Array.isArray(result)).toBe(true);
          expect(result).toHaveLength(0);
        }
      ),
      { numRuns: 20 }
    );
  });

  it('returns [] and does not throw when localStorage holds invalid (non-JSON) strings for any collection key', () => {
    // Arbitrary strings that are NOT valid JSON
    const invalidJsonArb = fc.oneof(
      fc.constant(''),
      fc.constant('undefined'),
      fc.constant('null-ish'),
      fc.constant('{bad json}'),
      fc.constant('[unclosed'),
      fc.constant('plain text'),
      // Random strings excluding ones that happen to be valid JSON primitives
      fc.string({ minLength: 1 }).filter((s) => {
        try { JSON.parse(s); return false; } catch { return true; }
      })
    );

    fc.assert(
      fc.property(
        fc.constantFrom(...collectionGetters),
        invalidJsonArb,
        (getter, invalidJson) => {
          vi.stubGlobal('localStorage', {
            getItem: () => invalidJson,
            setItem: vi.fn(),
            removeItem: vi.fn(),
            clear: vi.fn(),
          });

          let result;
          expect(() => { result = getter.fn(); }).not.toThrow();
          expect(Array.isArray(result)).toBe(true);
          expect(result).toHaveLength(0);
        }
      ),
      { numRuns: 20 }
    );
  });
});
