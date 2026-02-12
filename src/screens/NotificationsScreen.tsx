/**
 * Notifications Screen
 * Shows all user notifications with filtering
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

type NotificationType = 'event_invite' | 'status_update' | 'arrival' | 'reminder' | 'system';

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  eventId?: string;
  actionable?: boolean;
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'arrival',
    title: 'Sarah Johnson arrived',
    message: 'Sarah has arrived at Team Dinner',
    timestamp: '2 min ago',
    isRead: false,
    eventId: 'event1',
  },
  {
    id: '2',
    type: 'status_update',
    title: 'Mike Chen is on the way',
    message: 'ETA: 5 minutes',
    timestamp: '5 min ago',
    isRead: false,
    eventId: 'event1',
  },
  {
    id: '3',
    type: 'event_invite',
    title: 'New event invitation',
    message: 'John invited you to "Movie Night"',
    timestamp: '1 hour ago',
    isRead: false,
    eventId: 'event2',
    actionable: true,
  },
  {
    id: '4',
    type: 'reminder',
    title: 'Event starting soon',
    message: 'Team Dinner starts in 15 minutes',
    timestamp: '2 hours ago',
    isRead: true,
    eventId: 'event1',
  },
  {
    id: '5',
    type: 'system',
    title: 'Welcome to Arriv!',
    message: 'Track arrivals and never wait alone again',
    timestamp: '1 day ago',
    isRead: true,
  },
];

export default function NotificationsScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [notifications, setNotifications] = useState(mockNotifications);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notif => (notif.id === id ? { ...notif, isRead: true } : notif))
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, isRead: true })));
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'event_invite':
        return { name: 'event', color: COLORS.primary };
      case 'status_update':
        return { name: 'directions-car', color: COLORS.primary };
      case 'arrival':
        return { name: 'check-circle', color: COLORS.success };
      case 'reminder':
        return { name: 'schedule', color: COLORS.warning };
      case 'system':
        return { name: 'info', color: '#64748B' };
    }
  };

  const filteredNotifications =
    filter === 'all'
      ? notifications
      : notifications.filter(n => !n.isRead);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      paddingBottom: 100,
    },
    markAllButton: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: `${COLORS.primary}12`,
    },
    markAllText: {
      fontSize: 13,
      fontWeight: '600',
      color: COLORS.primary,
    },
    filterSection: {
      paddingHorizontal: 20,
      paddingVertical: 12,
      marginBottom: 12,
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
    notificationItem: {
      flexDirection: 'row',
      padding: 16,
      backgroundColor: theme.colors.card,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    notificationItemUnread: {
      backgroundColor: theme.colors.primaryFaded,
    },
    iconContainer: {
      width: 44,
      height: 44,
      borderRadius: 22,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    notificationContent: {
      flex: 1,
    },
    notificationHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    notificationTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.colors.text,
      flex: 1,
    },
    notificationTime: {
      fontSize: 12,
      color: theme.colors.textTertiary,
      marginLeft: 8,
    },
    notificationMessage: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginBottom: 8,
    },
    actionButtons: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 8,
    },
    actionButton: {
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 8,
      borderWidth: 1,
    },
    acceptButton: {
      backgroundColor: COLORS.primary,
      borderColor: COLORS.primary,
    },
    declineButton: {
      backgroundColor: 'transparent',
      borderColor: theme.colors.border,
    },
    actionButtonText: {
      fontSize: 13,
      fontWeight: '600',
    },
    acceptButtonText: {
      color: COLORS.white,
    },
    declineButtonText: {
      color: theme.colors.textSecondary,
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: COLORS.primary,
      marginLeft: 8,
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
        <ScreenHeader
          title="Notifications"
          showBackButton
          rightActions={
            unreadCount > 0 ? (
              <TouchableOpacity style={styles.markAllButton} onPress={markAllAsRead}>
                <Text style={styles.markAllText}>Mark all read</Text>
              </TouchableOpacity>
            ) : undefined
          }
        />

        {/* Filters */}
        <View style={styles.filterSection}>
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
                filter === 'unread' && styles.filterButtonActive,
              ]}
              onPress={() => setFilter('unread')}
            >
              <Text
                style={[styles.filterText, filter === 'unread' && styles.filterTextActive]}
              >
                Unread ({unreadCount})
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Notifications List */}
        {filteredNotifications.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons
              name="notifications-none"
              size={64}
              color={theme.colors.textTertiary}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyTitle}>No notifications</Text>
            <Text style={styles.emptyText}>
              {filter === 'unread'
                ? "You're all caught up!"
                : "You'll see notifications here"}
            </Text>
          </View>
        ) : (
          filteredNotifications.map(notif => {
            const icon = getNotificationIcon(notif.type);
            return (
              <TouchableOpacity
                key={notif.id}
                style={[
                  styles.notificationItem,
                  !notif.isRead && styles.notificationItemUnread,
                ]}
                onPress={() => {
                  markAsRead(notif.id);
                  if (notif.eventId) {
                    navigation.navigate('EventDetail', { eventId: notif.eventId });
                  }
                }}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: `${icon.color}15` },
                  ]}
                >
                  <MaterialIcons
                    name={icon.name as keyof typeof MaterialIcons.glyphMap}
                    size={22}
                    color={icon.color}
                  />
                </View>

                <View style={styles.notificationContent}>
                  <View style={styles.notificationHeader}>
                    <Text style={styles.notificationTitle} numberOfLines={1}>
                      {notif.title}
                    </Text>
                    {!notif.isRead && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.notificationMessage}>{notif.message}</Text>
                  <Text style={styles.notificationTime}>{notif.timestamp}</Text>

                  {/* Action buttons for invites */}
                  {notif.actionable && !notif.isRead && (
                    <View style={styles.actionButtons}>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.acceptButton]}
                        onPress={() => markAsRead(notif.id)}
                      >
                        <Text
                          style={[styles.actionButtonText, styles.acceptButtonText]}
                        >
                          Accept
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.declineButton]}
                        onPress={() => markAsRead(notif.id)}
                      >
                        <Text
                          style={[styles.actionButtonText, styles.declineButtonText]}
                        >
                          Decline
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}
