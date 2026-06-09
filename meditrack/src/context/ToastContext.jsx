/**
 * ToastContext — lightweight single-toast notification state.
 *
 * Requirements: 16.1, 16.2, 16.3
 */

import { createContext, useState, useContext } from 'react';

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState({
    message: '',
    severity: 'success',
    open: false,
  });

  /**
   * Requirements: 16.1, 16.2, 16.3
   * Displays a toast notification. Replaces any currently visible toast.
   * Default duration: 3000ms for success, 5000ms for error.
   *
   * @param {string} message
   * @param {'success'|'error'|'warning'|'info'} [severity='success']
   * @param {number} [duration] - override default duration
   */
  function showToast(message, severity = 'success', duration) {
    const defaultDuration = severity === 'error' ? 5000 : 3000;
    setToast({
      message,
      severity,
      open: true,
      duration: duration ?? defaultDuration,
    });
  }

  function closeToast() {
    setToast(prev => ({ ...prev, open: false }));
  }

  return (
    <ToastContext.Provider value={{ toast, showToast, closeToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
