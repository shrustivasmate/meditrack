/**
 * AppointmentBarChart — monthly appointment counts for the current year.
 *
 * Requirements: 4.5
 */

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useTheme } from '@mui/material/styles';
import { useApp } from '../../context/AppContext.jsx';
import { getMonthlyAppointmentCounts } from '../../utils/helpers.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function AppointmentBarChart() {
  const theme = useTheme();
  const { appointments } = useApp();
  const year = new Date().getFullYear();

  const counts = getMonthlyAppointmentCounts(appointments, year);

  const data = MONTHS.map((month, i) => ({ month, count: counts[i] }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="count" fill={theme.palette.primary.main} />
      </BarChart>
    </ResponsiveContainer>
  );
}
