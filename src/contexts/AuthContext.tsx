import React, { createContext, useContext, useState } from 'react';
import { mockCurrentUser, UserDetails } from '@/lib/mockData';

interface AuthContextType {
  user: UserDetails | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDetails | null>(null);
  const [isLoading] = useState(false);

  const login = async (email: string, password: string) => {
    // Mock login - simulate delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    // Accept any credentials for demo
    if (!email || !password) {
      throw new Error('Email and password are required');
    }
    
    // Set mock user
    setUser(mockCurrentUser);
  };

  const logout = () => {
    setUser(null);
  };

  const refreshUser = async () => {
    // No-op for mock
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
