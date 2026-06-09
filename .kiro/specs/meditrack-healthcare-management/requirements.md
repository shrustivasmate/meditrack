# Requirements Document

## Introduction

MediTrack is a modern healthcare management web application built with React.js. It provides patients, doctors, and administrators with a unified platform to register accounts, schedule and manage appointments, maintain medical records, and view health history. The system targets clinic and hospital workflows and demonstrates professional frontend development using React, Material UI, and local browser storage as the initial data layer.

---

## Glossary

- **MediTrack_App**: The React.js single-page web application being built.
- **AuthService**: The module responsible for registration, login, logout, and role-based session management.
- **StorageService**: The client-side abstraction over `localStorage` used for all data persistence.
- **Patient**: A registered user with the "Patient" role who books appointments and views health records.
- **Doctor**: A registered user with the "Doctor" role who views assigned appointments and creates medical records.
- **Admin**: A registered user with the "Admin" role who manages all users, appointments, and system data.
- **AppointmentManager**: The module that handles booking, cancellation, rescheduling, and status tracking of appointments.
- **RecordManager**: The module that handles creation, editing, viewing, and deletion of medical records.
- **PatientManager**: The module that handles CRUD operations on patient profiles.
- **DoctorManager**: The module that handles CRUD operations on doctor profiles.
- **SearchFilter**: The module that provides search and filtering capabilities across patients, doctors, and appointments.
- **Dashboard**: The role-specific landing page presenting summary statistics and quick-access data.
- **Validator**: The utility module that enforces all field-level and business-rule validations.
- **ToastNotifier**: The module responsible for displaying non-blocking in-app feedback messages.
- **ThemeManager**: The module that controls light/dark mode switching and persists the user's preference.
- **CSVExporter**: The module that converts in-memory data collections to downloadable CSV files.
- **ProtectedRoute**: The React Router wrapper that restricts page access based on authentication state and user role.
- **AuthContext**: The React context providing authentication state and actions to all components.
- **AppContext**: The React context providing global application state (patients, doctors, appointments, records) to all components.
- **Appointment_Status**: An enumerated value of `Scheduled`, `Completed`, or `Cancelled`.
- **Role**: An enumerated value of `Patient`, `Doctor`, or `Admin`.

---

## Requirements

### Requirement 1: User Registration

**User Story:** As a new user, I want to register an account with a chosen role, so that I can access the features relevant to my position in the healthcare system.

#### Acceptance Criteria

1. THE MediTrack_App SHALL provide a registration page with the following required fields: full name, email address, password, and role selection (Patient, Doctor, or Admin).
2. WHEN a user submits the registration form, THE Validator SHALL confirm that the email field contains a valid email address format (RFC 5321 local-part `@` domain).
3. WHEN a user submits the registration form, THE Validator SHALL confirm that the password is at least 8 characters long and contains at least one uppercase letter, one lowercase letter, and one digit.
4. WHEN a user submits the registration form with any required field empty, THE Validator SHALL display an inline error message identifying each empty field.
5. WHEN a user submits the registration form with an email address already associated with an existing account in StorageService, THE AuthService SHALL prevent registration and display the message "An account with this email already exists."
6. WHEN all registration fields pass validation, THE AuthService SHALL store the new user account in StorageService and redirect the user to the Dashboard page corresponding to their selected Role.

---

### Requirement 2: User Login and Logout

**User Story:** As a registered user, I want to log in with my credentials and log out when I am done, so that my session and data remain secure.

#### Acceptance Criteria

1. THE MediTrack_App SHALL provide a login page with an email field and a password field.
2. WHEN a user submits the login form with a matching email and password found in StorageService, THE AuthService SHALL create a session, store the authenticated user's Role in AuthContext, and redirect the user to their role-specific Dashboard page.
3. WHEN a user submits the login form with an email or password that does not match any record in StorageService, THE AuthService SHALL display the message "Invalid email or password."
4. WHEN a user submits the login form with any field empty, THE Validator SHALL display an inline error message identifying each empty field.
5. WHEN an authenticated user triggers the logout action, THE AuthService SHALL clear the session from AuthContext and StorageService and redirect the user to the login page.

---

### Requirement 3: Role-Based Access Control

**User Story:** As a system administrator, I want each role to access only the pages and data relevant to that role, so that patient data is protected and the interface is appropriate for each user type.

#### Acceptance Criteria

1. WHEN an unauthenticated user attempts to navigate to any page other than the login or registration page, THE ProtectedRoute SHALL redirect the user to the login page.
2. WHEN an authenticated Patient attempts to navigate to a page designated for Admin or Doctor only, THE ProtectedRoute SHALL redirect the Patient to their Dashboard page.
3. WHEN an authenticated Doctor attempts to navigate to a page designated for Admin only, THE ProtectedRoute SHALL redirect the Doctor to their Dashboard page.
4. THE AuthContext SHALL expose the current user's Role to all components for conditional rendering of navigation links and action controls.

