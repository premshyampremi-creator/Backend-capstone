import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  getMe,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  const hydrateUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setAddresses([]);
      setLoading(false);
      return;
    }

    try {
      const res = await getMe();
      setUser(res.user || null);
      setAddresses(res.addresses || []);
    } catch {
      localStorage.removeItem('token');
      setUser(null);
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateUser();

    const handleUnauthorized = () => {
      setUser(null);
      setAddresses([]);
    };

    window.addEventListener('carnival:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('carnival:unauthorized', handleUnauthorized);
    };
  }, [hydrateUser]);

  const login = useCallback(
    async (credentials) => {
      const res = await loginUser(credentials);
      localStorage.setItem('token', res.token);
      setUser(res.user);
      await hydrateUser();
      return res;
    },
    [hydrateUser]
  );

  const register = useCallback(async (payload) => {
    const res = await registerUser(payload);
    localStorage.setItem('token', res.token);
    setUser(res.user);
    setAddresses([]);
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } catch {
      // Stateless JWT: clear client credentials regardless
    } finally {
      localStorage.removeItem('token');
      setUser(null);
      setAddresses([]);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      addresses,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      refreshUser: hydrateUser,
    }),
    [user, addresses, loading, login, register, logout, hydrateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
