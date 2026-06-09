# Implementation Plan: MediTrack Healthcare Management

## Overview

Implement MediTrack as a React 19 + Vite SPA using Material UI v6, React Router DOM v7, Recharts, and localStorage as the data layer. The plan builds bottom-up: project setup → pure utilities → contexts → layout → common components → pages → routing — and closes with property-based tests (fast-check) covering all 28 correctness properties, plus unit tests for every pure module.

Tech stack: React 19, Vite, Material UI v6, React Router DOM v7, Recharts, localStorage, Vitest, fast-check.

---

## Tasks

- [x] 1. Install dependencies and configure the project
  - Install production dependencies: `@mui/material @mui/icons-material @emotion/react @emotion/styled react-router-dom recharts`
  - Install dev dependencies: `vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event fast-check`
  - Add Vitest config to `vite.config.js`: set `test.environment` to `jsdom`, add `setupFiles` pointing to a `src/setupTests.js` that imports `@testing-library/jest-dom`
  - Add `"test": "vitest --run"` and `"test:ui": "vitest --ui"` scripts to `package.json`
  - Create `meditrack/src/setupTests.js` with `import '@testing-library/jest-dom'`
  - _Requirements: 19.1, 19.2, 19.3_

- [x] 2. Implement StorageService
  - [x] 2.1 Create `src/services/StorageService.js` with the full implementation from the design
    - Define the `KEYS` constant map for all seven localStorage keys
    - Implement `getCollection(key)` with try/catch that returns `[]` on null or parse error and logs a warning
    - Implement `setCollection(key, data)` with quota-exceeded error handling
    - Export the `StorageService` object with getters/setters for users, patients, doctors, appointments, records, session, and theme
    - _Requirements: 13.1, 13.2, 13.3_

  - [x] 2.2 Write property test for StorageService null/invalid JSON recovery
    - **Property 24: StorageService Deserializes Null/Invalid JSON to Empty Array**
    - Test file: `src/services/__tests__/StorageService.property.test.js`
    - For any localStorage key holding null or invalid JSON, `getCollection` must return `[]` without throwing
    - Mock `localStorage` using `vi.stubGlobal`
    - `numRuns: 100`
    - **Validates: Requirements 13.3**

  - [x] 2.3 Write unit tests for StorageService
    - Test file: `src/services/__tests__/StorageService.test.js`
    - Test round-trip for each collection (set then get returns same array)
    - Test session get/set/clear
    - Test theme get/set
    - Test graceful recovery when localStorage is empty
    - _Requirements: 13.1, 13.2, 13.3_

