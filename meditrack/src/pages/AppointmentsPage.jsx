/**
 * AppointmentsPage — Appointment management with status filter, search, book/reschedule/cancel.
 *
 * Requirements: 9.1–9.5, 10.1–10.5, 14.1, 14.3
 */

import { useState } from 'react';
import {
  Typography,
  Button,
  Stack,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import IconButton from '@mui/material/IconButton';
import EditCalendarIcon from '@mui/icons-material/EditCalendar';
import CancelIcon from '@mui/icons-material/Cancel';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import AppShell from '../components/layout/AppShell.jsx';
import DataTable from '../components/common/DataTable.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import StatusChip from '../components/common/StatusChip.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import AppointmentForm from '../components/forms/AppointmentForm.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { exportToCSV } from '../utils/CSVExporter.js';
import { formatDate } from '../utils/helpers.js';

/**
 * Pure filter function — exported for property-based testing.
 *
 * @param {Array} appointments
 * @param {string} query
 * @param {string} statusFilter - '' means no filter
 * @returns {Array}
 */
export function filterAppointments(appointments, query, statusFilter = '') {
  let result = appointments;

  // Status filter
  if (statusFilter) {
    result = result.filter((a) => a.status === statusFilter);
  }

  // Text query
  if (query) {
    const lower = query.toLowerCase();
    result = result.filter(
      (a) =>
        String(a.patientName ?? '').toLowerCase().includes(lower) ||
        String(a.doctorName ?? '').toLowerCase().includes(lower) ||
        String(a.date ?? '').toLowerCase().includes(lower)
    );
  }

  return result;
}

const CSV_COLUMNS = [
  { label: 'Patient',    field: 'patientName' },
  { label: 'Doctor',     field: 'doctorName' },
  { label: 'Department', field: 'department' },
  { label: 'Date',       field: 'date' },
  { label: 'Time',       field: 'time' },
  { label: 'Status',     field: 'status' },
];

export default function AppointmentsPage() {
  const { appointments, addAppointment, updateAppointment } = useApp();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('book');
  const [editData, setEditData] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelId, setCancelId] = useState(null);

  const isAdmin   = currentUser?.role === 'Admin';
  const isPatient = currentUser?.role === 'Patient';
  const isDoctor  = currentUser?.role === 'Doctor';

  // Doctors can only see their own appointments
  let visibleAppointments = appointments;
  if (isDoctor) {
    visibleAppointments = appointments.filter((a) => a.doctorId === currentUser?.id);
  } else if (isPatient) {
    visibleAppointments = appointments.filter((a) => a.patientId === currentUser?.id);
  }

  const filteredAppointments = filterAppointments(visibleAppointments, searchQuery, statusFilter);

  const columns = [
    { field: 'patientName', headerName: 'Patient' },
    { field: 'doctorName',  headerName: 'Doctor' },
    {
      field: 'date',
      headerName: 'Date',
      render: (val) => formatDate(val),
    },
    { field: 'time',   headerName: 'Time' },
    {
      field: 'status',
      headerName: 'Status',
      render: (val) => <StatusChip status={val} />,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      render: (_val, row) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {row.status === 'Scheduled' && (
            <>
              <IconButton
                size="small"
                aria-label="reschedule appointment"
                onClick={() => handleReschedule(row)}
              >
                <EditCalendarIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                aria-label="cancel appointment"
                color="error"
                onClick={() => handleCancelClick(row.id)}
              >
                <CancelIcon fontSize="small" />
              </IconButton>
            </>
          )}
        </Box>
      ),
    },
  ];

  function handleBook() {
    setEditData(null);
    setFormMode('book');
    setFormOpen(true);
  }

  function handleReschedule(appointment) {
    setEditData(appointment);
    setFormMode('reschedule');
    setFormOpen(true);
  }

  function handleFormSubmit(data) {
    if (formMode === 'reschedule' && editData?.id) {
      updateAppointment(editData.id, {
        date: data.date,
        time: data.time,
        doctorName: data.doctorName,
        department: data.department,
      });
      showToast('Appointment rescheduled.', 'success');
    } else {
      addAppointment({
        ...data,
        patientId: isPatient ? currentUser.id : '',
        doctorId: '',
        status: 'Scheduled',
      });
      showToast('Appointment booked.', 'success');
    }
  }

  function handleCancelClick(id) {
    setCancelId(id);
    setConfirmOpen(true);
  }

  function handleCancelConfirm() {
    updateAppointment(cancelId, { status: 'Cancelled' });
    setConfirmOpen(false);
    setCancelId(null);
    showToast('Appointment cancelled.', 'success');
  }

  function handleExportCSV() {
    exportToCSV(filteredAppointments, CSV_COLUMNS, 'appointments.csv');
  }

  return (
    <AppShell>
      <Typography variant="h5" component="h1" gutterBottom fontWeight="bold">
        Appointments
      </Typography>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        alignItems={{ sm: 'center' }}
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ flex: 1 }}>
          <SearchBar
            value={searchQuery}
            onSearch={setSearchQuery}
            placeholder="Search by patient, doctor, or date…"
          />
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="status-filter-label">Status</InputLabel>
            <Select
              labelId="status-filter-label"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Scheduled">Scheduled</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
              <MenuItem value="Cancelled">Cancelled</MenuItem>
            </Select>
          </FormControl>
        </Stack>

        <Stack direction="row" spacing={1} flexShrink={0}>
          {isAdmin && (
            <Button
              variant="outlined"
              startIcon={<FileDownloadIcon />}
              onClick={handleExportCSV}
              size="small"
            >
              Export CSV
            </Button>
          )}
          {(isAdmin || isPatient) && (
            <Button variant="contained" onClick={handleBook}>
              Book Appointment
            </Button>
          )}
        </Stack>
      </Stack>

      <DataTable rows={filteredAppointments} columns={columns} />

      <AppointmentForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editData}
        mode={formMode}
      />

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleCancelConfirm}
        title="Cancel Appointment"
        message="Are you sure you want to cancel this appointment?"
      />
    </AppShell>
  );
}
