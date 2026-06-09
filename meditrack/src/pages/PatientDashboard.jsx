/**
 * PatientDashboard — Patient role landing page.
 *
 * Requirements: 6.1–6.3
 */

import {
  Grid,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
  Box,
} from '@mui/material';
import AppShell from '../components/layout/AppShell.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  filterUpcomingAppointments,
  sortRecordsDescending,
  formatDate,
} from '../utils/helpers.js';

export default function PatientDashboard() {
  const { currentUser } = useAuth();
  const { appointments, records, patients } = useApp();

  // Upcoming appointments for this patient
  const myUpcoming = filterUpcomingAppointments(appointments).filter(
    (a) => a.patientId === currentUser?.id
  );

  // All records for this patient sorted descending
  const myRecords = sortRecordsDescending(
    records.filter((r) => r.patientId === currentUser?.id)
  );

  // Health summary: blood group from patient profile + diagnoses
  const patientProfile = patients.find(
    (p) => p.userId === currentUser?.id || p.id === currentUser?.id
  );
  const bloodGroup = patientProfile?.bloodGroup || 'N/A';
  const diagnosesList = myRecords
    .map((r) => r.diagnosis)
    .filter(Boolean)
    .join(', ');

  return (
    <AppShell>
      <Typography variant="h5" component="h1" gutterBottom fontWeight="bold">
        Patient Dashboard
      </Typography>

      <Grid container spacing={3}>
        {/* Upcoming Appointments */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Upcoming Appointments
              </Typography>
              {myUpcoming.length === 0 ? (
                <Typography color="text.secondary">No upcoming appointments.</Typography>
              ) : (
                <List disablePadding>
                  {myUpcoming.map((appt, idx) => (
                    <Box key={appt.id}>
                      {idx > 0 && <Divider />}
                      <ListItem disableGutters>
                        <ListItemText
                          primary={`Dr. ${appt.doctorName}`}
                          secondary={`${formatDate(appt.date)} at ${appt.time || 'N/A'}`}
                        />
                      </ListItem>
                    </Box>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Health Summary */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Health Summary
              </Typography>
              <Typography variant="body1">
                <strong>Blood Group:</strong> {bloodGroup}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                <strong>Diagnoses:</strong>{' '}
                {diagnosesList || 'No diagnoses on record.'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Medical Records */}
        <Grid size={{ xs: 12 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Medical Records
              </Typography>
              {myRecords.length === 0 ? (
                <Typography color="text.secondary">No records found.</Typography>
              ) : (
                <List disablePadding>
                  {myRecords.map((record, idx) => (
                    <Box key={record.id}>
                      {idx > 0 && <Divider />}
                      <ListItem disableGutters>
                        <ListItemText
                          primary={record.diagnosis}
                          secondary={`${formatDate(record.visitDate)} · Dr. ${record.doctorName}`}
                        />
                      </ListItem>
                    </Box>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </AppShell>
  );
}
