/**
 * Settings Screen
 * User preferences and app settings
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { SIZES, TRANSPORT_MODES, TRANSPORT_MODE_LABELS } from '../constants';

type ParticipantViewMode = 'list' | 'cards' | 'compact';

const VIEW_MODE_LABELS: Record<ParticipantViewMode, string> = {
  list: 'List View',
  cards: 'Card View',
  compact: 'Compact Grid',
};

const VIEW_MODE_ICONS: Record<ParticipantViewMode, keyof typeof MaterialIcons.glyphMap> = {
  list: 'view-list',
  cards: 'view-agenda',
  compact: 'grid-view',
};

type SettingsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Settings'>;

interface Props {
  navigation: SettingsScreenNavigationProp;
}

export default function SettingsScreen({ navigation }: Props) {
  const { theme } = useTheme();

  // Notification settings
  const [pushNotifications, setPushNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(true);
  const [etaUpdates, setEtaUpdates] = useState(true);
  const [statusUpdates, setStatusUpdates] = useState(true);

  // Privacy settings
  const [shareLocation, setShareLocation] = useState(true);
  const [shareEta, setShareEta] = useState(true);

  // App settings
  const [defaultTransportMode, setDefaultTransportMode] = useState<keyof typeof TRANSPORT_MODES>('DRIVING');
  const [autoStartTracking, setAutoStartTracking] = useState(false);
  const [participantViewMode, setParticipantViewMode] = useState<ParticipantViewMode>('cards');

  const handleSaveSettings = () => {
    // Save settings to backend or local storage
    Alert.alert('Success', 'Settings saved successfully');
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            // Handle logout
            navigation.reset({
              index: 0,
              routes: [{ name: 'Home' }],
            });
          }
        },
      ]
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      padding: SIZES.lg,
      paddingBottom: 100,
    },
    section: {
      marginBottom: SIZES.xl,
    },
    sectionTitle: {
      fontSize: SIZES.textMd,
      fontWeight: '700',
      color: theme.colors.text,
      marginBottom: SIZES.md,
    },
    settingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: SIZES.md,
      paddingHorizontal: SIZES.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    settingRowLast: {
      borderBottomWidth: 0,
    },
    settingLabel: {
      fontSize: SIZES.textBase,
      color: theme.colors.text,
      flex: 1,
    },
    settingDescription: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
      marginTop: SIZES.xs,
    },
    transportModeContainer: {
      marginTop: SIZES.sm,
    },
    transportModeOption: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: SIZES.md,
      paddingHorizontal: SIZES.md,
      borderRadius: SIZES.radiusSm,
      marginBottom: SIZES.sm,
      borderWidth: 2,
      borderColor: theme.colors.border,
    },
    transportModeOptionSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primaryLight + '20',
    },
    transportModeText: {
      fontSize: SIZES.textBase,
      color: theme.colors.text,
      marginLeft: SIZES.sm,
      flex: 1,
    },
    transportModeIcon: {
      width: 24,
    },
    dangerButton: {
      backgroundColor: 'transparent',
      borderWidth: 2,
      borderColor: theme.colors.error,
      borderRadius: SIZES.radiusMd,
      paddingVertical: SIZES.md,
      alignItems: 'center',
      marginTop: SIZES.lg,
    },
    dangerButtonText: {
      color: theme.colors.error,
      fontSize: SIZES.textBase,
      fontWeight: '600',
    },
    versionText: {
      textAlign: 'center',
      fontSize: SIZES.textSm,
      color: theme.colors.textTertiary,
      marginTop: SIZES.xl,
    },
  });

  return (
    <View style={styles.container}>
      <ScreenHeader title="Settings" showBackButton />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <Card noPadding>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Push Notifications</Text>
              <Switch
                value={pushNotifications}
                onValueChange={setPushNotifications}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              />
            </View>

            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>SMS Notifications</Text>
              <Switch
                value={smsNotifications}
                onValueChange={setSmsNotifications}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              />
            </View>

            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>ETA Updates</Text>
              <Switch
                value={etaUpdates}
                onValueChange={setEtaUpdates}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              />
            </View>

            <View style={[styles.settingRow, styles.settingRowLast]}>
              <Text style={styles.settingLabel}>Status Change Alerts</Text>
              <Switch
                value={statusUpdates}
                onValueChange={setStatusUpdates}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              />
            </View>
          </Card>
        </View>

        {/* Privacy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy</Text>
          <Card noPadding>
            <View style={styles.settingRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>Share My Location</Text>
                <Text style={styles.settingDescription}>
                  Allow others to see your real-time location
                </Text>
              </View>
              <Switch
                value={shareLocation}
                onValueChange={setShareLocation}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              />
            </View>

            <View style={[styles.settingRow, styles.settingRowLast]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>Share My ETA</Text>
                <Text style={styles.settingDescription}>
                  Display estimated arrival time to other participants
                </Text>
              </View>
              <Switch
                value={shareEta}
                onValueChange={setShareEta}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              />
            </View>
          </Card>
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Settings</Text>
          <Card>
            <Text style={styles.settingLabel}>Default Transport Mode</Text>
            <View style={styles.transportModeContainer}>
              {Object.entries(TRANSPORT_MODES).map(([key, value]) => (
                <TouchableOpacity
                  key={value}
                  style={[
                    styles.transportModeOption,
                    defaultTransportMode === value && styles.transportModeOptionSelected,
                  ]}
                  onPress={() => setDefaultTransportMode(value as keyof typeof TRANSPORT_MODES)}
                >
                  <View style={styles.transportModeIcon}>
                    <MaterialIcons
                      name={
                        value === 'driving' ? 'directions-car' :
                        value === 'walking' ? 'directions-walk' :
                        'directions-transit'
                      }
                      size={SIZES.iconMd}
                      color={defaultTransportMode === value ? theme.colors.primary : theme.colors.icon}
                    />
                  </View>
                  <Text style={styles.transportModeText}>
                    {TRANSPORT_MODE_LABELS[value]}
                  </Text>
                  {defaultTransportMode === value && (
                    <MaterialIcons name="check" size={SIZES.iconMd} color={theme.colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </Card>

          <Card style={{ marginTop: SIZES.md }}>
            <View style={[styles.settingRow, styles.settingRowLast]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>Auto-Start Tracking</Text>
                <Text style={styles.settingDescription}>
                  Automatically start location tracking when you tap "On My Way"
                </Text>
              </View>
              <Switch
                value={autoStartTracking}
                onValueChange={setAutoStartTracking}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              />
            </View>
          </Card>

          <Card style={{ marginTop: SIZES.md }}>
            <Text style={styles.settingLabel}>Participant View</Text>
            <Text style={styles.settingDescription}>
              Choose how participants are displayed in event details
            </Text>
            <View style={styles.transportModeContainer}>
              {(['list', 'cards', 'compact'] as ParticipantViewMode[]).map((mode) => (
                <TouchableOpacity
                  key={mode}
                  style={[
                    styles.transportModeOption,
                    participantViewMode === mode && styles.transportModeOptionSelected,
                  ]}
                  onPress={() => setParticipantViewMode(mode)}
                >
                  <View style={styles.transportModeIcon}>
                    <MaterialIcons
                      name={VIEW_MODE_ICONS[mode]}
                      size={SIZES.iconMd}
                      color={participantViewMode === mode ? theme.colors.primary : theme.colors.icon}
                    />
                  </View>
                  <Text style={styles.transportModeText}>
                    {VIEW_MODE_LABELS[mode]}
                  </Text>
                  {participantViewMode === mode && (
                    <MaterialIcons name="check" size={SIZES.iconMd} color={theme.colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </Card>
        </View>

        {/* Account */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <Card noPadding>
            <TouchableOpacity
              style={styles.settingRow}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.settingLabel}>Profile & Stats</Text>
              <MaterialIcons name="chevron-right" size={SIZES.iconMd} color={theme.colors.icon} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.settingRow}
              onPress={() => navigation.navigate('SavedAddresses')}
            >
              <Text style={styles.settingLabel}>Saved Addresses</Text>
              <MaterialIcons name="chevron-right" size={SIZES.iconMd} color={theme.colors.icon} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.settingRow, styles.settingRowLast]}
              onPress={handleLogout}
            >
              <Text style={[styles.settingLabel, { color: theme.colors.error }]}>Logout</Text>
              <MaterialIcons name="logout" size={SIZES.iconMd} color={theme.colors.error} />
            </TouchableOpacity>
          </Card>
        </View>

        {/* Developer */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Developer</Text>
          <Card noPadding>
            <TouchableOpacity
              style={[styles.settingRow, styles.settingRowLast]}
              onPress={() => navigation.navigate('AnimationDemo')}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <MaterialIcons name="animation" size={SIZES.iconMd} color={theme.colors.primary} style={{ marginRight: 12 }} />
                <Text style={styles.settingLabel}>Animation Demo</Text>
              </View>
              <MaterialIcons name="chevron-right" size={SIZES.iconMd} color={theme.colors.icon} />
            </TouchableOpacity>
          </Card>
        </View>

        <Text style={styles.versionText}>Arriv v1.0.0</Text>
      </ScrollView>
    </View>
  );
}
