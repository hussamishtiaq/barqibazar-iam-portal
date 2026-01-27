import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '@/services/api';

type AuthContextType = {
  isAuthenticated: boolean;
  accessToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  useEffect(() => {
    (window as any).__accessToken = accessToken;
  }, [accessToken]);

  const isAuthenticated = !!accessToken;

  const login = async (email: string, password: string) => {
    const res = await api.post('/users/login', { email, password });

    const { access, refresh } = res.data.data;

    setAccessToken(access);
    localStorage.setItem('refreshToken', refresh);
  };

  const logout = () => {
    setAccessToken(null);
    localStorage.removeItem('refreshToken');
  };

  // Try refresh on app load
  useEffect(() => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) return;

    api
      .post('/users/refresh', { refresh: refreshToken })
      .then((res) => {
        setAccessToken(res.data.access);
        localStorage.setItem('refreshToken', res.data.refresh);
      })
      .catch(() => {
        logout();
      });
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, accessToken, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
