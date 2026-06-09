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
  getAppointments: ()        => getCollection(KEYS.appointments),
  setAppointments: (arr)     => setCollection(KEYS.appointments, arr),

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
