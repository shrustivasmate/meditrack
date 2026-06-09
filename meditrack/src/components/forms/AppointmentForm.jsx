/**
 * AppointmentForm — Book / Reschedule Appointment dialog form.
 *
 * Requirements: 9.1, 9.2, 9.3, 9.4, 10.3
 */

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
} from '@mui/material';
import { Validator } from '../../utils/Validator.js';
import { useAuth } from '../../context/AuthContext.jsx';

const EMPTY = {
  patientName: '',
  doctorName:  '',
  department:  '',
  date:        '',
  time:        '',
};

/**
 * @param {object}   props
 * @param {boolean}  props.open         - Controls dialog visibility
 * @param {Function} props.onClose      - Called when dialog should close
 * @param {Function} props.onSubmit     - Called with validated form data
 * @param {object}   [props.initialData] - Pre-populate fields for reschedule / edit mode
 * @param {'book'|'reschedule'} [props.mode] - Controls dialog title
 */
export default function AppointmentForm({ open, onClose, onSubmit, initialData, mode = 'book' }) {
  const { currentUser } = useAuth();
  const isPatientRole = currentUser?.role === 'Patient';

  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  // Populate / reset fields when dialog opens or initialData changes
  useEffect(() => {
    if (open) {
      if (initialData) {
        setFields({
          patientName: initialData.patientName ?? (isPatientRole ? (currentUser?.fullName ?? '') : ''),
          doctorName:  initialData.doctorName  ?? '',
          department:  initialData.department  ?? '',
          date:        initialData.date        ?? '',
          time:        initialData.time        ?? '',
        });
      } else {
        setFields({
          ...EMPTY,
          patientName: isPatientRole ? (currentUser?.fullName ?? '') : '',
        });
      }
      setErrors({});
    }
  }, [open, initialData, isPatientRole, currentUser]);

  function handleChange(field) {
    return (e) => setFields((prev) => ({ ...prev, [field]: e.target.value }));
  }

  function validate() {
    const errs = {};
    const patientVal = isPatientRole ? (currentUser?.fullName ?? '') : fields.patientName;
    if (!Validator.required(patientVal))         errs.patientName = 'A patient must be selected.';
    if (!Validator.required(fields.doctorName))  errs.doctorName  = 'A doctor must be selected.';
    if (fields.date && !Validator.dateNotInPast(fields.date))
      errs.date = 'Appointment date cannot be in the past.';
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    onSubmit({
      patientName: isPatientRole ? (currentUser?.fullName ?? '') : fields.patientName.trim(),
      doctorName:  fields.doctorName.trim(),
      department:  fields.department.trim(),
      date:        fields.date,
      time:        fields.time,
    });
    onClose();
  }

  const title = mode === 'reschedule' ? 'Reschedule Appointment' : 'Book Appointment';

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      <form onSubmit={handleSubmit} noValidate>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {/* Patient */}
            {isPatientRole ? (
              <TextField
                label="Patient"
                value={currentUser?.fullName ?? ''}
                InputProps={{ readOnly: true }}
                fullWidth
              />
            ) : (
              <TextField
                label="Patient Name"
                value={fields.patientName}
                onChange={handleChange('patientName')}
                error={Boolean(errors.patientName)}
                helperText={errors.patientName ?? ' '}
                fullWidth
                required
              />
            )}

            {/* Doctor */}
            <TextField
              label="Doctor Name"
              value={fields.doctorName}
              onChange={handleChange('doctorName')}
              error={Boolean(errors.doctorName)}
              helperText={errors.doctorName ?? ' '}
              fullWidth
              required
            />

            {/* Department */}
            <TextField
              label="Department"
              value={fields.department}
              onChange={handleChange('department')}
              fullWidth
            />

            {/* Date */}
            <TextField
              label="Date"
              type="date"
              value={fields.date}
              onChange={handleChange('date')}
              error={Boolean(errors.date)}
              helperText={errors.date ?? ' '}
              InputLabelProps={{ shrink: true }}
              fullWidth
              required
            />

            {/* Time */}
            <TextField
              label="Time"
              type="time"
              value={fields.time}
              onChange={handleChange('time')}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} color="inherit">Cancel</Button>
          <Button type="submit" variant="contained">Save</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
