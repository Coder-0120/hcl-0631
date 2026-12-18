import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/services.js';
import { TOKEN_KEY, USER_KEY } from '../api/http.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
  });
  const [ready, setReady] = useState(() => !localStorage.getItem(TOKEN_KEY));

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    setReady(true);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => clearSession();
    window.addEventListener('collegeerp:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('collegeerp:unauthorized', handleUnauthorized);
  }, [clearSession]);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    let active = true;
    api.profile()
      .then((profile) => {
        if (!active) return;
        const merged = { ...profile, role: profile.role || user?.role };
        localStorage.setItem(USER_KEY, JSON.stringify(merged));
        setUser(merged);
      })
      .catch(() => clearSession())
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await api.login(credentials);
    localStorage.setItem(TOKEN_KEY, response.token);
    try {
      const profile = await api.profile();
      const authenticatedUser = {
        ...profile,
        userId: profile.userId ?? response.userId,
        firstName: profile.firstName || response.firstName,
        lastName: profile.lastName || response.lastName,
        email: profile.email || response.email,
        role: profile.role || response.role,
        mustChangePassword: profile.mustChangePassword ?? response.mustChangePassword,
      };
      localStorage.setItem(USER_KEY, JSON.stringify(authenticatedUser));
      setUser(authenticatedUser);
      return authenticatedUser;
    } catch (error) {
      clearSession();
      throw error;
    }
  }, [clearSession]);

  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem(TOKEN_KEY)) await api.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(() => ({ user, ready, login, logout, clearSession }), [user, ready, login, logout, clearSession]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
