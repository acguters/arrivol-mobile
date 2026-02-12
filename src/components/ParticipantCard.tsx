/**
 * Participant Card Component
 * Displays participant information with ETA-focused status display
 * Shows ETA prominently when on the way, otherwise shows status
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { Card } from './Card';
import { SIZES, PARTICIPANT_STATUS, COLORS, PARTICIPANT_STATUS_COLORS } from '../constants';

interface ParticipantCardProps {
  name: string;
  phoneNumber?: string;
  status: keyof typeof PARTICIPANT_STATUS;
  eta?: string;
  renderAction?: () => React.ReactNode;
}

export const ParticipantCard: React.FC<ParticipantCardProps> = ({
  name,
  phoneNumber,
  status,
  eta,
  renderAction,
}) => {
  const { theme, isDark } = useTheme();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Check if we should show ETA (on the way with ETA available)
  const showEta = status === 'ON_MY_WAY' && eta;

  // Pulse animation for ETA badge
  useEffect(() => {
    if (showEta) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.95,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [showEta, pulseAnim]);

  // Get display text based on status
  const getStatusDisplay = () => {
    if (showEta) return eta;
    switch (status) {
      case 'ARRIVED': return 'Here';
      case 'ON_MY_WAY': return 'En route';
      case 'INVITED': return 'Pending';
      case 'DECLINED': return 'Declined';
      case 'NO_RESPONSE': return 'No response';
      default: return 'Invited';
    }
  };

  // Get icon based on status
  const getStatusIcon = (): keyof typeof MaterialIcons.glyphMap => {
    if (showEta) return 'directions-car';
    switch (status) {
      case 'ARRIVED': return 'check-circle';
      case 'ON_MY_WAY': return 'directions-car';
      case 'DECLINED': return 'cancel';
      default: return 'schedule';
    }
  };

  // Get colors based on status
  const getStatusColors = () => {
    if (showEta) {
      return {
        bg: theme.colors.badgeBackground,
        text: COLORS.primary,
        icon: COLORS.primary,
      };
    }
    switch (status) {
      case 'ARRIVED':
        return {
          bg: theme.colors.successBackground,
          text: '#10B981',
          icon: '#10B981',
        };
      case 'ON_MY_WAY':
        return {
          bg: theme.colors.badgeBackground,
          text: COLORS.primary,
          icon: COLORS.primary,
        };
      case 'DECLINED':
        return {
          bg: isDark ? 'rgba(239, 68, 68, 0.15)' : '#FEE2E2',
          text: '#EF4444',
          icon: '#EF4444',
        };
      default:
        return {
          bg: theme.colors.surfaceSecondary,
          text: theme.colors.textSecondary,
          icon: theme.colors.textSecondary,
        };
    }
  };

  const statusColors = getStatusColors();

  const styles = StyleSheet.create({
    card: {
      marginBottom: SIZES.md,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    nameContainer: {
      flex: 1,
    },
    name: {
      fontSize: SIZES.textMd,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: SIZES.xs,
    },
    phone: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
    },
    // ETA-focused badge
    etaBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: statusColors.bg,
    },
    etaBadgeActive: {
      // Subtle glow effect for active ETA
      shadowColor: COLORS.primary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
      elevation: 4,
    },
    etaBadgeIcon: {
      marginRight: 6,
    },
    etaBadgeText: {
      fontSize: 14,
      fontWeight: '700',
      color: statusColors.text,
    },
  });

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.nameContainer}>
          <Text style={styles.name}>{name}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {/* ETA-focused status badge with animation */}
          <Animated.View
            style={[
              styles.etaBadge,
              showEta && styles.etaBadgeActive,
              showEta && { transform: [{ scale: pulseAnim }] },
            ]}
          >
            <MaterialIcons
              name={getStatusIcon()}
              size={16}
              color={statusColors.icon}
              style={styles.etaBadgeIcon}
            />
            <Text style={styles.etaBadgeText}>{getStatusDisplay()}</Text>
          </Animated.View>
          {renderAction && renderAction()}
        </View>
      </View>
    </Card>
  );
};
