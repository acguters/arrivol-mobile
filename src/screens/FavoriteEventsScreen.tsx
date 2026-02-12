/**
 * Favorite Events Screen
 * Management page to list, create, and delete favorite events
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, SIZES } from '../constants';
import { mockFavoriteEvents, FavoriteEvent } from '../data/mockData';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function FavoriteEventsScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [favorites, setFavorites] = useState<FavoriteEvent[]>(mockFavoriteEvents);

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Delete Favorite',
      `Are you sure you want to delete "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => setFavorites(prev => prev.filter(f => f.id !== id)),
        },
      ]
    );
  };

  const handleQuickCreate = (favorite: FavoriteEvent) => {
    Alert.alert(
      favorite.name,
      `Create event with ${favorite.baseParticipants.length} participant${favorite.baseParticipants.length !== 1 ? 's' : ''}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create Event',
          onPress: () => {
            Alert.alert('Event Created', `"${favorite.name}" has been created.`);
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
    content: {
      paddingHorizontal: SIZES.lg,
      paddingBottom: 40,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 60,
    },
    emptyIcon: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: theme.colors.badgeBackground,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    emptyTitle: {
      fontSize: SIZES.textLg,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 6,
    },
    emptyText: {
      fontSize: SIZES.textBase,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      paddingHorizontal: 40,
    },
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: SIZES.radiusLg,
      padding: SIZES.lg,
      marginBottom: SIZES.md,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: SIZES.md,
    },
    cardIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: SIZES.md,
    },
    cardInfo: {
      flex: 1,
    },
    cardName: {
      fontSize: SIZES.textMd,
      fontWeight: '700',
      color: theme.colors.text,
      marginBottom: 2,
    },
    cardDescription: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
    },
    cardMeta: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: SIZES.sm,
      marginBottom: SIZES.md,
    },
    metaBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.backgroundTertiary,
      paddingHorizontal: SIZES.sm,
      paddingVertical: 4,
      borderRadius: SIZES.radiusSm,
      gap: 4,
    },
    metaText: {
      fontSize: SIZES.textXs,
      color: theme.colors.textSecondary,
      fontWeight: '500',
    },
    participantsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: SIZES.sm,
      marginBottom: SIZES.md,
    },
    participantChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.backgroundTertiary,
      paddingHorizontal: SIZES.sm,
      paddingVertical: 6,
      borderRadius: 16,
      gap: 4,
    },
    participantAvatar: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: COLORS.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    participantAvatarText: {
      fontSize: 8,
      fontWeight: '700',
      color: COLORS.white,
    },
    participantName: {
      fontSize: SIZES.textSm,
      color: theme.colors.text,
      fontWeight: '500',
    },
    cardActions: {
      flexDirection: 'row',
      gap: SIZES.sm,
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderLight,
      paddingTop: SIZES.md,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: SIZES.sm,
      borderRadius: SIZES.radiusMd,
      gap: 6,
    },
    createButton: {
      backgroundColor: COLORS.primary + '15',
    },
    editButton: {
      backgroundColor: theme.colors.backgroundTertiary,
    },
    deleteButton: {
      backgroundColor: COLORS.error + '15',
    },
    actionText: {
      fontSize: SIZES.textSm,
      fontWeight: '600',
    },
  });

  const getInitials = (name: string) =>
    name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Favorite Events"
          showBackButton
          actionButton={{
            icon: 'add',
            onPress: () => navigation.navigate('CreateFavoriteEvent'),
          }}
        />
        {favorites.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <MaterialIcons name="star" size={36} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>No Favorite Events</Text>
            <Text style={styles.emptyText}>
              Save events you create often for quick access
            </Text>
          </View>
        ) : (
          favorites.map((favorite) => (
            <View key={favorite.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={[styles.cardIcon, { backgroundColor: favorite.color }]}>
                  <MaterialIcons
                    name={favorite.icon as keyof typeof MaterialIcons.glyphMap}
                    size={24}
                    color={COLORS.white}
                  />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardName}>{favorite.name}</Text>
                  {favorite.description && (
                    <Text style={styles.cardDescription} numberOfLines={1}>
                      {favorite.description}
                    </Text>
                  )}
                </View>
              </View>

              <View style={styles.cardMeta}>
                <View style={styles.metaBadge}>
                  <MaterialIcons name="people" size={12} color={theme.colors.textSecondary} />
                  <Text style={styles.metaText}>
                    {favorite.baseParticipants.length} participant{favorite.baseParticipants.length !== 1 ? 's' : ''}
                  </Text>
                </View>
                <View style={styles.metaBadge}>
                  <MaterialIcons name="repeat" size={12} color={theme.colors.textSecondary} />
                  <Text style={styles.metaText}>Used {favorite.usageCount}x</Text>
                </View>
                {favorite.location?.name && (
                  <View style={styles.metaBadge}>
                    <MaterialIcons name="place" size={12} color={theme.colors.textSecondary} />
                    <Text style={styles.metaText}>{favorite.location.name}</Text>
                  </View>
                )}
              </View>

              <View style={styles.participantsRow}>
                {favorite.baseParticipants.slice(0, 5).map((p) => (
                  <View key={p.id} style={styles.participantChip}>
                    <View style={styles.participantAvatar}>
                      <Text style={styles.participantAvatarText}>{getInitials(p.name)}</Text>
                    </View>
                    <Text style={styles.participantName}>{p.name.split(' ')[0]}</Text>
                  </View>
                ))}
                {favorite.baseParticipants.length > 5 && (
                  <View style={styles.participantChip}>
                    <Text style={styles.participantName}>
                      +{favorite.baseParticipants.length - 5} more
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.createButton]}
                  onPress={() => handleQuickCreate(favorite)}
                >
                  <MaterialIcons name="add-circle-outline" size={16} color={COLORS.primary} />
                  <Text style={[styles.actionText, { color: COLORS.primary }]}>Create</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => navigation.navigate('CreateFavoriteEvent', { eventId: favorite.id })}
                >
                  <MaterialIcons name="edit" size={16} color={theme.colors.textSecondary} />
                  <Text style={[styles.actionText, { color: theme.colors.textSecondary }]}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => handleDelete(favorite.id, favorite.name)}
                >
                  <MaterialIcons name="delete-outline" size={16} color={COLORS.error} />
                  <Text style={[styles.actionText, { color: COLORS.error }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
