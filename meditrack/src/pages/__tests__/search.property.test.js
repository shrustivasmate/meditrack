/**
 * Property 16: Patient and Doctor Search Filter is Case-Insensitive and Correct
 *
 * Validates: Requirements 7.8, 8.7, 12.1, 12.2
 */

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { filterByName } from '../PatientsPage.jsx';

describe('Property 16: Patient and Doctor Search Filter is Case-Insensitive and Correct', () => {
  it('result contains only items whose fullName contains query (case-insensitive)', () => {
    fc.assert(
      fc.property(
        // Array of items with fullName strings
        fc.array(
          fc.record({ fullName: fc.string({ minLength: 0, maxLength: 50 }) }),
          { minLength: 0, maxLength: 30 }
        ),
        // Arbitrary query string
        fc.string({ minLength: 0, maxLength: 20 }),
        (items, query) => {
          const result = filterByName(items, query);
          const lowerQuery = query.toLowerCase();

          // Every returned item must contain the query (case-insensitive)
          for (const item of result) {
            const nameContains = String(item.fullName ?? '').toLowerCase().includes(lowerQuery);
            if (!nameContains) return false;
          }

          // Every item that contains the query must be in the result
          for (const item of items) {
            const nameContains = String(item.fullName ?? '').toLowerCase().includes(lowerQuery);
            const inResult = result.some((r) => r === item);
            if (nameContains && !inResult) return false;
          }

          return true;
        }
      ),
      { numRuns: 20 }
    );
  });

  it('empty query returns all items', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({ fullName: fc.string({ minLength: 0, maxLength: 50 }) }),
          { minLength: 0, maxLength: 30 }
        ),
        (items) => {
          const result = filterByName(items, '');
          return result.length === items.length;
        }
      ),
      { numRuns: 20 }
    );
  });
});
