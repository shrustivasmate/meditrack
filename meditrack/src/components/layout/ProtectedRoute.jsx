/**
 * ProtectedRoute — auth + role guard wrapper for React Router v7.
 *
 * Requirements: 3.1, 3.2, 3.3
 */

import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { dashboardPathFor } from '../../utils/helpers.js';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={dashboardPathFor(currentUser.role)} replace />;
  }
  return children;
}
