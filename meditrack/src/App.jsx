/**
 * App — Route definitions with React.lazy code-splitting.
 *
 * Requirements: 17.4, 19.1, 3.1, 3.2, 3.3
 */

import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';

// ── Lazy page imports (exported as named exports for testing) ────────────────
export const LoginPage        = lazy(() => import('./pages/LoginPage.jsx'));
export const RegisterPage     = lazy(() => import('./pages/RegisterPage.jsx'));
export const AdminDashboard   = lazy(() => import('./pages/AdminDashboard.jsx'));
export const DoctorDashboard  = lazy(() => import('./pages/DoctorDashboard.jsx'));
export const PatientDashboard = lazy(() => import('./pages/PatientDashboard.jsx'));
export const PatientsPage     = lazy(() => import('./pages/PatientsPage.jsx'));
export const DoctorsPage      = lazy(() => import('./pages/DoctorsPage.jsx'));
export const AppointmentsPage = lazy(() => import('./pages/AppointmentsPage.jsx'));
export const MedicalRecordsPage = lazy(() => import('./pages/MedicalRecordsPage.jsx'));
export const ProfilePage      = lazy(() => import('./pages/ProfilePage.jsx'));
export const NotFoundPage     = lazy(() => import('./pages/NotFoundPage.jsx'));

// ── Fallback loader ──────────────────────────────────────────────────────────
function LoadingFallback() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <CircularProgress />
    </Box>
  );
}

export default function App() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public routes */}
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Admin-only routes */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <PatientsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctors"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <DoctorsPage />
            </ProtectedRoute>
          }
        />

        {/* Doctor-only routes */}
        <Route
          path="/doctor-dashboard"
          element={
            <ProtectedRoute allowedRoles={['Doctor']}>
              <DoctorDashboard />
            </ProtectedRoute>
          }
        />

        {/* Patient-only routes */}
        <Route
          path="/patient-dashboard"
          element={
            <ProtectedRoute allowedRoles={['Patient']}>
              <PatientDashboard />
            </ProtectedRoute>
          }
        />

        {/* Multi-role routes */}
        <Route
          path="/appointments"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Doctor', 'Patient']}>
              <AppointmentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/records"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Doctor', 'Patient']}>
              <MedicalRecordsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Doctor', 'Patient']}>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* Redirects */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
