/**
 * AppShell — authenticated layout shell composing TopBar, Sidebar, and main content.
 *
 * Requirements: 17.1, 17.2
 */

import { useState } from 'react';
import { Box } from '@mui/material';
import TopBar from './TopBar.jsx';
import Sidebar from './Sidebar.jsx';
import { SIDEBAR_WIDTH } from './Sidebar.jsx';

export default function AppShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function handleMenuOpen() {
    setSidebarOpen(true);
  }

  function handleSidebarClose() {
    setSidebarOpen(false);
  }

  return (
    <Box sx={{ display: 'flex' }}>
      <TopBar onMenuOpen={handleMenuOpen} />
      <Sidebar open={sidebarOpen} onClose={handleSidebarClose} />

      {/* Main content area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          // On lg+ viewports, shift content right to avoid permanent sidebar overlap
          ml: { lg: `${SIDEBAR_WIDTH}px` },
          // Push content below the fixed AppBar
          mt: '64px',
          p: 3,
          minHeight: '100vh',
          width: { lg: `calc(100% - ${SIDEBAR_WIDTH}px)` },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
