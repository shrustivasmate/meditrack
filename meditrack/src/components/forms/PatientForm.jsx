/**
 * PatientForm — Add / Edit Patient dialog form.
 *
 * Requirements: 7.3, 7.4, 7.5
 */

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Stack,
} from '@mui/material';
import { Validator } from '../../utils/Validator.js';

const EMPTY = {
  name: '',
  age: '',
  gender: '',
  bloodGroup: '',
  phone: '',
  address: '',
};

/**
 * @param {object}   props
 * @param {boolean}  props.open        - Controls dialog visibility
 * @param {Function} props.onClose     - Called when dialog should close
 * @param {Function} props.onSubmit    - Called with validated form data
 * @param {object}   [props.initialData] - Pre-populate fields for edit mode
 */
export default function PatientForm({ open, onClose, onSubmit, initialData }) {
  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  // Populate / reset fields when dialog opens or initialData changes
  useEffect(() => {
    if (open) {
      if (initialData) {
        setFields({
          name:       initialData.name       ?? '',
          age:        initialData.age        != null ? String(initialData.age) : '',
          gender:     initialData.gender     ?? '',
          bloodGroup: initialData.bloodGroup ?? '',
          phone:      initialData.phone      ?? '',
          address:    initialData.address    ?? '',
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
    if (!Validator.required(fields.name))  errs.name  = 'Patient name is required.';
    if (!Validator.age(fields.age))        errs.age   = 'Age must be greater than zero.';
    if (!Validator.phone(fields.phone))    errs.phone = 'Enter a valid phone number.';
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
      name:       fields.name.trim(),
      age:        Number(fields.age),
      gender:     fields.gender,
      bloodGroup: fields.bloodGroup.trim(),
      phone:      fields.phone.trim(),
      address:    fields.address.trim(),
    });
    onClose();
  }

  const isEdit = Boolean(initialData?.id);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEdit ? 'Edit Patient' : 'Add Patient'}</DialogTitle>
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

            {/* Age */}
            <TextField
              label="Age"
              type="number"
              value={fields.age}
              onChange={handleChange('age')}
              error={Boolean(errors.age)}
              helperText={errors.age ?? ' '}
              fullWidth
              required
            />

            {/* Gender */}
            <FormControl fullWidth>
              <InputLabel id="patient-gender-label">Gender</InputLabel>
              <Select
                labelId="patient-gender-label"
                label="Gender"
                value={fields.gender}
                onChange={handleChange('gender')}
              >
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </Select>
              <FormHelperText> </FormHelperText>
            </FormControl>

            {/* Blood Group */}
            <TextField
              label="Blood Group"
              value={fields.bloodGroup}
              onChange={handleChange('bloodGroup')}
              fullWidth
            />

            {/* Phone */}
            <TextField
              label="Phone"
              value={fields.phone}
              onChange={handleChange('phone')}
              error={Boolean(errors.phone)}
              helperText={errors.phone ?? ' '}
              fullWidth
              required
            />

            {/* Address */}
            <TextField
              label="Address"
              value={fields.address}
              onChange={handleChange('address')}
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
