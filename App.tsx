/**
 * Arriv Mobile App
 * React Native app for iOS and Android
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/contexts/AuthContext';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { notificationService } from './src/services/notifications';

export default function App() {
  useEffect(() => {
    // Initialize notification channels and request permissions
    // Push token registration happens in AuthContext after login
    const initNotifications = async () => {
      await notificationService.setupNotificationChannels();
      await notificationService.requestPermissions();
    };

    initNotifications();
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <StatusBar style="auto" />
        <AppNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}
