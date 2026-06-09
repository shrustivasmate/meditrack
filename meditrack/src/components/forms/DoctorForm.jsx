/**
 * DoctorForm — Add / Edit Doctor dialog form.
 *
 * Requirements: 8.3, 8.4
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

const EMPTY = {
  name:           '',
  specialization: '',
  department:     '',
  phone:          '',
  email:          '',
};

/**
 * @param {object}   props
 * @param {boolean}  props.open         - Controls dialog visibility
 * @param {Function} props.onClose      - Called when dialog should close
 * @param {Function} props.onSubmit     - Called with validated form data
 * @param {object}   [props.initialData] - Pre-populate fields for edit mode
 */
export default function DoctorForm({ open, onClose, onSubmit, initialData }) {
  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  // Populate / reset fields when dialog opens or initialData changes
  useEffect(() => {
    if (open) {
      if (initialData) {
        setFields({
          name:           initialData.name           ?? '',
          specialization: initialData.specialization ?? '',
          department:     initialData.department     ?? '',
          phone:          initialData.phone          ?? '',
          email:          initialData.email          ?? '',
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
    if (!Validator.required(fields.name))           errs.name           = 'Doctor name is required.';
    if (!Validator.required(fields.specialization)) errs.specialization = 'Specialization is required.';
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
      name:           fields.name.trim(),
      specialization: fields.specialization.trim(),
      department:     fields.department.trim(),
      phone:          fields.phone.trim(),
      email:          fields.email.trim(),
    });
    onClose();
  }

  const isEdit = Boolean(initialData?.id);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEdit ? 'Edit Doctor' : 'Add Doctor'}</DialogTitle>
      <form onSubmit={handleSubmit} noValidate>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {/* Full Name */}
            <TextField
              label="Full Name"
              value={fields.name}
              onChange={handleChange('name')}
              error={Boolean(errors.name)}
              helperText={errors.name ?? ' '}
              fullWidth
              required
            />

            {/* Specialization */}
            <TextField
              label="Specialization"
              value={fields.specialization}
              onChange={handleChange('specialization')}
              error={Boolean(errors.specialization)}
              helperText={errors.specialization ?? ' '}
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

            {/* Phone */}
            <TextField
              label="Phone"
              value={fields.phone}
              onChange={handleChange('phone')}
              fullWidth
            />

            {/* Email */}
            <TextField
              label="Email"
              type="email"
              value={fields.email}
              onChange={handleChange('email')}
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
