/**
 * Property 22: Patient Can Only Access Their Own Medical Records
 *
 * Validates: Requirements 11.7
 */

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { filterRecordsByPatient } from '../MedicalRecordsPage.jsx';

const recordArb = fc.record({
  id:        fc.string({ minLength: 1, maxLength: 10 }),
  patientId: fc.string({ minLength: 1, maxLength: 10 }),
  diagnosis: fc.string({ minLength: 0, maxLength: 30 }),
});

describe('Property 22: Patient Can Only Access Their Own Medical Records', () => {
  it('result contains only records where patientId exactly matches the given id', () => {
    fc.assert(
      fc.property(
        fc.array(recordArb, { minLength: 0, maxLength: 30 }),
        fc.string({ minLength: 1, maxLength: 10 }),
        (records, patientId) => {
          const result = filterRecordsByPatient(records, patientId);

          // Every returned record must have the matching patientId
          for (const record of result) {
            if (record.patientId !== patientId) return false;
          }

          // Every record with a matching patientId must appear in result
          for (const record of records) {
            if (record.patientId === patientId) {
              const inResult = result.some((r) => r.id === record.id);
              if (!inResult) return false;
            }
          }

          return true;
        }
      ),
      { numRuns: 20 }
    );
  });

  it('result excludes records with different patientIds', () => {
    fc.assert(
      fc.property(
        fc.array(recordArb, { minLength: 1, maxLength: 30 }),
        fc.string({ minLength: 1, maxLength: 10 }),
        (records, patientId) => {
          const result = filterRecordsByPatient(records, patientId);

          // No record with a different patientId should appear in result
          const wrongRecords = result.filter((r) => r.patientId !== patientId);
          return wrongRecords.length === 0;
        }
      ),
      { numRuns: 20 }
    );
  });
});
