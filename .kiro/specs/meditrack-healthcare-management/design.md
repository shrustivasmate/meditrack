# Design Document — MediTrack Healthcare Management

## Overview

MediTrack is a React 19 single-page application (SPA) built with Vite that provides healthcare management capabilities for three distinct roles: Patient, Doctor, and Admin. All data is persisted in the browser's `localStorage` through an abstraction layer (StorageService), and the UI is composed with Material UI (MUI) v6. Routing is handled by React Router DOM v7, charts by Recharts, and code-splitting is enforced via React.lazy + Suspense on every page-level component.

The application has no backend server; all business logic, validation, and data management runs entirely in the browser. This makes it a good candidate for rigorous front-end unit and property-based testing because every service function is a pure (or easily mockable) transformation over plain JavaScript objects.

---

## Architecture

### High-Level Structure

```
Browser (SPA)
│
├── main.jsx          — React root, MUI ThemeProvider, Router
├── App.jsx           — Route definitions, React.lazy page imports
│
├── context/
│   ├── AuthContext.jsx     — Auth state: currentUser, login, logout, updateProfile
│   └── AppContext.jsx      — App state: patients, doctors, appointments, records
│
├── services/
│   └── StorageService.js   — localStorage read/write abstraction
│
├── utils/
│   ├── Validator.js        — All field-level and business-rule validation
│   ├── CSVExporter.js      — Array-to-CSV conversion and download trigger
│   └── helpers.js          — Date helpers, ID generation, misc pure functions
│
├── pages/            — Route-level views (lazy-loaded)
└── components/       — Shared UI components
```

### Data Flow

```
User Action
    │
    ▼
Page / Component
    │  calls service / context action
    ▼
AuthContext / AppContext
    │  delegates persistence
    ▼
StorageService
    │  JSON serialization
    ▼
localStorage
```

Context state is the single source of truth at runtime. StorageService is called on every mutation and on app initialization. Components never call `localStorage` directly.

### Code-Splitting

Every page component is loaded with `React.lazy`:

```jsx
const AdminDashboard  = lazy(() => import('./pages/AdminDashboard'));
const PatientDashboard = lazy(() => import('./pages/PatientDashboard'));
// ... all pages
```

A single `<Suspense fallback={<CircularProgress />}>` wrapper in `App.jsx` covers all routes.

---

## Components and Interfaces

### Directory Layout

```
src/
├── components/
│   ├── layout/
│   │   ├── AppShell.jsx          — Outer wrapper: sidebar + topbar + content area
│   │   ├── Sidebar.jsx           — Collapsible navigation sidebar
│   │   ├── TopBar.jsx            — App bar with dark-mode toggle and user menu
│   │   └── ProtectedRoute.jsx    — Auth + role guard wrapper
│   ├── common/
│   │   ├── ToastNotifier.jsx     — Single-notification snackbar
│   │   ├── ConfirmDialog.jsx     — Reusable delete confirmation dialog
│   │   ├── DataTable.jsx         — Paginated MUI DataGrid wrapper (10 rows/page)
│   │   ├── SearchBar.jsx         — Controlled search input with suggestion dropdown
│   │   └── StatusChip.jsx        — Appointment_Status colored chip
│   ├── forms/
│   │   ├── PatientForm.jsx       — Create/edit patient dialog form
│   │   ├── DoctorForm.jsx        — Create/edit doctor dialog form
│   │   ├── AppointmentForm.jsx   — Book/reschedule appointment form
│   │   └── MedicalRecordForm.jsx — Create/edit medical record form
│   └── charts/
│       ├── AppointmentBarChart.jsx  — Monthly appointment counts (Recharts BarChart)
│       └── PatientLineChart.jsx     — Cumulative patient growth (Recharts LineChart)
│
├── pages/
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   ├── AdminDashboard.jsx
│   ├── DoctorDashboard.jsx
│   ├── PatientDashboard.jsx
│   ├── PatientsPage.jsx
│   ├── DoctorsPage.jsx
│   ├── AppointmentsPage.jsx
│   ├── MedicalRecordsPage.jsx
│   ├── ProfilePage.jsx
│   └── NotFoundPage.jsx
│
├── context/
│   ├── AuthContext.jsx
│   └── AppContext.jsx
│
├── services/
│   └── StorageService.js
│
└── utils/
    ├── Validator.js
    ├── CSVExporter.js
    └── helpers.js
```

