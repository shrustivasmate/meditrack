/**
 * StatusChip — colored MUI Chip for appointment status.
 *
 * Requirements: 10.4
 */

import { Chip } from '@mui/material';

/** Maps Appointment_Status to MUI Chip color */
const STATUS_COLOR = {
  Scheduled: 'primary',
  Completed: 'success',
  Cancelled: 'error',
};

/**
 * @param {object} props
 * @param {string} props.status - 'Scheduled' | 'Completed' | 'Cancelled'
 */
export default function StatusChip({ status }) {
  const color = STATUS_COLOR[status] ?? 'default';
  return <Chip label={status} color={color} size="small" />;
}
