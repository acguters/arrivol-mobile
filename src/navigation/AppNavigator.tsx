/**
 * App Navigator
 * Handles navigation between authenticated and unauthenticated screens
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, Platform, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { LoginScreen } from '../screens/LoginScreen';
import { HomeScreen } from '../screens/HomeScreen';
import EventsScreen from '../screens/EventsScreen';
import SavedAddressesScreen from '../screens/SavedAddressesScreen';
import CreateEventScreen from '../screens/CreateEventScreen';
import EventDetailScreen from '../screens/EventDetailScreen';
import ParticipantDetailScreen from '../screens/ParticipantDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';
import GroupsScreen from '../screens/GroupsScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import AnimationDemoScreen from '../screens/AnimationDemoScreen';
import ProfileScreen from '../screens/ProfileScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import EventHistoryScreen from '../screens/EventHistoryScreen';
import FavoriteEventsScreen from '../screens/FavoriteEventsScreen';
import CreateFavoriteEventScreen from '../screens/CreateFavoriteEventScreen';
import RecurringEventsScreen from '../screens/RecurringEventsScreen';
import CreateRecurringEventScreen from '../screens/CreateRecurringEventScreen';
import { PARTICIPANT_STATUS, COLORS } from '../constants';

export type ParticipantParam = {
  id: string;
  name: string;
  phoneNumber: string;
  email?: string;
  status: keyof typeof PARTICIPANT_STATUS;
  eta?: string;
  distance?: string;
};

// Tab Navigator Types
export type TabParamList = {
  HomeTab: undefined;
  EventsTab: undefined;
  SocialTab: undefined;
  ProfileTab: undefined;
};

// Stack Navigator Types
export type RootStackParamList = {
  Login: undefined;
  MainTabs: undefined;
  Home: undefined;
  SavedAddresses: undefined;
  CreateEvent: undefined;
  EventDetail: { eventId: string };
  ParticipantDetail: { participant: ParticipantParam; eventId: string };
  Settings: undefined;
  Groups: undefined;
  Favorites: undefined;
  AnimationDemo: undefined;
  Notifications: undefined;
  EventHistory: undefined;
  FavoriteEvents: undefined;
  CreateFavoriteEvent: { eventId?: string } | undefined;
  RecurringEvents: undefined;
  CreateRecurringEvent: { eventId?: string } | undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

// Custom Tab Bar Icon with active indicator
const TabIcon: React.FC<{
  name: keyof typeof MaterialIcons.glyphMap;
  nameOutline: keyof typeof MaterialIcons.glyphMap;
  focused: boolean;
  color: string;
}> = ({ name, nameOutline, focused, color }) => {
  const { isDark } = useTheme();

  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        width: 56,
        height: 40,
        borderRadius: 20,
        backgroundColor: focused
          ? isDark
            ? 'rgba(59, 130, 246, 0.15)'
            : 'rgba(59, 130, 246, 0.1)'
          : 'transparent',
      }}
    >
      <MaterialIcons
        name={focused ? name : nameOutline}
        size={24}
        color={color}
      />
    </View>
  );
};

// Bottom Tab Navigator Component
const MainTabs: React.FC = () => {
  const { theme, isDark } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.iconLight,
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: theme.colors.tabBar,
          borderTopWidth: 0,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          paddingTop: 14,
          paddingBottom: Platform.OS === 'ios' ? 30 : 14,
          paddingHorizontal: 8,
          height: Platform.OS === 'ios' ? 90 : 70,
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: -8 },
          shadowOpacity: theme.colors.shadowOpacity,
          shadowRadius: 16,
          elevation: 20,
          borderWidth: isDark ? 1 : 0,
          borderColor: theme.colors.tabBarBorder,
          marginHorizontal: 0,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name="home"
              nameOutline="home-filled"
              focused={focused}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="EventsTab"
        component={EventsScreen}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name="event"
              nameOutline="event-note"
              focused={focused}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="SocialTab"
        component={GroupsScreen}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name="people"
              nameOutline="people-outline"
              focused={focused}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon
              name="person"
              nameOutline="person-outline"
              focused={focused}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  const { user, loading } = useAuth();
  const { theme, isDark } = useTheme();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          // Theme-aware header styling for screens that opt-in
          headerStyle: {
            backgroundColor: theme.colors.header,
          },
          headerTintColor: theme.colors.text,
          headerTitleStyle: {
            fontWeight: '600',
            color: theme.colors.text,
          },
          headerShadowVisible: false,
          contentStyle: {
            backgroundColor: theme.colors.background,
          },
        }}
      >
        {/* Development: Skip login screen */}
        {/* {user ? ( */}
          {/* Authenticated screens */}
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen
              name="SavedAddresses"
              component={SavedAddressesScreen}
              options={{ headerShown: true, title: 'Saved Addresses' }}
            />
            <Stack.Screen
              name="CreateEvent"
              component={CreateEventScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="EventDetail"
              component={EventDetailScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="ParticipantDetail"
              component={ParticipantDetailScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Favorites"
              component={FavoritesScreen}
              options={{ headerShown: true, title: 'Favorites' }}
            />
            <Stack.Screen
              name="AnimationDemo"
              component={AnimationDemoScreen}
              options={{ headerShown: true, title: 'Animation Demo' }}
            />
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="EventHistory"
              component={EventHistoryScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="FavoriteEvents"
              component={FavoriteEventsScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="CreateFavoriteEvent"
              component={CreateFavoriteEventScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="RecurringEvents"
              component={RecurringEventsScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="CreateRecurringEvent"
              component={CreateRecurringEventScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen name="Login" component={LoginScreen} />
          </>
        {/* ) : (
          // Unauthenticated screens
          <Stack.Screen name="Login" component={LoginScreen} />
        )} */}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
