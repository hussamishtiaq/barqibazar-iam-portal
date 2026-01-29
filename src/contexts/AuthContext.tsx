
// ============================================
// AuthContext.tsx - WITH PROPER ERROR MESSAGES
// ============================================

import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '@/services/api';
import { getErrorMessage } from '@/lib/errorHandler';

type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: string;
  scopeType: string;
  scopeId: string | null;
};

type AuthContextType = {
  isAuthenticated: boolean;
  accessToken: string | null;
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    (window as any).__accessToken = accessToken;
  }, [accessToken]);

  const isAuthenticated = !!accessToken;

  const login = async (email: string, password: string) => {
    try {
      const res = await api.post('/users/login', { email, password });
      const { access, refresh } = res.data.data;

      // Set token immediately for axios
      (window as any).__accessToken = access;
      setAccessToken(access);
      localStorage.setItem('refreshToken', refresh);

      // Fetch user data
      const me = await api.get('/users/me');
      setUser(me.data.data);
    } catch (error) {
      // Re-throw with proper error message
      const message = getErrorMessage(error);
      throw new Error(message);
    }
  };

  const logout = () => {
    setAccessToken(null);
    setUser(null);
    localStorage.removeItem('refreshToken');
    (window as any).__accessToken = null;
  };

  // Try refresh on app load
  useEffect(() => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) return;

    api
      .post('/users/refresh', { refresh: refreshToken })
      .then(async (res) => {
        const access = res.data.data.access;
        const refresh = res.data.data.refresh;

        (window as any).__accessToken = access;
        setAccessToken(access);
        localStorage.setItem('refreshToken', refresh);

        const me = await api.get('/users/me');
        setUser(me.data.data);
      })
      .catch(() => {
        logout();
      });
  }, []);

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, accessToken, user, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);