- [x] 3. Implement Validator utility
  - [x] 3.1 Create `src/utils/Validator.js` with all validation functions
    - `email(v)` — regex `^[^\s@]+@[^\s@]+\.[^\s@]+$`
    - `password(v)` — length ≥ 8, contains uppercase, lowercase, digit
    - `required(v)` — not null/undefined and trim().length > 0
    - `age(v)` — positive integer
    - `phone(v)` — regex `^\+?\d{10,15}$`
    - `date(v)` — parseable by `Date.parse`
    - `dateNotInPast(v)` — calendar date ≥ today (compare at midnight)
    - _Requirements: 1.2, 1.3, 1.4, 2.4, 7.3, 7.4, 7.5, 8.3, 8.4, 9.2, 9.3, 9.4, 10.3, 11.2, 11.3, 18.3_

  - [x] 3.2 Write property test: email validation
    - **Property 1: Email Validation is Correct for All Inputs**
    - Test file: `src/utils/__tests__/Validator.property.test.js`
    - Assert `Validator.email(s) === /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)` for arbitrary strings
    - `numRuns: 200`
    - **Validates: Requirements 1.2, 18.3**

  - [x] 3.3 Write property test: password validation
    - **Property 2: Password Validation Requires All Three Character Classes and Minimum Length**
    - In the same test file as 3.2
    - Assert result matches `length >= 8 && /[A-Z]/.test(s) && /[a-z]/.test(s) && /\d/.test(s)` for arbitrary strings
    - `numRuns: 200`
    - **Validates: Requirements 1.3**

  - [x] 3.4 Write property test: required field validation
    - **Property 3: Required Field Validation Identifies All Empty Fields**
    - In the same test file as 3.2
    - Assert `Validator.required(s)` is false for empty string and whitespace-only strings, true for non-empty strings
    - `numRuns: 100`
    - **Validates: Requirements 1.4, 2.4**

  - [x] 3.5 Write property test: age validation
    - **Property 14: Age Validation Rejects All Non-Positive Values**
    - In the same test file as 3.2
    - Assert `Validator.age(n)` is false for integers ≤ 0 and true for positive integers
    - `numRuns: 100`
    - **Validates: Requirements 7.4**

  - [x] 3.6 Write property test: phone validation
    - **Property 15: Phone Validation Accepts Only Valid Formats**
    - In the same test file as 3.2
    - Assert `Validator.phone(s)` matches `^\+?\d{10,15}$` for arbitrary strings
    - `numRuns: 100`
    - **Validates: Requirements 7.5**

  - [x] 3.7 Write property test: appointment date not in past
    - **Property 18: Appointment Date Validation Rejects All Past Dates**
    - In the same test file as 3.2
    - For any date string strictly before today return false; today and future return true
    - `numRuns: 100`
    - **Validates: Requirements 9.2, 10.3**

  - [x] 3.8 Write unit tests for Validator
    - Test file: `src/utils/__tests__/Validator.test.js`
    - Cover valid and invalid examples for each function, edge cases (boundary values, special characters)
    - _Requirements: 1.2, 1.3, 1.4, 7.4, 7.5, 9.2_

- [x] 4. Implement helpers utility
  - [x] 4.1 Create `src/utils/helpers.js` with all pure helper functions
    - `generateId(prefix)` — returns `${prefix}-${crypto.randomUUID()}`
    - `formatDate(isoString)` — formats ISO date for display
    - `todayISO()` — returns today as `YYYY-MM-DD`
    - `getMonthlyAppointmentCounts(appointments, year)` — returns 12-element array of monthly counts
    - `getCumulativePatientCounts(patients, year)` — returns 12-element array of cumulative monthly totals
    - `filterUpcomingAppointments(appointments)` — status === 'Scheduled' && date >= today, sorted ascending
    - `sortRecordsDescending(records)` — sorted by visitDate descending
    - `dashboardPathFor(role)` — maps role to dashboard path string
    - _Requirements: 4.4, 4.5, 4.6, 5.3, 6.1, 6.2, 7.2, 8.2, 9.5, 11.4_

  - [x] 4.2 Write property test: appointment monthly aggregation
    - **Property 8: Appointment Aggregation by Month is Correct for Any Appointment Array**
    - Test file: `src/utils/__tests__/helpers.property.test.js`
    - Sum of all monthly counts equals total appointments; each is counted in the correct month
    - `numRuns: 100`
    - **Validates: Requirements 4.5**

  - [x] 4.3 Write property test: upcoming appointments filter
    - **Property 9: Upcoming Appointments Filter is Correct for Any Input**
    - In the same test file as 4.2
    - Result contains only Scheduled + future-or-today appointments, sorted ascending by date+time
    - `numRuns: 100`
    - **Validates: Requirements 4.4, 6.1**

  - [x] 4.4 Write property test: today's appointments for a doctor
    - **Property 10: Doctor Dashboard Today's Appointments are Correct for Any Input**
    - In the same test file as 4.2
    - Filter by doctorId and date === todayISO(), assert no non-matching items escape
    - `numRuns: 100`
    - **Validates: Requirements 5.1**

  - [x] 4.5 Write property test: records sorted descending by visitDate
    - **Property 11: Patient's Records are Sorted Descending by Visit Date**
    - In the same test file as 4.2
    - For any non-empty records array, adjacent pairs satisfy `records[i].visitDate >= records[i+1].visitDate`
    - `numRuns: 100`
    - **Validates: Requirements 5.3, 6.2**

  - [x] 4.6 Write property test: generated IDs are unique
    - **Property 13: Generated IDs are Unique Across Any Number of Entities**
    - In the same test file as 4.2
    - Generate N IDs and assert the set size equals N (no duplicates)
    - `numRuns: 100`
    - **Validates: Requirements 7.2, 8.2, 9.5, 11.4**

  - [x] 4.7 Write property test: pagination slices correctly
    - **Property 17: Pagination Slices Any Array Correctly**
    - In the same test file as 4.2
    - For arbitrary array length N and page P, sliced result has exactly `min(10, max(0, N - P*10))` items from the correct offset
    - Implement a `paginate(arr, page, pageSize=10)` helper and test it
    - `numRuns: 100`
    - **Validates: Requirements 7.9, 10.5**

  - [x] 4.8 Write unit tests for helpers
    - Test file: `src/utils/__tests__/helpers.test.js`
    - Cover formatDate, todayISO, getMonthlyAppointmentCounts with specific examples, dashboardPathFor
    - _Requirements: 4.4, 4.5, 7.2_

