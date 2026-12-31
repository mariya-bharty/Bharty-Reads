// =============================================================
//  AuthContext – keeps the logged-in user + JWT in React state,
//  backed by localStorage so sessions survive page refreshes.
// =============================================================
import { createContext, useContext, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]         = useState(null);
  const [token, setToken]       = useState(() => localStorage.getItem('br_token'));
  const [loading, setLoading]   = useState(true);

  // Restore the session on first load
  useEffect(() => {
    const savedUser = localStorage.getItem('br_user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep axios in sync whenever the token changes
  useEffect(() => {
    if (token) localStorage.setItem('br_token', token);
    else localStorage.removeItem('br_token');
  }, [token]);

  // ---------- actions ----------
  async function register(name, email, password) {
    try {
      const { data } = await api.post('/api/auth/register', { name, email, password });
      persist(data.token, data.user);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: getErrorMessage(error, 'Registration failed.') };
    }
  }

  async function login(email, password) {
    try {
      const { data } = await api.post('/api/auth/login', { email, password });
      persist(data.token, data.user);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: getErrorMessage(error, 'Login failed.') };
    }
  }

  function logout() {
    localStorage.removeItem('br_token');
    localStorage.removeItem('br_user');
    setToken(null);
    setUser(null);
  }

  function persist(newToken, newUser) {
    localStorage.setItem('br_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  const value = {
    user,
    token,
    loading,
    isAdmin: Boolean(user && user.role === 'admin'),
    isLoggedIn: Boolean(user),
    register,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Convenience hook
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
