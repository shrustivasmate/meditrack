/**
 * ConfirmDialog — reusable delete/action confirmation dialog.
 *
 * Requirements: 7.7, 8.6, 11.6
 */

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';

/**
 * @param {object}   props
 * @param {boolean}  props.open       - Controls dialog visibility
 * @param {Function} props.onClose    - Called when user cancels or closes
 * @param {Function} props.onConfirm  - Called when user confirms
 * @param {string}   props.title      - Dialog title text
 * @param {string}   props.message    - Dialog body message text
 */
export default function ConfirmDialog({ open, onClose, onConfirm, title, message }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{message}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button onClick={onConfirm} color="error" variant="contained" autoFocus>
          Confirm
        </Button>
      </DialogActions>
    </Dialog>
  );
}
