/**
 * RegisterPage — Full Name, Email, Password, Role registration form.
 *
 * Requirements: 1.1–1.6
 */

import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  Alert,
  Link,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
} from '@mui/material';
import { Validator } from '../utils/Validator.js';
import { useAuth } from '../context/AuthContext.jsx';
import { dashboardPathFor } from '../utils/helpers.js';

const EMPTY = {
  fullName: '',
  email: '',
  password: '',
  role: '',
};

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  function handleChange(field) {
    return (e) => {
      setFields((prev) => ({ ...prev, [field]: e.target.value }));
      setErrors((prev) => ({ ...prev, [field]: '' }));
      setServerError('');
    };
  }

  function validate() {
    const errs = {};
    if (!Validator.required(fields.fullName)) errs.fullName = 'Full name is required.';
    if (!Validator.required(fields.email))    errs.email    = 'Email is required.';
    else if (!Validator.email(fields.email))  errs.email    = 'Enter a valid email address.';
    if (!Validator.required(fields.password)) errs.password = 'Password is required.';
    else if (!Validator.password(fields.password))
      errs.password = 'Password must be ≥8 characters and include uppercase, lowercase, and a digit.';
    if (!Validator.required(fields.role))     errs.role     = 'Please select a role.';
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    const error = register(fields.fullName.trim(), fields.email.trim(), fields.password, fields.role);
    if (error) {
      setServerError(error);
      return;
    }
    navigate(dashboardPathFor(fields.role), { replace: true });
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Container maxWidth="xs">
        <Paper elevation={4} sx={{ p: 4 }}>
          <Typography variant="h5" component="h1" gutterBottom align="center">
            Create Account
          </Typography>

          {serverError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {serverError}
            </Alert>
          )}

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
                autoComplete="name"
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
                autoComplete="email"
              />
              <TextField
                label="Password"
                type="password"
                value={fields.password}
                onChange={handleChange('password')}
                error={Boolean(errors.password)}
                helperText={errors.password ?? ' '}
                fullWidth
                required
                autoComplete="new-password"
              />
              <FormControl fullWidth required error={Boolean(errors.role)}>
                <InputLabel id="register-role-label">Role</InputLabel>
                <Select
                  labelId="register-role-label"
                  label="Role"
                  value={fields.role}
                  onChange={handleChange('role')}
                >
                  <MenuItem value="Patient">Patient</MenuItem>
                  <MenuItem value="Doctor">Doctor</MenuItem>
                  <MenuItem value="Admin">Admin</MenuItem>
                </Select>
                <FormHelperText>{errors.role ?? ' '}</FormHelperText>
              </FormControl>
              <Button type="submit" variant="contained" fullWidth size="large">
                Register
              </Button>
            </Stack>
          </form>

          <Typography variant="body2" align="center" sx={{ mt: 2 }}>
            Already have an account?{' '}
            <Link component={RouterLink} to="/login">
              Sign In
            </Link>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}
