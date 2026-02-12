/**
 * Participant Detail Screen
 * Shows detailed information about a participant including contact info,
 * ETA/status, shared event history, and actions like favorite/call/text
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  FlatList,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';
import { SIZES, COLORS, PARTICIPANT_STATUS } from '../constants';

type ParticipantDetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ParticipantDetail'>;
type ParticipantDetailScreenRouteProp = RouteProp<RootStackParamList, 'ParticipantDetail'>;

interface Props {
  navigation: ParticipantDetailScreenNavigationProp;
  route: ParticipantDetailScreenRouteProp;
}

interface SharedEvent {
  id: string;
  name: string;
  eventTime: string;
  location?: {
    name?: string;
    address?: string;
  };
  participantStatus: string;
  userWasHost: boolean;
}

// Mock shared events data
const mockSharedEvents: SharedEvent[] = [
  {
    id: '1',
    name: 'Team Lunch',
    eventTime: '2024-01-15T12:00:00Z',
    location: { name: 'Chipotle', address: '123 Main St' },
    participantStatus: 'ARRIVED',
    userWasHost: true,
  },
  {
    id: '2',
    name: 'Movie Night',
    eventTime: '2024-01-10T19:00:00Z',
    location: { name: 'AMC Theater' },
    participantStatus: 'ON_MY_WAY',
    userWasHost: false,
  },
  {
    id: '3',
    name: 'Birthday Party',
    eventTime: '2023-12-20T18:00:00Z',
    location: { address: '456 Oak Ave' },
    participantStatus: 'ARRIVED',
    userWasHost: false,
  },
];

export default function ParticipantDetailScreen({ navigation, route }: Props) {
  const { theme } = useTheme();
  const { participant, eventId } = route.params;
  const [isFavorited, setIsFavorited] = useState(false);
  const [sharedEvents, setSharedEvents] = useState<SharedEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  useEffect(() => {
    // Load shared events
    // In production: api.getSharedEvents(currentUserId, participant.userId)
    setTimeout(() => {
      setSharedEvents(mockSharedEvents);
      setLoadingEvents(false);
    }, 500);
  }, [participant.id]);

  const handleCall = () => {
    if (participant.phoneNumber) {
      Linking.openURL(`tel:${participant.phoneNumber}`);
    } else {
      Alert.alert('No Phone Number', 'This participant does not have a phone number on file.');
    }
  };

  const handleText = () => {
    if (participant.phoneNumber) {
      Linking.openURL(`sms:${participant.phoneNumber}`);
    } else {
      Alert.alert('No Phone Number', 'This participant does not have a phone number on file.');
    }
  };

  const handleToggleFavorite = async () => {
    try {
      // In production: call api.addUserFavorite or api.removeFavorite
      setIsFavorited(!isFavorited);
      Alert.alert(
        isFavorited ? 'Removed from Favorites' : 'Added to Favorites',
        isFavorited
          ? `${participant.name} has been removed from your favorites.`
          : `${participant.name} has been added to your favorites.`
      );
    } catch (error) {
      console.error('Error toggling favorite:', error);
      Alert.alert('Error', 'Failed to update favorites');
    }
  };

  const handleRemoveFromEvent = () => {
    Alert.alert(
      'Remove Participant',
      `Are you sure you want to remove ${participant.name} from this event?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            // In production: call api to remove participant
            navigation.goBack();
          },
        },
      ]
    );
  };

  const formatEventDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      paddingHorizontal: SIZES.lg,
      paddingBottom: 100,
    },
    profileSection: {
      alignItems: 'center',
      marginBottom: SIZES.xl,
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: COLORS.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: SIZES.md,
    },
    avatarText: {
      fontSize: SIZES.text2xl,
      fontWeight: '700',
      color: COLORS.white,
    },
    name: {
      fontSize: SIZES.text2xl,
      fontWeight: '700',
      color: theme.colors.text,
      marginBottom: SIZES.sm,
    },
    statusContainer: {
      marginBottom: SIZES.md,
    },
    quickActions: {
      flexDirection: 'row',
      gap: SIZES.md,
      marginBottom: SIZES.xl,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.backgroundTertiary,
      paddingVertical: SIZES.md,
      paddingHorizontal: SIZES.lg,
      borderRadius: SIZES.radiusMd,
      gap: SIZES.sm,
    },
    actionButtonPrimary: {
      backgroundColor: COLORS.primary,
    },
    actionButtonDanger: {
      backgroundColor: COLORS.error,
    },
    actionButtonText: {
      fontSize: SIZES.textBase,
      fontWeight: '600',
      color: theme.colors.text,
    },
    actionButtonTextLight: {
      color: COLORS.white,
    },
    sectionTitle: {
      fontSize: SIZES.textMd,
      fontWeight: '700',
      color: theme.colors.text,
      marginBottom: SIZES.md,
    },
    card: {
      marginBottom: SIZES.lg,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: SIZES.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    infoRowLast: {
      borderBottomWidth: 0,
    },
    infoIcon: {
      marginRight: SIZES.md,
    },
    infoLabel: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
      width: 80,
    },
    infoValue: {
      fontSize: SIZES.textBase,
      color: theme.colors.text,
      flex: 1,
    },
    etaSection: {
      marginBottom: SIZES.xl,
    },
    etaCard: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'center',
    },
    etaItem: {
      alignItems: 'center',
    },
    etaLabel: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
      marginBottom: SIZES.xs,
    },
    etaValue: {
      fontSize: SIZES.textLg,
      fontWeight: '700',
      color: theme.colors.text,
    },
    sharedEventsSection: {
      marginBottom: SIZES.xl,
    },
    eventItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: SIZES.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    eventItemLast: {
      borderBottomWidth: 0,
    },
    eventIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.colors.backgroundTertiary,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: SIZES.md,
    },
    eventInfo: {
      flex: 1,
    },
    eventName: {
      fontSize: SIZES.textBase,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: SIZES.xs,
    },
    eventMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SIZES.sm,
    },
    eventDate: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
    },
    hostBadge: {
      backgroundColor: COLORS.primary + '20',
      paddingHorizontal: SIZES.sm,
      paddingVertical: 2,
      borderRadius: SIZES.radiusSm,
    },
    hostBadgeText: {
      fontSize: SIZES.textXs,
      color: COLORS.primary,
      fontWeight: '600',
    },
    emptyEvents: {
      padding: SIZES.xl,
      alignItems: 'center',
    },
    emptyText: {
      fontSize: SIZES.textBase,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    favoriteButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: SIZES.sm,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={participant.name} showBackButton />
        {/* Profile Header */}
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(participant.name)}</Text>
          </View>
          <Text style={styles.name}>{participant.name}</Text>
          <View style={styles.statusContainer}>
            <StatusBadge status={participant.status as keyof typeof PARTICIPANT_STATUS} />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
            <MaterialIcons name="phone" size={SIZES.iconMd} color={theme.colors.icon} />
            <Text style={styles.actionButtonText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleText}>
            <MaterialIcons name="message" size={SIZES.iconMd} color={theme.colors.icon} />
            <Text style={styles.actionButtonText}>Text</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, isFavorited && styles.actionButtonPrimary]}
            onPress={handleToggleFavorite}
          >
            <MaterialIcons
              name={isFavorited ? 'star' : 'star-outline'}
              size={SIZES.iconMd}
              color={isFavorited ? COLORS.white : theme.colors.icon}
            />
            <Text style={[styles.actionButtonText, isFavorited && styles.actionButtonTextLight]}>
              {isFavorited ? 'Favorited' : 'Favorite'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ETA Section */}
        {participant.eta && (
          <View style={styles.etaSection}>
            <Text style={styles.sectionTitle}>Current Status</Text>
            <Card style={styles.card}>
              <View style={styles.etaCard}>
                <View style={styles.etaItem}>
                  <Text style={styles.etaLabel}>ETA</Text>
                  <Text style={styles.etaValue}>{participant.eta}</Text>
                </View>
              </View>
            </Card>
          </View>
        )}

        {/* Contact Information */}
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <Card style={styles.card}>
          {participant.phoneNumber && (
            <View style={styles.infoRow}>
              <MaterialIcons
                name="phone"
                size={SIZES.iconMd}
                color={theme.colors.icon}
                style={styles.infoIcon}
              />
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{participant.phoneNumber}</Text>
            </View>
          )}
          {participant.email && (
            <View style={[styles.infoRow, !participant.phoneNumber && styles.infoRowLast]}>
              <MaterialIcons
                name="email"
                size={SIZES.iconMd}
                color={theme.colors.icon}
                style={styles.infoIcon}
              />
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{participant.email}</Text>
            </View>
          )}
          {!participant.phoneNumber && !participant.email && (
            <Text style={styles.emptyText}>No contact information available</Text>
          )}
        </Card>

        {/* Shared Event History */}
        <Text style={styles.sectionTitle}>Shared Events</Text>
        <Card style={styles.card}>
          {loadingEvents ? (
            <View style={styles.emptyEvents}>
              <Text style={styles.emptyText}>Loading shared events...</Text>
            </View>
          ) : sharedEvents.length === 0 ? (
            <View style={styles.emptyEvents}>
              <MaterialIcons name="event" size={48} color={theme.colors.iconLight} />
              <Text style={styles.emptyText}>No shared events yet</Text>
            </View>
          ) : (
            sharedEvents.map((event, index) => (
              <TouchableOpacity
                key={event.id}
                style={[
                  styles.eventItem,
                  index === sharedEvents.length - 1 && styles.eventItemLast,
                ]}
                onPress={() => navigation.navigate('EventDetail', { eventId: event.id })}
              >
                <View style={styles.eventIcon}>
                  <MaterialIcons name="event" size={SIZES.iconMd} color={theme.colors.icon} />
                </View>
                <View style={styles.eventInfo}>
                  <Text style={styles.eventName}>{event.name}</Text>
                  <View style={styles.eventMeta}>
                    <Text style={styles.eventDate}>{formatEventDate(event.eventTime)}</Text>
                    {event.userWasHost && (
                      <View style={styles.hostBadge}>
                        <Text style={styles.hostBadgeText}>You hosted</Text>
                      </View>
                    )}
                  </View>
                </View>
                <StatusBadge
                  status={event.participantStatus as keyof typeof PARTICIPANT_STATUS}
                  size="sm"
                />
              </TouchableOpacity>
            ))
          )}
        </Card>

        {/* Remove from Event Button */}
        <TouchableOpacity
          style={[styles.actionButton, styles.actionButtonDanger, { marginBottom: SIZES.xxxl }]}
          onPress={handleRemoveFromEvent}
        >
          <MaterialIcons name="person-remove" size={SIZES.iconMd} color={COLORS.white} />
          <Text style={[styles.actionButtonText, styles.actionButtonTextLight]}>
            Remove from Event
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