- [x] 5. Implement CSVExporter utility
  - [x] 5.1 Create `src/utils/CSVExporter.js`
    - `exportToCSV(rows, columns, filename)` — builds CSV string, creates Blob, triggers download via anchor click
    - Columns format: `[{ label: string, field: string }]`
    - Each cell value passed through `JSON.stringify` for safe quoting
    - _Requirements: 14.1, 14.2, 14.3_

  - [x] 5.2 Write property test: CSV export correctness
    - **Property 25: CSV Export Contains All Displayed Rows and Required Columns**
    - Test file: `src/utils/__tests__/CSVExporter.property.test.js`
    - For any rows array and columns definition, the output has exactly one header row and one data row per entity, each field in the correct column
    - Mock the DOM anchor/blob APIs with `vi.stubGlobal`
    - `numRuns: 100`
    - **Validates: Requirements 14.2, 14.3**

  - [x] 5.3 Write unit tests for CSVExporter
    - Test file: `src/utils/__tests__/CSVExporter.test.js`
    - Test with empty rows, single row, multiple rows
    - Verify header row matches column labels
    - _Requirements: 14.2, 14.3_

- [x] 6. Checkpoint — ensure all utility tests pass
  - Run `npm run test` in the `meditrack/` directory and confirm zero failures before proceeding.
  - Ensure all tests pass; ask the user if questions arise.

