/**
 * DoctorDashboard — Doctor role landing page.
 *
 * Requirements: 5.1–5.3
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
import { todayISO, sortRecordsDescending, formatDate } from '../utils/helpers.js';

export default function DoctorDashboard() {
  const { currentUser } = useAuth();
  const { appointments, patients, records } = useApp();

  const today = todayISO();

  // Today's appointments for this doctor
  const todayAppointments = appointments.filter(
    (a) => a.doctorId === currentUser?.id && a.date === today
  );

  // Unique patients who have at least one appointment with this doctor
  const patientIdSet = new Set(
    appointments
      .filter((a) => a.doctorId === currentUser?.id)
      .map((a) => a.patientId)
  );
  const myPatients = patients.filter((p) => patientIdSet.has(p.id));

  // Most recent 5 records for this doctor
  const recentRecords = sortRecordsDescending(
    records.filter((r) => r.doctorId === currentUser?.id)
  ).slice(0, 5);

  return (
    <AppShell>
      <Typography variant="h5" component="h1" gutterBottom fontWeight="bold">
        Doctor Dashboard
      </Typography>

      <Grid container spacing={3}>
        {/* Today's Appointments */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Today&apos;s Appointments
              </Typography>
              {todayAppointments.length === 0 ? (
                <Typography color="text.secondary">No appointments today.</Typography>
              ) : (
                <List disablePadding>
                  {todayAppointments.map((appt, idx) => (
                    <Box key={appt.id}>
                      {idx > 0 && <Divider />}
                      <ListItem disableGutters>
                        <ListItemText
                          primary={appt.patientName}
                          secondary={`${appt.time || 'N/A'} — ${appt.department || 'General'}`}
                        />
                      </ListItem>
                    </Box>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* My Patients */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                My Patients
              </Typography>
              {myPatients.length === 0 ? (
                <Typography color="text.secondary">No patients yet.</Typography>
              ) : (
                <List disablePadding>
                  {myPatients.map((patient, idx) => (
                    <Box key={patient.id}>
                      {idx > 0 && <Divider />}
                      <ListItem disableGutters>
                        <ListItemText
                          primary={patient.fullName ?? patient.name}
                          secondary={`Age: ${patient.age} · ${patient.gender || ''}`}
                        />
                      </ListItem>
                    </Box>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Medical Records */}
        <Grid size={{ xs: 12 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Medical Records
              </Typography>
              {recentRecords.length === 0 ? (
                <Typography color="text.secondary">No records found.</Typography>
              ) : (
                <List disablePadding>
                  {recentRecords.map((record, idx) => (
                    <Box key={record.id}>
                      {idx > 0 && <Divider />}
                      <ListItem disableGutters>
                        <ListItemText
                          primary={`${record.patientName} — ${record.diagnosis}`}
                          secondary={formatDate(record.visitDate)}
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
