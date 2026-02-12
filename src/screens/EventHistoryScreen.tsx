/**
 * Event History Screen
 * Shows user's past events with stats
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS } from '../constants';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface HistoryEvent {
  id: string;
  name: string;
  date: string;
  location: string;
  wasOnTime: boolean;
  arrivalTime: string;
  participantCount: number;
  role: 'host' | 'attendee';
}

const mockHistory: HistoryEvent[] = [
  {
    id: '1',
    name: 'Team Dinner',
    date: '2 days ago',
    location: "Joe's Restaurant",
    wasOnTime: true,
    arrivalTime: '2 min early',
    participantCount: 8,
    role: 'host',
  },
  {
    id: '2',
    name: 'Coffee Meetup',
    date: '5 days ago',
    location: 'Starbucks Downtown',
    wasOnTime: true,
    arrivalTime: 'On time',
    participantCount: 3,
    role: 'attendee',
  },
  {
    id: '3',
    name: 'Gym Session',
    date: '1 week ago',
    location: '24 Hour Fitness',
    wasOnTime: false,
    arrivalTime: '5 min late',
    participantCount: 4,
    role: 'attendee',
  },
  {
    id: '4',
    name: 'Movie Night',
    date: '1 week ago',
    location: 'AMC Theater',
    wasOnTime: true,
    arrivalTime: '3 min early',
    participantCount: 6,
    role: 'host',
  },
  {
    id: '5',
    name: 'Brunch',
    date: '2 weeks ago',
    location: 'Cafe Luna',
    wasOnTime: true,
    arrivalTime: 'On time',
    participantCount: 5,
    role: 'attendee',
  },
];

export default function EventHistoryScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'hosted' | 'attended'>('all');

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const filteredHistory =
    filter === 'all'
      ? mockHistory
      : mockHistory.filter(e => (filter === 'hosted' ? e.role === 'host' : e.role === 'attendee'));

  const stats = {
    total: mockHistory.length,
    hosted: mockHistory.filter(e => e.role === 'host').length,
    attended: mockHistory.filter(e => e.role === 'attendee').length,
    onTimeRate: Math.round((mockHistory.filter(e => e.wasOnTime).length / mockHistory.length) * 100),
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    statsSection: {
      paddingHorizontal: 4,
      paddingVertical: 16,
      marginBottom: 8,
    },
    statsRow: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 16,
    },
    statBox: {
      flex: 1,
      backgroundColor: theme.colors.badgeBackground,
      padding: 12,
      borderRadius: 12,
      alignItems: 'center',
    },
    statValue: {
      fontSize: 24,
      fontWeight: '700',
      color: COLORS.primary,
      marginBottom: 2,
    },
    statLabel: {
      fontSize: 11,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    filterRow: {
      flexDirection: 'row',
      gap: 8,
    },
    filterButton: {
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 20,
      backgroundColor: theme.colors.surfaceSecondary,
    },
    filterButtonActive: {
      backgroundColor: COLORS.primary,
    },
    filterText: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    filterTextActive: {
      color: COLORS.white,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingBottom: 100,
    },
    eventCard: {
      backgroundColor: theme.colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.3 : 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    eventHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    eventLeft: {
      flex: 1,
    },
    eventName: {
      fontSize: 17,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 4,
    },
    eventDate: {
      fontSize: 13,
      color: theme.colors.textSecondary,
    },
    roleBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      marginLeft: 8,
    },
    hostBadge: {
      backgroundColor: `${COLORS.primary}15`,
    },
    attendeeBadge: {
      backgroundColor: theme.colors.surfaceSecondary,
    },
    roleBadgeText: {
      fontSize: 11,
      fontWeight: '600',
    },
    hostBadgeText: {
      color: COLORS.primary,
    },
    attendeeBadgeText: {
      color: theme.colors.textSecondary,
    },
    eventDetails: {
      gap: 8,
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    detailText: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      flex: 1,
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 12,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderLight,
    },
    arrivalBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 12,
    },
    onTimeBadge: {
      backgroundColor: `${COLORS.success}15`,
    },
    lateBadge: {
      backgroundColor: `${COLORS.error}15`,
    },
    arrivalText: {
      fontSize: 13,
      fontWeight: '600',
    },
    onTimeText: {
      color: COLORS.success,
    },
    lateText: {
      color: COLORS.error,
    },
    participantCount: {
      fontSize: 13,
      color: theme.colors.textSecondary,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 80,
      paddingHorizontal: 40,
    },
    emptyIcon: {
      marginBottom: 16,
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
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Event History" showBackButton />

        {/* Stats Section */}
        <View style={styles.statsSection}>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.hosted}</Text>
              <Text style={styles.statLabel}>Hosted</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.attended}</Text>
              <Text style={styles.statLabel}>Attended</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: COLORS.success }]}>
                {stats.onTimeRate}%
              </Text>
              <Text style={styles.statLabel}>On Time</Text>
            </View>
          </View>

          {/* Filters */}
          <View style={styles.filterRow}>
            <TouchableOpacity
              style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
              onPress={() => setFilter('all')}
            >
              <Text
                style={[styles.filterText, filter === 'all' && styles.filterTextActive]}
              >
                All
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filter === 'hosted' && styles.filterButtonActive,
              ]}
              onPress={() => setFilter('hosted')}
            >
              <Text
                style={[styles.filterText, filter === 'hosted' && styles.filterTextActive]}
              >
                Hosted
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filter === 'attended' && styles.filterButtonActive,
              ]}
              onPress={() => setFilter('attended')}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === 'attended' && styles.filterTextActive,
                ]}
              >
                Attended
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Event List */}
        {filteredHistory.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons
              name="history"
              size={64}
              color={theme.colors.textTertiary}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyTitle}>No events found</Text>
            <Text style={styles.emptyText}>
              {filter === 'all'
                ? 'Your event history will appear here'
                : `You haven't ${filter === 'hosted' ? 'hosted' : 'attended'} any events yet`}
            </Text>
          </View>
        ) : (
          filteredHistory.map(event => (
            <TouchableOpacity
              key={event.id}
              style={styles.eventCard}
              onPress={() => navigation.navigate('EventDetail', { eventId: event.id })}
              activeOpacity={0.7}
            >
              <View style={styles.eventHeader}>
                <View style={styles.eventLeft}>
                  <Text style={styles.eventName}>{event.name}</Text>
                  <Text style={styles.eventDate}>{event.date}</Text>
                </View>
                <View
                  style={[
                    styles.roleBadge,
                    event.role === 'host' ? styles.hostBadge : styles.attendeeBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.roleBadgeText,
                      event.role === 'host'
                        ? styles.hostBadgeText
                        : styles.attendeeBadgeText,
                    ]}
                  >
                    {event.role === 'host' ? 'HOST' : 'GUEST'}
                  </Text>
                </View>
              </View>

              <View style={styles.eventDetails}>
                <View style={styles.detailRow}>
                  <MaterialIcons
                    name="place"
                    size={16}
                    color={theme.colors.textSecondary}
                  />
                  <Text style={styles.detailText}>{event.location}</Text>
                </View>
              </View>

              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.arrivalBadge,
                    event.wasOnTime ? styles.onTimeBadge : styles.lateBadge,
                  ]}
                >
                  <MaterialIcons
                    name={event.wasOnTime ? 'check-circle' : 'schedule'}
                    size={14}
                    color={event.wasOnTime ? COLORS.success : COLORS.error}
                  />
                  <Text
                    style={[
                      styles.arrivalText,
                      event.wasOnTime ? styles.onTimeText : styles.lateText,
                    ]}
                  >
                    {event.arrivalTime}
                  </Text>
                </View>
                <Text style={styles.participantCount}>
                  {event.participantCount} {event.participantCount === 1 ? 'person' : 'people'}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}
