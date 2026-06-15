import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/auth.service';
import { getErrorMessage } from '../utils/formatters';

const AuthContext = createContext(null);

const TOKEN_KEY = 'rentease_token';
const USER_KEY = 'rentease_user';
const ADMIN_TOKEN_KEY = 'rentease_admin_token';
const ADMIN_KEY = 'rentease_admin';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
  });
  const [admin, setAdmin] = useState(() => {
    try { return JSON.parse(localStorage.getItem(ADMIN_KEY)); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  // Verify token on mount
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token && !user) {
      authService.me()
        .then((res) => setUser(res.data.data.user))
        .catch(() => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }

    // Listen for auth:logout event (from api interceptor)
    const handleLogout = () => logout();
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const register = useCallback(async (data) => {
    const res = await authService.register(data);
    const { user: u, token } = res.data.data;
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  const login = useCallback(async (data) => {
    const res = await authService.login(data);
    const { user: u, token } = res.data.data;
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  const adminLogin = useCallback(async (data) => {
    const res = await authService.adminLogin(data);
    const { admin: a, token } = res.data.data;
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
    localStorage.setItem(TOKEN_KEY, token); // Use same token key for api interceptor
    localStorage.setItem(ADMIN_KEY, JSON.stringify(a));
    setAdmin(a);
    return a;
  }, []);

  const adminRegister = useCallback(async (data) => {
    const res = await authService.adminRegister(data);
    const { admin: a, token } = res.data.data;
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(ADMIN_KEY, JSON.stringify(a));
    setAdmin(a);
    return a;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
    setUser(null);
    setAdmin(null);
  }, []);

  const updateUserState = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
  }, []);

  return (
    <AuthContext.Provider value={{
      user, admin, loading,
      isAuthenticated: !!user,
      isAdmin: !!admin,
      register, login, adminLogin, adminRegister, logout, updateUserState,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
