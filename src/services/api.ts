/**
 * React Native API Client
 * Uses AsyncStorage for token persistence
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiClient, TokenStorage } from '@arriv/shared';
import Constants from 'expo-constants';

// Token storage implementation for React Native
class AsyncTokenStorage implements TokenStorage {
  private readonly TOKEN_KEY = 'auth_token';

  async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(this.TOKEN_KEY);
    } catch (error) {
      console.error('Failed to get token:', error);
      return null;
    }
  }

  async setToken(token: string | null): Promise<void> {
    try {
      if (token) {
        await AsyncStorage.setItem(this.TOKEN_KEY, token);
      } else {
        await AsyncStorage.removeItem(this.TOKEN_KEY);
      }
    } catch (error) {
      console.error('Failed to set token:', error);
    }
  }
}

import { Platform } from 'react-native';

// Configure your computer's local IP address here for physical device testing
const LOCAL_IP = '172.27.80.1'; // <-- Update this to your computer's IP address

// Get API URL based on platform and environment
const getApiUrl = (): string => {
  // Check for environment config first
  if (Constants.expoConfig?.extra?.apiUrl) {
    return Constants.expoConfig.extra.apiUrl;
  }

  // Platform-specific defaults for development
  if (__DEV__) {
    if (Platform.OS === 'android') {
      // Android emulator uses 10.0.2.2 to reach host machine's localhost
      // For physical Android device, use LOCAL_IP
      return `http://${LOCAL_IP}:3000`;
    } else if (Platform.OS === 'ios') {
      // iOS simulator can use localhost
      // For physical iOS device, use LOCAL_IP
      return `http://${LOCAL_IP}:3000`;
    }
  }

  return 'http://localhost:3000';
};

const API_URL = getApiUrl();

// Create and export the API client instance
export const api = new ApiClient({
  baseUrl: API_URL,
  tokenStorage: new AsyncTokenStorage(),
});
