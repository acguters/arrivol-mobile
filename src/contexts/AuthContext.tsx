/**
 * Authentication Context for React Native
 * Manages user authentication state across the mobile app
 */

import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { Platform } from 'react-native';
import { User } from '@arriv/shared';
import { api } from '../services/api';
import { notificationService } from '../services/notifications';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email?: string, phone?: string) => Promise<void>;
  register: (name: string, email?: string, phone?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Register push token with backend after authentication
  const registerPushToken = async (userId: string) => {
    try {
      const pushToken = await notificationService.getExpoPushToken();
      if (pushToken) {
        await api.registerPushToken(userId, {
          token: pushToken,
          platform: Platform.OS as 'ios' | 'android',
        });
        console.log('✅ Push token registered with backend');
      }
    } catch (error) {
      console.warn('Failed to register push token:', error);
    }
  };

  // Check for existing token on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = api.getToken();
      if (token) {
        // TODO: Verify token with backend
        // For now, just clear loading
        setLoading(false);
      } else {
        // DEV MODE: Auto-login with test user Alice from seed data
        console.log('🔧 DEV MODE: Auto-logging in with test user...');
        try {
          const response = await api.login({ email: 'alice@example.com' });
          await api.setToken(response.token);
          setUser(response.user);
          console.log('✅ Auto-login successful:', response.user.name);
          registerPushToken(response.user.id);
        } catch (error) {
          console.error('❌ Auto-login failed:', error);
        }
        setLoading(false);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setLoading(false);
    }
  };

  const login = async (email?: string, phone?: string) => {
    try {
      const response = await api.login({ email, phone });
      await api.setToken(response.token);
      setUser(response.user);
      registerPushToken(response.user.id);
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const register = async (name: string, email?: string, phone?: string) => {
    try {
      const response = await api.register({ name, email, phone });
      await api.setToken(response.token);
      setUser(response.user);
      registerPushToken(response.user.id);
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  };

  const logout = async () => {
    await api.setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
