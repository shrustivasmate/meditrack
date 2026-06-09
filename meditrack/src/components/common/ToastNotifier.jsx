/**
 * ToastNotifier — single-notification Snackbar powered by ToastContext.
 *
 * Requirements: 16.1, 16.2, 16.3
 */

import { Snackbar, Alert } from '@mui/material';
import { useToast } from '../../context/ToastContext.jsx';

export default function ToastNotifier() {
  const { toast, closeToast } = useToast();

  return (
    <Snackbar
      open={toast.open}
      autoHideDuration={toast.duration}
      onClose={closeToast}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      {/* Alert must be wrapped so Snackbar can clone it properly */}
      <Alert
        onClose={closeToast}
        severity={toast.severity}
        variant="filled"
        sx={{ width: '100%' }}
      >
        {toast.message}
      </Alert>
    </Snackbar>
  );
}
