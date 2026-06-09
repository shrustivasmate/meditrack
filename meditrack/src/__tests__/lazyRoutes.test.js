/**
 * Task 20.2 — Lazy Routes Test
 * Assert each page export from App.jsx is a React.lazy component.
 *
 * Requirements: 19.1
 */

import { describe, it, expect } from 'vitest';
import {
  LoginPage,
  RegisterPage,
  AdminDashboard,
  DoctorDashboard,
  PatientDashboard,
  PatientsPage,
  DoctorsPage,
  AppointmentsPage,
  MedicalRecordsPage,
  ProfilePage,
  NotFoundPage,
} from '../App.jsx';

const LAZY_SYMBOL = Symbol.for('react.lazy');

const lazyPages = [
  ['LoginPage',         LoginPage],
  ['RegisterPage',      RegisterPage],
  ['AdminDashboard',    AdminDashboard],
  ['DoctorDashboard',   DoctorDashboard],
  ['PatientDashboard',  PatientDashboard],
  ['PatientsPage',      PatientsPage],
  ['DoctorsPage',       DoctorsPage],
  ['AppointmentsPage',  AppointmentsPage],
  ['MedicalRecordsPage',MedicalRecordsPage],
  ['ProfilePage',       ProfilePage],
  ['NotFoundPage',      NotFoundPage],
];

describe('Lazy Route Components', () => {
  it.each(lazyPages)(
    '%s is a React.lazy component ($$typeof === Symbol.for("react.lazy"))',
    (_name, component) => {
      expect(component).toBeDefined();
      expect(component.$$typeof).toBe(LAZY_SYMBOL);
    }
  );
});