### ProtectedRoute

```jsx
// Usage:
// <ProtectedRoute allowedRoles={['Admin']}>
//   <PatientsPage />
// </ProtectedRoute>

function ProtectedRoute({ allowedRoles, children }) {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={dashboardPathFor(currentUser.role)} replace />;
  }
  return children;
}
```

`dashboardPathFor(role)` maps `Patient → /patient-dashboard`, `Doctor → /doctor-dashboard`, `Admin → /admin-dashboard`.

### AppShell and Sidebar

`AppShell` is the authenticated layout shell. It renders `Sidebar` on the left and the page content on the right. On viewports narrower than 1280px (`lg` breakpoint in MUI), the sidebar is hidden and a hamburger button in `TopBar` opens it as a temporary drawer.

Navigation links are derived by filtering the full link list against the current user's role:

```js
const NAV_LINKS = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/...', roles: ['Admin','Doctor','Patient'] },
  { label: 'Patients',  icon: <PeopleIcon />,    path: '/patients',  roles: ['Admin'] },
  { label: 'Doctors',   icon: <MedicalIcon />,   path: '/doctors',   roles: ['Admin'] },
  // ...
];
// filtered: NAV_LINKS.filter(l => l.roles.includes(currentUser.role))
```

### DataTable

`DataTable` wraps MUI's `Table` with built-in pagination (`TablePagination`). It receives `rows`, `columns`, and `rowsPerPage` (default 10) as props. Pagination state is local to the component.

### SearchBar

`SearchBar` is a controlled `TextField` with a `Popper`-based suggestion dropdown. It fires `onSearch(value)` on every keystroke for real-time filtering. When `enableSuggestions` is true and `value.length >= 2`, it renders up to 5 suggestions from the `suggestions` prop.

### ToastNotifier

`ToastNotifier` subscribes to a `ToastContext` (a lightweight context separate from `AppContext`) that exposes `showToast(message, severity, duration)`. It renders a single MUI `Snackbar` + `Alert`. When a new toast is dispatched while one is visible, the current one is immediately replaced.

---

## Data Models

All models are plain JavaScript objects serialized to JSON in localStorage.

### User

```js
{
  id: string,           // UUID v4
  fullName: string,
  email: string,        // unique, lowercase
  passwordHash: string, // SHA-256 hex (client-side, demo purposes)
  role: 'Patient' | 'Doctor' | 'Admin',
  createdAt: string,    // ISO 8601
}
```

### Patient

```js
{
  id: string,           // UUID v4, prefixed "PAT-"
  userId: string | null, // linked User.id if self-registered, null if admin-created
  fullName: string,
  age: number,          // integer > 0
  gender: 'Male' | 'Female' | 'Other',
  bloodGroup: string,   // e.g. "A+", "O-"
  phone: string,        // 10–15 digits, optional leading +
  address: string,
  createdAt: string,    // ISO 8601
}
```

### Doctor

```js
{
  id: string,           // UUID v4, prefixed "DOC-"
  userId: string | null,
  fullName: string,
  specialization: string,
  department: string,
  phone: string,
  email: string,
  createdAt: string,    // ISO 8601
}
```

### Appointment

```js
{
  id: string,           // UUID v4, prefixed "APT-"
  patientId: string,    // Patient.id
  doctorId: string,     // Doctor.id
  patientName: string,  // denormalized for display
  doctorName: string,   // denormalized for display
  department: string,
  date: string,         // ISO 8601 date: "YYYY-MM-DD"
  time: string,         // "HH:MM" 24-hour
  status: 'Scheduled' | 'Completed' | 'Cancelled',
  notes: string,
  createdAt: string,
}
```

### MedicalRecord

```js
{
  id: string,           // UUID v4, prefixed "REC-"
  patientId: string,
  doctorId: string,
  patientName: string,  // denormalized
  doctorName: string,   // denormalized
  visitDate: string,    // ISO 8601 date
  diagnosis: string,
  prescription: string,
  notes: string,
  createdAt: string,
}
```

### localStorage Key Map

| Key                    | Value                        |
|------------------------|------------------------------|
| `meditrack_users`      | `User[]`                     |
| `meditrack_patients`   | `Patient[]`                  |
| `meditrack_doctors`    | `Doctor[]`                   |
| `meditrack_appointments` | `Appointment[]`            |
| `meditrack_records`    | `MedicalRecord[]`            |
| `meditrack_session`    | `{ userId, role }` or null   |
| `meditrack_theme`      | `'light'` or `'dark'`        |

