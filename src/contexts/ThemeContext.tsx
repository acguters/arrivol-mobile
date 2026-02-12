/**
 * Theme Context
 * Provides light/dark theme based on system settings
 */

import React, { createContext, useContext, ReactNode } from 'react';
import { useColorScheme } from 'react-native';

// Color palette
const colors = {
  // Brand colors
  primary: '#3B82F6',
  primaryDark: '#2563EB',
  primaryLight: '#60A5FA',
  primaryFaded: 'rgba(59,130,246,0.15)',

  // Success, warning, error
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#06B6D4',

  white: '#FFFFFF',
  black: '#000000',

  // Light theme
  light: {
    background: '#F8FAFC',
    backgroundSecondary: '#FFFFFF',
    backgroundTertiary: '#F1F5F9',

    surface: '#FFFFFF',
    surfaceSecondary: '#F8FAFC',
    surfaceElevated: '#FFFFFF',

    card: '#FFFFFF',
    cardElevated: '#FFFFFF',

    text: '#0F172A',
    textSecondary: '#64748B',
    textTertiary: '#94A3B8',
    textInverse: '#FFFFFF',

    border: '#E2E8F0',
    borderLight: '#F1F5F9',
    borderSubtle: 'rgba(0,0,0,0.06)',

    icon: '#64748B',
    iconLight: '#94A3B8',

    shadow: '#64748B',
    shadowOpacity: 0.1,
    shadowElevated: 0.12,

    overlay: 'rgba(0,0,0,0.5)',
    backdrop: 'rgba(248,250,252,0.98)',

    // Specific component colors
    tabBar: 'rgba(255,255,255,0.98)',
    tabBarBorder: 'rgba(0,0,0,0.05)',
    header: '#FFFFFF',
    inputBackground: '#F8FAFC',
    badgeBackground: '#EFF6FF',
    successBackground: '#D1FAE5',
    warningBackground: '#FEF3C7',
    shimmer: ['rgba(255,255,255,0.8)', 'rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)'] as const,
  },

  // Dark theme
  dark: {
    background: '#0F172A',
    backgroundSecondary: '#1E293B',
    backgroundTertiary: '#334155',

    surface: '#1E293B',
    surfaceSecondary: '#334155',
    surfaceElevated: '#1E293B',

    card: '#1E293B',
    cardElevated: '#1E293B',

    text: '#F1F5F9',
    textSecondary: '#CBD5E1',
    textTertiary: '#94A3B8',
    textInverse: '#0F172A',

    border: '#334155',
    borderLight: '#475569',
    borderSubtle: 'rgba(255,255,255,0.06)',

    icon: '#CBD5E1',
    iconLight: '#94A3B8',

    shadow: '#000000',
    shadowOpacity: 0.3,
    shadowElevated: 0.4,

    overlay: 'rgba(0,0,0,0.7)',
    backdrop: 'rgba(15,23,42,0.95)',

    // Specific component colors
    tabBar: 'rgba(15,23,42,0.95)',
    tabBarBorder: 'rgba(255,255,255,0.1)',
    header: '#1E293B',
    inputBackground: '#334155',
    badgeBackground: 'rgba(59,130,246,0.15)',
    successBackground: 'rgba(16,185,129,0.15)',
    warningBackground: 'rgba(251,191,36,0.15)',
    shimmer: ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)'] as const,
  },
};

export type Theme = {
  colors: typeof colors.light & {
    primary: string;
    primaryDark: string;
    primaryLight: string;
    primaryFaded: string;
    success: string;
    warning: string;
    error: string;
    info: string;
    white: string;
    black: string;
  };
  isDark: boolean;
};

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const theme: Theme = {
    colors: {
      ...(isDark ? colors.dark : colors.light),
      primary: colors.primary,
      primaryDark: colors.primaryDark,
      primaryLight: colors.primaryLight,
      primaryFaded: colors.primaryFaded,
      success: colors.success,
      warning: colors.warning,
      error: colors.error,
      info: colors.info,
      white: colors.white,
      black: colors.black,
    },
    isDark,
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