---

### Requirement 4: Admin Dashboard

**User Story:** As an Admin, I want to see a high-level summary of all system activity on my dashboard, so that I can monitor the platform at a glance.

#### Acceptance Criteria

1. WHILE a user with the Admin Role is authenticated, THE Dashboard SHALL display a summary card showing the total count of registered patients retrieved from StorageService.
2. WHILE a user with the Admin Role is authenticated, THE Dashboard SHALL display a summary card showing the total count of registered doctors retrieved from StorageService.
3. WHILE a user with the Admin Role is authenticated, THE Dashboard SHALL display a summary card showing the total count of all appointments retrieved from StorageService.
4. WHILE a user with the Admin Role is authenticated, THE Dashboard SHALL display a list of upcoming appointments with Appointment_Status equal to `Scheduled` and a date on or after the current date, sorted in ascending order by date and time.
5. WHILE a user with the Admin Role is authenticated, THE Dashboard SHALL display a bar chart showing the count of appointments per calendar month for the current year, rendered using the Recharts library.
6. WHILE a user with the Admin Role is authenticated, THE Dashboard SHALL display a line chart showing the cumulative count of registered patients per calendar month for the current year, rendered using the Recharts library.

---

### Requirement 5: Doctor Dashboard

**User Story:** As a Doctor, I want to see my schedule and relevant patient information on my dashboard, so that I can prepare for today's appointments.

#### Acceptance Criteria

1. WHILE a user with the Doctor Role is authenticated, THE Dashboard SHALL display a list of all appointments assigned to that Doctor with a date equal to the current calendar date.
2. WHILE a user with the Doctor Role is authenticated, THE Dashboard SHALL display the list of all patients who have at least one appointment assigned to that Doctor.
3. WHILE a user with the Doctor Role is authenticated, THE Dashboard SHALL display the five most recently created medical records associated with that Doctor, sorted in descending order by visit date.

---

### Requirement 6: Patient Dashboard

**User Story:** As a Patient, I want to see my upcoming appointments and a summary of my health information on my dashboard, so that I can track my healthcare activity.

#### Acceptance Criteria

1. WHILE a user with the Patient Role is authenticated, THE Dashboard SHALL display all appointments belonging to that Patient with Appointment_Status equal to `Scheduled` and a date on or after the current date, sorted in ascending order by date and time.
2. WHILE a user with the Patient Role is authenticated, THE Dashboard SHALL display all medical records belonging to that Patient, sorted in descending order by visit date.
3. WHILE a user with the Patient Role is authenticated, THE Dashboard SHALL display a health summary section showing the Patient's blood group and a concatenated list of diagnoses from all of that Patient's medical records.

---

### Requirement 7: Patient Management

**User Story:** As an Admin, I want to create, view, edit, delete, and search patient profiles, so that patient information is accurate and up to date.

#### Acceptance Criteria

1. THE MediTrack_App SHALL provide a Patients page accessible only to users with the Admin Role.
2. WHEN the Admin submits the patient creation form with all required fields valid, THE PatientManager SHALL generate a unique Patient ID, store the new patient record in StorageService, and display the new record in the patients list.
3. WHEN the Admin submits the patient creation or edit form with the Name field empty, THE Validator SHALL display the error "Patient name is required."
4. WHEN the Admin submits the patient creation or edit form with an Age value less than or equal to zero, THE Validator SHALL display the error "Age must be greater than zero."
5. WHEN the Admin submits the patient creation or edit form with a Phone Number that does not match the pattern of 10 to 15 digits (optionally prefixed with `+`), THE Validator SHALL display the error "Enter a valid phone number."
6. WHEN the Admin submits valid edits to an existing patient record, THE PatientManager SHALL update that patient's record in StorageService and reflect the changes immediately in the patients list.
7. WHEN the Admin confirms deletion of a patient record, THE PatientManager SHALL remove the patient from StorageService and remove the patient entry from the patients list.
8. WHEN the Admin types in the patient search bar, THE SearchFilter SHALL filter the displayed patient list in real time to show only patients whose Full Name contains the entered string (case-insensitive).
9. THE Patients page SHALL display patient records in a paginated table showing a maximum of 10 records per page.

---

### Requirement 8: Doctor Management

**User Story:** As an Admin, I want to create, view, edit, and delete doctor profiles, so that the roster of available doctors is accurate.

#### Acceptance Criteria

