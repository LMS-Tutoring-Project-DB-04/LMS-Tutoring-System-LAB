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

    const availableRoles =
      Array.isArray(userData.availableRoles) && userData.availableRoles.length > 0
        ? userData.availableRoles
        : [
            {
              role: userData.role,
              user_id: userData.user_id,
              label:
                userData.role === 'student'
                  ? 'Mahasiswa'
                  : userData.role === 'tutor'
                  ? 'Peer Tutor'
                  : 'Admin / Manager',
            },
          ];

    const payload = { ...userData, availableRoles };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    setUser(payload);
  };

  const switchRole = (targetRole) => {
    setUser((prev) => {
      if (!prev?.availableRoles?.length) return prev;
      const matched = prev.availableRoles.find((r) => r.role === targetRole);
      if (!matched || matched.role === prev.role || !VALID_ROLES.includes(matched.role)) {
        return prev;
      }

      const updated = {
        ...prev,
        role: matched.role,
        user_id: matched.user_id,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, switchRole, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