- [x] 7. Implement context providers
  - [x] 7.1 Create `src/context/AuthContext.jsx`
    - Lazy-init `currentUser` from StorageService session on mount
    - Implement `login(email, password)` — finds user, sets session, sets state; returns error string on failure
    - Implement `logout()` — clears session, sets currentUser to null
    - Implement `register(fullName, email, password, role)` — validates uniqueness, stores user, sets session; returns error string on failure
    - Implement `updateProfile(updates)` — validates email format, updates user in storage and state
    - Export `useAuth()` hook
    - _Requirements: 1.5, 1.6, 2.2, 2.3, 2.5, 18.2, 18.3_

  - [x] 7.2 Write property test: duplicate email registration always rejected
    - **Property 4: Duplicate Email Registration is Always Rejected**
    - Test file: `src/context/__tests__/AuthContext.property.test.js`
    - For any users array containing an email, attempt register with that email and assert it returns the duplicate-email error string
    - Mock StorageService
    - `numRuns: 100`
    - **Validates: Requirements 1.5**

  - [x] 7.3 Write property test: invalid credentials always produce an error
    - **Property 5: Invalid Credentials Always Produce an Error Message**
    - In the same file as 7.2
    - For any email/password pair not matching any stored user, login must return the invalid-credentials error string
    - `numRuns: 100`
    - **Validates: Requirements 2.3**

  - [x] 7.4 Create `src/context/AppContext.jsx`
    - Lazy-init patients, doctors, appointments, records from StorageService on mount
    - Implement addPatient, updatePatient, deletePatient (each persists via StorageService and updates state)
    - Implement addDoctor, updateDoctor, deleteDoctor
    - Implement addAppointment, updateAppointment, deleteAppointment
    - Implement addRecord, updateRecord, deleteRecord
    - Export `useApp()` hook
    - _Requirements: 7.2, 7.6, 7.7, 8.2, 8.5, 8.6, 9.5, 10.1, 10.2, 11.4, 11.5, 11.6, 13.1, 13.2_

  - [x] 7.5 Write property test: CRUD round-trip through StorageService
    - **Property 12: CRUD Operations Round-Trip Through StorageService**
    - Test file: `src/context/__tests__/AppContext.property.test.js`
    - For any valid entity object, after add operation, StorageService.getX() must contain an object with the same field values
    - Mock StorageService; test for Patient, Doctor, Appointment, MedicalRecord
    - `numRuns: 100`
    - **Validates: Requirements 7.2, 8.2, 9.5, 11.4, 13.1, 13.2**

  - [x] 7.6 Write property test: cancellation sets status to Cancelled
    - **Property 19: Cancellation Sets Status to Cancelled for Any Scheduled Appointment**
    - In the same file as 7.5
    - For any appointment with status 'Scheduled', after updateAppointment with status 'Cancelled', the stored record must have status 'Cancelled'
    - `numRuns: 100`
    - **Validates: Requirements 10.1**

  - [x] 7.7 Write property test: reschedule preserves Scheduled status
    - **Property 20: Reschedule Preserves Scheduled Status for Any Future Date**
    - In the same file as 7.5
    - For any Scheduled appointment and any future date, after reschedule the status remains 'Scheduled' and date/time match new values
    - `numRuns: 100`
    - **Validates: Requirements 10.2**

  - [x] 7.8 Create `src/context/ToastContext.jsx`
    - Expose `showToast(message, severity, duration)` action
    - `duration` defaults: 3000ms for success, 5000ms for error
    - Only one toast visible at a time (replacing if a new one arrives while one is active)
    - Export `useToast()` hook
    - _Requirements: 16.1, 16.2, 16.3_

  - [x] 7.9 Write property test: at most one toast visible at any time
    - **Property 28: At Most One Toast is Visible at Any Time**
    - Test file: `src/context/__tests__/ToastContext.property.test.js`
    - For any sequence of showToast calls, the visible notification count never exceeds 1 and the visible message equals the last dispatched one
    - `numRuns: 100`
    - **Validates: Requirements 16.3**

- [x] 8. Implement ThemeContext and wire ThemeProvider
  - [x] 8.1 Create `src/context/ThemeContext.jsx`
    - `useState(() => StorageService.getTheme())` lazy initializer (reads before first render)
    - Build MUI theme with `createTheme({ palette: { mode } })` using `useMemo`
    - `toggleTheme()` flips mode, persists via StorageService
    - Wrap children in MUI `ThemeProvider` + `CssBaseline`
    - Export `useTheme()` hook
    - _Requirements: 15.1, 15.2, 15.3, 15.4_

  - [x] 8.2 Write property test: theme initialization reads persisted preference
    - **Property 27: Theme Initialization Reads Persisted Preference Before Render**
    - Test file: `src/context/__tests__/ThemeContext.property.test.js`
    - For both `'light'` and `'dark'` stored values, the component initializes with that exact mode
    - `numRuns: 100`
    - **Validates: Requirements 15.4**

  - [x] 8.3 Update `src/main.jsx` to wrap the app in ThemeContext, AuthContext, AppContext, and ToastContext providers
    - Import and nest all four providers
    - Wrap with `<BrowserRouter>` from React Router DOM
    - _Requirements: 15.2, 15.3_

- [x] 9. Checkpoint — ensure all context tests pass
  - Run `npm run test` and confirm zero failures before proceeding.
  - Ensure all tests pass; ask the user if questions arise.

