/**
 * PatientsPage — Patient management with CRUD, search, and CSV export.
 *
 * Requirements: 7.1–7.9, 14.1, 14.2
 */

import { useState } from 'react';
import { Typography, Button, Stack, Box } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import AppShell from '../components/layout/AppShell.jsx';
import DataTable from '../components/common/DataTable.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import PatientForm from '../components/forms/PatientForm.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { exportToCSV } from '../utils/CSVExporter.js';

/**
 * Pure filter function — exported for property-based testing.
 * Returns items whose fullName contains query (case-insensitive).
 *
 * @param {Array<{fullName: string}>} items
 * @param {string} query
 * @returns {Array}
 */
export function filterByName(items, query) {
  if (!query) return items;
  const lower = query.toLowerCase();
  return items.filter((item) =>
    String(item.fullName ?? '').toLowerCase().includes(lower)
  );
}

const CSV_COLUMNS = [
  { label: 'Name',       field: 'fullName' },
  { label: 'Age',        field: 'age' },
  { label: 'Gender',     field: 'gender' },
  { label: 'Blood Group',field: 'bloodGroup' },
  { label: 'Phone',      field: 'phone' },
  { label: 'Address',    field: 'address' },
];

export default function PatientsPage() {
  const { patients, addPatient, updatePatient, deletePatient } = useApp();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const isAdmin = currentUser?.role === 'Admin';

  // Normalize patients: use fullName if present, else name field
  const normalizedPatients = patients.map((p) => ({
    ...p,
    fullName: p.fullName ?? p.name ?? '',
  }));

  const filteredPatients = filterByName(normalizedPatients, searchQuery);

  const columns = [
    { field: 'fullName',  headerName: 'Name' },
    { field: 'age',       headerName: 'Age' },
    { field: 'gender',    headerName: 'Gender' },
    { field: 'phone',     headerName: 'Phone' },
    {
      field: 'actions',
      headerName: 'Actions',
      render: (_val, row) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <IconButton
            size="small"
            aria-label="edit patient"
            onClick={() => handleEdit(row)}
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            aria-label="delete patient"
            color="error"
            onClick={() => handleDeleteClick(row.id)}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  function handleAdd() {
    setEditData(null);
    setFormOpen(true);
  }

  function handleEdit(patient) {
    setEditData(patient);
    setFormOpen(true);
  }

  function handleFormSubmit(data) {
    if (editData?.id) {
      updatePatient(editData.id, { ...data, fullName: data.name ?? data.fullName ?? data.name });
      showToast('Patient updated successfully.', 'success');
    } else {
      addPatient({ ...data, fullName: data.name ?? data.fullName ?? '' });
      showToast('Patient added successfully.', 'success');
    }
  }

  function handleDeleteClick(id) {
    setDeleteId(id);
    setConfirmOpen(true);
  }

  function handleDeleteConfirm() {
    deletePatient(deleteId);
    setConfirmOpen(false);
    setDeleteId(null);
    showToast('Patient deleted successfully.', 'success');
  }

  function handleExportCSV() {
    exportToCSV(filteredPatients, CSV_COLUMNS, 'patients.csv');
  }

  return (
    <AppShell>
      <Typography variant="h5" component="h1" gutterBottom fontWeight="bold">
        Patients
      </Typography>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        alignItems={{ sm: 'center' }}
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <SearchBar
          value={searchQuery}
          onSearch={setSearchQuery}
          placeholder="Search patients…"
        />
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
          <Button variant="contained" onClick={handleAdd}>
            Add Patient
          </Button>
        </Stack>
      </Stack>

      <DataTable rows={filteredPatients} columns={columns} />

      <PatientForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editData}
      />

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Patient"
        message="Are you sure you want to delete this patient? This action cannot be undone."
      />
    </AppShell>
  );
}
