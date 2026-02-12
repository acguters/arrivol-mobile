/**
 * Home Screen
 * Dashboard with current event focus and quick actions
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Platform,
  Alert,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';

// Gradient color presets
const GRADIENTS = {
  primary: ['#3B82F6', '#2563EB'] as const,
  primaryVibrant: ['#60A5FA', '#3B82F6'] as const,
  accent: ['#8B5CF6', '#6366F1'] as const,
  warning: ['#FBBF24', '#F59E0B'] as const,
  success: ['#34D399', '#10B981'] as const,
};
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ScreenHeader, HeaderIconButton } from '../components/ScreenHeader';
import { COLORS, PARTICIPANT_STATUS_COLORS } from '../constants';
import {
  mockCurrentEvents,
  mockUpcomingEvents,
  mockFavoriteEvents,
  mockRecurringEvents,
  MockCurrentEvent,
  FavoriteEvent,
  RecurringEvent,
  DAYS_OF_WEEK,
} from '../data/mockData';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const HomeScreen: React.FC = () => {
  const { user } = useAuth();
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Simple pulse animation using React Native Animated (works in Expo Go)
  const pulseAnim = React.useRef(new Animated.Value(1)).current;
  const shimmerAnim = React.useRef(new Animated.Value(0)).current;
  const skeletonAnim = React.useRef(new Animated.Value(0)).current;
  const etaPulseAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    // Pulsing dot
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    // Shimmer animation for accent bar - bouncing sweep
    const shimmer = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );
    shimmer.start();

    // Skeleton shimmer animation
    const skeleton = Animated.loop(
      Animated.timing(skeletonAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      })
    );
    skeleton.start();

    // ETA badge - continuous border rotation
    const etaPulse = Animated.loop(
      Animated.timing(etaPulseAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    );
    etaPulse.start();

    // Simulate initial load
    const loadTimer = setTimeout(() => setIsLoading(false), 1500);

    return () => {
      pulse.stop();
      shimmer.stop();
      skeleton.stop();
      etaPulse.stop();
      clearTimeout(loadTimer);
    };
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setIsLoading(true);
    setTimeout(() => {
      setRefreshing(false);
      setIsLoading(false);
    }, 1200);
  }, []);

  const getEventTimeInfo = (event: MockCurrentEvent) => {
    const now = new Date();
    const eventTime = new Date(event.eventTime);
    const diffMs = eventTime.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < -60) {
      const hoursAgo = Math.floor(Math.abs(diffMins) / 60);
      return { label: 'Started', value: `${hoursAgo}h ago`, isLive: true };
    } else if (diffMins < 0) {
      return { label: 'Started', value: `${Math.abs(diffMins)} min ago`, isLive: true };
    } else if (diffMins <= 60) {
      return { label: 'Starts in', value: `${diffMins} min`, isLive: false };
    }
    return null;
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getParticipantSummary = (event: MockCurrentEvent) => {
    const onTheWay = event.participants.filter(p => p.status === 'ON_MY_WAY').length;
    const arrived = event.participants.filter(p => p.status === 'ARRIVED').length;
    const invited = event.participants.filter(p => p.status === 'INVITED').length;
    const declined = event.participants.filter(p => p.status === 'DECLINED').length;

    return {
      onTheWay,
      arrived,
      invited,
      declined,
      total: event.totalInvited,
    };
  };

  const handleStatusUpdate = (status: 'ON_MY_WAY' | 'RUNNING_LATE') => {
    if (status === 'ON_MY_WAY') {
      Alert.alert('On My Way', 'Your status has been updated. Others will see your ETA.');
    } else {
      Alert.alert(
        'Running Late',
        'Let others know you\'re running behind?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Send Update',
            onPress: () => Alert.alert('Sent', 'Your group has been notified that you\'re running late.')
          },
        ]
      );
    }
  };

  const handleNotifications = () => {
    navigation.navigate('Notifications');
  };

  const handleProfile = () => {
    // Navigate to Profile tab (using type assertion since we're navigating to tab)
    (navigation as any).navigate('ProfileTab');
  };

  // Filter current events to those with valid time info
  const activeEvents = mockCurrentEvents
    .map(event => ({ event, timeInfo: getEventTimeInfo(event) }))
    .filter((item): item is { event: MockCurrentEvent; timeInfo: NonNullable<ReturnType<typeof getEventTimeInfo>> } => item.timeInfo !== null);

  // Get next upcoming event (not one of the current ones)
  const currentIds = new Set(mockCurrentEvents.map(e => e.id));
  const nextEvent = mockUpcomingEvents.find(e => !currentIds.has(e.id));

  // Clean background colors
  const bgColor = theme.colors.background;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bgColor,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 120,
    },

    // Header - gradient with curved bottom

    // Current Event Cards - horizontal scroll
    eventCardsScroll: {
      paddingHorizontal: 16,
      paddingTop: 18,
      paddingBottom: 24,
      gap: 12,
      alignItems: 'flex-start',
    },
    currentEventCard: {
      backgroundColor: theme.colors.card,
      borderRadius: 24,
      overflow: 'hidden',
      shadowColor: isDark ? '#000' : '#3B82F6',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: isDark ? 0.4 : 0.15,
      shadowRadius: 24,
      elevation: 12,
      borderWidth: isDark ? 1 : 0,
      borderColor: 'rgba(255,255,255,0.08)',
    },
    currentEventCardMulti: {
      width: 343, // Match single card width (screen width - 32px padding)
    },
    shimmerLine: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: 100,
      height: '100%',
      backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(59,130,246,0.05)',
    },
    cardAccent: {
      height: 4,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      overflow: 'hidden',
    },
    gradientButton: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: 14,
    },
    gradientButtonInner: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      gap: 6,
    },
    eventCardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 14,
      paddingBottom: 10,
      minHeight: 52, // Fixed height for consistent alignment when multiple cards
    },
    liveIndicator: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    liveDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    liveText: {
      fontSize: 12,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    hostBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.warningBackground,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      gap: 4,
    },
    hostText: {
      fontSize: 11,
      fontWeight: '600',
      color: '#D97706',
    },
    eventCardContent: {
      paddingHorizontal: 20,
      paddingBottom: 0,
    },
    eventCardContentFixed: {
      minHeight: 118, // Fixed height for consistent alignment when multiple cards
    },
    currentEventName: {
      fontSize: 24,
      fontWeight: '700',
      color: theme.colors.text,
      marginBottom: 10,
      letterSpacing: -0.3,
      lineHeight: 28,
      height: 28, // Single line height for consistency
    },
    eventDetails: {
      gap: 8,
    },
    eventDetailsFixed: {
      minHeight: 72, // Fixed height for 2 detail rows (location + time)
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    detailIconContainer: {
      width: 28,
      height: 28,
      borderRadius: 7,
      backgroundColor: theme.colors.badgeBackground,
      justifyContent: 'center',
      alignItems: 'center',
    },
    detailText: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      fontWeight: '500',
    },

    // ETA Badge (centered pill)
    etaBadgeRow: {
      alignItems: 'center',
      paddingTop: 6,
      paddingBottom: 14,
    },
    etaBadgeOuter: {
      padding: 4,
    },
    etaBadgeBorder: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      borderRadius: 28,
      borderWidth: 2,
      borderColor: isDark ? '#60A5FA' : '#93C5FD',
    },
    etaBadge: {
      borderRadius: 24,
      overflow: 'hidden',
      shadowColor: '#3B82F6',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
    },
    etaBadgeGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 20,
      paddingVertical: 11,
    },
    etaBadgeText: {
      fontSize: 14,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    etaBadgeCtaText: {
      fontSize: 14,
      fontWeight: '600',
      color: 'rgba(255, 255, 255, 0.8)',
    },

    // Participant Section
    participantSection: {
      paddingTop: 14,
      paddingBottom: 12,
      paddingHorizontal: 20,
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderLight,
    },
    nearbyAlert: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 8,
      backgroundColor: '#06B6D415',
      borderRadius: 12,
      marginBottom: 12,
    },
    nearbyAlertText: {
      fontSize: 13,
      fontWeight: '600',
      color: '#06B6D4',
    },
    statusSummaryRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 14,
      minHeight: 28, // Ensure consistent height across cards
    },
    statusSummaryBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 12,
      gap: 4,
    },
    statusSummaryText: {
      fontSize: 13,
      fontWeight: '700',
    },

    // Stacked Avatars
    avatarStackRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    avatarStack: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    stackedAvatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2.5,
      borderColor: theme.colors.card,
    },
    stackedAvatarText: {
      fontSize: 12,
      fontWeight: '700',
      color: COLORS.white,
    },
    stackedAvatarMore: {
      backgroundColor: theme.colors.border,
    },
    stackedAvatarMoreText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.colors.textSecondary,
    },
    seeAllButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    seeAllText: {
      fontSize: 13,
      color: COLORS.primary,
      fontWeight: '600',
    },
    // Action Buttons
    actionSection: {
      flexDirection: 'row',
      gap: 10,
      paddingHorizontal: 20,
      paddingBottom: 16,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      borderRadius: 12,
      gap: 6,
    },
    actionButtonPrimary: {
      backgroundColor: COLORS.primary,
    },
    actionButtonSecondary: {
      backgroundColor: theme.colors.warningBackground,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(245,158,11,0.3)' : '#FCD34D',
    },
    actionButtonText: {
      fontSize: 14,
      fontWeight: '600',
    },
    actionButtonTextPrimary: {
      color: COLORS.white,
    },
    actionButtonTextSecondary: {
      color: '#D97706',
    },

    // No Current Event - enhanced depth
    noEventSection: {
      marginHorizontal: 16,
      marginTop: 16,
      marginBottom: 20,
      paddingVertical: 44,
      alignItems: 'center',
      backgroundColor: theme.colors.card,
      borderRadius: 24,
      // Enhanced shadow with blue tint
      shadowColor: isDark ? '#000' : '#3B82F6',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: isDark ? 0.4 : 0.12,
      shadowRadius: 20,
      elevation: 10,
      // Subtle border
      borderWidth: isDark ? 1 : 0,
      borderColor: 'rgba(255,255,255,0.08)',
    },
    noEventIcon: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: theme.colors.badgeBackground,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    noEventTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 6,
    },
    noEventText: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      paddingHorizontal: 40,
    },

    // Next Event Preview - enhanced depth
    nextEventCard: {
      marginHorizontal: 16,
      marginBottom: 20,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.card,
      borderRadius: 18,
      padding: 16,
      // Enhanced shadow with color tint
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: isDark ? 0.35 : 0.12,
      shadowRadius: 16,
      elevation: 6,
      // Subtle border
      borderWidth: isDark ? 1 : 0,
      borderColor: 'rgba(255,255,255,0.06)',
    },
    nextEventIcon: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: theme.colors.badgeBackground,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 14,
    },
    nextEventInfo: {
      flex: 1,
    },
    nextEventLabel: {
      fontSize: 11,
      fontWeight: '600',
      color: COLORS.primary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: 2,
    },
    nextEventName: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 2,
    },
    nextEventTime: {
      fontSize: 13,
      color: theme.colors.textSecondary,
    },

    // Section
    section: {
      marginBottom: 24,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.colors.text,
    },
    viewAllButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    viewAllLink: {
      fontSize: 13,
      color: COLORS.primary,
      fontWeight: '600',
    },

    // Favorite/Recurring Events scroll
    horizontalScroll: {
      paddingHorizontal: 20,
      gap: 12,
    },

    // Favorite Events
    favoriteEventCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: 16,
      padding: 14,
      marginRight: 12,
      alignItems: 'center',
      width: 120,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
    },
    favoriteEventIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 10,
    },
    favoriteEventName: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.text,
      textAlign: 'center',
      marginBottom: 4,
    },
    favoriteEventParticipants: {
      fontSize: 11,
      color: theme.colors.textSecondary,
      marginBottom: 2,
    },
    favoriteEventUsage: {
      fontSize: 10,
      color: theme.colors.textTertiary,
    },

    // Recurring Events
    recurringEventCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: 12,
      padding: 14,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
    },
    recurringEventIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    recurringEventInfo: {
      flex: 1,
    },
    recurringEventName: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 2,
    },
    recurringEventSchedule: {
      fontSize: 13,
      color: theme.colors.textSecondary,
    },
    recurringEventStatus: {
      marginRight: 8,
    },
    activeBadge: {
      backgroundColor: '#10B98120',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    activeBadgeText: {
      fontSize: 11,
      fontWeight: '600',
      color: '#10B981',
    },
    pausedBadge: {
      backgroundColor: '#94A3B820',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    pausedBadgeText: {
      fontSize: 11,
      fontWeight: '600',
      color: '#64748B',
    },

    // FAB - enhanced glow effect
    fab: {
      position: 'absolute',
      right: 20,
      bottom: Platform.OS === 'ios' ? 115 : 90,
      width: 58,
      height: 58,
      borderRadius: 29,
      overflow: 'hidden',
      // Enhanced shadow with primary color glow
      shadowColor: '#3B82F6',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.5,
      shadowRadius: 16,
      elevation: 12,
    },
    fabGradient: {
      width: 58,
      height: 58,
      justifyContent: 'center',
      alignItems: 'center',
    },

    // Skeleton loading styles
    skeletonCard: {
      marginHorizontal: 16,
      marginTop: 16,
      marginBottom: 20,
      backgroundColor: theme.colors.card,
      borderRadius: 24,
      padding: 20,
      overflow: 'hidden',
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: isDark ? 0.3 : 0.1,
      shadowRadius: 16,
      elevation: 8,
    },
    skeletonShimmer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },
    skeletonLine: {
      backgroundColor: theme.colors.border,
      borderRadius: 8,
      overflow: 'hidden',
    },
    skeletonAccent: {
      height: 4,
      backgroundColor: theme.colors.border,
      marginBottom: 16,
      marginHorizontal: -20,
      marginTop: -20,
    },
    skeletonTitle: {
      height: 28,
      width: '70%',
      marginBottom: 16,
    },
    skeletonDetail: {
      height: 16,
      width: '50%',
      marginBottom: 10,
    },
    skeletonDetailShort: {
      height: 16,
      width: '35%',
      marginBottom: 20,
    },
    skeletonAvatarRow: {
      flexDirection: 'row',
      marginBottom: 16,
      gap: -10,
    },
    skeletonAvatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.colors.border,
    },
    skeletonButtonRow: {
      flexDirection: 'row',
      gap: 10,
    },
    skeletonButton: {
      flex: 1,
      height: 46,
      borderRadius: 14,
      backgroundColor: theme.colors.border,
    },

  });

  const formatNextEventTime = (eventTime: string): string => {
    const now = new Date();
    const then = new Date(eventTime);
    const diffMs = then.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 24) {
      return `Today at ${then.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
    } else if (diffDays === 1) {
      return `Tomorrow at ${then.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
    }
    return then.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const formatEventDate = (eventTime: string): string => {
    const date = new Date(eventTime);
    return date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header with gradient */}
        <ScreenHeader
          greeting={user?.name || 'there'}
          subtitle="Welcome back"
          rightActions={
            <>
              <HeaderIconButton
                icon="notifications-none"
                onPress={handleNotifications}
                showBadge
              />
              <HeaderIconButton icon="person" onPress={handleProfile} />
            </>
          }
        />

        {/* Current Event Card - with skeleton loading */}
        {isLoading ? (
          <View style={styles.skeletonCard}>
            {/* Skeleton accent bar */}
            <View style={[styles.skeletonLine, styles.skeletonAccent]}>
              <Animated.View
                style={[
                  styles.skeletonShimmer,
                  {
                    transform: [
                      {
                        translateX: skeletonAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-200, 400],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <LinearGradient
                  colors={[
                    'transparent',
                    isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)',
                    isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.9)',
                    isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)',
                    'transparent',
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ flex: 1, width: 150 }}
                />
              </Animated.View>
            </View>
            {/* Skeleton title */}
            <View style={[styles.skeletonLine, styles.skeletonTitle]}>
              <Animated.View
                style={[
                  styles.skeletonShimmer,
                  {
                    transform: [
                      {
                        translateX: skeletonAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-200, 400],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <LinearGradient
                  colors={[
                    'transparent',
                    isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)',
                    isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.9)',
                    isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)',
                    'transparent',
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ flex: 1, width: 150 }}
                />
              </Animated.View>
            </View>
            {/* Skeleton details */}
            <View style={[styles.skeletonLine, styles.skeletonDetail]} />
            <View style={[styles.skeletonLine, styles.skeletonDetailShort]} />
            {/* Skeleton avatars */}
            <View style={styles.skeletonAvatarRow}>
              {[1, 2, 3, 4].map((i) => (
                <View key={i} style={styles.skeletonAvatar} />
              ))}
            </View>
            {/* Skeleton buttons */}
            <View style={styles.skeletonButtonRow}>
              <View style={styles.skeletonButton} />
              <View style={styles.skeletonButton} />
            </View>
          </View>
        ) : activeEvents.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            pagingEnabled={false}
            decelerationRate="fast"
            snapToInterval={activeEvents.length > 1 ? 355 : undefined}
            contentContainerStyle={styles.eventCardsScroll}
          >
            {activeEvents.map(({ event: currentEvent, timeInfo }) => {
              const participantInfo = getParticipantSummary(currentEvent);
              const maxAvatars = 5;
              const displayedParticipants = currentEvent.participants.slice(0, maxAvatars);
              const totalParticipants = currentEvent.participants.length;
              const remainingCount = totalParticipants - maxAvatars;
              const eventAccentColor = timeInfo.isLive ? COLORS.warning : COLORS.primary;
              
              // Count participants within 30 min
              const nearbyCount = currentEvent.participants.filter(p => {
                if (p.status === 'ARRIVED') return true;
                if (p.status === 'ON_MY_WAY' && p.eta) {
                  const minutes = parseInt(p.eta.split(' ')[0]);
                  return !isNaN(minutes) && minutes <= 30;
                }
                return false;
              }).length;

              return (
                <View
                  key={currentEvent.id}
                  style={[
                    styles.currentEventCard,
                    activeEvents.length > 1 && styles.currentEventCardMulti,
                  ]}
                >
                  {/* Top gradient accent bar with shimmer animation */}
                  <View style={styles.cardAccent}>
                      <LinearGradient
                        colors={timeInfo.isLive ? GRADIENTS.warning : GRADIENTS.primary}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={{ flex: 1 }}
                      />
                      <Animated.View
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          transform: [
                            {
                              translateX: shimmerAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [-150, 400],
                              }),
                            },
                          ],
                        }}
                      >
                        <LinearGradient
                          colors={[
                            'transparent',
                            'rgba(255,255,255,0.4)',
                            'rgba(255,255,255,0.6)',
                            'rgba(255,255,255,0.4)',
                            'transparent',
                          ]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={{ flex: 1, width: 120 }}
                        />
                      </Animated.View>
                    </View>

                    {/* Status Header */}
                  <View style={styles.eventCardHeader}>
                    <View style={styles.liveIndicator}>
                      <Animated.View style={[styles.liveDot, { backgroundColor: eventAccentColor, opacity: pulseAnim, transform: [{ scale: pulseAnim }] }]} />
                      <Text style={[styles.liveText, { color: eventAccentColor }]}>
                        {timeInfo.isLive ? 'Happening Now' : 'Starting Soon'}
                      </Text>
                    </View>
                    {currentEvent.isCreator && (
                      <View style={styles.hostBadge}>
                        <MaterialIcons name="star" size={12} color="#D97706" />
                        <Text style={styles.hostText}>Host</Text>
                      </View>
                    )}
                  </View>

                  {/* Event Content */}
                  <TouchableOpacity
                    style={[
                      styles.eventCardContent,
                      activeEvents.length > 1 && styles.eventCardContentFixed,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => navigation.navigate('EventDetail', { eventId: currentEvent.id })}
                  >
                    <Text style={styles.currentEventName}>{currentEvent.name}</Text>

                    <View style={[
                      styles.eventDetails,
                      activeEvents.length > 1 && styles.eventDetailsFixed,
                    ]}>
                      {currentEvent.location.name && (
                        <View style={styles.detailRow}>
                          <View style={styles.detailIconContainer}>
                            <MaterialIcons name="place" size={16} color={COLORS.primary} />
                          </View>
                          <Text style={styles.detailText}>{currentEvent.location.name}</Text>
                        </View>
                      )}
                      <View style={styles.detailRow}>
                        <View style={styles.detailIconContainer}>
                          <MaterialIcons name="schedule" size={16} color={COLORS.primary} />
                        </View>
                        <Text style={styles.detailText}>{timeInfo.label} {timeInfo.value}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* ETA Badge - centered pill with breathing border */}
                  <View style={styles.etaBadgeRow}>
                    <View style={styles.etaBadgeOuter}>
                      {/* Breathing border ring */}
                      {currentEvent.userEta && (
                        <Animated.View
                          style={[
                            styles.etaBadgeBorder,
                            {
                              opacity: etaPulseAnim.interpolate({
                                inputRange: [0, 0.25, 0.5, 0.75, 1],
                                outputRange: [0.3, 0.65, 1, 0.65, 0.3],
                              }),
                            },
                          ]}
                        />
                      )}
                      <TouchableOpacity
                        style={styles.etaBadge}
                        activeOpacity={0.7}
                        onPress={() => {
                          if (currentEvent.userEta) {
                            navigation.navigate('EventDetail', { eventId: currentEvent.id });
                          } else {
                            Alert.alert('Calculating ETA', 'Getting your estimated arrival time...');
                          }
                        }}
                      >
                        <LinearGradient
                          colors={isDark ? ['#3B82F6', '#2563EB'] : ['#60A5FA', '#3B82F6']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.etaBadgeGradient}
                        >
                          <MaterialIcons name="navigation" size={16} color="#FFFFFF" />
                          {currentEvent.userEta ? (
                            <Text style={styles.etaBadgeText}>
                              ETA {currentEvent.userEta}{currentEvent.userDistance ? ` · ${currentEvent.userDistance}` : ''}
                            </Text>
                          ) : (
                            <Text style={styles.etaBadgeCtaText}>Calculate ETA</Text>
                          )}
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Participants Section */}
                  <TouchableOpacity
                    style={styles.participantSection}
                    activeOpacity={0.7}
                    onPress={() => navigation.navigate('EventDetail', { eventId: currentEvent.id })}
                  >
                    {/* Nearby Alert */}
                    {nearbyCount > 0 && (
                      <View style={styles.nearbyAlert}>
                        <MaterialIcons name="near-me" size={14} color="#06B6D4" />
                        <Text style={styles.nearbyAlertText}>
                          {nearbyCount} {nearbyCount === 1 ? 'user is' : 'users are'} less than 30 min away!
                        </Text>
                      </View>
                    )}

                    {/* Status Summary Badges */}
                    <View style={styles.statusSummaryRow}>
                      {participantInfo.arrived > 0 && (
                        <View style={[styles.statusSummaryBadge, { backgroundColor: '#10B98115' }]}>
                          <MaterialIcons name="check-circle" size={14} color="#10B981" />
                          <Text style={[styles.statusSummaryText, { color: '#10B981' }]}>
                            {participantInfo.arrived}
                          </Text>
                        </View>
                      )}
                      {participantInfo.onTheWay > 0 && (
                        <View style={[styles.statusSummaryBadge, { backgroundColor: '#06B6D415' }]}>
                          <MaterialIcons name="directions-car" size={14} color="#06B6D4" />
                          <Text style={[styles.statusSummaryText, { color: '#06B6D4' }]}>
                            {participantInfo.onTheWay}
                          </Text>
                        </View>
                      )}
                      {participantInfo.invited > 0 && (
                        <View style={[styles.statusSummaryBadge, { backgroundColor: '#94A3B815' }]}>
                          <MaterialIcons name="schedule" size={14} color="#64748B" />
                          <Text style={[styles.statusSummaryText, { color: '#64748B' }]}>
                            {participantInfo.invited}
                          </Text>
                        </View>
                      )}
                      {(participantInfo.declined ?? 0) > 0 && (
                        <View style={[styles.statusSummaryBadge, { backgroundColor: '#EF444415' }]}>
                          <MaterialIcons name="cancel" size={14} color="#EF4444" />
                          <Text style={[styles.statusSummaryText, { color: '#EF4444' }]}>
                            {participantInfo.declined}
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* Stacked Avatars + See All */}
                    <View style={styles.avatarStackRow}>
                      <View style={styles.avatarStack}>
                        {displayedParticipants.map((participant, index) => {
                          const statusColor = PARTICIPANT_STATUS_COLORS[participant.status as keyof typeof PARTICIPANT_STATUS_COLORS] || '#94A3B8';
                          return (
                            <View
                              key={participant.id}
                              style={[
                                styles.stackedAvatar,
                                { backgroundColor: statusColor, zIndex: maxAvatars - index, marginLeft: index === 0 ? 0 : -10 },
                              ]}
                            >
                              <Text style={styles.stackedAvatarText}>{getInitials(participant.name)}</Text>
                            </View>
                          );
                        })}
                        {remainingCount > 0 && (
                          <View style={[styles.stackedAvatar, styles.stackedAvatarMore, { zIndex: 0, marginLeft: -10 }]}>
                            <Text style={styles.stackedAvatarMoreText}>+{remainingCount}</Text>
                          </View>
                        )}
                      </View>
                      <View style={styles.seeAllButton}>
                        <Text style={styles.seeAllText}>See all</Text>
                        <MaterialIcons name="chevron-right" size={16} color={COLORS.primary} />
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Action Buttons */}
                  <View style={styles.actionSection}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.gradientButton]}
                      onPress={() => handleStatusUpdate('ON_MY_WAY')}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={GRADIENTS.primary}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientButtonInner}
                      >
                        <MaterialIcons name="directions-car" size={18} color={COLORS.white} />
                        <Text style={[styles.actionButtonText, styles.actionButtonTextPrimary]}>
                          On My Way
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.gradientButton]}
                      onPress={() => handleStatusUpdate('RUNNING_LATE')}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={GRADIENTS.warning}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientButtonInner}
                      >
                        <MaterialIcons name="schedule" size={18} color={COLORS.white} />
                        <Text style={[styles.actionButtonText, styles.actionButtonTextPrimary]}>
                          Running Late
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        ) : (
          <View style={styles.noEventSection}>
            <View style={styles.noEventIcon}>
              <MaterialIcons name="event-available" size={36} color={COLORS.primary} />
            </View>
            <Text style={styles.noEventTitle}>No active events</Text>
            <Text style={styles.noEventText}>Create an event to start tracking arrivals</Text>
          </View>
        )}

        {/* Next Up Preview */}
        {nextEvent && (
          <TouchableOpacity
            style={styles.nextEventCard}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('EventDetail', { eventId: nextEvent.id })}
          >
            <View style={styles.nextEventIcon}>
              <MaterialIcons name="event" size={24} color={COLORS.primary} />
            </View>
            <View style={styles.nextEventInfo}>
              <Text style={styles.nextEventLabel}>Next Up</Text>
              <Text style={styles.nextEventName} numberOfLines={1}>{nextEvent.name}</Text>
              <Text style={styles.nextEventTime}>{formatNextEventTime(nextEvent.eventTime)}</Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color={theme.colors.textTertiary} />
          </TouchableOpacity>
        )}

        {/* Favorite Events */}
        {mockFavoriteEvents.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Favorite Events</Text>
              <TouchableOpacity style={styles.viewAllButton} onPress={() => navigation.navigate('FavoriteEvents')}>
                <Text style={styles.viewAllLink}>Manage</Text>
                <MaterialIcons name="chevron-right" size={16} color={COLORS.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScroll}
            >
              {mockFavoriteEvents.map((favoriteEvent) => (
                <TouchableOpacity
                  key={favoriteEvent.id}
                  style={styles.favoriteEventCard}
                  activeOpacity={0.7}
                  onPress={() => {
                    Alert.alert(
                      favoriteEvent.name,
                      `Create event with ${favoriteEvent.baseParticipants.length} participant${favoriteEvent.baseParticipants.length !== 1 ? 's' : ''}?`,
                      [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Create Event', onPress: () => Alert.alert('Coming Soon', 'Quick create from favorite event') },
                      ]
                    );
                  }}
                >
                  <View style={[styles.favoriteEventIcon, { backgroundColor: favoriteEvent.color }]}>
                    <MaterialIcons name={favoriteEvent.icon as keyof typeof MaterialIcons.glyphMap} size={24} color={COLORS.white} />
                  </View>
                  <Text style={styles.favoriteEventName} numberOfLines={1}>{favoriteEvent.name}</Text>
                  <Text style={styles.favoriteEventParticipants}>
                    {favoriteEvent.baseParticipants.length} participant{favoriteEvent.baseParticipants.length !== 1 ? 's' : ''}
                  </Text>
                  <Text style={styles.favoriteEventUsage}>Used {favoriteEvent.usageCount}x</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Recurring Events */}
        {mockRecurringEvents.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recurring Events</Text>
              <TouchableOpacity style={styles.viewAllButton} onPress={() => navigation.navigate('RecurringEvents')}>
                <Text style={styles.viewAllLink}>Manage</Text>
                <MaterialIcons name="chevron-right" size={16} color={COLORS.primary} />
              </TouchableOpacity>
            </View>

            {mockRecurringEvents.slice(0, 3).map((recurringEvent) => {
              const scheduleDays = recurringEvent.schedule.daysOfWeek
                .map(d => DAYS_OF_WEEK.find(day => day.key === d)?.short || d)
                .join(', ');
              const scheduleTime = recurringEvent.schedule.time;

              return (
                <TouchableOpacity
                  key={recurringEvent.id}
                  style={styles.recurringEventCard}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate('CreateRecurringEvent', { eventId: recurringEvent.id })}
                >
                  <View style={[styles.recurringEventIcon, { backgroundColor: recurringEvent.color }]}>
                    <MaterialIcons name={recurringEvent.icon as keyof typeof MaterialIcons.glyphMap} size={20} color={COLORS.white} />
                  </View>
                  <View style={styles.recurringEventInfo}>
                    <Text style={styles.recurringEventName}>{recurringEvent.name}</Text>
                    <Text style={styles.recurringEventSchedule}>
                      {scheduleDays} at {scheduleTime}
                    </Text>
                  </View>
                  <View style={styles.recurringEventStatus}>
                    {recurringEvent.isActive ? (
                      <View style={styles.activeBadge}>
                        <Text style={styles.activeBadgeText}>Active</Text>
                      </View>
                    ) : (
                      <View style={styles.pausedBadge}>
                        <Text style={styles.pausedBadgeText}>Paused</Text>
                      </View>
                    )}
                  </View>
                  <MaterialIcons name="chevron-right" size={20} color={theme.colors.iconLight} />
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button with gradient */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('CreateEvent')}
      >
        <LinearGradient
          colors={GRADIENTS.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabGradient}
        >
          <MaterialIcons name="add" size={28} color={COLORS.white} />
        </LinearGradient>
      </TouchableOpacity>

    </View>
  );
};
