/**
 * Screen Header Component
 * Three variants:
 *  - Hero: Gradient background with rounded corners (Home screen only)
 *  - Tab: Large bold title, no gradient (Events, Social, Settings tabs)
 *  - Compact: Clean flat header with back navigation (sub-screens)
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { COLORS } from '../constants';

// Gradient color presets
const GRADIENTS = {
  primary: ['#3B82F6', '#2563EB'] as const,
};

interface ScreenHeaderProps {
  // For sub-pages with back button
  title?: string;
  showBackButton?: boolean;
  onBackPress?: () => void;

  // For home screen style
  greeting?: string;
  subtitle?: string;

  // Right side actions
  rightActions?: React.ReactNode;

  // Optional action button (like + button)
  actionButton?: {
    icon: keyof typeof MaterialIcons.glyphMap;
    onPress: () => void;
  };

  // Optional children to render below the title (e.g., tabs)
  children?: React.ReactNode;

  // Style overrides
  style?: ViewStyle;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  showBackButton = false,
  onBackPress,
  greeting,
  subtitle,
  rightActions,
  actionButton,
  children,
  style,
}) => {
  const navigation = useNavigation();
  const { theme } = useTheme();

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      navigation.goBack();
    }
  };

  const isHomeStyle = !!greeting;
  const isCompact = showBackButton && !isHomeStyle;
  const isTabScreen = !isHomeStyle && !isCompact;

  // Compact sub-screen header (flat, no gradient)
  if (isCompact) {
    return (
      <View style={[compactStyles.container, style]}>
        <View style={compactStyles.content}>
          {/* Back button */}
          <TouchableOpacity
            style={[compactStyles.backButton, { backgroundColor: theme.colors.surfaceSecondary }]}
            onPress={handleBack}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialIcons name="arrow-back-ios" size={18} color={theme.colors.text} style={{ marginLeft: 3 }} />
          </TouchableOpacity>

          {/* Title */}
          <Text style={[compactStyles.title, { color: theme.colors.text }]} numberOfLines={1}>
            {title}
          </Text>

          {/* Right side */}
          <View style={compactStyles.right}>
            {rightActions}
            {actionButton && (
              <TouchableOpacity
                style={[compactStyles.actionButton, { backgroundColor: `${COLORS.primary}12` }]}
                onPress={actionButton.onPress}
              >
                <MaterialIcons name={actionButton.icon} size={20} color={COLORS.primary} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  }

  // Tab screen header (large title, no gradient)
  if (isTabScreen) {
    return (
      <View style={[tabStyles.container, { backgroundColor: theme.colors.background }, style]}>
        <View style={tabStyles.content}>
          <Text style={[tabStyles.title, { color: theme.colors.text }]}>{title}</Text>
          <View style={tabStyles.right}>
            {rightActions}
            {actionButton && (
              <TouchableOpacity
                style={[tabStyles.actionButton, { backgroundColor: `${COLORS.primary}12` }]}
                onPress={actionButton.onPress}
              >
                <MaterialIcons name={actionButton.icon} size={22} color={COLORS.primary} />
              </TouchableOpacity>
            )}
          </View>
        </View>
        {children && <View style={tabStyles.childrenContainer}>{children}</View>}
      </View>
    );
  }

  // Hero header (gradient with rounded bottom - Home screen only)
  return (
    <View style={[heroStyles.container, style]}>
      <LinearGradient
        colors={GRADIENTS.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={heroStyles.gradient}
      >
        <View style={heroStyles.content}>
          {/* Left side */}
          <View style={heroStyles.left}>
            <View>
              {subtitle && <Text style={heroStyles.subtitle}>{subtitle}</Text>}
              <Text style={heroStyles.greeting}>{greeting}</Text>
            </View>
          </View>

          {/* Right side */}
          <View style={heroStyles.right}>
            {rightActions}
            {actionButton && (
              <TouchableOpacity style={heroStyles.actionButton} onPress={actionButton.onPress}>
                <MaterialIcons name={actionButton.icon} size={22} color={COLORS.white} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Optional children (e.g., tabs) */}
        {children && <View style={heroStyles.childrenContainer}>{children}</View>}
      </LinearGradient>
    </View>
  );
};

// Icon button component for use in rightActions (hero headers)
export const HeaderIconButton: React.FC<{
  icon: keyof typeof MaterialIcons.glyphMap;
  onPress: () => void;
  showBadge?: boolean;
}> = ({ icon, onPress, showBadge }) => {
  return (
    <TouchableOpacity style={heroStyles.iconButton} onPress={onPress}>
      <MaterialIcons name={icon} size={22} color={COLORS.white} />
      {showBadge && <View style={heroStyles.badge} />}
    </TouchableOpacity>
  );
};

// Compact header styles (sub-screens)
const compactStyles = StyleSheet.create({
  container: {
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginLeft: 14,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

// Tab screen styles (Events, Social, Settings)
const tabStyles = StyleSheet.create({
  container: {
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingBottom: 8,
    paddingHorizontal: 20,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  childrenContainer: {
    paddingTop: 16,
  },
});

// Hero header styles (Home screen only)
const heroStyles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  gradient: {
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingBottom: 24,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 2,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: -0.5,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EF4444',
    borderWidth: 2,
    borderColor: '#2563EB',
  },
  childrenContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
});

export default ScreenHeader;
