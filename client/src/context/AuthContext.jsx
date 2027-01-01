// =============================================================
//  AuthContext – app JWT session (email/password OR Google),
//  backed by localStorage so refreshes keep you logged in.
// =============================================================
import { createContext, useContext, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../utils/api';
import { startGoogleSignIn, getGoogleAccessToken, googleAuthReady } from '../utils/supabaseAuth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('br_token'));
  const [loading, setLoading] = useState(true);

  // Restore the session on first load, then try to exchange any
  // Supabase Google session for our own JWT when we have none yet.
  useEffect(() => {
    (async () => {
      const savedUser = localStorage.getItem('br_user');
      if (localStorage.getItem('br_token') && savedUser) {
        setUser(JSON.parse(savedUser));
      } else if (googleAuthReady()) {
        try {
          const accessToken = await getGoogleAccessToken();
          if (accessToken) {
            const { data } = await api.post('/api/auth/google', { accessToken });
            persist(data.token, data.user);
          }
        } catch {
          // Unverified / expired Supabase session – stay logged out.
        }
      }
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep storage in sync whenever the token changes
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

  // Redirects the browser to Google; after returning, the load
  // effect above exchanges the session for our JWT automatically.
  async function loginWithGoogle() {
    try {
      await startGoogleSignIn();
      return { ok: true };
    } catch (error) {
      return { ok: false, error: getErrorMessage(error, 'Could not start Google sign-in.') };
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
    googleReady: googleAuthReady(),
    register,
    login,
    loginWithGoogle,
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
