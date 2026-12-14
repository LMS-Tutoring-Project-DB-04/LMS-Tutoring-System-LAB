import { useState } from 'react';
import { AuthContext } from './useAuth';

const STORAGE_KEY = 'lms_tutoring_active_user';
const VALID_ROLES = ['student', 'tutor', 'admin'];

function getInitialUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      VALID_ROLES.includes(parsed.role) &&
      typeof parsed.user_id === 'string' &&
      parsed.user_id.trim() !== ''
    ) {
      return parsed;
    }
    localStorage.removeItem(STORAGE_KEY);
    return null;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getInitialUser);

  const login = (userData) => {
    if (!VALID_ROLES.includes(userData?.role) || !userData?.user_id) {
      throw new Error('Data identitas atau role tidak valid.');
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
