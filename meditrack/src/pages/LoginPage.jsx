/**
 * LoginPage — Email + Password login form.
 *
 * Requirements: 2.1, 2.2, 2.3, 2.4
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
} from '@mui/material';
import { Validator } from '../utils/Validator.js';
import { useAuth } from '../context/AuthContext.jsx';
import { dashboardPathFor } from '../utils/helpers.js';
import { StorageService } from '../services/StorageService.js';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [fields, setFields] = useState({ email: '', password: '' });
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
    if (!Validator.required(fields.email))    errs.email    = 'Email is required.';
    if (!Validator.required(fields.password)) errs.password = 'Password is required.';
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    const error = login(fields.email.trim(), fields.password);
    if (error) {
      setServerError(error);
      return;
    }
    // Login succeeded — read role from the persisted session to determine redirect
    const session = StorageService.getSession();
    navigate(dashboardPathFor(session?.role ?? ''), { replace: true });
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
            Sign In
          </Typography>

          {serverError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {serverError}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <Stack spacing={2}>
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
                autoComplete="current-password"
              />
              <Button type="submit" variant="contained" fullWidth size="large">
                Login
              </Button>
            </Stack>
          </form>

          <Typography variant="body2" align="center" sx={{ mt: 2 }}>
            Don&apos;t have an account?{' '}
            <Link component={RouterLink} to="/register">
              Register
            </Link>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}