1. THE MediTrack_App SHALL provide a Doctors page accessible only to users with the Admin Role.
2. WHEN the Admin submits the doctor creation form with all required fields valid, THE DoctorManager SHALL generate a unique Doctor ID, store the new doctor record in StorageService, and display the new record in the doctors list.
3. WHEN the Admin submits the doctor creation or edit form with the Name field empty, THE Validator SHALL display the error "Doctor name is required."
4. WHEN the Admin submits the doctor creation or edit form with the Specialization field empty, THE Validator SHALL display the error "Specialization is required."
5. WHEN the Admin submits valid edits to an existing doctor record, THE DoctorManager SHALL update that doctor's record in StorageService and reflect the changes immediately in the doctors list.
6. WHEN the Admin confirms deletion of a doctor record, THE DoctorManager SHALL remove the doctor from StorageService and remove the doctor entry from the doctors list.
7. WHEN the Admin types in the doctor search bar, THE SearchFilter SHALL filter the displayed doctor list in real time to show only doctors whose Name contains the entered string (case-insensitive).

---

### Requirement 9: Appointment Booking

**User Story:** As a Patient or Admin, I want to book an appointment by selecting a doctor, department, date, and time, so that a medical consultation is scheduled.

#### Acceptance Criteria

1. THE MediTrack_App SHALL provide an appointment booking form with the following required fields: Patient Name (or Patient selection for Admin), Doctor Name, Department, Date, and Time.
2. WHEN a user submits the appointment booking form with a Date that is earlier than the current calendar date, THE Validator SHALL display the error "Appointment date cannot be in the past."
3. WHEN a user submits the appointment booking form with the Doctor field empty, THE Validator SHALL display the error "A doctor must be selected."
4. WHEN a user submits the appointment booking form with the Patient field empty, THE Validator SHALL display the error "A patient must be selected."
5. WHEN a user submits the appointment booking form with all fields valid, THE AppointmentManager SHALL generate a unique Appointment ID, store the appointment with Appointment_Status set to `Scheduled` in StorageService, and display it in the appointments list.

---

### Requirement 10: Appointment Management

**User Story:** As a Patient, Doctor, or Admin, I want to cancel or reschedule existing appointments and view appointment history, so that scheduling can be kept current.

#### Acceptance Criteria

1. WHEN a user with the appropriate Role selects the cancel action on an appointment with Appointment_Status equal to `Scheduled`, THE AppointmentManager SHALL update that appointment's Appointment_Status to `Cancelled` in StorageService.
2. WHEN a user with the appropriate Role submits a reschedule request for an appointment with a new Date that is not in the past, THE AppointmentManager SHALL update the appointment's Date and Time in StorageService while retaining Appointment_Status as `Scheduled`.
3. WHEN a user with the appropriate Role submits a reschedule request with a Date earlier than the current calendar date, THE Validator SHALL display the error "Appointment date cannot be in the past."
4. THE Appointments page SHALL display all appointments visible to the authenticated user, filterable by Appointment_Status (`Scheduled`, `Completed`, `Cancelled`) and searchable by Patient Name, Doctor Name, and Appointment Date.
5. THE Appointments page SHALL display appointment records in a paginated table showing a maximum of 10 records per page.

---

### Requirement 11: Medical Records Management

**User Story:** As a Doctor or Admin, I want to create, edit, view, and delete medical records, so that each patient's health history is accurately documented.

#### Acceptance Criteria

1. THE MediTrack_App SHALL provide a Medical Records page accessible to users with the Doctor or Admin Role.
2. WHEN a user submits the medical record creation form with the Diagnosis field empty, THE Validator SHALL display the error "Diagnosis is required."
3. WHEN a user submits the medical record creation form with the Visit Date field empty, THE Validator SHALL display the error "Visit date is required."
4. WHEN a user submits the medical record creation form with all required fields valid, THE RecordManager SHALL generate a unique Record ID, store the record in StorageService, and display it in the medical records list.
5. WHEN a user submits valid edits to an existing medical record, THE RecordManager SHALL update that record in StorageService and reflect the changes immediately in the medical records list.
6. WHEN a user confirms deletion of a medical record, THE RecordManager SHALL remove the record from StorageService and remove the entry from the medical records list.
7. WHILE a user with the Patient Role is authenticated, THE MediTrack_App SHALL display the Medical Records page in read-only mode, showing only that Patient's own records.

---

### Requirement 12: Search and Filtering

**User Story:** As any authenticated user, I want to search and filter patients, doctors, and appointments, so that I can quickly locate the information I need.

#### Acceptance Criteria

1. THE SearchFilter SHALL accept a text input and filter the target list in real time as the user types, without requiring a form submission.
2. WHEN the user types in the appointment search bar, THE SearchFilter SHALL filter the appointments list to show only records where Patient Name or Doctor Name contains the entered string (case-insensitive), or where the Appointment Date matches the entered string.
3. WHEN the user selects a status filter on the Appointments page, THE SearchFilter SHALL display only appointments whose Appointment_Status matches the selected filter value.
4. WHERE search suggestions are enabled, THE SearchFilter SHALL display a dropdown of up to five matching suggestions based on the current input value after the user has typed at least two characters.