- [x] 10. Implement layout components
  - [x] 10.1 Create `src/components/layout/ProtectedRoute.jsx`
    - If `currentUser` is null, redirect to `/login` using `<Navigate replace />`
    - If `allowedRoles` is provided and does not include `currentUser.role`, redirect to `dashboardPathFor(currentUser.role)`
    - Otherwise render `children`
    - _Requirements: 3.1, 3.2, 3.3_

  - [x] 10.2 Write property test: ProtectedRoute redirects unauthenticated users
    - **Property 6: ProtectedRoute Redirects Unauthenticated Users for All Protected Routes**
    - Test file: `src/components/layout/__tests__/ProtectedRoute.property.test.js`
    - For any route path that is not `/login` or `/register`, an unauthenticated user must be redirected to `/login`
    - Render with mocked `AuthContext` (currentUser = null)
    - `numRuns: 100`
    - **Validates: Requirements 3.1**

  - [x] 10.3 Write property test: ProtectedRoute enforces role restrictions
    - **Property 7: ProtectedRoute Enforces Role Restrictions for All Role-Restricted Routes**
    - In the same file as 10.2
    - For any route restricted to roles R, a user whose role is not in R must be redirected to their dashboard
    - `numRuns: 100`
    - **Validates: Requirements 3.2, 3.3**

  - [x] 10.4 Write unit tests for ProtectedRoute
    - Test file: `src/components/layout/__tests__/ProtectedRoute.test.js`
    - Test: unauthenticated → `/login`; wrong role → dashboard redirect; correct role → renders children
    - _Requirements: 3.1, 3.2, 3.3_

  - [x] 10.5 Create `src/components/layout/TopBar.jsx`
    - MUI `AppBar` with app title, dark mode toggle `IconButton` (calls `toggleTheme`), user name display, and logout `IconButton`
    - On viewports < `lg`, display a hamburger `IconButton` that fires `onMenuOpen` prop
    - _Requirements: 15.1, 17.2, 17.3_

  - [x] 10.6 Create `src/components/layout/Sidebar.jsx`
    - MUI `Drawer` with `variant="permanent"` on `lg+` and `variant="temporary"` on smaller viewports
    - Render filtered `NAV_LINKS` for the current user's role as `ListItemButton` entries
    - Highlight the active route using `useLocation`
    - _Requirements: 17.2, 17.3_

  - [x] 10.7 Write property test: navigation links are always a subset of allowed links for the role
    - **Property 26: Navigation Links Shown are Always a Subset of Allowed Links for the Role**
    - Test file: `src/components/layout/__tests__/Sidebar.property.test.js`
    - For any role ('Admin', 'Doctor', 'Patient'), the rendered links must be a strict subset of links permitted for that role, and must not include links restricted to other roles
    - `numRuns: 100`
    - **Validates: Requirements 17.3**

  - [x] 10.8 Create `src/components/layout/AppShell.jsx`
    - Compose TopBar + Sidebar + main content area
    - Pass sidebar open state and toggle between TopBar and Sidebar
    - Apply responsive margin/padding so content doesn't overlap sidebar
    - _Requirements: 17.1, 17.2_

- [x] 11. Implement common components
  - [x] 11.1 Create `src/components/common/DataTable.jsx`
    - Accept `rows`, `columns`, `rowsPerPage` (default 10) props
    - Render MUI `Table` + `TableHead` + `TableBody` + `TablePagination`
    - Manage page state locally
    - _Requirements: 7.9, 10.5_

  - [x] 11.2 Create `src/components/common/SearchBar.jsx`
    - Controlled MUI `TextField` with `onChange` firing `onSearch(value)` on every keystroke
    - When `enableSuggestions` is true and `value.length >= 2`, show a `Popper` with up to 5 items from `suggestions` prop
    - _Requirements: 7.8, 8.7, 12.1, 12.4_

  - [x] 11.3 Write property test: search suggestion count never exceeds five
    - **Property 23: Search Suggestion Count Never Exceeds Five**
    - Test file: `src/components/common/__tests__/SearchBar.property.test.js`
    - For any input string of length ≥ 2 and any data array, suggestion list has ≤ 5 items and every item contains the input string
    - `numRuns: 100`
    - **Validates: Requirements 12.4**

  - [x] 11.4 Create `src/components/common/ConfirmDialog.jsx`
    - MUI `Dialog` with title, message, Cancel + Confirm buttons
    - Accept `open`, `onClose`, `onConfirm`, `title`, `message` props
    - _Requirements: 7.7, 8.6, 11.6_

  - [x] 11.5 Create `src/components/common/StatusChip.jsx`
    - MUI `Chip` with color mapped to Appointment_Status: `Scheduled` → blue, `Completed` → green, `Cancelled` → red
    - Accept `status` prop
    - _Requirements: 10.4_

  - [x] 11.6 Create `src/components/common/ToastNotifier.jsx`
    - Subscribe to `ToastContext`
    - Render a single MUI `Snackbar` + `Alert`
    - Replace current notification immediately when a new one arrives
    - _Requirements: 16.1, 16.2, 16.3_

  - [x] 11.7 Create `src/components/charts/AppointmentBarChart.jsx`
    - Recharts `BarChart` showing monthly appointment counts for the current year
    - Derive data using `getMonthlyAppointmentCounts` from helpers
    - _Requirements: 4.5_

  - [x] 11.8 Create `src/components/charts/PatientLineChart.jsx`
    - Recharts `LineChart` showing cumulative patient registrations per month for the current year
    - Derive data using `getCumulativePatientCounts` from helpers
    - _Requirements: 4.6_

