import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, setAccessToken } from '../services/api';
import type {
  AuthenticatedUser,
  AuthSessionResponse,
  LoginRequestPayload,
  RegisterRequestPayload,
  UserRole,
} from '../types';

interface AuthContextValue {
  user: AuthenticatedUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginRequestPayload) => Promise<AuthSessionResponse>;
  register: (payload: RegisterRequestPayload) => Promise<AuthSessionResponse>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case 'FARMER':
      return '/dashboard/farmer';
    case 'BUSINESS':
      return '/dashboard/business';
    case 'ADMIN':
      return '/dashboard/admin';
    case 'CUSTOMER':
    default:
      return '/dashboard/customer';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const restoreSession = useCallback(async () => {
    setIsLoading(true);
    try {
      const session = await authApi.refresh();
      setUser(session.user);
    } catch {
      setAccessToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void restoreSession();
  }, [restoreSession]);

  const login = useCallback(async (payload: LoginRequestPayload) => {
    const session = await authApi.login(payload);
    setUser(session.user);
    return session;
  }, []);

  const register = useCallback(async (payload: RegisterRequestPayload) => {
    const session = await authApi.register(payload);
    setUser(session.user);
    return session;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        restoreSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
