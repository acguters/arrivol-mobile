/**
 * Reusable Input Component
 * Themed text input with label and error states
 */

import React from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { SIZES } from '../constants';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, style, ...props }) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      marginBottom: SIZES.md,
    },
    label: {
      fontSize: SIZES.textSm,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: SIZES.xs,
    },
    input: {
      backgroundColor: theme.colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: error ? theme.colors.error : theme.colors.border,
      borderRadius: SIZES.radiusSm,
      paddingHorizontal: SIZES.md,
      paddingVertical: SIZES.md,
      fontSize: SIZES.textBase,
      color: theme.colors.text,
    },
    error: {
      fontSize: SIZES.textXs,
      color: theme.colors.error,
      marginTop: SIZES.xs,
    },
  });

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor={theme.colors.textTertiary}
        {...props}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};
