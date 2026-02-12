/**
 * Current Event Card Component
 * Displays the active/current event prominently with quick actions
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { SIZES, COLORS, PARTICIPANT_STATUS_COLORS } from '../constants';

interface Participant {
  id: string;
  name: string;
  status: string;
}

interface CurrentEvent {
  id: string;
  name: string;
  eventTime: string;
  location: {
    name?: string;
    address?: string;
  };
  participants: Participant[];
  totalInvited: number;
  userStatus: string;
  isCreator: boolean;
}

interface CurrentEventCardProps {
  event: CurrentEvent;
  onPress: () => void;
  onStatusUpdate: (status: 'ON_MY_WAY' | 'ARRIVED') => void;
}

export const CurrentEventCard: React.FC<CurrentEventCardProps> = ({
  event,
  onPress,
  onStatusUpdate,
}) => {
  const { theme } = useTheme();

  const getTimeInfo = () => {
    const now = new Date();
    const eventTime = new Date(event.eventTime);
    const diffMs = eventTime.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < -60) {
      const hoursAgo = Math.floor(Math.abs(diffMins) / 60);
      return { label: 'Started', value: `${hoursAgo}h ago`, isLive: true };
    } else if (diffMins < 0) {
      return { label: 'Started', value: `${Math.abs(diffMins)} min ago`, isLive: true };
    } else if (diffMins <= 30) {
      return { label: 'Starts in', value: `${diffMins} min`, isLive: false };
    } else if (diffMins <= 60) {
      return { label: 'Starts in', value: `${diffMins} min`, isLive: false };
    }
    return null;
  };

  const getParticipantSummary = () => {
    const onTheWay = event.participants.filter(p => p.status === 'ON_MY_WAY').length;
    const arrived = event.participants.filter(p => p.status === 'ARRIVED').length;
    const total = event.totalInvited;

    const parts = [];
    if (onTheWay > 0) parts.push(`${onTheWay} on their way`);
    if (arrived > 0) parts.push(`${arrived} arrived`);

    return {
      summary: parts.length > 0 ? parts.join(' · ') : 'Waiting for responses',
      onTheWay,
      arrived,
      total,
    };
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const timeInfo = getTimeInfo();
  const participantInfo = getParticipantSummary();

  // Only show if event is current (within 1 hour before or after start)
  if (!timeInfo) return null;

  // Accent color based on status - amber for live, primary blue for starting soon
  const accentColor = timeInfo.isLive ? COLORS.warning : COLORS.primary;

  const styles = StyleSheet.create({
    container: {
      marginHorizontal: 20,
      marginTop: 20,
      backgroundColor: theme.card,
      borderRadius: SIZES.radiusLg,
      borderWidth: 1,
      borderColor: theme.border,
      overflow: 'hidden',
      // Subtle shadow
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    accentStripe: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: 4,
      backgroundColor: accentColor,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: SIZES.lg,
      paddingLeft: SIZES.lg + 4, // Account for accent stripe
      paddingTop: SIZES.md,
      gap: SIZES.sm,
    },
    liveIndicator: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: timeInfo.isLive ? `${COLORS.warning}15` : `${COLORS.primary}15`,
      paddingHorizontal: SIZES.sm,
      paddingVertical: SIZES.xs,
      borderRadius: SIZES.radiusFull,
      gap: SIZES.xs,
    },
    liveDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: accentColor,
    },
    liveText: {
      color: accentColor,
      fontSize: SIZES.textXs,
      fontWeight: '700',
      textTransform: 'uppercase',
    },
    hostBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surfaceHover,
      paddingHorizontal: SIZES.sm,
      paddingVertical: SIZES.xs,
      borderRadius: SIZES.radiusFull,
      gap: SIZES.xs,
    },
    hostText: {
      color: theme.textSecondary,
      fontSize: SIZES.textXs,
      fontWeight: '600',
    },
    content: {
      padding: SIZES.lg,
      paddingLeft: SIZES.lg + 4, // Account for accent stripe
    },
    eventName: {
      fontSize: SIZES.textLg,
      fontWeight: '700',
      color: theme.text,
      marginBottom: SIZES.sm,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: SIZES.xs,
      gap: SIZES.xs,
    },
    infoText: {
      fontSize: SIZES.textSm,
      color: theme.textSecondary,
    },
    participantSection: {
      marginTop: SIZES.md,
      paddingTop: SIZES.md,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    avatarRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: SIZES.sm,
    },
    avatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: -8,
      borderWidth: 2,
      borderColor: theme.card,
    },
    avatarText: {
      fontSize: SIZES.textXs,
      fontWeight: '700',
      color: COLORS.white,
    },
    moreAvatar: {
      backgroundColor: theme.surfaceHover,
    },
    moreAvatarText: {
      color: theme.textSecondary,
    },
    participantSummary: {
      fontSize: SIZES.textSm,
      color: theme.textSecondary,
    },
    actions: {
      flexDirection: 'row',
      gap: SIZES.sm,
      padding: SIZES.lg,
      paddingLeft: SIZES.lg + 4, // Account for accent stripe
      paddingTop: 0,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceHover,
      paddingVertical: SIZES.md,
      borderRadius: SIZES.radiusMd,
      gap: SIZES.sm,
      borderWidth: 1,
      borderColor: theme.border,
    },
    actionButtonPrimary: {
      backgroundColor: accentColor,
      borderColor: accentColor,
    },
    actionButtonText: {
      fontSize: SIZES.textSm,
      fontWeight: '600',
      color: theme.text,
    },
    actionButtonTextPrimary: {
      color: COLORS.white,
    },
    viewDetails: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: SIZES.md,
      paddingLeft: 4, // Account for accent stripe
      borderTopWidth: 1,
      borderTopColor: theme.border,
      gap: SIZES.xs,
    },
    viewDetailsText: {
      fontSize: SIZES.textSm,
      color: theme.textSecondary,
      fontWeight: '500',
    },
  });

  const displayedParticipants = event.participants.slice(0, 4);
  const remainingCount = event.participants.length - 4;

  return (
    <View style={styles.container}>
      {/* Left accent stripe */}
      <View style={styles.accentStripe} />

      {/* Header with badges */}
      <View style={styles.header}>
        <View style={styles.liveIndicator}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>
            {timeInfo.isLive ? 'Happening Now' : 'Starting Soon'}
          </Text>
        </View>
        {event.isCreator && (
          <View style={styles.hostBadge}>
            <MaterialIcons name="star" size={12} color={theme.textSecondary} />
            <Text style={styles.hostText}>Host</Text>
          </View>
        )}
      </View>

      {/* Main content */}
      <TouchableOpacity style={styles.content} onPress={onPress} activeOpacity={0.7}>
        <Text style={styles.eventName}>{event.name}</Text>

        {event.location.name && (
          <View style={styles.infoRow}>
            <MaterialIcons name="place" size={16} color={theme.textTertiary} />
            <Text style={styles.infoText}>{event.location.name}</Text>
          </View>
        )}

        <View style={styles.infoRow}>
          <MaterialIcons name="schedule" size={16} color={theme.textTertiary} />
          <Text style={styles.infoText}>{timeInfo.label} {timeInfo.value}</Text>
        </View>

        {/* Participant avatars and summary */}
        <View style={styles.participantSection}>
          <View style={styles.avatarRow}>
            {displayedParticipants.map((participant, index) => (
              <View
                key={participant.id}
                style={[
                  styles.avatar,
                  {
                    backgroundColor: PARTICIPANT_STATUS_COLORS[participant.status as keyof typeof PARTICIPANT_STATUS_COLORS] || '#94A3B8',
                    zIndex: displayedParticipants.length - index,
                  },
                ]}
              >
                <Text style={styles.avatarText}>{getInitials(participant.name)}</Text>
              </View>
            ))}
            {remainingCount > 0 && (
              <View style={[styles.avatar, styles.moreAvatar, { zIndex: 0 }]}>
                <Text style={[styles.avatarText, styles.moreAvatarText]}>+{remainingCount}</Text>
              </View>
            )}
          </View>
          <Text style={styles.participantSummary}>{participantInfo.summary}</Text>
        </View>
      </TouchableOpacity>

      {/* Quick action buttons */}
      {event.userStatus !== 'ARRIVED' && (
        <View style={styles.actions}>
          {event.userStatus !== 'ON_MY_WAY' && (
            <TouchableOpacity
              style={[styles.actionButton, styles.actionButtonPrimary]}
              onPress={() => onStatusUpdate('ON_MY_WAY')}
            >
              <MaterialIcons
                name="directions-car"
                size={18}
                color={COLORS.white}
              />
              <Text style={[styles.actionButtonText, styles.actionButtonTextPrimary]}>
                I'm On My Way
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              styles.actionButton,
              event.userStatus === 'ON_MY_WAY' && styles.actionButtonPrimary,
            ]}
            onPress={() => onStatusUpdate('ARRIVED')}
          >
            <MaterialIcons
              name="check-circle"
              size={18}
              color={event.userStatus === 'ON_MY_WAY' ? COLORS.white : theme.text}
            />
            <Text style={[
              styles.actionButtonText,
              event.userStatus === 'ON_MY_WAY' && styles.actionButtonTextPrimary,
            ]}>
              I've Arrived
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* View details link */}
      <TouchableOpacity style={styles.viewDetails} onPress={onPress}>
        <Text style={styles.viewDetailsText}>View Details</Text>
        <MaterialIcons name="chevron-right" size={16} color={theme.textSecondary} />
      </TouchableOpacity>
    </View>
  );
};
