/**
 * Animation Demo Screen
 * Demonstrates various animations using React Native's Animated API
 */

import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { COLORS } from '../constants';

export default function AnimationDemoScreen() {
  const { theme, isDark } = useTheme();

  // 1. Pulse Animation (continuous loop)
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // 2. Fade In Animation (on mount)
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // 3. Slide In Animation
  const slideAnim = useRef(new Animated.Value(300)).current;

  // 4. Bounce Animation (triggered)
  const bounceAnim = useRef(new Animated.Value(1)).current;

  // 5. Rotate Animation (continuous loop)
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // 6. Scale Animation (triggered)
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // 7. Staggered list items
  const [staggerAnims] = useState([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]);

  // 8. Spring bounce
  const springAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start continuous pulse
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.5,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    // Fade in on mount
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Slide in from right
    Animated.spring(slideAnim, {
      toValue: 0,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Continuous rotation
    const rotate = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    );
    rotate.start();

    // Staggered animations
    const staggerAnimations = staggerAnims.map((anim, i) =>
      Animated.timing(anim, {
        toValue: 1,
        delay: i * 200,
        duration: 500,
        useNativeDriver: true,
      })
    );
    Animated.parallel(staggerAnimations).start();

    return () => {
      pulse.stop();
      rotate.stop();
    };
  }, []);

  const handleBounce = () => {
    Animated.sequence([
      Animated.spring(bounceAnim, {
        toValue: 1.3,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.spring(bounceAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleScale = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.2,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleSpring = () => {
    springAnim.setValue(0);
    Animated.spring(springAnim, {
      toValue: 1,
      friction: 2,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      padding: 20,
      paddingTop: Platform.OS === 'ios' ? 60 : 48,
    },
    header: {
      marginBottom: 24,
    },
    title: {
      fontSize: 28,
      fontWeight: '700',
      color: theme.colors.text,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 14,
      color: theme.colors.textSecondary,
    },
    section: {
      marginBottom: 32,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 12,
    },
    demoCard: {
      backgroundColor: theme.colors.card,
      borderRadius: 16,
      padding: 20,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.3 : 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
    demoLabel: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      marginTop: 12,
      textAlign: 'center',
    },
    button: {
      backgroundColor: COLORS.primary,
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 12,
      marginTop: 12,
    },
    buttonText: {
      color: COLORS.white,
      fontSize: 14,
      fontWeight: '600',
    },
    pulseBox: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: COLORS.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    fadeBox: {
      width: 200,
      height: 100,
      backgroundColor: COLORS.success,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    slideBox: {
      width: '100%',
      height: 80,
      backgroundColor: COLORS.warning,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    bounceBox: {
      width: 80,
      height: 80,
      borderRadius: 16,
      backgroundColor: '#8B5CF6',
      justifyContent: 'center',
      alignItems: 'center',
    },
    rotateBox: {
      width: 60,
      height: 60,
      backgroundColor: '#EC4899',
      borderRadius: 8,
    },
    scaleBox: {
      width: 100,
      height: 100,
      borderRadius: 20,
      backgroundColor: '#F59E0B',
      justifyContent: 'center',
      alignItems: 'center',
    },
    staggerContainer: {
      gap: 12,
    },
    staggerItem: {
      height: 60,
      backgroundColor: COLORS.primary,
      borderRadius: 12,
      justifyContent: 'center',
      paddingHorizontal: 16,
    },
    staggerText: {
      color: COLORS.white,
      fontSize: 16,
      fontWeight: '600',
    },
    springBox: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: '#10B981',
      justifyContent: 'center',
      alignItems: 'center',
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Animation Demos</Text>
          <Text style={styles.subtitle}>
            Built with React Native's Animated API (useNativeDriver: true)
          </Text>
        </View>

        {/* 1. Pulse Animation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Pulse (Loop)</Text>
          <View style={styles.demoCard}>
            <Animated.View
              style={[
                styles.pulseBox,
                {
                  opacity: pulseAnim,
                  transform: [{ scale: pulseAnim }],
                },
              ]}
            >
              <MaterialIcons name="wifi" size={30} color={COLORS.white} />
            </Animated.View>
            <Text style={styles.demoLabel}>
              Continuous pulse for live indicators
            </Text>
          </View>
        </View>

        {/* 2. Fade In */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Fade In (On Mount)</Text>
          <View style={styles.demoCard}>
            <Animated.View style={[styles.fadeBox, { opacity: fadeAnim }]}>
              <Text style={{ color: COLORS.white, fontSize: 16, fontWeight: '600' }}>
                Faded In
              </Text>
            </Animated.View>
            <Text style={styles.demoLabel}>
              Smooth fade-in when screen loads
            </Text>
          </View>
        </View>

        {/* 3. Slide In */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Slide In (Spring)</Text>
          <View style={styles.demoCard}>
            <Animated.View
              style={[
                styles.slideBox,
                { transform: [{ translateX: slideAnim }] },
              ]}
            >
              <Text style={{ color: COLORS.white, fontSize: 16, fontWeight: '600' }}>
                Slid In →
              </Text>
            </Animated.View>
            <Text style={styles.demoLabel}>
              Spring animation from right
            </Text>
          </View>
        </View>

        {/* 4. Bounce */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Bounce (Interactive)</Text>
          <View style={styles.demoCard}>
            <TouchableOpacity onPress={handleBounce} activeOpacity={0.8}>
              <Animated.View
                style={[
                  styles.bounceBox,
                  { transform: [{ scale: bounceAnim }] },
                ]}
              >
                <MaterialIcons name="touch-app" size={40} color={COLORS.white} />
              </Animated.View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={handleBounce}>
              <Text style={styles.buttonText}>Tap to Bounce</Text>
            </TouchableOpacity>
            <Text style={styles.demoLabel}>
              Fun button press feedback
            </Text>
          </View>
        </View>

        {/* 5. Rotate */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Rotate (Loop)</Text>
          <View style={styles.demoCard}>
            <Animated.View
              style={[
                styles.rotateBox,
                { transform: [{ rotate: rotateInterpolate }] },
              ]}
            />
            <Text style={styles.demoLabel}>
              Continuous rotation for loading spinners
            </Text>
          </View>
        </View>

        {/* 6. Scale */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. Scale (Quick Tap)</Text>
          <View style={styles.demoCard}>
            <TouchableOpacity onPress={handleScale} activeOpacity={0.8}>
              <Animated.View
                style={[
                  styles.scaleBox,
                  { transform: [{ scale: scaleAnim }] },
                ]}
              >
                <MaterialIcons name="star" size={50} color={COLORS.white} />
              </Animated.View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={handleScale}>
              <Text style={styles.buttonText}>Tap to Scale</Text>
            </TouchableOpacity>
            <Text style={styles.demoLabel}>
              Quick scale feedback for favorites
            </Text>
          </View>
        </View>

        {/* 7. Staggered */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. Staggered (List)</Text>
          <View style={styles.demoCard}>
            <View style={styles.staggerContainer}>
              {staggerAnims.map((anim, i) => (
                <Animated.View
                  key={i}
                  style={[
                    styles.staggerItem,
                    {
                      opacity: anim,
                      transform: [
                        {
                          translateY: anim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [20, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <Text style={styles.staggerText}>Item {i + 1}</Text>
                </Animated.View>
              ))}
            </View>
            <Text style={styles.demoLabel}>
              Items appear one by one with delay
            </Text>
          </View>
        </View>

        {/* 8. Spring Bounce */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. Spring Bounce</Text>
          <View style={styles.demoCard}>
            <Animated.View
              style={[
                styles.springBox,
                {
                  transform: [
                    {
                      scale: springAnim.interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: [0, 1.2, 1],
                      }),
                    },
                  ],
                  opacity: springAnim,
                },
              ]}
            >
              <MaterialIcons name="check-circle" size={60} color={COLORS.white} />
            </Animated.View>
            <TouchableOpacity style={styles.button} onPress={handleSpring}>
              <Text style={styles.buttonText}>Tap to Spring</Text>
            </TouchableOpacity>
            <Text style={styles.demoLabel}>
              Bouncy spring for success states
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
