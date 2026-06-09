/**
 * Property 23: Search Suggestion Count Never Exceeds Five
 *
 * Validates: Requirements 12.4
 */

import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import { filterSuggestions } from '../SearchBar.jsx';

describe('Property 23: Search Suggestion Count Never Exceeds Five', () => {
  it('returns at most 5 suggestions, each containing the query (case-insensitive), for any query of length >= 2', () => {
    fc.assert(
      fc.property(
        // array of arbitrary strings
        fc.array(fc.string({ minLength: 0, maxLength: 50 }), { minLength: 0, maxLength: 100 }),
        // query of length >= 2
        fc.string({ minLength: 2, maxLength: 30 }),
        (suggestions, query) => {
          const result = filterSuggestions(suggestions, query);

          // Must never exceed 5 items
          if (result.length > 5) return false;

          // Every returned item must contain the query (case-insensitive)
          const lowerQuery = query.toLowerCase();
          for (const item of result) {
            if (!String(item).toLowerCase().includes(lowerQuery)) return false;
          }

          return true;
        }
      ),
      { numRuns: 20 }
    );
  });
});
