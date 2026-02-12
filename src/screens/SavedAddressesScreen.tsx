/**
 * Saved Addresses Screen
 * Manage user's saved addresses with autocomplete
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS } from '../constants';
import AddressAutocomplete from '../components/AddressAutocomplete';
import type { Address, AddressSuggestion } from '@arriv/shared';

export default function SavedAddressesScreen() {
  const { theme, isDark } = useTheme();
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAddress, setNewAddress] = useState('');
  const [selectedSuggestion, setSelectedSuggestion] = useState<AddressSuggestion | null>(null);
  const [label, setLabel] = useState('');

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const response = await api.getUserAddresses(user.id);
      setAddresses(response.addresses);
    } catch (error) {
      console.error('Failed to load addresses:', error);
      Alert.alert('Error', 'Failed to load addresses');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSuggestion = (suggestion: AddressSuggestion) => {
    setSelectedSuggestion(suggestion);
    setNewAddress(suggestion.fullAddress);
  };

  const handleSaveAddress = async () => {
    if (!selectedSuggestion) {
      Alert.alert('Error', 'Please select an address from the suggestions');
      return;
    }

    if (!user) return;

    try {
      await api.createAddress({
        userId: user.id,
        fullAddress: selectedSuggestion.fullAddress,
        street: selectedSuggestion.street,
        street2: selectedSuggestion.street2,
        city: selectedSuggestion.city,
        state: selectedSuggestion.state,
        postalCode: selectedSuggestion.postalCode,
        country: selectedSuggestion.country,
        latitude: selectedSuggestion.latitude,
        longitude: selectedSuggestion.longitude,
        placeId: selectedSuggestion.placeId,
        label: label || undefined,
      });

      Alert.alert('Success', 'Address saved successfully');
      setShowAddModal(false);
      setNewAddress('');
      setLabel('');
      setSelectedSuggestion(null);
      loadAddresses();
    } catch (error) {
      console.error('Failed to save address:', error);
      Alert.alert('Error', 'Failed to save address');
    }
  };

  const handleDeleteAddress = (addressId: string) => {
    Alert.alert(
      'Delete Address',
      'Are you sure you want to delete this address?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.deleteAddress(addressId);
              loadAddresses();
            } catch (error) {
              console.error('Failed to delete address:', error);
              Alert.alert('Error', 'Failed to delete address');
            }
          },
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
      paddingHorizontal: 16,
      paddingBottom: 100,
    },
    loader: {
      flex: 1,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 80,
      paddingHorizontal: 40,
    },
    emptyIcon: {
      marginBottom: 16,
    },
    emptyText: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 8,
    },
    emptySubtext: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    addressItem: {
      backgroundColor: theme.colors.card,
      padding: 16,
      borderRadius: 16,
      marginBottom: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.2 : 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    addressInfo: {
      flex: 1,
    },
    labelBadge: {
      backgroundColor: COLORS.primary,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      alignSelf: 'flex-start',
      marginBottom: 8,
    },
    labelText: {
      color: COLORS.white,
      fontSize: 12,
      fontWeight: '600',
    },
    addressText: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.colors.text,
      marginBottom: 4,
    },
    addressSubtext: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginBottom: 4,
    },
    verifiedBadge: {
      marginTop: 4,
    },
    verifiedText: {
      fontSize: 12,
      color: COLORS.success,
      fontWeight: '500',
    },
    deleteButton: {
      padding: 8,
    },
    deleteButtonText: {
      color: COLORS.error,
      fontWeight: '600',
    },
    // Modal styles
    modalContainer: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.colors.text,
    },
    cancelButton: {
      color: COLORS.primary,
      fontSize: 16,
    },
    saveButton: {
      color: COLORS.primary,
      fontSize: 16,
      fontWeight: '600',
    },
    saveButtonDisabled: {
      color: theme.colors.textTertiary,
    },
    modalContent: {
      padding: 16,
    },
    inputLabel: {
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 8,
      color: theme.colors.text,
    },
    addressInput: {
      marginBottom: 16,
    },
    textInput: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 12,
      padding: 12,
      fontSize: 16,
      backgroundColor: theme.colors.surface,
      color: theme.colors.text,
      marginBottom: 16,
    },
    selectedInfo: {
      backgroundColor: `${COLORS.primary}08`,
      padding: 12,
      borderRadius: 12,
      marginBottom: 16,
      borderLeftWidth: 3,
      borderLeftColor: COLORS.primary,
    },
    selectedLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.textSecondary,
      marginBottom: 4,
    },
    selectedText: {
      fontSize: 14,
      color: theme.colors.text,
      marginBottom: 4,
    },
    coordsText: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      fontFamily: 'monospace',
    },
    hint: {
      fontSize: 13,
      color: theme.colors.textTertiary,
      fontStyle: 'italic',
      marginTop: 8,
    },
  });

  if (loading) {
    return (
      <View style={styles.container}>
        <ScreenHeader title="Saved Addresses" showBackButton />
        <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Saved Addresses"
          showBackButton
          actionButton={{
            icon: 'add',
            onPress: () => setShowAddModal(true),
          }}
        />

        {addresses.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons
              name="place"
              size={64}
              color={theme.colors.textTertiary}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyText}>No saved addresses yet</Text>
            <Text style={styles.emptySubtext}>
              Add your frequently used addresses for quick access
            </Text>
          </View>
        ) : (
          addresses.map((item) => (
            <View key={item.id} style={styles.addressItem}>
              <View style={styles.addressInfo}>
                {item.label && (
                  <View style={styles.labelBadge}>
                    <Text style={styles.labelText}>{item.label}</Text>
                  </View>
                )}
                <Text style={styles.addressText}>{item.fullAddress}</Text>
                {item.city && item.state && (
                  <Text style={styles.addressSubtext}>
                    {item.city}, {item.state} {item.postalCode}
                  </Text>
                )}
                {item.isVerified && (
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedText}>Verified</Text>
                  </View>
                )}
              </View>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDeleteAddress(item.id)}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      {/* Add Address Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add Address</Text>
            <TouchableOpacity
              onPress={handleSaveAddress}
              disabled={!selectedSuggestion}
            >
              <Text
                style={[
                  styles.saveButton,
                  !selectedSuggestion && styles.saveButtonDisabled,
                ]}
              >
                Save
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.inputLabel}>Address *</Text>
            <AddressAutocomplete
              value={newAddress}
              onChangeText={setNewAddress}
              onSelectAddress={handleSelectSuggestion}
              placeholder="Start typing an address..."
              style={styles.addressInput}
            />

            {selectedSuggestion && (
              <View style={styles.selectedInfo}>
                <Text style={styles.selectedLabel}>Selected Address:</Text>
                <Text style={styles.selectedText}>
                  {selectedSuggestion.fullAddress}
                </Text>
                {selectedSuggestion.latitude && selectedSuggestion.longitude && (
                  <Text style={styles.coordsText}>
                    {selectedSuggestion.latitude.toFixed(6)},{' '}
                    {selectedSuggestion.longitude.toFixed(6)}
                  </Text>
                )}
              </View>
            )}

            <Text style={styles.inputLabel}>Label (Optional)</Text>
            <TextInput
              value={label}
              onChangeText={setLabel}
              placeholder="e.g., Home, Work, Gym"
              placeholderTextColor={theme.colors.textTertiary}
              style={styles.textInput}
            />

            <Text style={styles.hint}>
              Start typing and select from the suggestions. Powered by Geoapify.
            </Text>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