---

## StorageService Design

`StorageService` is a pure-function module (no class instantiation required). It is the only part of the codebase that touches `localStorage`.

```js
// services/StorageService.js

const KEYS = {
  users:        'meditrack_users',
  patients:     'meditrack_patients',
  doctors:      'meditrack_doctors',
  appointments: 'meditrack_appointments',
  records:      'meditrack_records',
  session:      'meditrack_session',
  theme:        'meditrack_theme',
};

function getCollection(key) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.warn(`[StorageService] Failed to parse "${key}", resetting to [].`, e);
    return [];
  }
}

function setCollection(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// CRUD helpers used by AuthContext and AppContext:
export const StorageService = {
  // Users
  getUsers: ()          => getCollection(KEYS.users),
  setUsers: (arr)       => setCollection(KEYS.users, arr),

  // Patients
  getPatients: ()       => getCollection(KEYS.patients),
  setPatients: (arr)    => setCollection(KEYS.patients, arr),

  // Doctors
  getDoctors: ()        => getCollection(KEYS.doctors),
  setDoctors: (arr)     => setCollection(KEYS.doctors, arr),

  // Appointments
  getAppointments: ()   => getCollection(KEYS.appointments),
  setAppointments: (arr) => setCollection(KEYS.appointments, arr),

  // Records
  getRecords: ()        => getCollection(KEYS.records),
  setRecords: (arr)     => setCollection(KEYS.records, arr),

  // Session
  getSession: ()        => { try { return JSON.parse(localStorage.getItem(KEYS.session)); } catch { return null; } },
  setSession: (session) => localStorage.setItem(KEYS.session, JSON.stringify(session)),
  clearSession: ()      => localStorage.removeItem(KEYS.session),

  // Theme
  getTheme: ()          => localStorage.getItem(KEYS.theme) ?? 'light',
  setTheme: (mode)      => localStorage.setItem(KEYS.theme, mode),
};
```

**Design decisions:**
- `getCollection` always returns an array (never null/undefined), making callers simpler.
- Error recovery on unparseable JSON returns `[]` and logs a warning, satisfying Requirement 13.3.
- All mutation operations receive the full new array (not patches), keeping the function signatures simple and making the round-trip property easy to test.

---

## AuthContext Design

`AuthContext` manages authentication state and exposes it to the entire component tree.

