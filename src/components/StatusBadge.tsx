/**
 * Status Badge Component
 * Displays participant status with color coding
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SIZES, PARTICIPANT_STATUS_LABELS, PARTICIPANT_STATUS_COLORS } from '../constants';

interface StatusBadgeProps {
  status: keyof typeof PARTICIPANT_STATUS_LABELS;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const backgroundColor = PARTICIPANT_STATUS_COLORS[status];
  const label = PARTICIPANT_STATUS_LABELS[status];

  const styles = StyleSheet.create({
    badge: {
      backgroundColor,
      borderRadius: SIZES.radiusFull,
      paddingHorizontal: size === 'sm' ? SIZES.sm : SIZES.md,
      paddingVertical: size === 'sm' ? SIZES.xs : SIZES.xs,
    },
    text: {
      color: '#FFFFFF',
      fontSize: size === 'sm' ? SIZES.textXs : SIZES.textSm,
      fontWeight: '600',
    },
  });

  return (
    <View style={styles.badge}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
};
