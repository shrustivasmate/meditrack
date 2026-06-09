/**
 * DoctorsPage — Doctor management with CRUD and search.
 *
 * Requirements: 8.1–8.7
 */

import { useState } from 'react';
import { Typography, Button, Stack, Box } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AppShell from '../components/layout/AppShell.jsx';
import DataTable from '../components/common/DataTable.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import DoctorForm from '../components/forms/DoctorForm.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { filterByName } from './PatientsPage.jsx';

export default function DoctorsPage() {
  const { doctors, addDoctor, updateDoctor, deleteDoctor } = useApp();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // Normalize: doctor objects use 'fullName' or 'name'
  const normalizedDoctors = doctors.map((d) => ({
    ...d,
    fullName: d.fullName ?? d.name ?? '',
  }));

  const filteredDoctors = filterByName(normalizedDoctors, searchQuery);

  const columns = [
    { field: 'fullName',       headerName: 'Name' },
    { field: 'specialization', headerName: 'Specialization' },
    { field: 'department',     headerName: 'Department' },
    { field: 'phone',          headerName: 'Phone' },
    {
      field: 'actions',
      headerName: 'Actions',
      render: (_val, row) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <IconButton
            size="small"
            aria-label="edit doctor"
            onClick={() => handleEdit(row)}
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            aria-label="delete doctor"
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

  function handleEdit(doctor) {
    setEditData(doctor);
    setFormOpen(true);
  }

  function handleFormSubmit(data) {
    if (editData?.id) {
      updateDoctor(editData.id, { ...data, fullName: data.name ?? data.fullName ?? '' });
      showToast('Doctor updated successfully.', 'success');
    } else {
      addDoctor({ ...data, fullName: data.name ?? data.fullName ?? '' });
      showToast('Doctor added successfully.', 'success');
    }
  }

  function handleDeleteClick(id) {
    setDeleteId(id);
    setConfirmOpen(true);
  }

  function handleDeleteConfirm() {
    deleteDoctor(deleteId);
    setConfirmOpen(false);
    setDeleteId(null);
    showToast('Doctor deleted successfully.', 'success');
  }

  return (
    <AppShell>
      <Typography variant="h5" component="h1" gutterBottom fontWeight="bold">
        Doctors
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
          placeholder="Search doctors…"
        />
        <Button variant="contained" onClick={handleAdd} sx={{ flexShrink: 0 }}>
          Add Doctor
        </Button>
      </Stack>

      <DataTable rows={filteredDoctors} columns={columns} />

      <DoctorForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editData}
      />

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Doctor"
        message="Are you sure you want to delete this doctor? This action cannot be undone."
      />
    </AppShell>
  );
}
