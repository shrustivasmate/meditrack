/**
 * Property-Based Tests for CSVExporter.js
 *
 * Property 25: CSV Export Contains All Displayed Rows and Required Columns
 *
 * **Validates: Requirements 14.2, 14.3**
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { buildCSV } from '../CSVExporter.js';

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

/**
 * A non-empty string safe for use as a column label (no commas, quotes, or newlines).
 * These restrictions match how labels are written directly into the CSV header without quoting.
 */
const safeLabelArb = fc.string({ minLength: 1, maxLength: 20 }).filter(
  (s) => !s.includes(',') && !s.includes('"') && !s.includes('\n')
);

/** A non-empty identifier string safe for use as an object key (field name). */
const safeFieldArb = fc.string({ minLength: 1, maxLength: 20 }).filter(
  (s) => s.trim().length > 0 && !s.includes('\n')
);

/** A column definition { label, field } */
const columnArb = fc.record({
  label: safeLabelArb,
  field: safeFieldArb,
});

/**
 * A non-empty array of columns with unique field names.
 * De-duplication ensures each column maps to a distinct key so row values are unambiguous.
 */
const columnsArb = fc
  .array(columnArb, { minLength: 1, maxLength: 6 })
  .map((cols) => {
    const seen = new Set();
    return cols.filter((c) => {
      if (seen.has(c.field)) return false;
      seen.add(c.field);
      return true;
    });
  })
  .filter((cols) => cols.length >= 1);

/** A single row object whose keys are the provided field names */
function rowArbFor(columns) {
  const fieldEntries = columns.map((c) => [
    c.field,
    fc.oneof(
      fc.string({ minLength: 0, maxLength: 20 }).filter((s) => !s.includes('\n')),
      fc.integer({ min: 0, max: 999 }),
      fc.constant(null),
    ),
  ]);
  return fc.record(Object.fromEntries(fieldEntries));
}

// ---------------------------------------------------------------------------
// Property 25: CSV Export Contains All Displayed Rows and Required Columns
// **Validates: Requirements 14.2, 14.3**
// ---------------------------------------------------------------------------

describe('Property 25: CSV Export Contains All Displayed Rows and Required Columns', () => {
  it('produces exactly one header row and one data row per entity, each field in the correct column', () => {
    fc.assert(
      fc.property(
        columnsArb.chain((columns) =>
          fc
            .array(rowArbFor(columns), { minLength: 0, maxLength: 20 })
            .map((rows) => ({ rows, columns }))
        ),
        ({ rows, columns }) => {
          const csv = buildCSV(rows, columns);

          // Split into lines; drop a trailing empty string caused by the
          // trailing newline when body is '' (empty rows case).
          const rawLines = csv.split('\n');
          const lines = (rawLines[rawLines.length - 1] === '' && rows.length === 0)
            ? rawLines.slice(0, -1)
            : rawLines;

          // --- Header line ---
          const headerLine = lines[0];
          const expectedHeader = columns.map((c) => c.label).join(',');
          expect(headerLine).toBe(expectedHeader);

          // --- Row count: header + one data line per row ---
          expect(lines).toHaveLength(rows.length + 1);

          // --- Each data row matches the expected serialization ---
          for (let r = 0; r < rows.length; r++) {
            const dataLine = lines[r + 1];
            const row = rows[r];
            const expectedDataLine = columns
              .map((c) => JSON.stringify(row[c.field] ?? ''))
              .join(',');
            expect(dataLine).toBe(expectedDataLine);
          }
        }
      ),
      { numRuns: 20 }
    );
  });

  it('header contains all and only the provided column labels in order', () => {
    fc.assert(
      fc.property(
        columnsArb,
        (columns) => {
          const csv = buildCSV([], columns);
          const headerLine = csv.split('\n')[0];
          const headerFields = headerLine.split(',');

          // Every column label must appear in the header
          for (const col of columns) {
            expect(headerFields).toContain(col.label);
          }

          // No extra columns
          expect(headerFields).toHaveLength(columns.length);

          // Labels appear in the same order as the columns definition
          for (let i = 0; i < columns.length; i++) {
            expect(headerFields[i]).toBe(columns[i].label);
          }
        }
      ),
      { numRuns: 20 }
    );
  });

  it('each entity produces exactly one data row in the output', () => {
    fc.assert(
      fc.property(
        columnsArb.chain((columns) =>
          fc
            .array(rowArbFor(columns), { minLength: 1, maxLength: 20 })
            .map((rows) => ({ rows, columns }))
        ),
        ({ rows, columns }) => {
          const csv = buildCSV(rows, columns);
          const lines = csv.split('\n');
          // lines[0] = header, lines[1..N] = data rows
          const dataLines = lines.slice(1);
          expect(dataLines).toHaveLength(rows.length);
        }
      ),
      { numRuns: 20 }
    );
  });
});
