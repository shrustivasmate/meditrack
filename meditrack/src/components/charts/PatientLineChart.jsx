/**
 * PatientLineChart — cumulative patient registrations per month for the current year.
 *
 * Requirements: 4.6
 */

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useTheme } from '@mui/material/styles';
import { useApp } from '../../context/AppContext.jsx';
import { getCumulativePatientCounts } from '../../utils/helpers.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function PatientLineChart() {
  const theme = useTheme();
  const { patients } = useApp();
  const year = new Date().getFullYear();

  const totals = getCumulativePatientCounts(patients, year);

  const data = MONTHS.map((month, i) => ({ month, total: totals[i] }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="total"
          stroke={theme.palette.secondary.main}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
