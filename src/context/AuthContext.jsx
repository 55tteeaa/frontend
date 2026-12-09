import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiFetch } from '../api/client';

const AuthContext = createContext(null);

function saveSession({ token, user }) {
  localStorage.setItem('campus_token', token);
  localStorage.setItem('campus_user', JSON.stringify(user));
  return user;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const login = async (email, password) => {
    const session = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const signedInUser = saveSession(session);
    setUser(signedInUser);
    setAuthError('');
    return signedInUser;
  };

  const register = async (details) => {
    const session = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(details),
    });
    const registeredUser = saveSession(session);
    setUser(registeredUser);
    setAuthError('');
    return registeredUser;
  };

  const changePassword = async (currentPassword, newPassword) => {
    const result = await apiFetch('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    localStorage.setItem('campus_user', JSON.stringify(result.user));
    setUser(result.user);
    return result.user;
  };

  const logout = () => {
    localStorage.removeItem('campus_token');
    localStorage.removeItem('campus_user');
    setUser(null);
    setAuthError('');
  };

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const token = localStorage.getItem('campus_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const restoredUser = await apiFetch('/auth/me');
        if (active) {
          localStorage.setItem('campus_user', JSON.stringify(restoredUser));
          setUser(restoredUser);
        }
      } catch (error) {
        if (active && (error.status === 401 || error.status === 403)) {
          localStorage.removeItem('campus_token');
          localStorage.removeItem('campus_user');
        } else if (active) {
          setAuthError('Nu s-a putut valida sesiunea. Verifică dacă serverul este disponibil.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, authError, login, register, changePassword, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
