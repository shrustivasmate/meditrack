/**
 * MedicalRecordsPage — Medical record management.
 * Admin/Doctor: full CRUD. Patient: read-only own records.
 *
 * Requirements: 11.1–11.7
 */

import { useState } from 'react';
import { Typography, Button, Stack, Box } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AppShell from '../components/layout/AppShell.jsx';
import DataTable from '../components/common/DataTable.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import MedicalRecordForm from '../components/forms/MedicalRecordForm.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatDate, sortRecordsDescending } from '../utils/helpers.js';

/**
 * Pure filter function — exported for property-based testing.
 *
 * @param {Array<{patientId: string}>} records
 * @param {string} patientId
 * @returns {Array}
 */
export function filterRecordsByPatient(records, patientId) {
  return records.filter((r) => r.patientId === patientId);
}

export default function MedicalRecordsPage() {
  const { records, addRecord, updateRecord, deleteRecord } = useApp();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const isPatient = currentUser?.role === 'Patient';
  const isAdmin   = currentUser?.role === 'Admin';
  const isDoctor  = currentUser?.role === 'Doctor';
  const canEdit   = isAdmin || isDoctor;

  // Patient sees only own records; Admin/Doctor see all
  const visibleRecords = isPatient
    ? filterRecordsByPatient(records, currentUser?.id)
    : records;

  const sortedRecords = sortRecordsDescending(visibleRecords);

  const columns = [
    { field: 'patientName', headerName: 'Patient' },
    { field: 'doctorName',  headerName: 'Doctor' },
    {
      field: 'visitDate',
      headerName: 'Visit Date',
      render: (val) => formatDate(val),
    },
    { field: 'diagnosis', headerName: 'Diagnosis' },
    ...(canEdit
      ? [
          {
            field: 'actions',
            headerName: 'Actions',
            render: (_val, row) => (
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <IconButton
                  size="small"
                  aria-label="edit record"
                  onClick={() => handleEdit(row)}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  aria-label="delete record"
                  color="error"
                  onClick={() => handleDeleteClick(row.id)}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            ),
          },
        ]
      : []),
  ];

  function handleAdd() {
    setEditData(null);
    setFormOpen(true);
  }

  function handleEdit(record) {
    setEditData(record);
    setFormOpen(true);
  }

  function handleFormSubmit(data) {
    if (editData?.id) {
      updateRecord(editData.id, data);
      showToast('Record updated successfully.', 'success');
    } else {
      addRecord({
        ...data,
        doctorId: isDoctor ? currentUser.id : '',
        doctorName: isDoctor ? (currentUser.fullName ?? '') : data.doctorName ?? '',
        patientId: '',
      });
      showToast('Record added successfully.', 'success');
    }
  }

  function handleDeleteClick(id) {
    setDeleteId(id);
    setConfirmOpen(true);
  }

  function handleDeleteConfirm() {
    deleteRecord(deleteId);
    setConfirmOpen(false);
    setDeleteId(null);
    showToast('Record deleted successfully.', 'success');
  }

  return (
    <AppShell>
      <Typography variant="h5" component="h1" gutterBottom fontWeight="bold">
        Medical Records
      </Typography>

      {canEdit && (
        <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2 }}>
          <Button variant="contained" onClick={handleAdd}>
            Add Record
          </Button>
        </Stack>
      )}

      <DataTable rows={sortedRecords} columns={columns} />

      {canEdit && (
        <>
          <MedicalRecordForm
            open={formOpen}
            onClose={() => setFormOpen(false)}
            onSubmit={handleFormSubmit}
            initialData={editData}
          />
          <ConfirmDialog
            open={confirmOpen}
            onClose={() => setConfirmOpen(false)}
            onConfirm={handleDeleteConfirm}
            title="Delete Medical Record"
            message="Are you sure you want to delete this record? This action cannot be undone."
          />
        </>
      )}
    </AppShell>
  );
}