- [x] 12. Implement form components
  - [x] 12.1 Create `src/components/forms/PatientForm.jsx`
    - MUI Dialog form with fields: Full Name, Age, Gender (Select), Blood Group, Phone, Address
    - Validate on submit using `Validator.required`, `Validator.age`, `Validator.phone`; show inline `FormHelperText` errors
    - Accept `open`, `onClose`, `onSubmit`, `initialData` (for edit) props
    - _Requirements: 7.3, 7.4, 7.5_

  - [x] 12.2 Create `src/components/forms/DoctorForm.jsx`
    - MUI Dialog form with fields: Full Name, Specialization, Department, Phone, Email
    - Validate Name (required) and Specialization (required) on submit; show inline errors
    - Accept `open`, `onClose`, `onSubmit`, `initialData` props
    - _Requirements: 8.3, 8.4_

  - [x] 12.3 Create `src/components/forms/AppointmentForm.jsx`
    - MUI Dialog form with fields: Patient (Select or text for Patient role), Doctor (Select), Department, Date (`DatePicker`), Time
    - Validate: patient required, doctor required, date not in past; show inline errors
    - Accept `open`, `onClose`, `onSubmit`, `initialData`, `mode` ('book' | 'reschedule') props
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 10.3_

  - [x] 12.4 Create `src/components/forms/MedicalRecordForm.jsx`
    - MUI Dialog form with fields: Patient (Select), Doctor (pre-filled for Doctor role), Visit Date, Diagnosis, Prescription, Notes
    - Validate Diagnosis (required) and Visit Date (required); show inline errors
    - Accept `open`, `onClose`, `onSubmit`, `initialData` props
    - _Requirements: 11.2, 11.3_

- [x] 13. Implement authentication pages
  - [x] 13.1 Create `src/pages/LoginPage.jsx`
    - MUI form with email and password fields
    - On submit: validate required fields; call `login(email, password)` from `useAuth`
    - Display returned error string inline
    - On success: navigate to the user's role-specific dashboard
    - Link to `/register`
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [x] 13.2 Create `src/pages/RegisterPage.jsx`
    - MUI form with Full Name, Email, Password, Role (Select: Patient/Doctor/Admin) fields
    - On submit: validate all fields via Validator; call `register(...)` from `useAuth`
    - Display returned error strings inline
    - On success: navigate to role-specific dashboard
    - Link to `/login`
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

