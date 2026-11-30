'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import api from './api';
import { urlBuilder } from './query-builder';

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'user' | 'admin';
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string, redirectTo?: string) => Promise<void>;
  signup: (firstName: string, lastName: string, email: string, password: string) => Promise<void>;
  setPassword: (token: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check for stored token on mount
    const storedToken = localStorage.getItem('accessToken');
    if (storedToken) {
      setToken(storedToken);
      // Fetch user data with the token
      fetchUserData(storedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUserData = async (accessToken: string) => {
    try {
      // We need to decode the token or make a me endpoint
      // For now, we'll just set loading to false and let the user login again
      // In a real app, you'd have a /me endpoint to get user info
      
      // setLoading(false);

      setLoading(true);

      const response = await api.get<{ success: boolean; data: { user: User; } }>(
        urlBuilder.auth.me(),
      );

      setUser(response.data.user);
      setLoading(false);
    } catch {
      localStorage.removeItem('accessToken');
      setToken(null);
      setLoading(false);
    }
  };

  const startSession = (user: User, tokens: AuthTokens, redirectTo = '/dashboard') => {
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken); // TODO: move this from localStorage
    setUser(user);
    setToken(tokens.accessToken);
    router.push(redirectTo);
  };

  const login = async (email: string, password: string, redirectTo?: string) => {
    try {
      const response = await api.post<{ success: boolean; data: { user: User; tokens: AuthTokens } }>(
        urlBuilder.auth.login(),
        { email, password }
      );

      startSession(response.data.user, response.data.tokens, redirectTo);
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  };

  const signup = async (firstName: string, lastName: string, email: string, password: string) => {
    try {
      const response = await api.post<{ success: boolean; data: { user: User; tokens: AuthTokens } }>(
        urlBuilder.auth.signup(),
        { firstName, lastName, email, password }
      );

      startSession(response.data.user, response.data.tokens);
    } catch (error: any) {
      throw new Error(error.message || 'Signup failed');
    }
  };

  const setPassword = async (token: string, password: string) => {
    try {
      const response = await api.post<{ success: boolean; data: { user: User; tokens: AuthTokens } }>(
        urlBuilder.auth.setPassword(),
        { token, password }
      );

      startSession(response.data.user, response.data.tokens);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to set password');
    }
  };

  const logout = async () => {
    try {
      await api.post(urlBuilder.auth.logout(), {});
    } catch {
      // Ignore error, still clear local state
    } finally {
      localStorage.removeItem('accessToken');
      setUser(null);
      setToken(null);
      router.push('/');
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, signup, setPassword, logout, loading }}>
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

// Helper functions for token management
export function getToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('accessToken');
  }
  return null;
}

export function setToken(token: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('accessToken', token);
  }
}

export function clearToken(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('accessToken');
  }
}

export function isAuthenticated(): boolean {
  if (typeof window !== 'undefined') {
    return !!localStorage.getItem('accessToken');
  }
  return false;
}
