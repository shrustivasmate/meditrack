/**
 * ThemeContext — MUI dark/light mode management.
 *
 * Requirements: 15.1, 15.2, 15.3, 15.4
 */

import { createContext, useState, useMemo, useContext } from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider, CssBaseline } from '@mui/material';
import { StorageService } from '../services/StorageService.js';

export const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => StorageService.getTheme());

  const theme = useMemo(() => createTheme({ palette: { mode } }), [mode]);

  function toggleTheme() {
    const next = mode === 'light' ? 'dark' : 'light';
    StorageService.setTheme(next);
    setMode(next);
  }

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
