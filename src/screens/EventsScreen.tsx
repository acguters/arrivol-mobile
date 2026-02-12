/**
 * Events Screen
 * Displays all events with tabs for upcoming and past events
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ScreenHeader } from '../components/ScreenHeader';
import { SIZES, COLORS } from '../constants';

// Gradient presets for cards
const GRADIENTS = {
  primary: ['#3B82F6', '#2563EB'] as const,
  success: ['#34D399', '#10B981'] as const,
  warning: ['#FBBF24', '#F59E0B'] as const,
};
import {
  mockUpcomingEvents,
  mockRecentEvents,
  MockEvent,
  MockRecentEvent,
} from '../data/mockData';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type TabType = 'upcoming' | 'past';

export default function EventsScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [activeTab, setActiveTab] = useState<TabType>('upcoming');
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Animation refs
  const skeletonAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Skeleton shimmer animation
    const skeleton = Animated.loop(
      Animated.timing(skeletonAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      })
    );
    skeleton.start();

    // Simulate initial load
    const timer = setTimeout(() => setIsLoading(false), 1200);

    return () => {
      skeleton.stop();
      clearTimeout(timer);
    };
  }, []);

  // Animate tab indicator
  useEffect(() => {
    Animated.timing(tabIndicatorAnim, {
      toValue: activeTab === 'upcoming' ? 0 : 1,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [activeTab]);

  const onRefresh = async () => {
    setRefreshing(true);
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
    setIsLoading(false);
  };

  // Background color
  const bgColor = theme.colors.background;

  const formatEventTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return `Today at ${date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
    } else if (diffDays === 1) {
      return `Tomorrow at ${date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
    } else if (diffDays < 7) {
      return date.toLocaleDateString([], { weekday: 'long', hour: 'numeric', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  };

  const formatPastEventTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const renderUpcomingEvent = (event: MockEvent) => (
    <TouchableOpacity
      key={event.id}
      style={styles.eventCard}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('EventDetail', { eventId: event.id })}
    >
      {/* Gradient accent bar */}
      <LinearGradient
        colors={event.status === 'ACTIVE' ? GRADIENTS.success : GRADIENTS.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.cardAccent}
      />
      <View style={styles.cardContent}>
        <View style={styles.eventCardHeader}>
          <View style={styles.eventInfo}>
            <Text style={[styles.eventName, { color: theme.colors.text }]} numberOfLines={1}>
              {event.name}
            </Text>
            <View style={styles.eventMeta}>
              <View style={styles.metaIconContainer}>
                <MaterialIcons name="schedule" size={14} color={COLORS.primary} />
              </View>
              <Text style={[styles.eventMetaText, { color: theme.colors.textSecondary }]}>
                {formatEventTime(event.eventTime)}
              </Text>
            </View>
            {event.location.name && (
              <View style={styles.eventMeta}>
                <View style={styles.metaIconContainer}>
                  <MaterialIcons name="place" size={14} color={COLORS.primary} />
                </View>
                <Text style={[styles.eventMetaText, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                  {event.location.name}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.eventRight}>
            {event.isCreator && (
              <View style={styles.hostBadge}>
                <MaterialIcons name="star" size={12} color="#D97706" />
                <Text style={styles.hostBadgeText}>Host</Text>
              </View>
            )}
            <View style={styles.participantCount}>
              <MaterialIcons name="people" size={12} color={COLORS.primary} />
              <Text style={styles.participantCountText}>
                {event.participantCount}/{event.totalInvited}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.eventCardFooter}>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: event.status === 'ACTIVE'
                  ? theme.colors.successBackground
                  : theme.colors.badgeBackground,
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: event.status === 'ACTIVE' ? COLORS.success : COLORS.primary,
                },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                {
                  color: event.status === 'ACTIVE' ? COLORS.success : COLORS.primary,
                },
              ]}
            >
              {event.status === 'ACTIVE' ? 'Active' : 'Upcoming'}
            </Text>
          </View>
          <MaterialIcons name="chevron-right" size={20} color={theme.colors.textTertiary} />
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderPastEvent = (event: MockRecentEvent) => (
    <TouchableOpacity
      key={event.id}
      style={styles.eventCard}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('EventDetail', { eventId: event.id })}
    >
      {/* Subtle gray accent for past events */}
      <View style={[styles.cardAccent, { backgroundColor: theme.colors.borderLight }]} />
      <View style={styles.cardContent}>
        <View style={styles.eventCardHeader}>
          <View style={styles.eventInfo}>
            <Text style={[styles.eventName, { color: theme.colors.text }]} numberOfLines={1}>
              {event.name}
            </Text>
            <View style={styles.eventMeta}>
              <View style={styles.metaIconContainer}>
                <MaterialIcons name="schedule" size={14} color={COLORS.primary} />
              </View>
              <Text style={[styles.eventMetaText, { color: theme.colors.textSecondary }]}>
                {formatPastEventTime(event.eventTime)}
              </Text>
            </View>
            {event.location.name && (
              <View style={styles.eventMeta}>
                <View style={styles.metaIconContainer}>
                  <MaterialIcons name="place" size={14} color={COLORS.primary} />
                </View>
                <Text style={[styles.eventMetaText, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                  {event.location.name}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.eventRight}>
            {event.isCreator && (
              <View style={styles.hostBadge}>
                <MaterialIcons name="star" size={12} color="#D97706" />
                <Text style={styles.hostBadgeText}>Host</Text>
              </View>
            )}
          </View>
        </View>
        <View style={styles.eventCardFooter}>
          <View style={styles.onTimeInfo}>
            {event.allOnTime ? (
              <>
                <MaterialIcons name="check-circle" size={16} color={COLORS.success} />
                <Text style={[styles.onTimeText, { color: COLORS.success }]}>All on time</Text>
              </>
            ) : (
              <>
                <MaterialIcons name="people" size={16} color={theme.colors.textTertiary} />
                <Text style={[styles.onTimeText, { color: theme.colors.textSecondary }]}>
                  {event.arrivedOnTime}/{event.participantCount} on time
                </Text>
              </>
            )}
          </View>
          <MaterialIcons name="chevron-right" size={20} color={theme.colors.textTertiary} />
        </View>
      </View>
    </TouchableOpacity>
  );

  // Skeleton card renderer
  const renderSkeletonCard = (index: number) => (
    <View key={index} style={styles.skeletonCard}>
      <View style={styles.skeletonAccent} />
      <View style={styles.skeletonContent}>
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
        <View style={[styles.skeletonLine, styles.skeletonMeta]} />
        <View style={[styles.skeletonLine, styles.skeletonMetaShort]} />
        <View style={styles.skeletonFooter}>
          <View style={[styles.skeletonLine, styles.skeletonBadge]} />
        </View>
      </View>
    </View>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    tabContainer: {
      flexDirection: 'row',
      backgroundColor: theme.colors.surfaceSecondary,
      borderRadius: 14,
      padding: 4,
    },
    tab: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 10,
      alignItems: 'center',
    },
    tabActive: {
      backgroundColor: theme.colors.card,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    tabText: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    tabTextActive: {
      color: COLORS.primary,
    },
    scrollContent: {
      padding: SIZES.lg,
      paddingBottom: 100,
    },
    // Enhanced event cards
    eventCard: {
      backgroundColor: theme.colors.card,
      borderRadius: 20,
      marginBottom: 14,
      overflow: 'hidden',
      // Enhanced shadows
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: isDark ? 0.35 : 0.12,
      shadowRadius: 16,
      elevation: 8,
      borderWidth: isDark ? 1 : 0,
      borderColor: 'rgba(255,255,255,0.06)',
    },
    cardAccent: {
      height: 4,
    },
    cardContent: {
      padding: 16,
    },
    eventCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    eventInfo: {
      flex: 1,
      marginRight: 12,
    },
    eventName: {
      fontSize: 17,
      fontWeight: '600',
      marginBottom: 10,
      letterSpacing: -0.2,
    },
    eventMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 6,
    },
    metaIconContainer: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: theme.colors.badgeBackground,
      justifyContent: 'center',
      alignItems: 'center',
    },
    eventMetaText: {
      fontSize: 13,
      flex: 1,
      fontWeight: '500',
    },
    eventRight: {
      alignItems: 'flex-end',
      gap: 8,
    },
    hostBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.warningBackground,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 12,
      gap: 4,
    },
    hostBadgeText: {
      fontSize: 11,
      fontWeight: '600',
      color: '#D97706',
    },
    participantCount: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: theme.colors.surfaceSecondary,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    participantCountText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    eventCardFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 14,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderLight,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 10,
      gap: 6,
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    statusText: {
      fontSize: 12,
      fontWeight: '600',
    },
    onTimeInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    onTimeText: {
      fontSize: 13,
      fontWeight: '500',
    },
    // Empty state
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 60,
      backgroundColor: theme.colors.card,
      borderRadius: 24,
      marginTop: 8,
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.3 : 0.1,
      shadowRadius: 12,
      elevation: 6,
    },
    emptyIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: theme.colors.badgeBackground,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 8,
    },
    emptyText: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      paddingHorizontal: 40,
    },
    createButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderRadius: 14,
      marginTop: 24,
    },
    createButtonGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      paddingHorizontal: 28,
      gap: 8,
    },
    createButtonText: {
      fontSize: 15,
      fontWeight: '600',
      color: COLORS.white,
    },
    // Skeleton styles
    skeletonCard: {
      backgroundColor: theme.colors.card,
      borderRadius: 20,
      marginBottom: 14,
      overflow: 'hidden',
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.2 : 0.08,
      shadowRadius: 12,
      elevation: 4,
    },
    skeletonAccent: {
      height: 4,
      backgroundColor: theme.colors.border,
    },
    skeletonContent: {
      padding: 16,
    },
    skeletonLine: {
      backgroundColor: theme.colors.border,
      borderRadius: 8,
      overflow: 'hidden',
    },
    skeletonTitle: {
      height: 20,
      width: '65%',
      marginBottom: 14,
    },
    skeletonMeta: {
      height: 14,
      width: '45%',
      marginBottom: 8,
    },
    skeletonMetaShort: {
      height: 14,
      width: '35%',
      marginBottom: 14,
    },
    skeletonFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderLight,
    },
    skeletonBadge: {
      height: 28,
      width: 80,
      borderRadius: 10,
    },
    skeletonShimmer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },
  });

  return (
    <View style={styles.container}>
      <ScreenHeader title="Events">
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'upcoming' && styles.tabActive]}
            onPress={() => setActiveTab('upcoming')}
          >
            <Text style={[styles.tabText, activeTab === 'upcoming' && styles.tabTextActive]}>
              Upcoming
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'past' && styles.tabActive]}
            onPress={() => setActiveTab('past')}
          >
            <Text style={[styles.tabText, activeTab === 'past' && styles.tabTextActive]}>
              Past
            </Text>
          </TouchableOpacity>
        </View>
      </ScreenHeader>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          // Skeleton loading
          <>
            {[1, 2, 3].map(renderSkeletonCard)}
          </>
        ) : activeTab === 'upcoming' ? (
          mockUpcomingEvents.length > 0 ? (
            mockUpcomingEvents.map(renderUpcomingEvent)
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <MaterialIcons name="event-busy" size={36} color={COLORS.primary} />
              </View>
              <Text style={styles.emptyTitle}>No upcoming events</Text>
              <Text style={styles.emptyText}>
                Create an event to get started or wait for an invitation
              </Text>
              <TouchableOpacity
                style={styles.createButton}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('CreateEvent')}
              >
                <LinearGradient
                  colors={GRADIENTS.primary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.createButtonGradient}
                >
                  <MaterialIcons name="add" size={20} color={COLORS.white} />
                  <Text style={styles.createButtonText}>Create Event</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )
        ) : mockRecentEvents.length > 0 ? (
          mockRecentEvents.map(renderPastEvent)
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <MaterialIcons name="history" size={36} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>No past events</Text>
            <Text style={styles.emptyText}>
              Your completed events will appear here
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
