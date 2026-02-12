/**
 * Create/Edit Favorite Event Screen
 * Allows creating or editing a favorite event with name, location,
 * color/icon selection, and participant management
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
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, SIZES } from '../constants';
import { mockFavoriteEvents, mockContacts } from '../data/mockData';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type ScreenRouteProp = RouteProp<RootStackParamList, 'CreateFavoriteEvent'>;

const COLOR_OPTIONS = [
  '#3B82F6', '#8B5CF6', '#EC4899', '#EF4444',
  '#F59E0B', '#10B981', '#06B6D4', '#6366F1',
];

const ICON_OPTIONS: (keyof typeof MaterialIcons.glyphMap)[] = [
  'sports-esports', 'restaurant', 'directions-run', 'movie',
  'music-note', 'sports-basketball', 'coffee', 'celebration',
  'flight', 'beach-access', 'fitness-center', 'local-bar',
];

export default function CreateFavoriteEventScreen() {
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
  const [selectedParticipants, setSelectedParticipants] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (editId) {
      const existing = mockFavoriteEvents.find(e => e.id === editId);
      if (existing) {
        setName(existing.name);
        setDescription(existing.description || '');
        setLocationName(existing.location?.name || '');
        setLocationAddress(existing.location?.address || '');
        setSelectedColor(existing.color);
        setSelectedIcon(existing.icon as keyof typeof MaterialIcons.glyphMap);
        const ids = new Set(existing.baseParticipants.map(p => p.id));
        setSelectedParticipants(ids);
      }
    }
  }, [editId]);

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

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Missing Name', 'Please enter a name for this favorite event.');
      return;
    }

    Alert.alert(
      isEditing ? 'Favorite Updated' : 'Favorite Created',
      `"${name}" has been ${isEditing ? 'updated' : 'saved'} with ${selectedParticipants.size} participant${selectedParticipants.size !== 1 ? 's' : ''}.`,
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
          title={isEditing ? 'Edit Favorite' : 'New Favorite Event'}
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
          <Text style={styles.previewName}>{name || 'New Favorite'}</Text>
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
