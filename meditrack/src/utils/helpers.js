/**
 * Pure helper utility functions for MediTrack.
 *
 * Requirements: 4.4, 4.5, 4.6, 5.3, 6.1, 6.2, 7.2, 8.2, 9.5, 11.4
 */

/**
 * Generates a unique ID with a given prefix.
 * Requirements: 7.2, 8.2, 9.5, 11.4
 * @param {string} prefix - e.g. "PAT", "DOC", "APT", "REC"
 * @returns {string} e.g. "PAT-550e8400-e29b-41d4-a716-446655440000"
 */
export function generateId(prefix) {
  return `${prefix}-${crypto.randomUUID()}`;
}

/**
 * Formats an ISO date string for display.
 * Requirements: 4.4, 5.3, 6.1, 6.2
 * @param {string} isoString - ISO 8601 date string (e.g. "2025-06-15" or full ISO)
 * @returns {string} locale-formatted date string
 */
export function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Returns today's date as "YYYY-MM-DD".
 * Requirements: 4.4, 6.1
 * @returns {string} e.g. "2025-06-15"
 */
export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Returns a 12-element array of appointment counts (0-indexed months) for the given year.
 * Requirements: 4.5
 * @param {Array<{date: string}>} appointments - Array of appointment objects; date is "YYYY-MM-DD"
 * @param {number} year - e.g. 2025
 * @returns {number[]} 12-element array; index 0 = January, index 11 = December
 */
export function getMonthlyAppointmentCounts(appointments, year) {
  const counts = new Array(12).fill(0);
  for (const appt of appointments) {
    if (!appt.date) continue;
    const [apptYear, apptMonth] = appt.date.split('-').map(Number);
    if (apptYear === year) {
      counts[apptMonth - 1] += 1;
    }
  }
  return counts;
}

/**
 * Returns a 12-element array of cumulative patient registration counts for the given year.
 * Each element is the total number of patients registered up to and including that month.
 * Requirements: 4.6
 * @param {Array<{createdAt: string}>} patients - Array of patient objects; createdAt is ISO 8601
 * @param {number} year - e.g. 2025
 * @returns {number[]} 12-element array of cumulative counts (0-indexed months)
 */
export function getCumulativePatientCounts(patients, year) {
  const monthly = new Array(12).fill(0);
  for (const patient of patients) {
    if (!patient.createdAt) continue;
    const date = new Date(patient.createdAt);
    if (isNaN(date.getTime())) continue;
    if (date.getFullYear() === year) {
      monthly[date.getMonth()] += 1;
    }
  }
  // Build cumulative totals
  const cumulative = new Array(12).fill(0);
  let running = 0;
  for (let i = 0; i < 12; i++) {
    running += monthly[i];
    cumulative[i] = running;
  }
  return cumulative;
}

/**
 * Filters appointments to only upcoming ones (Scheduled and date >= today),
 * sorted ascending by date then time.
 * Requirements: 4.4, 6.1
 * @param {Array<{status: string, date: string, time: string}>} appointments
 * @returns {Array} filtered and sorted appointments
 */
export function filterUpcomingAppointments(appointments) {
  const today = todayISO();
  return appointments
    .filter((a) => a.status === 'Scheduled' && a.date >= today)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      const aTime = a.time || '';
      const bTime = b.time || '';
      if (aTime !== bTime) return aTime < bTime ? -1 : 1;
      return 0;
    });
}

/**
 * Sorts medical records in descending order by visitDate (most recent first).
 * Requirements: 5.3, 6.2
 * @param {Array<{visitDate: string}>} records
 * @returns {Array} sorted records (new array, original not mutated)
 */
export function sortRecordsDescending(records) {
  return [...records].sort((a, b) => {
    const aDate = a.visitDate || '';
    const bDate = b.visitDate || '';
    if (bDate > aDate) return 1;
    if (bDate < aDate) return -1;
    return 0;
  });
}

/**
 * Maps a user role to its corresponding dashboard path.
 * Requirements: 3.2, 3.3
 * @param {string} role - "Patient" | "Doctor" | "Admin"
 * @returns {string} dashboard path
 */
export function dashboardPathFor(role) {
  switch (role) {
    case 'Patient':
      return '/patient-dashboard';
    case 'Doctor':
      return '/doctor-dashboard';
    case 'Admin':
      return '/admin-dashboard';
    default:
      return '/login';
  }
}

/**
 * Returns a slice of the array for the given 0-indexed page.
 * Requirements: 7.9, 10.5
 * @param {Array} arr - the full array
 * @param {number} page - 0-indexed page number
 * @param {number} [pageSize=10] - items per page
 * @returns {Array} items for the requested page
 */
export function paginate(arr, page, pageSize = 10) {
  const start = page * pageSize;
  return arr.slice(start, start + pageSize);
}
