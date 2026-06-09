/**
 * SearchBar — controlled search input with optional suggestion dropdown.
 *
 * Requirements: 7.8, 8.7, 12.1, 12.4
 */

import { useRef } from 'react';
import { TextField, Paper, List, ListItemButton, ListItemText, Box } from '@mui/material';

/**
 * Pure function: filters suggestions by query.
 * Returns [] if query.length < 2.
 * Otherwise returns up to 5 items whose value contains query (case-insensitive).
 *
 * @param {string[]} suggestions - Full list of suggestion strings
 * @param {string}   query       - Current search query
 * @returns {string[]} Filtered suggestions (max 5)
 */
export function filterSuggestions(suggestions, query) {
  if (!query || query.length < 2) return [];
  const lower = query.toLowerCase();
  const results = [];
  for (const item of suggestions) {
    if (results.length >= 5) break;
    if (String(item).toLowerCase().includes(lower)) {
      results.push(item);
    }
  }
  return results;
}

/**
 * @param {object}   props
 * @param {string}   props.value              - Controlled input value
 * @param {Function} props.onSearch           - Called with new value on every keystroke / suggestion click
 * @param {string}   [props.placeholder]      - Input placeholder text
 * @param {boolean}  [props.enableSuggestions=false] - Whether to show suggestion dropdown
 * @param {string[]} [props.suggestions=[]]   - Backing list of suggestion strings
 */
export default function SearchBar({
  value = '',
  onSearch,
  placeholder = 'Search…',
  enableSuggestions = false,
  suggestions = [],
}) {
  const containerRef = useRef(null);

  const filtered =
    enableSuggestions && value.length >= 2
      ? filterSuggestions(suggestions, value)
      : [];

  const showDropdown = filtered.length > 0;

  return (
    <Box ref={containerRef} sx={{ position: 'relative', display: 'inline-flex', width: '100%' }}>
      <TextField
        fullWidth
        size="small"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onSearch(e.target.value)}
        autoComplete="off"
      />
      {showDropdown && (
        <Paper
          elevation={4}
          sx={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 1300,
            mt: 0.5,
          }}
        >
          <List dense disablePadding>
            {filtered.map((item, idx) => (
              <ListItemButton
                key={idx}
                onMouseDown={(e) => {
                  // prevent TextField blur before click registers
                  e.preventDefault();
                  onSearch(item);
                }}
              >
                <ListItemText primary={item} />
              </ListItemButton>
            ))}
          </List>
        </Paper>
      )}
    </Box>
  );
}
