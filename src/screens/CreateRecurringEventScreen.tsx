/**
 * Create/Edit Recurring Event Screen
 * Allows creating or editing a recurring event with day-of-week selection,
 * time picker, participant management, and auto-create settings
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, SIZES } from '../constants';
import {
  mockRecurringEvents,
  mockContacts,
  DayOfWeek,
  DAYS_OF_WEEK,
} from '../data/mockData';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type ScreenRouteProp = RouteProp<RootStackParamList, 'CreateRecurringEvent'>;

const COLOR_OPTIONS = [
  '#3B82F6', '#8B5CF6', '#EC4899', '#EF4444',
  '#F59E0B', '#10B981', '#06B6D4', '#6366F1',
];

const ICON_OPTIONS: (keyof typeof MaterialIcons.glyphMap)[] = [
  'sports-esports', 'restaurant', 'directions-run', 'movie',
  'music-note', 'sports-basketball', 'coffee', 'celebration',
  'flight', 'beach-access', 'fitness-center', 'local-bar',
];

const REMINDER_OPTIONS = [
  { label: '15 min', value: 15 },
  { label: '30 min', value: 30 },
  { label: '1 hour', value: 60 },
  { label: '2 hours', value: 120 },
];

export default function CreateRecurringEventScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRouteProp>();
  const editId = route.params?.eventId;
  const isEditing = !!editId;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState('');
  const [locationAddress, setLocationAddress] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0]);
  const [selectedIcon, setSelectedIcon] = useState<keyof typeof MaterialIcons.glyphMap>(ICON_OPTIONS[0]);
  const [selectedDays, setSelectedDays] = useState<Set<DayOfWeek>>(new Set());
  const [time, setTime] = useState(new Date(2024, 0, 1, 19, 0));
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [autoCreate, setAutoCreate] = useState(true);
  const [reminderMinutes, setReminderMinutes] = useState(60);
  const [selectedParticipants, setSelectedParticipants] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (editId) {
      const existing = mockRecurringEvents.find(e => e.id === editId);
      if (existing) {
        setName(existing.name);
        setDescription(existing.description || '');
        setLocationName(existing.location?.name || '');
        setLocationAddress(existing.location?.address || '');
        setSelectedColor(existing.color);
        setSelectedIcon(existing.icon as keyof typeof MaterialIcons.glyphMap);
        setSelectedDays(new Set(existing.schedule.daysOfWeek));
        const [h, m] = existing.schedule.time.split(':').map(Number);
        setTime(new Date(2024, 0, 1, h, m));
        setAutoCreate(existing.autoCreate);
        setReminderMinutes(existing.reminderMinutesBefore);
        const ids = new Set(existing.baseParticipants.map(p => p.id));
        setSelectedParticipants(ids);
      }
    }
  }, [editId]);

  const handleToggleDay = (day: DayOfWeek) => {
    setSelectedDays(prev => {
      const next = new Set(prev);
      if (next.has(day)) {
        next.delete(day);
      } else {
        next.add(day);
      }
      return next;
    });
  };

  const handleToggleParticipant = (id: string) => {
    setSelectedParticipants(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleTimeChange = (_: any, selectedDate?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setTime(selectedDate);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Missing Name', 'Please enter a name for this recurring event.');
      return;
    }
    if (selectedDays.size === 0) {
      Alert.alert('No Days Selected', 'Please select at least one day of the week.');
      return;
    }

    Alert.alert(
      isEditing ? 'Event Updated' : 'Recurring Event Created',
      `"${name}" will repeat on ${selectedDays.size} day${selectedDays.size !== 1 ? 's' : ''} per week.`,
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
  };

  const getInitials = (n: string) =>
    n.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    saveButton: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 12,
      backgroundColor: COLORS.primary,
    },
    saveButtonText: {
      fontSize: SIZES.textBase,
      fontWeight: '600',
      color: COLORS.white,
    },
    content: {
      paddingHorizontal: SIZES.lg,
      paddingBottom: 40,
    },
    previewSection: {
      alignItems: 'center',
      marginBottom: SIZES.xl,
    },
    previewIcon: {
      width: 72,
      height: 72,
      borderRadius: 36,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: SIZES.md,
    },
    previewName: {
      fontSize: SIZES.textLg,
      fontWeight: '700',
      color: theme.colors.text,
    },
    section: {
      marginBottom: SIZES.xl,
    },
    sectionTitle: {
      fontSize: SIZES.textSm,
      fontWeight: '600',
      color: theme.colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: SIZES.md,
    },
    input: {
      backgroundColor: theme.colors.surface,
      borderRadius: SIZES.radiusMd,
      paddingHorizontal: SIZES.lg,
      paddingVertical: SIZES.md,
      fontSize: SIZES.textMd,
      color: theme.colors.text,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
    },
    inputSmall: {
      marginTop: SIZES.sm,
    },
    daySelector: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    dayButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
    },
    dayButtonActive: {
      backgroundColor: COLORS.primary,
      borderColor: COLORS.primary,
    },
    dayButtonText: {
      fontSize: SIZES.textSm,
      fontWeight: '700',
      color: theme.colors.textSecondary,
    },
    dayButtonTextActive: {
      color: COLORS.white,
    },
    timeButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: SIZES.radiusMd,
      paddingHorizontal: SIZES.lg,
      paddingVertical: SIZES.md,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
      gap: SIZES.sm,
    },
    timeButtonText: {
      fontSize: SIZES.textMd,
      fontWeight: '600',
      color: theme.colors.text,
    },
    reminderRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: SIZES.sm,
    },
    reminderOption: {
      paddingHorizontal: SIZES.lg,
      paddingVertical: SIZES.sm,
      borderRadius: SIZES.radiusMd,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
    },
    reminderOptionActive: {
      backgroundColor: COLORS.primary,
      borderColor: COLORS.primary,
    },
    reminderText: {
      fontSize: SIZES.textSm,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    reminderTextActive: {
      color: COLORS.white,
    },
    toggleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.colors.surface,
      borderRadius: SIZES.radiusMd,
      padding: SIZES.lg,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
    },
    toggleInfo: {
      flex: 1,
      marginRight: SIZES.md,
    },
    toggleLabel: {
      fontSize: SIZES.textBase,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 2,
    },
    toggleSublabel: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
    },
    colorRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: SIZES.md,
    },
    colorOption: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    colorSelected: {
      borderWidth: 3,
      borderColor: theme.colors.text,
    },
    iconGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: SIZES.sm,
    },
    iconOption: {
      width: 48,
      height: 48,
      borderRadius: SIZES.radiusMd,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
    },
    iconSelected: {
      borderColor: COLORS.primary,
      borderWidth: 2,
      backgroundColor: COLORS.primary + '10',
    },
    contactItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: SIZES.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    contactAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: COLORS.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: SIZES.md,
    },
    contactAvatarText: {
      fontSize: SIZES.textSm,
      fontWeight: '700',
      color: COLORS.white,
    },
    contactInfo: {
      flex: 1,
    },
    contactName: {
      fontSize: SIZES.textBase,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 2,
    },
    contactPhone: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
    },
    checkbox: {
      width: 26,
      height: 26,
      borderRadius: 13,
      borderWidth: 2,
      borderColor: theme.colors.borderLight,
      justifyContent: 'center',
      alignItems: 'center',
    },
    checkboxSelected: {
      backgroundColor: COLORS.primary,
      borderColor: COLORS.primary,
    },
    selectedCount: {
      fontSize: SIZES.textSm,
      color: COLORS.primary,
      fontWeight: '600',
      marginTop: SIZES.md,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title={isEditing ? 'Edit Recurring Event' : 'New Recurring Event'}
          showBackButton
          rightActions={
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          }
        />
        {/* Preview */}
        <View style={styles.previewSection}>
          <View style={[styles.previewIcon, { backgroundColor: selectedColor }]}>
            <MaterialIcons name={selectedIcon} size={32} color={COLORS.white} />
          </View>
          <Text style={styles.previewName}>{name || 'New Recurring Event'}</Text>
        </View>

        {/* Name */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g., Friday Game Night"
            placeholderTextColor={theme.colors.textTertiary}
          />
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description (optional)</Text>
          <TextInput
            style={styles.input}
            value={description}
            onChangeText={setDescription}
            placeholder="Short description"
            placeholderTextColor={theme.colors.textTertiary}
          />
        </View>

        {/* Day of Week Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Days of Week</Text>
          <View style={styles.daySelector}>
            {DAYS_OF_WEEK.map((day) => {
              const isActive = selectedDays.has(day.key);
              return (
                <TouchableOpacity
                  key={day.key}
                  style={[styles.dayButton, isActive && styles.dayButtonActive]}
                  onPress={() => handleToggleDay(day.key)}
                >
                  <Text
                    style={[styles.dayButtonText, isActive && styles.dayButtonTextActive]}
                  >
                    {day.short}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Time Picker */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Time</Text>
          <TouchableOpacity
            style={styles.timeButton}
            onPress={() => setShowTimePicker(true)}
          >
            <MaterialIcons name="schedule" size={20} color={COLORS.primary} />
            <Text style={styles.timeButtonText}>{formatTime(time)}</Text>
          </TouchableOpacity>
          {showTimePicker && (
            <DateTimePicker
              value={time}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleTimeChange}
            />
          )}
        </View>

        {/* Reminder */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reminder</Text>
          <View style={styles.reminderRow}>
            {REMINDER_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.reminderOption,
                  reminderMinutes === option.value && styles.reminderOptionActive,
                ]}
                onPress={() => setReminderMinutes(option.value)}
              >
                <Text
                  style={[
                    styles.reminderText,
                    reminderMinutes === option.value && styles.reminderTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Auto Create Toggle */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Automation</Text>
          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleLabel}>Auto-create events</Text>
              <Text style={styles.toggleSublabel}>
                Automatically create events on scheduled days
              </Text>
            </View>
            <Switch
              value={autoCreate}
              onValueChange={setAutoCreate}
              trackColor={{ false: theme.colors.border, true: COLORS.primary + '60' }}
              thumbColor={autoCreate ? COLORS.primary : theme.colors.textSecondary}
            />
          </View>
        </View>

        {/* Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location (optional)</Text>
          <TextInput
            style={styles.input}
            value={locationName}
            onChangeText={setLocationName}
            placeholder="Location name"
            placeholderTextColor={theme.colors.textTertiary}
          />
          <TextInput
            style={[styles.input, styles.inputSmall]}
            value={locationAddress}
            onChangeText={setLocationAddress}
            placeholder="Address"
            placeholderTextColor={theme.colors.textTertiary}
          />
        </View>

        {/* Color */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Color</Text>
          <View style={styles.colorRow}>
            {COLOR_OPTIONS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorOption,
                  { backgroundColor: color },
                  selectedColor === color && styles.colorSelected,
                ]}
                onPress={() => setSelectedColor(color)}
              >
                {selectedColor === color && (
                  <MaterialIcons name="check" size={20} color={COLORS.white} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Icon */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Icon</Text>
          <View style={styles.iconGrid}>
            {ICON_OPTIONS.map((icon) => (
              <TouchableOpacity
                key={icon}
                style={[
                  styles.iconOption,
                  selectedIcon === icon && styles.iconSelected,
                ]}
                onPress={() => setSelectedIcon(icon)}
              >
                <MaterialIcons
                  name={icon}
                  size={24}
                  color={selectedIcon === icon ? COLORS.primary : theme.colors.textSecondary}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Participants */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Base Participants</Text>
          {mockContacts.map((contact) => {
            const isSelected = selectedParticipants.has(contact.id);
            return (
              <TouchableOpacity
                key={contact.id}
                style={styles.contactItem}
                onPress={() => handleToggleParticipant(contact.id)}
              >
                <View style={styles.contactAvatar}>
                  <Text style={styles.contactAvatarText}>{getInitials(contact.name)}</Text>
                </View>
                <View style={styles.contactInfo}>
                  <Text style={styles.contactName}>{contact.name}</Text>
                  <Text style={styles.contactPhone}>{contact.phoneNumber}</Text>
                </View>
                <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                  {isSelected && <MaterialIcons name="check" size={16} color={COLORS.white} />}
                </View>
              </TouchableOpacity>
            );
          })}
          {selectedParticipants.size > 0 && (
            <Text style={styles.selectedCount}>
              {selectedParticipants.size} participant{selectedParticipants.size !== 1 ? 's' : ''} selected
            </Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
