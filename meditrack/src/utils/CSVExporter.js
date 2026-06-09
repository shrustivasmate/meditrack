/**
 * CSVExporter utility
 * Requirements: 14.1, 14.2, 14.3
 */

/**
 * Builds a CSV string from rows and column definitions (pure function, no side effects).
 *
 * @param {Object[]} rows     - Array of data objects.
 * @param {{ label: string, field: string }[]} columns - Column definitions.
 * @returns {string} The CSV string.
 */
export function buildCSV(rows, columns) {
  const header = columns.map(c => c.label).join(',');
  const body = rows.map(row =>
    columns.map(c => JSON.stringify(row[c.field] ?? '')).join(',')
  ).join('\n');
  return `${header}\n${body}`;
}

/**
 * Converts an array of row objects into a CSV string and triggers a file download.
 *
 * @param {Object[]} rows     - Array of data objects.
 * @param {{ label: string, field: string }[]} columns - Column definitions.
 * @param {string}   filename - The name of the downloaded file (e.g. "patients.csv").
 */
export function exportToCSV(rows, columns, filename) {
  const csv = buildCSV(rows, columns);
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
