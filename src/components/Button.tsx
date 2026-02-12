/**
 * Reusable Button Component
 * Themed, accessible button with multiple variants
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { SIZES, COLORS } from '../constants';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
}) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    button: {
      borderRadius: SIZES.radiusMd,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      ...(fullWidth && { width: '100%' }),
      ...(variant === 'primary' && {
        backgroundColor: theme.colors.primary,
      }),
      ...(variant === 'secondary' && {
        backgroundColor: theme.colors.surfaceSecondary,
      }),
      ...(variant === 'outline' && {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: theme.colors.primary,
      }),
      ...(variant === 'ghost' && {
        backgroundColor: 'transparent',
      }),
      ...(size === 'sm' && {
        paddingHorizontal: SIZES.md,
        paddingVertical: SIZES.sm,
      }),
      ...(size === 'md' && {
        paddingHorizontal: SIZES.lg,
        paddingVertical: SIZES.md,
      }),
      ...(size === 'lg' && {
        paddingHorizontal: SIZES.xl,
        paddingVertical: SIZES.lg,
      }),
      ...(disabled && {
        opacity: 0.5,
      }),
    },
    text: {
      fontWeight: '600',
      ...(variant === 'primary' && {
        color: COLORS.white,
      }),
      ...(variant === 'secondary' && {
        color: theme.colors.text,
      }),
      ...(variant === 'outline' && {
        color: theme.colors.primary,
      }),
      ...(variant === 'ghost' && {
        color: theme.colors.primary,
      }),
      ...(size === 'sm' && {
        fontSize: SIZES.textSm,
      }),
      ...(size === 'md' && {
        fontSize: SIZES.textBase,
      }),
      ...(size === 'lg' && {
        fontSize: SIZES.textMd,
      }),
    },
  });

  return (
    <TouchableOpacity
      style={[styles.button, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? COLORS.white : theme.colors.primary}
          size="small"
        />
      ) : (
        <Text style={styles.text}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};