```js
// context/AuthContext.jsx

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const session = StorageService.getSession();
    if (!session) return null;
    const users = StorageService.getUsers();
    return users.find(u => u.id === session.userId) ?? null;
  });

  function login(email, password) { /* validate, set session, set currentUser */ }
  function logout() { /* clearSession, setCurrentUser(null) */ }
  function register(fullName, email, password, role) { /* validate, store, set session */ }
  function updateProfile(updates) { /* validate, update users array, persist, setCurrentUser */ }

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, register, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

**Initialization:** On mount, `AuthProvider` reads the persisted session from StorageService to restore the logged-in user without requiring a re-login after page refresh.

---

## AppContext Design

`AppContext` holds all domain data and exposes CRUD actions.

```js
// context/AppContext.jsx

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [patients,     setPatients]     = useState(() => StorageService.getPatients());
  const [doctors,      setDoctors]      = useState(() => StorageService.getDoctors());
  const [appointments, setAppointments] = useState(() => StorageService.getAppointments());
  const [records,      setRecords]      = useState(() => StorageService.getRecords());

  // Patient CRUD
  function addPatient(data)         { /* generate id, persist, setState */ }
  function updatePatient(id, data)  { /* find, merge, persist, setState */ }
  function deletePatient(id)        { /* filter, persist, setState */ }

  // Doctor CRUD — same pattern
  // Appointment CRUD — same pattern
  // Record CRUD — same pattern

  return (
    <AppContext.Provider value={{
      patients, doctors, appointments, records,
      addPatient, updatePatient, deletePatient,
      addDoctor,  updateDoctor,  deleteDoctor,
      addAppointment, updateAppointment, deleteAppointment,
      addRecord, updateRecord, deleteRecord,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
```

**Pattern for every mutation:**
```js
function addPatient(data) {
  const newPatient = { id: generateId('PAT'), createdAt: new Date().toISOString(), ...data };
  const updated = [...patients, newPatient];
  StorageService.setPatients(updated);
  setPatients(updated);
  return newPatient;
}
```

This pattern ensures (a) the in-memory state and localStorage are always in sync, and (b) the returned value lets callers confirm what was stored.

---

## Routing and ProtectedRoute Design

```jsx
// App.jsx (simplified)

const LoginPage       = lazy(() => import('./pages/LoginPage'));
const RegisterPage    = lazy(() => import('./pages/RegisterPage'));
const AdminDashboard  = lazy(() => import('./pages/AdminDashboard'));
const DoctorDashboard = lazy(() => import('./pages/DoctorDashboard'));
const PatientDashboard = lazy(() => import('./pages/PatientDashboard'));
const PatientsPage    = lazy(() => import('./pages/PatientsPage'));
const DoctorsPage     = lazy(() => import('./pages/DoctorsPage'));
const AppointmentsPage = lazy(() => import('./pages/AppointmentsPage'));
const MedicalRecordsPage = lazy(() => import('./pages/MedicalRecordsPage'));
const ProfilePage     = lazy(() => import('./pages/ProfilePage'));
const NotFoundPage    = lazy(() => import('./pages/NotFoundPage'));

function App() {
  return (
    <Suspense fallback={<CircularProgress />}>
      <Routes>
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/admin-dashboard" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />

        <Route path="/patients" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <PatientsPage />
          </ProtectedRoute>
        } />

        <Route path="/records" element={
          <ProtectedRoute allowedRoles={['Admin', 'Doctor', 'Patient']}>
            <MedicalRecordsPage />
          </ProtectedRoute>
        } />

        {/* ... other routes ... */}

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
```

**Route table:**

| Path                  | Allowed Roles              |
|-----------------------|----------------------------|
| `/login`              | Public                     |
| `/register`           | Public                     |
| `/admin-dashboard`    | Admin                      |
| `/doctor-dashboard`   | Doctor                     |
| `/patient-dashboard`  | Patient                    |
| `/patients`           | Admin                      |
| `/doctors`            | Admin                      |
| `/appointments`       | Admin, Doctor, Patient     |
| `/records`            | Admin, Doctor, Patient     |
| `/profile`            | Admin, Doctor, Patient     |
| `*`                   | Public (404 page)          |

---

## ThemeManager / Dark Mode Design

Theme management uses MUI's `createTheme` + `ThemeProvider`. The mode is stored as `'light'` or `'dark'` in localStorage via `StorageService.getTheme()` / `StorageService.setTheme()`.

```jsx
// main.jsx

function ThemeWrapper({ children }) {
  const [mode, setMode] = useState(() => StorageService.getTheme()); // read before render

  const theme = useMemo(() => createTheme({
    palette: { mode },
  }), [mode]);

  function toggleTheme() {
    const next = mode === 'light' ? 'dark' : 'light';
    StorageService.setTheme(next);
    setMode(next);
  }

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}
```

**Key design decisions:**
- `useState(() => StorageService.getTheme())` uses the lazy initializer so the theme is read synchronously before the first render, preventing a flash of incorrect theme (FOICT). This satisfies Requirement 15.4.
- `ThemeContext` (separate from MUI's context) exposes `toggleTheme` to `TopBar`.
- `CssBaseline` from MUI applies the correct background color for the active palette.

---

## Key UI/UX Patterns

### Material UI

- All form elements use MUI components: `TextField`, `Select`, `MenuItem`, `Button`, `IconButton`.
- Layout uses MUI `Box`, `Grid`, `Stack`, and `Container`.
- Data display uses MUI `Table`, `TableHead`, `TableBody`, `TablePagination`, `Card`, `Chip`.
- Dialogs use MUI `Dialog`, `DialogTitle`, `DialogContent`, `DialogActions`.
- Feedback uses MUI `Snackbar` + `Alert` (via `ToastNotifier`) and `LinearProgress`/`CircularProgress`.

### Recharts

The Admin Dashboard renders two charts using Recharts:

```jsx
// AppointmentBarChart — monthly counts for current year
<BarChart data={monthlyData} width={500} height={300}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="month" />
  <YAxis />
  <Tooltip />
  <Bar dataKey="count" fill={theme.palette.primary.main} />
</BarChart>

// PatientLineChart — cumulative patient growth
<LineChart data={cumulativeData} width={500} height={300}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="month" />
  <YAxis />
  <Tooltip />
  <Line type="monotone" dataKey="total" stroke={theme.palette.secondary.main} />
</LineChart>
```

Chart data is derived from `appointments` and `patients` arrays in `AppContext` using pure transformation functions in `utils/helpers.js`.

### Responsive Layout

MUI breakpoints used:
- `xs` (0–599px) — mobile: hamburger menu, stacked cards
- `sm` (600–899px) — tablet: condensed sidebar
- `lg` (1280px+) — desktop: full sidebar visible

The sidebar uses MUI `Drawer` with `variant="permanent"` on `lg+` and `variant="temporary"` on smaller viewports.

### Validator

`Validator.js` exports pure validation functions used by forms:

```js
export const Validator = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  password: (v) => v.length >= 8 && /[A-Z]/.test(v) && /[a-z]/.test(v) && /\d/.test(v),
  required: (v) => v !== null && v !== undefined && String(v).trim().length > 0,
  age: (v) => Number.isInteger(Number(v)) && Number(v) > 0,
  phone: (v) => /^\+?\d{10,15}$/.test(v),
  date: (v) => !isNaN(Date.parse(v)),
  dateNotInPast: (v) => {
    const d = new Date(v); d.setHours(0,0,0,0);
    const t = new Date(); t.setHours(0,0,0,0);
    return d >= t;
  },
};
```

Forms call validators on submit and display `FormHelperText` error messages inline beneath each field.

### CSVExporter

```js
// utils/CSVExporter.js
export function exportToCSV(rows, columns, filename) {
  const header = columns.map(c => c.label).join(',');
  const body = rows.map(row =>
    columns.map(c => JSON.stringify(row[c.field] ?? '')).join(',')
  ).join('\n');
  const csv = `${header}\n${body}`;
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The properties below are derived from the acceptance criteria. They are universally quantified statements intended for implementation as property-based tests using [fast-check](https://fast-check.dev/), a JavaScript PBT library. Each test should run a minimum of 100 iterations.

---

### Property 1: Email Validation is Correct for All Inputs

*For any* string, `Validator.email(s)` returns true if and only if the string matches the pattern `<non-whitespace>@<non-whitespace>.<non-whitespace>`, and false otherwise.

**Validates: Requirements 1.2, 18.3**

---

### Property 2: Password Validation Requires All Three Character Classes and Minimum Length

*For any* string, `Validator.password(s)` returns true if and only if the string has length ≥ 8 AND contains at least one uppercase letter AND at least one lowercase letter AND at least one digit. Strings failing any one of these conditions must be rejected.

**Validates: Requirements 1.3**

---

### Property 3: Required Field Validation Identifies All Empty Fields

*For any* non-empty subset of required form fields set to empty (empty string or whitespace-only), `Validator.required` returns false for each such field, and the form displays a corresponding error for each.

**Validates: Requirements 1.4, 2.4**

---

### Property 4: Duplicate Email Registration is Always Rejected

*For any* non-empty array of users and any email that already appears in that array, `AuthService.register` with that email must be rejected with the message "An account with this email already exists."

**Validates: Requirements 1.5**

---

### Property 5: Invalid Credentials Always Produce an Error Message

*For any* email/password pair that does not exactly match any user record in StorageService, the login attempt must fail and display "Invalid email or password."

**Validates: Requirements 2.3**

---

### Property 6: ProtectedRoute Redirects Unauthenticated Users for All Protected Routes

*For any* route path that is not `/login` or `/register`, an unauthenticated user accessing that path must be redirected to `/login`.

**Validates: Requirements 3.1**

---

### Property 7: ProtectedRoute Enforces Role Restrictions for All Role-Restricted Routes

*For any* route that is restricted to a set of roles R, a user whose role is not in R must be redirected to their own dashboard path and never see the requested page.

**Validates: Requirements 3.2, 3.3**

---

### Property 8: Appointment Aggregation by Month is Correct for Any Appointment Array

*For any* array of appointments, the monthly aggregation function must return a result where the sum of all monthly counts equals the total number of appointments in the input array, and each appointment is counted in exactly the month corresponding to its `date` field.

**Validates: Requirements 4.5**

---

### Property 9: Upcoming Appointments Filter is Correct for Any Input

*For any* array of appointments, the "upcoming" filter must return only appointments where `status === 'Scheduled'` AND `date >= today`, and the result must be sorted in ascending order by date and time.

**Validates: Requirements 4.4, 6.1**

---

### Property 10: Doctor Dashboard Today's Appointments are Correct for Any Input

*For any* array of appointments and a doctor ID, the today's-appointments filter must return only appointments where `doctorId` matches and `date` equals today's date in `YYYY-MM-DD` format.

**Validates: Requirements 5.1**

---

### Property 11: Patient's Records are Sorted Descending by Visit Date

*For any* non-empty array of medical records belonging to a patient, the records displayed on the Patient Dashboard must be sorted in descending order by `visitDate` (most recent first).

**Validates: Requirements 5.3, 6.2**

---

### Property 12: CRUD Operations Round-Trip Through StorageService

*For any* valid entity object (Patient, Doctor, Appointment, or MedicalRecord), after calling the corresponding `add` function in AppContext, calling `StorageService.getX()` must return an array containing an object with the same field values as the added entity.

**Validates: Requirements 7.2, 8.2, 9.5, 11.4, 13.1, 13.2**

---

### Property 13: Generated IDs are Unique Across Any Number of Entities

*For any* sequence of N entity-creation operations (N ≥ 1), all generated IDs must be pairwise distinct.

**Validates: Requirements 7.2, 8.2, 9.5, 11.4**

---

### Property 14: Age Validation Rejects All Non-Positive Values

*For any* integer value ≤ 0, `Validator.age` must return false. *For any* positive integer, it must return true.

**Validates: Requirements 7.4**

---

### Property 15: Phone Validation Accepts Only Valid Formats

*For any* string, `Validator.phone(s)` returns true if and only if the string matches `^\+?\d{10,15}$`. All other strings must be rejected.

**Validates: Requirements 7.5**

---

### Property 16: Patient and Doctor Search Filter is Case-Insensitive and Correct

*For any* array of entities and any search query string, the search filter must return only entities whose full name contains the query string (case-insensitive). Entities whose name does not contain the query must be excluded.

**Validates: Requirements 7.8, 8.7, 12.1, 12.2**

---

### Property 17: Pagination Slices Any Array Correctly

*For any* array of length N and page number P (0-indexed), the paginated result must contain exactly `min(10, N - P*10)` items (or 0 if `P*10 >= N`), taken from the correct offset in the array.

**Validates: Requirements 7.9, 10.5**

---

### Property 18: Appointment Date Validation Rejects All Past Dates

*For any* date string representing a calendar date strictly before today, `Validator.dateNotInPast` must return false. For today and any future date, it must return true.

**Validates: Requirements 9.2, 10.3**

---

### Property 19: Cancellation Sets Status to Cancelled for Any Scheduled Appointment

*For any* appointment with `status === 'Scheduled'`, after the cancel operation, the appointment's status in StorageService must be `'Cancelled'`.

**Validates: Requirements 10.1**

---

### Property 20: Reschedule Preserves Scheduled Status for Any Future Date

*For any* appointment with `status === 'Scheduled'` and any future date/time, after a reschedule operation, the appointment's `status` must remain `'Scheduled'` and its `date`/`time` must equal the new values.

**Validates: Requirements 10.2**

---

### Property 21: Appointment Multi-Field Filter is Correct for Any Query and Status

*For any* array of appointments, query string, and optional status filter, the combined filter result must contain only appointments where:
- If a status filter is active: `appointment.status === statusFilter`
- The query string is contained in `patientName`, `doctorName`, or `date` (case-insensitive)

**Validates: Requirements 10.4, 12.2, 12.3**

---

### Property 22: Patient Can Only Access Their Own Medical Records

*For any* array of medical records containing mixed `patientId` values, filtering for a specific patient ID must return only records where `patientId` exactly matches that ID.

**Validates: Requirements 11.7**

---

### Property 23: Search Suggestion Count Never Exceeds Five

*For any* input string of length ≥ 2 and any backing data array, the suggestion function must return at most 5 results, and every returned suggestion must contain the input string.

**Validates: Requirements 12.4**

---

### Property 24: StorageService Deserializes Null/Invalid JSON to Empty Array

*For any* localStorage key that holds `null` or a string that is not valid JSON, `StorageService.getCollection` must return `[]` and must not throw.

**Validates: Requirements 13.3**

---

### Property 25: CSV Export Contains All Displayed Rows and Required Columns

*For any* array of entities and column definition list, the CSV string produced by `CSVExporter.exportToCSV` must contain exactly one header row with all column labels and exactly one data row per entity, with each field value appearing in the correct column.

**Validates: Requirements 14.2, 14.3**

---

### Property 26: Navigation Links Shown are Always a Subset of Allowed Links for the Role

*For any* authenticated user role, the navigation links rendered by `Sidebar` must be a strict subset of the links permitted for that role, and must not contain any links restricted to other roles.

**Validates: Requirements 17.3**

---

### Property 27: Theme Initialization Reads Persisted Preference Before Render

*For any* previously saved theme value (`'light'` or `'dark'`) in StorageService, the `ThemeWrapper` must initialize with that exact value on mount, so the first rendered theme matches the stored preference.

**Validates: Requirements 15.4**

---

### Property 28: At Most One Toast is Visible at Any Time

*For any* sequence of toast dispatch operations, the `ToastNotifier` must display at most one notification at any given time, and the visible notification must always be the most recently dispatched one.

**Validates: Requirements 16.3**

---

## Error Handling

### Validation Errors
- Inline: each form field shows a `FormHelperText` error immediately below it.
- Blocking: the form submit button action is not dispatched until all errors are cleared (or errors are surfaced on submit attempt).

### StorageService Errors
- `getCollection` catches `JSON.parse` exceptions and returns `[]` with a `console.warn`.
- Quota exceeded errors from `localStorage.setItem` are caught and reported via `ToastNotifier` with the message "Failed to save data. Storage quota exceeded."

### Auth Errors
- Login failure, duplicate registration, and profile validation errors are returned as string messages from service functions and displayed inline in the form.

### Routing Errors
- Any unrecognized path renders `NotFoundPage` (404 page).
- ProtectedRoute redirects silently (no error message) to preserve security.

---

## Testing Strategy

### Unit Tests (Vitest + React Testing Library)

The test suite focuses on the pure logic layer where behavior is deterministic and side-effect-free.

**Priority targets:**
- `Validator.js` — all validation functions (email, password, phone, age, date, required)
- `CSVExporter.js` — CSV generation from arrays
- `helpers.js` — ID generation, date helpers, aggregation functions
- `StorageService.js` — with mocked `localStorage`
- `ProtectedRoute` — rendering and redirect behavior with mocked `AuthContext`

**Unit tests should cover:**
- Specific examples demonstrating correct behavior
- Integration points between components and context
- Edge cases and error conditions

**Unit tests should NOT over-test** scenarios already covered by property tests.

### Property-Based Tests (fast-check)

Install: `npm install --save-dev fast-check`

Each property in the Correctness Properties section maps to exactly one property-based test. Tests are tagged with a comment referencing the design property.

```js
// Example: Property 2 — Password Validation
import fc from 'fast-check';
import { Validator } from '../utils/Validator';

// Feature: meditrack-healthcare-management, Property 2: Password Validation
test('password validation requires all constraints', () => {
  fc.assert(fc.property(
    fc.string({ minLength: 0, maxLength: 20 }),
    (s) => {
      const result = Validator.password(s);
      const expected =
        s.length >= 8 &&
        /[A-Z]/.test(s) &&
        /[a-z]/.test(s) &&
        /\d/.test(s);
      return result === expected;
    }
  ), { numRuns: 200 });
});
```

**Configuration:** Each property test must run a minimum of **100 iterations** (`numRuns: 100` or higher).

**Tag format:** Each test file includes a comment:
`// Feature: meditrack-healthcare-management, Property {N}: {property_text}`

### Integration / Smoke Tests

- ESLint zero errors: verified by `npm run lint` in CI.
- `React.lazy` usage: verified by a Vitest smoke test that imports all page components and asserts they are lazy-wrapped.
- StorageService round-trip with real localStorage: use Vitest's jsdom environment.

### Testing Exclusions

The following are deliberately excluded from PBT because they do not involve pure input/output logic:
- Recharts rendering (use snapshot tests if needed)
- MUI theme visual output (manual/visual regression)
- Responsive layout breakpoints (Cypress/Playwright E2E)
- Toast display timing (mocked timers in unit tests)
