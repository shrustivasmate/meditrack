/**
 * Property-Based Tests for ThemeContext
 *
 * Property 27: Theme Initialization Reads Persisted Preference Before Render
 *
 * Validates: Requirements 15.4
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import * as fc from 'fast-check';
import React from 'react';

// Mock StorageService before importing the module under test
vi.mock('../../services/StorageService.js', () => ({
  StorageService: {
    getTheme: vi.fn(() => 'light'),
    setTheme: vi.fn(),
  },
}));

import { StorageService } from '../../services/StorageService.js';
import { ThemeProvider, useTheme } from '../ThemeContext.jsx';

// ── Wrapper ───────────────────────────────────────────────────────────────────

function wrapper({ children }) {
  return React.createElement(ThemeProvider, null, children);
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('Property 27: Theme Initialization Reads Persisted Preference Before Render', () => {
  /**
   * **Validates: Requirements 15.4**
   *
   * For any previously saved theme value ('light' or 'dark') in StorageService,
   * the ThemeProvider must initialize with that exact value on mount, so the
   * first rendered theme matches the stored preference.
   */

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initializes with the exact mode returned by StorageService.getTheme', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('light', 'dark'),
        (storedMode) => {
          // Arrange: set the mock to return a specific stored mode
          StorageService.getTheme.mockReturnValue(storedMode);

          // Act: render the hook inside the ThemeProvider wrapper
          const { result } = renderHook(() => useTheme(), { wrapper });

          // Assert: the initialized mode must match the stored preference
          expect(result.current.mode).toBe(storedMode);

          // Verify StorageService.getTheme was called during initialization
          expect(StorageService.getTheme).toHaveBeenCalled();
        }
      ),
      { numRuns: 20 }
    );
  });
});
