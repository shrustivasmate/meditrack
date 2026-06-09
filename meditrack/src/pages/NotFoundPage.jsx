/**
 * NotFoundPage — 404 error page.
 *
 * Requirements: 17.4
 */

import { Link as RouterLink } from 'react-router-dom';
import { Box, Typography, Button } from '@mui/material';

export default function NotFoundPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        bgcolor: 'background.default',
        color: 'text.primary',
      }}
    >
      <Typography variant="h3" component="h1" fontWeight="bold">
        404
      </Typography>
      <Typography variant="h6" color="text.secondary">
        Page Not Found
      </Typography>
      <Button component={RouterLink} to="/login" variant="contained">
        Back to Login
      </Button>
    </Box>
  );
}
