/**
 * TopBar — application top navigation bar.
 *
 * Requirements: 15.1, 17.2, 17.3
 */

import { AppBar, Toolbar, Typography, IconButton, Box } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import LogoutIcon from '@mui/icons-material/Logout';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';

export default function TopBar({ onMenuOpen }) {
  const { currentUser, logout } = useAuth();
  const { mode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar>
        {/* Hamburger — visible only on viewports smaller than lg */}
        <IconButton
          color="inherit"
          edge="start"
          onClick={onMenuOpen}
          aria-label="open navigation menu"
          sx={{ mr: 1, display: { lg: 'none' } }}
        >
          <MenuIcon />
        </IconButton>

        {/* App title */}
        <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
          MediTrack
        </Typography>

        {/* User's full name */}
        {currentUser && (
          <Typography variant="body2" sx={{ mr: 2 }}>
            {currentUser.fullName}
          </Typography>
        )}

        {/* Dark mode toggle */}
        <IconButton
          color="inherit"
          onClick={toggleTheme}
          aria-label="toggle dark mode"
        >
          {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
        </IconButton>

        {/* Logout */}
        <IconButton
          color="inherit"
          onClick={handleLogout}
          aria-label="logout"
        >
          <LogoutIcon />
        </IconButton>
      </Toolbar>
    </AppBar>
  );
}
