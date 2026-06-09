/**
 * AuthContext — authentication state and actions.
 *
 * Requirements: 1.5, 1.6, 2.2, 2.3, 2.5, 18.2, 18.3
 */

import { createContext, useState, useContext } from 'react';
import { StorageService } from '../services/StorageService.js';
import { Validator } from '../utils/Validator.js';
import { generateId } from '../utils/helpers.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const s = StorageService.getSession();
    if (!s) return null;
    return StorageService.getUsers().find(u => u.id === s.userId) ?? null;
  });

  /**
   * Requirements: 2.2, 2.3
   * Finds user by email (case-insensitive), checks password equality.
   * Returns error string on failure.
   */
  function login(email, password) {
    const users = StorageService.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.password !== password) {
      return 'Invalid email or password.';
    }
    StorageService.setSession({ userId: user.id, role: user.role });
    setCurrentUser(user);
    return null;
  }

  /**
   * Requirements: 2.5
   */
  function logout() {
    StorageService.clearSession();
    setCurrentUser(null);
  }

  /**
   * Requirements: 1.5, 1.6
   * Checks duplicate email, generates ID, stores user, sets session.
   * Returns error string on duplicate.
   */
  function register(fullName, email, password, role) {
    const users = StorageService.getUsers();
    const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return 'An account with this email already exists.';
    }
    const newUser = {
      id: generateId('USR'),
      fullName,
      email: email.toLowerCase(),
      password,
      role,
      createdAt: new Date().toISOString(),
    };
    const updated = [...users, newUser];
    StorageService.setUsers(updated);
    StorageService.setSession({ userId: newUser.id, role: newUser.role });
    setCurrentUser(newUser);
    return null;
  }

  /**
   * Requirements: 18.2, 18.3
   * Validates email, updates users array, persists, updates currentUser state.
   * Returns error string on invalid email.
   */
  function updateProfile(updates) {
    if (updates.email !== undefined && !Validator.email(updates.email)) {
      return 'Enter a valid email address.';
    }
    const users = StorageService.getUsers();
    const updated = users.map(u =>
      u.id === currentUser.id ? { ...u, ...updates } : u
    );
    StorageService.setUsers(updated);
    const updatedUser = updated.find(u => u.id === currentUser.id);
    setCurrentUser(updatedUser);
    return null;
  }

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, register, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
