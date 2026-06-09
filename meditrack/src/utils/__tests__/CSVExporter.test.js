/**
 * Unit Tests for CSVExporter.js
 * Requirements: 14.2, 14.3
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { exportToCSV } from '../CSVExporter.js';

// ---------------------------------------------------------------------------
// Helpers to capture the CSV string written to the Blob constructor
// ---------------------------------------------------------------------------

let capturedCSV = '';
let anchorElement;

beforeEach(() => {
  capturedCSV = '';

  // Mock Blob to capture the CSV string
  vi.stubGlobal('Blob', class MockBlob {
    constructor(parts) {
      capturedCSV = parts[0];
    }
  });

  // Mock URL.createObjectURL and URL.revokeObjectURL
  vi.stubGlobal('URL', {
    createObjectURL: vi.fn(() => 'blob:mock-url'),
    revokeObjectURL: vi.fn(),
  });

  // Mock document.createElement to intercept anchor creation
  anchorElement = { href: '', download: '', click: vi.fn() };
  vi.spyOn(document, 'createElement').mockImplementation((tag) => {
    if (tag === 'a') return anchorElement;
    return document.createElement.wrappedMethod
      ? document.createElement.wrappedMethod(tag)
      : {};
  });
});

// ---------------------------------------------------------------------------
// Header row
// ---------------------------------------------------------------------------

describe('exportToCSV — header row', () => {
  it('writes column labels as the first line', () => {
    const columns = [
      { label: 'Name', field: 'name' },
      { label: 'Age', field: 'age' },
    ];
    exportToCSV([{ name: 'Alice', age: 30 }], columns, 'test.csv');
    const lines = capturedCSV.split('\n');
    expect(lines[0]).toBe('Name,Age');
  });

  it('header matches the exact labels provided, in order', () => {
    const columns = [
      { label: 'ID', field: 'id' },
      { label: 'Email', field: 'email' },
      { label: 'Role', field: 'role' },
    ];
    exportToCSV([], columns, 'out.csv');
    const header = capturedCSV.split('\n')[0];
    expect(header).toBe('ID,Email,Role');
  });
});

// ---------------------------------------------------------------------------
// Empty rows
// ---------------------------------------------------------------------------

describe('exportToCSV — empty rows', () => {
  it('produces only a header line when rows is empty', () => {
    const columns = [{ label: 'Name', field: 'name' }];
    exportToCSV([], columns, 'empty.csv');
    // Header + empty body: "Name\n"
    const lines = capturedCSV.split('\n');
    expect(lines[0]).toBe('Name');
    // body is empty string → second line is ''
    expect(lines[1]).toBe('');
  });
});

// ---------------------------------------------------------------------------
// Single row
// ---------------------------------------------------------------------------

describe('exportToCSV — single row', () => {
  it('produces exactly two lines for one row', () => {
    const columns = [
      { label: 'Patient', field: 'patient' },
      { label: 'Status', field: 'status' },
    ];
    const rows = [{ patient: 'Alice', status: 'Scheduled' }];
    exportToCSV(rows, columns, 'single.csv');
    const lines = capturedCSV.split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toBe('Patient,Status');
    expect(lines[1]).toBe('"Alice","Scheduled"');
  });

  it('uses JSON.stringify for cell values (adds quotes)', () => {
    const columns = [{ label: 'Name', field: 'name' }];
    exportToCSV([{ name: 'Bob' }], columns, 'q.csv');
    const dataLine = capturedCSV.split('\n')[1];
    // JSON.stringify('Bob') === '"Bob"'
    expect(dataLine).toBe('"Bob"');
  });

  it('handles null/undefined fields by replacing with empty string', () => {
    const columns = [
      { label: 'A', field: 'a' },
      { label: 'B', field: 'b' },
    ];
    exportToCSV([{ a: 'present' }], columns, 'nullfield.csv');
    const dataLine = capturedCSV.split('\n')[1];
    // row.b is undefined → ?? '' → JSON.stringify('') === '""'
    expect(dataLine).toBe('"present",""');
  });
});

// ---------------------------------------------------------------------------
// Multiple rows
// ---------------------------------------------------------------------------

describe('exportToCSV — multiple rows', () => {
  it('produces header + one line per row', () => {
    const columns = [
      { label: 'Name', field: 'name' },
      { label: 'Age', field: 'age' },
    ];
    const rows = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 },
      { name: 'Carol', age: 40 },
    ];
    exportToCSV(rows, columns, 'multi.csv');
    const lines = capturedCSV.split('\n');
    expect(lines).toHaveLength(4); // header + 3 data rows
    expect(lines[0]).toBe('Name,Age');
    expect(lines[1]).toBe('"Alice",30');
    expect(lines[2]).toBe('"Bob",25');
    expect(lines[3]).toBe('"Carol",40');
  });

  it('correctly handles numeric values without quotes (JSON.stringify passes them through)', () => {
    const columns = [{ label: 'Score', field: 'score' }];
    const rows = [{ score: 100 }, { score: 0 }];
    exportToCSV(rows, columns, 'nums.csv');
    const lines = capturedCSV.split('\n');
    expect(lines[1]).toBe('100');
    expect(lines[2]).toBe('0');
  });
});

// ---------------------------------------------------------------------------
// Download mechanics
// ---------------------------------------------------------------------------

describe('exportToCSV — download trigger', () => {
  it('sets the correct filename on the anchor element', () => {
    exportToCSV([], [{ label: 'X', field: 'x' }], 'report.csv');
    expect(anchorElement.download).toBe('report.csv');
  });

  it('calls anchor.click() exactly once', () => {
    exportToCSV([], [{ label: 'X', field: 'x' }], 'report.csv');
    expect(anchorElement.click).toHaveBeenCalledTimes(1);
  });

  it('calls URL.createObjectURL once and URL.revokeObjectURL once', () => {
    exportToCSV([], [{ label: 'X', field: 'x' }], 'report.csv');
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
  });
});