---

### Requirement 13: Data Persistence via StorageService

**User Story:** As a user, I want my data to persist across browser sessions, so that I do not lose records when I close and reopen the application.

#### Acceptance Criteria

1. THE StorageService SHALL serialize all data collections (users, patients, doctors, appointments, records) to JSON and write them to `localStorage` whenever a create, update, or delete operation is performed.
2. WHEN the MediTrack_App initializes, THE StorageService SHALL read and deserialize all data collections from `localStorage` and load them into AppContext.
3. IF a `localStorage` read operation returns null or unparseable JSON for a given key, THE StorageService SHALL initialize that collection to an empty array and log a warning to the browser console.

---

### Requirement 14: CSV Export

**User Story:** As an Admin, I want to export patient or appointment data as a CSV file, so that I can analyze data outside the application.

#### Acceptance Criteria

1. THE MediTrack_App SHALL provide a CSV export control on the Patients page and the Appointments page, visible only to users with the Admin Role.
2. WHEN the Admin triggers the CSV export action on the Patients page, THE CSVExporter SHALL generate and download a CSV file containing all patient records currently displayed (after any active search filter is applied), with columns matching the patient data fields.
3. WHEN the Admin triggers the CSV export action on the Appointments page, THE CSVExporter SHALL generate and download a CSV file containing all appointment records currently displayed (after any active filters are applied), with columns matching the appointment data fields.

---

### Requirement 15: Dark Mode

**User Story:** As a user, I want to toggle between light and dark display modes, so that I can use the application comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE MediTrack_App SHALL provide a dark mode toggle control accessible from the navigation bar.
2. WHEN the user activates dark mode, THE ThemeManager SHALL apply a dark color palette to all pages and components using the Material UI theme system.
3. WHEN the user deactivates dark mode, THE ThemeManager SHALL apply the default light color palette to all pages and components.
4. WHEN the MediTrack_App initializes, THE ThemeManager SHALL read the user's previously saved theme preference from StorageService and apply it before the first render to prevent a flash of incorrect theme.

---

### Requirement 16: Toast Notifications

**User Story:** As a user, I want to receive brief feedback messages after I perform actions, so that I know whether my actions succeeded or failed.

#### Acceptance Criteria

1. WHEN a create, update, or delete operation completes successfully, THE ToastNotifier SHALL display a success notification message for 3 seconds.
2. WHEN a create, update, or delete operation fails due to a validation error or StorageService error, THE ToastNotifier SHALL display an error notification message for 5 seconds.
3. THE ToastNotifier SHALL display at most one notification at a time; if a new notification is triggered while one is visible, THE ToastNotifier SHALL replace the current notification with the new one.

---

### Requirement 17: Responsive Layout and Navigation

**User Story:** As a user, I want to access the application comfortably on mobile, tablet, and desktop screens, so that I can use MediTrack on any device.

#### Acceptance Criteria

1. THE MediTrack_App SHALL render all pages using a responsive layout that adapts to viewport widths of 320px (mobile), 768px (tablet), and 1280px (desktop) without horizontal overflow.
2. THE MediTrack_App SHALL display a collapsible sidebar navigation with icon labels on desktop viewports (width ≥ 1280px) and collapse it to a hamburger menu on viewports narrower than 1280px.
3. THE MediTrack_App SHALL display a navigation bar containing links to Dashboard, Patients, Doctors, Appointments, Records, and Profile pages, showing only the links relevant to the authenticated user's Role.
4. THE MediTrack_App SHALL display a 404 error page when the user navigates to a URL that does not correspond to any defined route.

---

### Requirement 18: User Profile Page

**User Story:** As an authenticated user, I want to view and update my profile information, so that my account details remain accurate.

#### Acceptance Criteria

1. THE MediTrack_App SHALL provide a Profile page accessible to all authenticated users.
2. WHEN an authenticated user submits valid changes on the Profile page, THE AuthService SHALL update the user's record in StorageService and reflect the changes in AuthContext.
3. WHEN an authenticated user submits a profile update with an invalid email format, THE Validator SHALL display the error "Enter a valid email address."

---

### Requirement 19: Performance and Code Quality

**User Story:** As a developer, I want the application to load efficiently and be built with reusable, maintainable components, so that the codebase remains scalable.

#### Acceptance Criteria

1. THE MediTrack_App SHALL apply React.lazy and Suspense to all page-level components so that each page's JavaScript bundle is loaded only when that page is first visited.
2. THE MediTrack_App SHALL organize source code according to the defined directory structure: `components/` for shared UI components, `pages/` for route-level views, `context/` for AuthContext and AppContext, `services/` for StorageService, and `utils/` for Validator and helper functions.
3. THE MediTrack_App SHALL pass ESLint validation with zero errors using the project's configured ESLint rules before each production build.
