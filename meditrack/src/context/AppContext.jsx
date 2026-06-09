/**
 * AppContext — global application state and CRUD actions.
 *
 * Requirements: 7.2, 7.6, 7.7, 8.2, 8.5, 8.6, 9.5, 10.1, 10.2,
 *               11.4, 11.5, 11.6, 13.1, 13.2
 */

import { createContext, useState, useContext } from 'react';
import { StorageService } from '../services/StorageService.js';
import { generateId } from '../utils/helpers.js';

export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [patients,     setPatients]     = useState(() => StorageService.getPatients());
  const [doctors,      setDoctors]      = useState(() => StorageService.getDoctors());
  const [appointments, setAppointments] = useState(() => StorageService.getAppointments());
  const [records,      setRecords]      = useState(() => StorageService.getRecords());

  // ── Patient CRUD ──────────────────────────────────────────────────────────

  /** Requirements: 7.2, 13.1 */
  function addPatient(data) {
    const newPatient = { id: generateId('PAT'), createdAt: new Date().toISOString(), ...data };
    const updated = [...patients, newPatient];
    StorageService.setPatients(updated);
    setPatients(updated);
    return newPatient;
  }

  /** Requirements: 7.6, 13.1 */
  function updatePatient(id, updates) {
    const updated = patients.map(p => p.id === id ? { ...p, ...updates } : p);
    StorageService.setPatients(updated);
    setPatients(updated);
  }

  /** Requirements: 7.7, 13.1 */
  function deletePatient(id) {
    const updated = patients.filter(p => p.id !== id);
    StorageService.setPatients(updated);
    setPatients(updated);
  }

  // ── Doctor CRUD ───────────────────────────────────────────────────────────

  /** Requirements: 8.2, 13.1 */
  function addDoctor(data) {
    const newDoctor = { id: generateId('DOC'), createdAt: new Date().toISOString(), ...data };
    const updated = [...doctors, newDoctor];
    StorageService.setDoctors(updated);
    setDoctors(updated);
    return newDoctor;
  }

  /** Requirements: 8.5, 13.1 */
  function updateDoctor(id, updates) {
    const updated = doctors.map(d => d.id === id ? { ...d, ...updates } : d);
    StorageService.setDoctors(updated);
    setDoctors(updated);
  }

  /** Requirements: 8.6, 13.1 */
  function deleteDoctor(id) {
    const updated = doctors.filter(d => d.id !== id);
    StorageService.setDoctors(updated);
    setDoctors(updated);
  }

  // ── Appointment CRUD ──────────────────────────────────────────────────────

  /** Requirements: 9.5, 13.1 */
  function addAppointment(data) {
    const newAppointment = { id: generateId('APT'), createdAt: new Date().toISOString(), ...data };
    const updated = [...appointments, newAppointment];
    StorageService.setAppointments(updated);
    setAppointments(updated);
    return newAppointment;
  }

  /** Requirements: 10.1, 10.2, 13.1 */
  function updateAppointment(id, updates) {
    const updated = appointments.map(a => a.id === id ? { ...a, ...updates } : a);
    StorageService.setAppointments(updated);
    setAppointments(updated);
  }

  /** Requirements: 13.1 */
  function deleteAppointment(id) {
    const updated = appointments.filter(a => a.id !== id);
    StorageService.setAppointments(updated);
    setAppointments(updated);
  }

  // ── Medical Record CRUD ───────────────────────────────────────────────────

  /** Requirements: 11.4, 13.1 */
  function addRecord(data) {
    const newRecord = { id: generateId('REC'), createdAt: new Date().toISOString(), ...data };
    const updated = [...records, newRecord];
    StorageService.setRecords(updated);
    setRecords(updated);
    return newRecord;
  }

  /** Requirements: 11.5, 13.1 */
  function updateRecord(id, updates) {
    const updated = records.map(r => r.id === id ? { ...r, ...updates } : r);
    StorageService.setRecords(updated);
    setRecords(updated);
  }

  /** Requirements: 11.6, 13.1 */
  function deleteRecord(id) {
    const updated = records.filter(r => r.id !== id);
    StorageService.setRecords(updated);
    setRecords(updated);
  }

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
