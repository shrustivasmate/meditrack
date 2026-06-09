/**
 * Sidebar — collapsible navigation drawer.
 *
 * Requirements: 17.2, 17.3
 */

import {
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Box,
  Toolbar,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { dashboardPathFor } from '../../utils/helpers.js';

/** Width of the permanent sidebar on lg+ viewports. */
export const SIDEBAR_WIDTH = 240;

/**
 * Full navigation link definition.
 * path: null means "use dashboardPathFor(role)" as the resolved path.
 */
export const NAV_LINKS = [
  { label: 'Dashboard',    path: null,             roles: ['Admin', 'Doctor', 'Patient'] },
  { label: 'Patients',     path: '/patients',      roles: ['Admin'] },
  { label: 'Doctors',      path: '/doctors',       roles: ['Admin'] },
  { label: 'Appointments', path: '/appointments',  roles: ['Admin', 'Doctor', 'Patient'] },
  { label: 'Records',      path: '/records',       roles: ['Admin', 'Doctor', 'Patient'] },
  { label: 'Profile',      path: '/profile',       roles: ['Admin', 'Doctor', 'Patient'] },
];

function DrawerContents({ currentUser }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Filter links to only those relevant for the current user's role
  const filteredLinks = NAV_LINKS.filter(link =>
    link.roles.includes(currentUser.role)
  );

  return (
    <Box>
      {/* Offset content below the fixed AppBar */}
      <Toolbar />
      <List>
        {filteredLinks.map((link) => {
          const resolvedPath =
            link.path === null ? dashboardPathFor(currentUser.role) : link.path;
          const isActive = location.pathname === resolvedPath;

          return (
            <ListItemButton
              key={link.label}
              selected={isActive}
              onClick={() => navigate(resolvedPath)}
            >
              <ListItemText primary={link.label} />
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );
}

export default function Sidebar({ open, onClose }) {
  const { currentUser } = useAuth();

  if (!currentUser) return null;

  const drawerSx = {
    width: SIDEBAR_WIDTH,
    flexShrink: 0,
    '& .MuiDrawer-paper': {
      width: SIDEBAR_WIDTH,
      boxSizing: 'border-box',
    },
  };

  return (
    <Box component="nav" aria-label="main navigation">
      {/* Permanent drawer — visible on lg+ */}
      <Drawer
        variant="permanent"
        sx={{
          ...drawerSx,
          display: { xs: 'none', lg: 'block' },
        }}
        open
      >
        <DrawerContents currentUser={currentUser} />
      </Drawer>

      {/* Temporary drawer — shown on smaller viewports when open */}
      <Drawer
        variant="temporary"
        open={open}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          ...drawerSx,
          display: { xs: 'block', lg: 'none' },
        }}
      >
        <DrawerContents currentUser={currentUser} />
      </Drawer>
    </Box>
  );
}
