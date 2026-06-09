/**
 * AdminDashboard — Admin role landing page with summary cards and charts.
 *
 * Requirements: 4.1–4.6
 */

import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Divider,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import EventNoteIcon from '@mui/icons-material/EventNote';
import AppShell from '../components/layout/AppShell.jsx';
import AppointmentBarChart from '../components/charts/AppointmentBarChart.jsx';
import PatientLineChart from '../components/charts/PatientLineChart.jsx';
import { useApp } from '../context/AppContext.jsx';
import { filterUpcomingAppointments, formatDate } from '../utils/helpers.js';

function SummaryCard({ title, count, icon }) {
  return (
    <Card>
      <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ color: 'primary.main', fontSize: 40 }}>{icon}</Box>
        <Box>
          <Typography variant="h4" component="div" fontWeight="bold">
            {count}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  const { patients, doctors, appointments } = useApp();
  const upcoming = filterUpcomingAppointments(appointments);

  return (
    <AppShell>
      <Typography variant="h5" component="h1" gutterBottom fontWeight="bold">
        Admin Dashboard
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <SummaryCard
            title="Total Patients"
            count={patients.length}
            icon={<PeopleIcon fontSize="inherit" />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <SummaryCard
            title="Total Doctors"
            count={doctors.length}
            icon={<MedicalServicesIcon fontSize="inherit" />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <SummaryCard
            title="Total Appointments"
            count={appointments.length}
            icon={<EventNoteIcon fontSize="inherit" />}
          />
        </Grid>
      </Grid>

      {/* Upcoming Appointments */}
      <Typography variant="h6" gutterBottom>
        Upcoming Appointments
      </Typography>
      <Card sx={{ mb: 4 }}>
        <CardContent sx={{ p: 0 }}>
          {upcoming.length === 0 ? (
            <Typography sx={{ p: 2 }} color="text.secondary">
              No upcoming appointments.
            </Typography>
          ) : (
            <List disablePadding>
              {upcoming.map((appt, idx) => (
                <Box key={appt.id}>
                  {idx > 0 && <Divider />}
                  <ListItem>
                    <ListItemText
                      primary={`${appt.patientName} → ${appt.doctorName}`}
                      secondary={`${formatDate(appt.date)} at ${appt.time || 'N/A'}`}
                    />
                  </ListItem>
                </Box>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      {/* Charts */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Monthly Appointments ({new Date().getFullYear()})
              </Typography>
              <AppointmentBarChart />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Patient Growth ({new Date().getFullYear()})
              </Typography>
              <PatientLineChart />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </AppShell>
  );
}