- [x] 14. Implement dashboard pages
  - [x] 14.1 Create `src/pages/AdminDashboard.jsx`
    - Summary cards: total patients, total doctors, total appointments (read from `useApp`)
    - Upcoming appointments list (filtered + sorted using `filterUpcomingAppointments`)
    - `AppointmentBarChart` and `PatientLineChart` components
    - Wrap in `AppShell`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [x] 14.2 Create `src/pages/DoctorDashboard.jsx`
    - Today's appointments list (filtered by doctorId and today's date)
    - Patients who have at least one appointment with this doctor
    - Five most recently created medical records by this doctor (`sortRecordsDescending`, take first 5)
    - Wrap in `AppShell`
    - _Requirements: 5.1, 5.2, 5.3_

  - [x] 14.3 Create `src/pages/PatientDashboard.jsx`
    - Upcoming appointments for this patient
    - All medical records for this patient sorted descending by visitDate
    - Health summary: blood group and concatenated diagnoses from all records
    - Wrap in `AppShell`
    - _Requirements: 6.1, 6.2, 6.3_

- [x] 15. Implement patient management page
  - [x] 15.1 Create `src/pages/PatientsPage.jsx`
    - Render patient list in `DataTable` (10 rows/page)
    - `SearchBar` filtering by full name (case-insensitive, real-time)
    - Add Patient button opening `PatientForm` (create mode)
    - Edit and Delete actions per row (Delete uses `ConfirmDialog`)
    - CSV Export button (Admin only) calling `exportToCSV` with current filtered list
    - Accessible only to Admin (enforced via `ProtectedRoute`)
    - Show success/error toasts via `useToast`
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 14.1, 14.2_

  - [x] 15.2 Write property test: patient search filter is case-insensitive
    - **Property 16: Patient and Doctor Search Filter is Case-Insensitive and Correct**
    - Test file: `src/pages/__tests__/search.property.test.js`
    - For any patients array and any query string, filtered result contains only patients whose fullName contains the query (case-insensitive)
    - `numRuns: 100`
    - **Validates: Requirements 7.8, 8.7, 12.1, 12.2**

- [x] 16. Implement doctor management page
  - [x] 16.1 Create `src/pages/DoctorsPage.jsx`
    - Render doctor list in `DataTable` (10 rows/page)
    - `SearchBar` filtering by name (case-insensitive, real-time)
    - Add Doctor button opening `DoctorForm` (create mode)
    - Edit and Delete actions per row (Delete uses `ConfirmDialog`)
    - Accessible only to Admin (enforced via `ProtectedRoute`)
    - Show success/error toasts via `useToast`
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

- [x] 17. Implement appointment management page
  - [x] 17.1 Create `src/pages/AppointmentsPage.jsx`
    - Render appointments in `DataTable` with `StatusChip` for status column
    - `SearchBar` filtering by patient name, doctor name, or date (real-time, case-insensitive)
    - Status filter dropdown (All / Scheduled / Completed / Cancelled)
    - Book Appointment button (Patient and Admin only) opening `AppointmentForm` (book mode)
    - Reschedule and Cancel actions per row where allowed by role
    - CSV Export button (Admin only) calling `exportToCSV` with current filtered list
    - Accessible to Admin, Doctor, Patient (enforced via `ProtectedRoute`)
    - Show success/error toasts via `useToast`
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 10.1, 10.2, 10.3, 10.4, 10.5, 14.1, 14.3_

  - [x] 17.2 Write property test: appointment multi-field filter
    - **Property 21: Appointment Multi-Field Filter is Correct for Any Query and Status**
    - Test file: `src/pages/__tests__/appointments.property.test.js`
    - For any appointments array, query string, and optional status filter, result contains only matching appointments and excludes all non-matching ones
    - `numRuns: 100`
    - **Validates: Requirements 10.4, 12.2, 12.3**

- [x] 18. Implement medical records page
  - [x] 18.1 Create `src/pages/MedicalRecordsPage.jsx`
    - Render records in `DataTable`
    - Filter records: Admin/Doctor see all, Patient sees only their own records (read-only mode for Patient)
    - Add Record button (Admin/Doctor only) opening `MedicalRecordForm` (create mode)
    - Edit and Delete actions (Admin/Doctor only) per row
    - Show success/error toasts via `useToast`
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7_

  - [x] 18.2 Write property test: patient can only access their own records
    - **Property 22: Patient Can Only Access Their Own Medical Records**
    - Test file: `src/pages/__tests__/records.property.test.js`
    - For any records array with mixed patientIds, filtering for a specific patientId must return only records where patientId exactly matches
    - `numRuns: 100`
    - **Validates: Requirements 11.7**

