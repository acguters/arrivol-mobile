/**
 * Create Event Screen
 * Allows users to create a new event with location, time, and participants
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MaterialIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import AddressAutocomplete from '../components/AddressAutocomplete';
import { ScreenHeader } from '../components/ScreenHeader';
import { SIZES } from '../constants';
import { api } from '@arriv/shared';
import { AddressSuggestion } from '@arriv/shared';

type CreateEventScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CreateEvent'>;

interface Props {
  navigation: CreateEventScreenNavigationProp;
}

interface Participant {
  id: string;
  name: string;
  phoneNumber: string;
  source?: 'manual' | 'favorite' | 'group';
}

// Mock favorites and groups for quick selection
const mockQuickSelects = {
  favorites: [
    { id: 'f1', name: 'Sarah Johnson', phoneNumber: '+1 (555) 123-4567' },
    { id: 'f2', name: 'Mike Chen', phoneNumber: '+1 (555) 234-5678' },
    { id: 'f3', name: 'Mom', phoneNumber: '+1 (555) 345-6789' },
  ],
  groups: [
    {
      id: 'g1',
      name: 'Work Team',
      color: '#3B82F6',
      icon: 'groups',
      members: [
        { id: 'm1', name: 'Sarah Johnson', phoneNumber: '+1 (555) 123-4567' },
        { id: 'm2', name: 'Mike Chen', phoneNumber: '+1 (555) 234-5678' },
        { id: 'm3', name: 'Emily Davis', phoneNumber: '+1 (555) 345-6789' },
      ],
    },
    {
      id: 'g2',
      name: 'Game Night',
      color: '#9C27B0',
      icon: 'sports-esports',
      members: [
        { id: 'm4', name: 'Alex Rodriguez', phoneNumber: '+1 (555) 456-7890' },
        { id: 'm5', name: 'Lisa Anderson', phoneNumber: '+1 (555) 567-8901' },
      ],
    },
  ],
};

export default function CreateEventScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const [eventName, setEventName] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<AddressSuggestion | null>(null);
  const [eventTime, setEventTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [participantName, setParticipantName] = useState('');
  const [participantPhone, setParticipantPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddParticipant = () => {
    if (!participantName.trim() || !participantPhone.trim()) {
      Alert.alert('Error', 'Please enter both name and phone number');
      return;
    }

    const newParticipant: Participant = {
      id: Date.now().toString(),
      name: participantName.trim(),
      phoneNumber: participantPhone.trim(),
    };

    setParticipants([...participants, newParticipant]);
    setParticipantName('');
    setParticipantPhone('');
  };

  const handleRemoveParticipant = (id: string) => {
    setParticipants(participants.filter(p => p.id !== id));
  };

  const handleSelectLocation = (suggestion: AddressSuggestion) => {
    setSelectedLocation(suggestion);
    setLocationInput(suggestion.fullAddress);
  };

  const handleAddFromFavorite = (favorite: { id: string; name: string; phoneNumber: string }) => {
    // Check if already added
    if (participants.some(p => p.phoneNumber === favorite.phoneNumber)) {
      Alert.alert('Already Added', `${favorite.name} is already in the list`);
      return;
    }

    const newParticipant: Participant = {
      id: `fav_${favorite.id}_${Date.now()}`,
      name: favorite.name,
      phoneNumber: favorite.phoneNumber,
      source: 'favorite',
    };
    setParticipants([...participants, newParticipant]);
  };

  const handleAddFromGroup = (group: typeof mockQuickSelects.groups[0]) => {
    const newParticipants = group.members.filter(
      member => !participants.some(p => p.phoneNumber === member.phoneNumber)
    ).map(member => ({
      id: `grp_${group.id}_${member.id}_${Date.now()}`,
      name: member.name,
      phoneNumber: member.phoneNumber,
      source: 'group' as const,
    }));

    if (newParticipants.length === 0) {
      Alert.alert('Already Added', 'All members from this group are already in the list');
      return;
    }

    setParticipants([...participants, ...newParticipants]);
    Alert.alert('Added!', `Added ${newParticipants.length} members from ${group.name}`);
  };

  const handleCreateEvent = async () => {
    // Validate inputs
    if (!eventName.trim()) {
      Alert.alert('Error', 'Please enter an event name');
      return;
    }

    if (!selectedLocation) {
      Alert.alert('Error', 'Please select a location');
      return;
    }

    if (participants.length === 0) {
      Alert.alert('Error', 'Please add at least one participant');
      return;
    }

    try {
      setLoading(true);

      // Create event via API
      const response = await api.createEvent({
        name: eventName,
        scheduledTime: eventTime.toISOString(),
        destinationAddress: selectedLocation.fullAddress,
        destinationLatitude: selectedLocation.latitude!,
        destinationLongitude: selectedLocation.longitude!,
        participants: participants.map(p => ({
          name: p.name,
          phoneNumber: p.phoneNumber,
        })),
      });

      Alert.alert('Success', 'Event created successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('EventDetail', { eventId: response.event.id }),
        },
      ]);
    } catch (error) {
      console.error('Error creating event:', error);
      Alert.alert('Error', 'Failed to create event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      paddingHorizontal: SIZES.lg,
      paddingBottom: 40,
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
    dateTimeButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: SIZES.radiusSm,
      paddingHorizontal: SIZES.md,
      paddingVertical: SIZES.md,
      marginBottom: SIZES.md,
    },
    dateTimeText: {
      fontSize: SIZES.textBase,
      color: theme.colors.text,
      marginLeft: SIZES.sm,
      flex: 1,
    },
    participantInputRow: {
      flexDirection: 'row',
      gap: SIZES.sm,
      marginBottom: SIZES.md,
    },
    participantNameInput: {
      flex: 2,
    },
    participantPhoneInput: {
      flex: 1,
    },
    addButton: {
      marginBottom: SIZES.lg,
    },
    participantList: {
      marginTop: SIZES.sm,
    },
    participantItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: SIZES.radiusSm,
      padding: SIZES.md,
      marginBottom: SIZES.sm,
    },
    participantInfo: {
      flex: 1,
    },
    participantName: {
      fontSize: SIZES.textBase,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: SIZES.xs,
    },
    participantPhone: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
    },
    removeButton: {
      padding: SIZES.xs,
    },
    createButton: {
      marginTop: SIZES.lg,
    },
    quickSelectSection: {
      marginBottom: SIZES.lg,
    },
    quickSelectLabel: {
      fontSize: SIZES.textSm,
      fontWeight: '500',
      color: theme.colors.textSecondary,
      marginBottom: SIZES.sm,
    },
    quickSelectRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: SIZES.sm,
    },
    favoriteChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: SIZES.radiusFull,
      paddingHorizontal: SIZES.md,
      paddingVertical: SIZES.sm,
      gap: SIZES.xs,
    },
    favoriteChipText: {
      fontSize: SIZES.textSm,
      color: theme.colors.text,
      fontWeight: '500',
    },
    groupChip: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: SIZES.radiusMd,
      paddingHorizontal: SIZES.md,
      paddingVertical: SIZES.sm,
      gap: SIZES.sm,
    },
    groupChipText: {
      fontSize: SIZES.textSm,
      color: '#fff',
      fontWeight: '600',
    },
    groupChipCount: {
      fontSize: SIZES.textXs,
      color: 'rgba(255,255,255,0.8)',
    },
    sourceBadge: {
      backgroundColor: theme.colors.primary + '20',
      paddingHorizontal: SIZES.xs,
      paddingVertical: 2,
      borderRadius: SIZES.radiusSm,
      marginLeft: SIZES.xs,
    },
    sourceBadgeText: {
      fontSize: SIZES.textXs,
      color: theme.colors.primary,
      fontWeight: '500',
    },
    manageLinks: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: SIZES.lg,
      marginTop: SIZES.md,
      marginBottom: SIZES.lg,
    },
    manageLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SIZES.xs,
    },
    manageLinkText: {
      fontSize: SIZES.textSm,
      color: theme.colors.primary,
      fontWeight: '500',
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ScreenHeader title="Create Event" showBackButton />
        {/* Event Name */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Event Details</Text>
          <Input
            label="Event Name"
            placeholder="e.g., Dinner at Joe's"
            value={eventName}
            onChangeText={setEventName}
          />
        </View>

        {/* Date & Time */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>When</Text>

          <TouchableOpacity
            style={styles.dateTimeButton}
            onPress={() => setShowDatePicker(true)}
          >
            <MaterialIcons name="calendar-today" size={SIZES.iconMd} color={theme.colors.icon} />
            <Text style={styles.dateTimeText}>
              {eventTime.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dateTimeButton}
            onPress={() => setShowTimePicker(true)}
          >
            <MaterialIcons name="access-time" size={SIZES.iconMd} color={theme.colors.icon} />
            <Text style={styles.dateTimeText}>
              {eventTime.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
              })}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={eventTime}
              mode="date"
              display="default"
              onChange={(event, selectedDate) => {
                setShowDatePicker(false);
                if (selectedDate) {
                  setEventTime(selectedDate);
                }
              }}
            />
          )}

          {showTimePicker && (
            <DateTimePicker
              value={eventTime}
              mode="time"
              display="default"
              onChange={(event, selectedTime) => {
                setShowTimePicker(false);
                if (selectedTime) {
                  setEventTime(selectedTime);
                }
              }}
            />
          )}
        </View>

        {/* Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <AddressAutocomplete
            value={locationInput}
            onChangeText={setLocationInput}
            onSelectAddress={handleSelectLocation}
            placeholder="Enter event location"
          />
        </View>

        {/* Participants */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Invite Participants</Text>

          {/* Quick Select from Favorites */}
          <View style={styles.quickSelectSection}>
            <Text style={styles.quickSelectLabel}>Quick add from favorites:</Text>
            <View style={styles.quickSelectRow}>
              {mockQuickSelects.favorites.map((fav) => (
                <TouchableOpacity
                  key={fav.id}
                  style={styles.favoriteChip}
                  onPress={() => handleAddFromFavorite(fav)}
                >
                  <MaterialIcons name="star" size={16} color="#F59E0B" />
                  <Text style={styles.favoriteChipText}>{fav.name}</Text>
                  <MaterialIcons name="add" size={16} color={theme.colors.primary} />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Quick Select from Groups */}
          <View style={styles.quickSelectSection}>
            <Text style={styles.quickSelectLabel}>Add entire group:</Text>
            <View style={styles.quickSelectRow}>
              {mockQuickSelects.groups.map((group) => (
                <TouchableOpacity
                  key={group.id}
                  style={[styles.groupChip, { backgroundColor: group.color }]}
                  onPress={() => handleAddFromGroup(group)}
                >
                  <MaterialIcons
                    name={group.icon as keyof typeof MaterialIcons.glyphMap}
                    size={18}
                    color="#fff"
                  />
                  <View>
                    <Text style={styles.groupChipText}>{group.name}</Text>
                    <Text style={styles.groupChipCount}>{group.members.length} members</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Manage Links */}
          <View style={styles.manageLinks}>
            <TouchableOpacity
              style={styles.manageLink}
              onPress={() => navigation.navigate('Favorites')}
            >
              <MaterialIcons name="star-outline" size={16} color={theme.colors.primary} />
              <Text style={styles.manageLinkText}>Manage Favorites</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.manageLink}
              onPress={() => navigation.navigate('Groups')}
            >
              <MaterialIcons name="groups" size={16} color={theme.colors.primary} />
              <Text style={styles.manageLinkText}>Manage Groups</Text>
            </TouchableOpacity>
          </View>

          {/* Manual Add */}
          <Text style={styles.quickSelectLabel}>Or add manually:</Text>
          <View style={styles.participantInputRow}>
            <View style={styles.participantNameInput}>
              <Input
                placeholder="Name"
                value={participantName}
                onChangeText={setParticipantName}
              />
            </View>
            <View style={styles.participantPhoneInput}>
              <Input
                placeholder="Phone"
                value={participantPhone}
                onChangeText={setParticipantPhone}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <Button
            title="Add Participant"
            onPress={handleAddParticipant}
            variant="outline"
            style={styles.addButton}
          />

          {participants.length > 0 && (
            <View style={styles.participantList}>
              <Text style={styles.quickSelectLabel}>
                Invited ({participants.length}):
              </Text>
              {participants.map((participant) => (
                <View key={participant.id} style={styles.participantItem}>
                  <View style={styles.participantInfo}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={styles.participantName}>{participant.name}</Text>
                      {participant.source && participant.source !== 'manual' && (
                        <View style={styles.sourceBadge}>
                          <Text style={styles.sourceBadgeText}>
                            {participant.source === 'favorite' ? 'Favorite' : 'Group'}
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.participantPhone}>{participant.phoneNumber}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleRemoveParticipant(participant.id)}
                    style={styles.removeButton}
                  >
                    <MaterialIcons name="close" size={SIZES.iconMd} color={theme.colors.error} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Create Button */}
        <Button
          title="Create Event"
          onPress={handleCreateEvent}
          loading={loading}
          disabled={loading}
          fullWidth
          style={styles.createButton}
        />
      </ScrollView>
    </View>
  );
}
