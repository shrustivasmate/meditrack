/**
 * ProfilePage — View and edit authenticated user profile.
 *
 * Requirements: 18.1–18.3
 */

import { useState, useEffect } from 'react';
import {
  Typography,
  TextField,
  Button,
  Stack,
  Paper,
  Box,
  Chip,
} from '@mui/material';
import AppShell from '../components/layout/AppShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Validator } from '../utils/Validator.js';

export default function ProfilePage() {
  const { currentUser, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [fields, setFields] = useState({
    fullName: currentUser?.fullName ?? '',
    email:    currentUser?.email    ?? '',
  });
  const [errors, setErrors] = useState({});

  // Sync fields if currentUser changes
  useEffect(() => {
    setFields({
      fullName: currentUser?.fullName ?? '',
      email:    currentUser?.email    ?? '',
    });
  }, [currentUser]);

  function handleChange(field) {
    return (e) => {
      setFields((prev) => ({ ...prev, [field]: e.target.value }));
      setErrors((prev) => ({ ...prev, [field]: '' }));
    };
  }

  function validate() {
    const errs = {};
    if (!Validator.required(fields.fullName)) errs.fullName = 'Full name is required.';
    if (!Validator.required(fields.email))    errs.email    = 'Email is required.';
    else if (!Validator.email(fields.email))  errs.email    = 'Enter a valid email address.';
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    const error = updateProfile({
      fullName: fields.fullName.trim(),
      email:    fields.email.trim().toLowerCase(),
    });
    if (error) {
      setErrors({ email: error });
      return;
    }
    showToast('Profile updated successfully.', 'success');
  }

  return (
    <AppShell>
      <Typography variant="h5" component="h1" gutterBottom fontWeight="bold">
        Profile
      </Typography>

      <Paper elevation={2} sx={{ p: 3, maxWidth: 480 }}>
        <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body1">
            <strong>Role:</strong>
          </Typography>
          <Chip label={currentUser?.role} color="primary" size="small" />
        </Box>

        <form onSubmit={handleSubmit} noValidate>
          <Stack spacing={2}>
            <TextField
              label="Full Name"
              value={fields.fullName}
              onChange={handleChange('fullName')}
              error={Boolean(errors.fullName)}
              helperText={errors.fullName ?? ' '}
              fullWidth
              required
            />
            <TextField
              label="Email"
              type="email"
              value={fields.email}
              onChange={handleChange('email')}
              error={Boolean(errors.email)}
              helperText={errors.email ?? ' '}
              fullWidth
              required
            />
            <Button type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>
              Save Changes
            </Button>
          </Stack>
        </form>
      </Paper>
    </AppShell>
  );
}
