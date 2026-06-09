/**
 * MedicalRecordForm — Add / Edit Medical Record dialog form.
 *
 * Requirements: 11.2, 11.3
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
  visitDate:   '',
  diagnosis:   '',
  prescription:'',
  notes:       '',
};

/**
 * @param {object}   props
 * @param {boolean}  props.open         - Controls dialog visibility
 * @param {Function} props.onClose      - Called when dialog should close
 * @param {Function} props.onSubmit     - Called with validated form data
 * @param {object}   [props.initialData] - Pre-populate fields for edit mode
 */
export default function MedicalRecordForm({ open, onClose, onSubmit, initialData }) {
  const { currentUser } = useAuth();
  const isDoctorRole = currentUser?.role === 'Doctor';

  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  // Populate / reset fields when dialog opens or initialData changes
  useEffect(() => {
    if (open) {
      if (initialData) {
        setFields({
          patientName:  initialData.patientName  ?? '',
          visitDate:    initialData.visitDate    ?? '',
          diagnosis:    initialData.diagnosis    ?? '',
          prescription: initialData.prescription ?? '',
          notes:        initialData.notes        ?? '',
        });
      } else {
        setFields(EMPTY);
      }
      setErrors({});
    }
  }, [open, initialData]);

  function handleChange(field) {
    return (e) => setFields((prev) => ({ ...prev, [field]: e.target.value }));
  }

  function validate() {
    const errs = {};
    if (!Validator.required(fields.diagnosis))  errs.diagnosis  = 'Diagnosis is required.';
    if (!Validator.required(fields.visitDate))  errs.visitDate  = 'Visit date is required.';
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
      patientName:  fields.patientName.trim(),
      visitDate:    fields.visitDate,
      diagnosis:    fields.diagnosis.trim(),
      prescription: fields.prescription.trim(),
      notes:        fields.notes.trim(),
    });
    onClose();
  }

  const isEdit = Boolean(initialData?.id);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEdit ? 'Edit Medical Record' : 'Add Medical Record'}</DialogTitle>
      <form onSubmit={handleSubmit} noValidate>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {/* Patient Name — read-only for Doctor role */}
            <TextField
              label="Patient Name"
              value={fields.patientName}
              onChange={handleChange('patientName')}
              InputProps={{ readOnly: isDoctorRole }}
              fullWidth
            />

            {/* Visit Date */}
            <TextField
              label="Visit Date"
              type="date"
              value={fields.visitDate}
              onChange={handleChange('visitDate')}
              error={Boolean(errors.visitDate)}
              helperText={errors.visitDate ?? ' '}
              InputLabelProps={{ shrink: true }}
              fullWidth
              required
            />

            {/* Diagnosis */}
            <TextField
              label="Diagnosis"
              value={fields.diagnosis}
              onChange={handleChange('diagnosis')}
              error={Boolean(errors.diagnosis)}
              helperText={errors.diagnosis ?? ' '}
              multiline
              minRows={2}
              fullWidth
              required
            />

            {/* Prescription */}
            <TextField
              label="Prescription"
              value={fields.prescription}
              onChange={handleChange('prescription')}
              multiline
              minRows={2}
              fullWidth
            />

            {/* Notes */}
            <TextField
              label="Notes"
              value={fields.notes}
              onChange={handleChange('notes')}
              multiline
              minRows={2}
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
