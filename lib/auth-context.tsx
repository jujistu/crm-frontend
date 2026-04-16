'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiClient, AUTH_STATE_CHANGED_EVENT, clearStoredAuth } from './api-client';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'ACCOUNT_MANAGER' | 'STAFF';
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getTokenFromResponse(response: any): string | null {
  if (!response || typeof response !== 'object') return null;

  const possibleToken = response.accessToken ?? response.access_token ?? response.token ?? response.jwt;
  return typeof possibleToken === 'string' && possibleToken.trim() ? possibleToken : null;
}

function getUserFromResponse(response: any): User | null {
  if (!response || typeof response !== 'object') return null;

  const possibleUser = response.user ?? response.data?.user ?? response.profile ?? response;

  if (
    possibleUser &&
    typeof possibleUser === 'object' &&
    typeof possibleUser.id === 'string' &&
    typeof possibleUser.email === 'string' &&
    typeof possibleUser.name === 'string'
  ) {
    return possibleUser as User;
  }

  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const syncAuthState = () => {
      const token = localStorage.getItem('authToken');
      const userData = localStorage.getItem('user');

      if (!token || !userData || userData === 'undefined') {
        setUser(null);
        setIsLoading(false);
        return;
      }

      try {
        apiClient.setToken(token);
        setUser(JSON.parse(userData));
      } catch {
        clearStoredAuth();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    syncAuthState();
    window.addEventListener('storage', syncAuthState);
    window.addEventListener(AUTH_STATE_CHANGED_EVENT, syncAuthState);

    return () => {
      window.removeEventListener('storage', syncAuthState);
      window.removeEventListener(AUTH_STATE_CHANGED_EVENT, syncAuthState);
    };
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await apiClient.login(email, password);
      const token = getTokenFromResponse(response);
      const user = getUserFromResponse(response);

      if (!token || !user) {
        clearStoredAuth();
        throw new Error('Login response is missing a valid token or user');
      }

      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
    } catch (error) {
      clearStoredAuth();
      throw error;
    }
  };

  const logout = () => {
    clearStoredAuth();
    apiClient.setToken('');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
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
