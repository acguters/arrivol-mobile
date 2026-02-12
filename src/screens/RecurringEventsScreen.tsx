/**
 * Recurring Events Screen
 * Management page to list, toggle, and delete recurring events
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, SIZES } from '../constants';
import { mockRecurringEvents, RecurringEvent, DAYS_OF_WEEK } from '../data/mockData';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function RecurringEventsScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [events, setEvents] = useState<RecurringEvent[]>(mockRecurringEvents);

  const handleToggleActive = (id: string) => {
    setEvents(prev =>
      prev.map(e => (e.id === id ? { ...e, isActive: !e.isActive } : e))
    );
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Delete Recurring Event',
      `Are you sure you want to delete "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => setEvents(prev => prev.filter(e => e.id !== id)),
        },
      ]
    );
  };

  const formatSchedule = (event: RecurringEvent) => {
    const days = event.schedule.daysOfWeek
      .map(d => DAYS_OF_WEEK.find(day => day.key === d)?.short || d)
      .join(', ');
    return `${days} at ${event.schedule.time}`;
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      paddingHorizontal: SIZES.lg,
      paddingBottom: 40,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 60,
    },
    emptyIcon: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: theme.colors.badgeBackground,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    emptyTitle: {
      fontSize: SIZES.textLg,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 6,
    },
    emptyText: {
      fontSize: SIZES.textBase,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      paddingHorizontal: 40,
    },
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: SIZES.radiusLg,
      padding: SIZES.lg,
      marginBottom: SIZES.md,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: SIZES.md,
    },
    cardIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: SIZES.md,
    },
    cardInfo: {
      flex: 1,
    },
    cardName: {
      fontSize: SIZES.textMd,
      fontWeight: '700',
      color: theme.colors.text,
      marginBottom: 2,
    },
    cardSchedule: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
    },
    cardMeta: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: SIZES.sm,
      marginBottom: SIZES.md,
    },
    metaBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.backgroundTertiary,
      paddingHorizontal: SIZES.sm,
      paddingVertical: 4,
      borderRadius: SIZES.radiusSm,
      gap: 4,
    },
    metaText: {
      fontSize: SIZES.textXs,
      color: theme.colors.textSecondary,
      fontWeight: '500',
    },
    dayRow: {
      flexDirection: 'row',
      gap: 6,
      marginBottom: SIZES.md,
    },
    dayChip: {
      width: 36,
      height: 36,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
    },
    dayChipActive: {
      backgroundColor: COLORS.primary,
      borderColor: COLORS.primary,
    },
    dayChipText: {
      fontSize: SIZES.textXs,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    dayChipTextActive: {
      color: COLORS.white,
    },
    toggleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: SIZES.sm,
      marginBottom: SIZES.sm,
    },
    toggleLabel: {
      fontSize: SIZES.textBase,
      fontWeight: '500',
      color: theme.colors.text,
    },
    toggleSublabel: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
    },
    cardActions: {
      flexDirection: 'row',
      gap: SIZES.sm,
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderLight,
      paddingTop: SIZES.md,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: SIZES.sm,
      borderRadius: SIZES.radiusMd,
      gap: 6,
    },
    editButton: {
      backgroundColor: COLORS.primary + '15',
    },
    deleteButton: {
      backgroundColor: COLORS.error + '15',
    },
    actionText: {
      fontSize: SIZES.textSm,
      fontWeight: '600',
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Recurring Events"
          showBackButton
          actionButton={{
            icon: 'add',
            onPress: () => navigation.navigate('CreateRecurringEvent'),
          }}
        />
        {events.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <MaterialIcons name="repeat" size={36} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>No Recurring Events</Text>
            <Text style={styles.emptyText}>
              Set up events that repeat weekly on specific days
            </Text>
          </View>
        ) : (
          events.map((event) => (
            <View key={event.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={[styles.cardIcon, { backgroundColor: event.color }]}>
                  <MaterialIcons
                    name={event.icon as keyof typeof MaterialIcons.glyphMap}
                    size={24}
                    color={COLORS.white}
                  />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardName}>{event.name}</Text>
                  <Text style={styles.cardSchedule}>{formatSchedule(event)}</Text>
                </View>
              </View>

              {/* Day-of-week visualization */}
              <View style={styles.dayRow}>
                {DAYS_OF_WEEK.map((day) => {
                  const isActive = event.schedule.daysOfWeek.includes(day.key);
                  return (
                    <View
                      key={day.key}
                      style={[styles.dayChip, isActive && styles.dayChipActive]}
                    >
                      <Text
                        style={[styles.dayChipText, isActive && styles.dayChipTextActive]}
                      >
                        {day.short}
                      </Text>
                    </View>
                  );
                })}
              </View>

              <View style={styles.cardMeta}>
                <View style={styles.metaBadge}>
                  <MaterialIcons name="people" size={12} color={theme.colors.textSecondary} />
                  <Text style={styles.metaText}>
                    {event.baseParticipants.length} participant{event.baseParticipants.length !== 1 ? 's' : ''}
                  </Text>
                </View>
                <View style={styles.metaBadge}>
                  <MaterialIcons name="notifications" size={12} color={theme.colors.textSecondary} />
                  <Text style={styles.metaText}>{event.reminderMinutesBefore}min reminder</Text>
                </View>
                {event.location?.name && (
                  <View style={styles.metaBadge}>
                    <MaterialIcons name="place" size={12} color={theme.colors.textSecondary} />
                    <Text style={styles.metaText}>{event.location.name}</Text>
                  </View>
                )}
              </View>

              {/* Active toggle */}
              <View style={styles.toggleRow}>
                <View>
                  <Text style={styles.toggleLabel}>Active</Text>
                  <Text style={styles.toggleSublabel}>
                    {event.isActive ? 'Events will be created automatically' : 'Paused'}
                  </Text>
                </View>
                <Switch
                  value={event.isActive}
                  onValueChange={() => handleToggleActive(event.id)}
                  trackColor={{ false: theme.colors.border, true: COLORS.primary + '60' }}
                  thumbColor={event.isActive ? COLORS.primary : theme.colors.textSecondary}
                />
              </View>

              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => navigation.navigate('CreateRecurringEvent', { eventId: event.id })}
                >
                  <MaterialIcons name="edit" size={16} color={COLORS.primary} />
                  <Text style={[styles.actionText, { color: COLORS.primary }]}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => handleDelete(event.id, event.name)}
                >
                  <MaterialIcons name="delete-outline" size={16} color={COLORS.error} />
                  <Text style={[styles.actionText, { color: COLORS.error }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
