// ============================================
// AuthContext.tsx - FIXED WITH OAUTH SUPPORT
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
  login: (email: string, password: string) =>  Promise<AuthUser>;
  logout: () => void;
  setAuthTokens: (access: string, refresh: string) => Promise<void>;
  isSuperAdmin: () => boolean;
  getRedirectPathByRole: (role: string) => string;

};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  const getRedirectPathByRole = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return '/dashboard';

      default:
        return '/unauthorized';
    }
  };
  const isSuperAdmin = () => {
    return user?.role === 'SUPER_ADMIN';
  };

  useEffect(() => {
    (window as any).__accessToken = accessToken;
  }, [accessToken]);

  useEffect(() => {
    const storedAccess = localStorage.getItem('accessToken');
    if (storedAccess) {
      setAccessToken(storedAccess);
      (window as any).__accessToken = storedAccess;
    }
  }, []);

  const isAuthenticated = !!accessToken;

  const login = async (email: string, password: string) => {
    try {
      const res = await api.post('/users/login', { email, password });
      const { access, refresh } = res.data.data;

      (window as any).__accessToken = access;
      setAccessToken(access);
      localStorage.setItem('accessToken', access);
      localStorage.setItem('refreshToken', refresh);

      // Fetch user data once
      const me = await api.get('/users/me');
      const userData = me.data.data;

      setUser(userData);

      return userData; // 🔥 return user

    } catch (error) {
      const message = getErrorMessage(error);
      throw new Error(message);
    }
  };

  /**
   * NEW: Set auth tokens (used by OAuth callback)
   * @param access - Access token
   * @param refresh - Refresh token
   */
  const setAuthTokens = async (access: string, refresh: string) => {
    try {
      // Set tokens
      (window as any).__accessToken = access;
      setAccessToken(access);
      localStorage.setItem('accessToken', access);
      localStorage.setItem('refreshToken', refresh);


      // Fetch user data
      const me = await api.get('/users/me');
      setUser(me.data.data);
    } catch (error) {
      const message = getErrorMessage(error);
      throw new Error(message);
    }
  };

  const logout = () => {
    setAccessToken(null);
    setUser(null);
    localStorage.removeItem('accessToken');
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
        localStorage.setItem('accessToken', access);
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
      value={{
        isAuthenticated,
        accessToken,
        user,
        login,
        logout,
        setAuthTokens,
        isSuperAdmin,
        getRedirectPathByRole
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);