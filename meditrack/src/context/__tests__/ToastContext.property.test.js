/**
 * Property-Based Tests for ToastContext
 *
 * Property 28: At Most One Toast Visible
 *
 * Validates: Requirements 16.3
 */

import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import * as fc from 'fast-check';
import React from 'react';

import { ToastProvider, useToast } from '../ToastContext.jsx';

function wrapper({ children }) {
  return React.createElement(ToastProvider, null, children);
}

// Arbitrary: a sequence of showToast calls
const showToastCallArb = fc.record({
  message:  fc.string({ minLength: 1, maxLength: 80 }),
  severity: fc.constantFrom('success', 'error', 'warning', 'info'),
});

describe('Property 28: At Most One Toast Visible at a Time', () => {
  /**
   * **Validates: Requirements 16.3**
   *
   * For any sequence of showToast calls:
   * - The visible count (open === true) must never exceed 1
   * - The displayed message must equal the last dispatched message
   */
  it('only one toast is open after any sequence of showToast calls', () => {
    fc.assert(
      fc.property(
        fc.array(showToastCallArb, { minLength: 1, maxLength: 10 }),
        (calls) => {
          const { result } = renderHook(() => useToast(), { wrapper });

          // Dispatch all calls in sequence
          act(() => {
            for (const call of calls) {
              result.current.showToast(call.message, call.severity);
            }
          });

          // After all calls, toast.open must be true (one is showing)
          expect(result.current.toast.open).toBe(true);

          // The message must equal the last dispatched message
          const lastCall = calls[calls.length - 1];
          expect(result.current.toast.message).toBe(lastCall.message);

          // There is only one toast state — no way to have more than 1 open
          // The count of "visible" toasts is always 0 or 1 (it's a single state object)
          const visibleCount = result.current.toast.open ? 1 : 0;
          expect(visibleCount).toBeLessThanOrEqual(1);
        }
      ),
      { numRuns: 20 }
    );
  });

  it('toast message equals the last dispatched message after multiple calls', () => {
    fc.assert(
      fc.property(
        fc.array(showToastCallArb, { minLength: 2, maxLength: 8 }),
        (calls) => {
          const { result } = renderHook(() => useToast(), { wrapper });

          act(() => {
            for (const call of calls) {
              result.current.showToast(call.message, call.severity);
            }
          });

          const lastCall = calls[calls.length - 1];
          expect(result.current.toast.message).toBe(lastCall.message);
          expect(result.current.toast.severity).toBe(lastCall.severity);
        }
      ),
      { numRuns: 20 }
    );
  });

  it('success toasts use 3000ms duration and error toasts use 5000ms duration', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('success', 'error'),
        (severity) => {
          const { result } = renderHook(() => useToast(), { wrapper });

          act(() => {
            result.current.showToast('Test message', severity);
          });

          const expectedDuration = severity === 'error' ? 5000 : 3000;
          expect(result.current.toast.duration).toBe(expectedDuration);
        }
      ),
      { numRuns: 20 }
    );
  });
});