- [x] 19. Implement profile and 404 pages
  - [x] 19.1 Create `src/pages/ProfilePage.jsx`
    - Display current user's information (fullName, email, role)
    - Edit form pre-populated with current values
    - On submit: validate email format; call `updateProfile(updates)` from `useAuth`
    - Show inline error for invalid email; show toast on success
    - Accessible to all authenticated users (enforced via `ProtectedRoute`)
    - _Requirements: 18.1, 18.2, 18.3_

  - [x] 19.2 Create `src/pages/NotFoundPage.jsx`
    - Friendly 404 page with a link back to the home/login page
    - _Requirements: 17.4_

- [x] 20. Implement App routing with lazy loading
  - [x] 20.1 Rewrite `src/App.jsx` with all route definitions
    - Import all page components via `React.lazy`
    - Wrap all routes in a single `<Suspense fallback={<CircularProgress />}>`
    - Define all routes from the route table in the design: `/login`, `/register`, `/admin-dashboard`, `/doctor-dashboard`, `/patient-dashboard`, `/patients`, `/doctors`, `/appointments`, `/records`, `/profile`, `*`
    - Wrap each protected route with `<ProtectedRoute allowedRoles={[...]}`
    - Redirect `/` to `/login`
    - _Requirements: 3.1, 3.2, 3.3, 17.4, 19.1_

  - [x] 20.2 Write unit test: all page components are lazy-wrapped
    - Test file: `src/__tests__/lazyRoutes.test.js`
    - Import all page lazy references and assert each is a lazy component (has `_payload` or `$$typeof === Symbol(react.lazy)` shape)
    - _Requirements: 19.1_

- [x] 21. Final property-based tests — remaining properties
  - [x] 21.1 Write property test: search suggestions correctness (covered in 11.3 — verify it runs)
    - Confirm `SearchBar.property.test.js` runs `numRuns: 100` and covers length-≥-2 trigger
    - **Property 23: Search Suggestion Count Never Exceeds Five**
    - **Validates: Requirements 12.4**

  - [x] 21.2 Write property test: navigation links subset by role (covered in 10.7 — verify it runs)
    - Confirm `Sidebar.property.test.js` runs `numRuns: 100`
    - **Property 26: Navigation Links Shown are Always a Subset of Allowed Links for the Role**
    - **Validates: Requirements 17.3**

- [x] 22. Final checkpoint — full test suite
  - Run `npm run test` inside `meditrack/` and confirm all tests pass with zero failures and zero ESLint errors (`npm run lint`).
  - Ensure all tests pass, ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP build
- Each task references the specific requirements it satisfies for full traceability
- Checkpoints at tasks 6, 9, and 22 provide incremental validation milestones
- Property tests use `fast-check` with `numRuns: 100` minimum (200 for critical validators)
- All 28 correctness properties from the design document are covered:
  - Properties 1–3, 14–15, 18: Validator tests (tasks 3.2–3.7)
  - Properties 4–5: AuthContext tests (tasks 7.2–7.3)
  - Properties 6–7: ProtectedRoute tests (tasks 10.2–10.3)
  - Properties 8–11, 13, 17: helpers tests (tasks 4.2–4.6)
  - Properties 12, 19–20: AppContext tests (tasks 7.5–7.7)
  - Property 16: Search filter test (task 15.2)
  - Property 21: Appointment filter test (task 17.2)
  - Property 22: Medical records filter test (task 18.2)
  - Property 23: SearchBar suggestions test (task 11.3 / 21.1)
  - Property 24: StorageService test (task 2.2)
  - Property 25: CSVExporter test (task 5.2)
  - Property 26: Sidebar links test (task 10.7 / 21.2)
  - Property 27: ThemeContext test (task 8.2)
  - Property 28: ToastContext test (task 7.9)
- Unit tests cover Validator, StorageService, helpers, CSVExporter, and ProtectedRoute per the design testing strategy
- The implementation uses only libraries already specified; no additional dependencies should be introduced
