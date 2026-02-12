/**
 * Favorites Screen
 * Quick access to favorite users, contacts, and groups
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  RefreshControl,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { SIZES } from '../constants';

type FavoritesScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Favorites'>;

interface Props {
  navigation: FavoritesScreenNavigationProp;
}

interface FavoriteUser {
  id: string;
  type: 'USER';
  name: string;
  phoneNumber?: string;
  email?: string;
  nickname?: string;
}

interface FavoriteGroup {
  id: string;
  type: 'GROUP';
  name: string;
  color: string;
  icon: string;
  memberCount: number;
  nickname?: string;
}

type Favorite = FavoriteUser | FavoriteGroup;

// Mock data
const mockFavorites: Favorite[] = [
  { id: 'f1', type: 'USER', name: 'Sarah Johnson', phoneNumber: '+1 (555) 123-4567', nickname: 'Sarah' },
  { id: 'f2', type: 'USER', name: 'Mike Chen', phoneNumber: '+1 (555) 234-5678' },
  { id: 'f3', type: 'GROUP', name: 'Work Team', color: '#3B82F6', icon: 'groups', memberCount: 8 },
  { id: 'f4', type: 'USER', name: 'Mom', phoneNumber: '+1 (555) 345-6789' },
  { id: 'f5', type: 'GROUP', name: 'Game Night Crew', color: '#9C27B0', icon: 'sports-esports', memberCount: 6 },
  { id: 'f6', type: 'USER', name: 'Alex Rodriguez', phoneNumber: '+1 (555) 456-7890' },
];

// Mock recent users from events (people you've recently invited or been in events with)
interface RecentUser {
  id: string;
  name: string;
  phoneNumber?: string;
  email?: string;
  lastEventName: string;
  lastEventDate: string;
}

const mockRecentUsers: RecentUser[] = [
  { id: 'r1', name: 'Emily Davis', phoneNumber: '+1 (555) 111-2222', lastEventName: 'Friday Game Night', lastEventDate: '2 days ago' },
  { id: 'r2', name: 'James Wilson', phoneNumber: '+1 (555) 222-3333', lastEventName: 'Friday Game Night', lastEventDate: '2 days ago' },
  { id: 'r3', name: 'Lisa Anderson', phoneNumber: '+1 (555) 333-4444', lastEventName: 'Brunch @ Café Luna', lastEventDate: '5 days ago' },
  { id: 'r4', name: 'David Kim', phoneNumber: '+1 (555) 444-5555', lastEventName: 'Team Standup', lastEventDate: '1 week ago' },
  { id: 'r5', name: 'Rachel Green', phoneNumber: '+1 (555) 555-6666', lastEventName: 'Birthday Dinner', lastEventDate: '1 week ago' },
  { id: 'r6', name: 'Chris Martinez', phoneNumber: '+1 (555) 666-7777', lastEventName: 'Movie Night', lastEventDate: '2 weeks ago' },
];

export default function FavoritesScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const [favorites, setFavorites] = useState<Favorite[]>(mockFavorites);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>(mockRecentUsers);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRecentModal, setShowRecentModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'users' | 'groups'>('all');

  // Add contact form
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactNickname, setNewContactNickname] = useState('');

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleRemoveFavorite = (favoriteId: string) => {
    Alert.alert(
      'Remove Favorite',
      'Remove from favorites?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => setFavorites(favorites.filter((f) => f.id !== favoriteId)),
        },
      ]
    );
  };

  const handleAddContact = () => {
    if (!newContactName.trim()) {
      Alert.alert('Error', 'Please enter a name');
      return;
    }

    const newFavorite: FavoriteUser = {
      id: `f${Date.now()}`,
      type: 'USER',
      name: newContactName,
      phoneNumber: newContactPhone || undefined,
      nickname: newContactNickname || undefined,
    };

    setFavorites([newFavorite, ...favorites]);
    setShowAddModal(false);
    setNewContactName('');
    setNewContactPhone('');
    setNewContactNickname('');
    Alert.alert('Added!', `${newContactName} has been added to favorites`);
  };

  const handleAddFromRecent = (recentUser: RecentUser) => {
    // Check if already a favorite
    const isAlreadyFavorite = favorites.some(
      (f) => f.type === 'USER' && (f as FavoriteUser).phoneNumber === recentUser.phoneNumber
    );

    if (isAlreadyFavorite) {
      Alert.alert('Already a Favorite', `${recentUser.name} is already in your favorites`);
      return;
    }

    const newFavorite: FavoriteUser = {
      id: `f${Date.now()}`,
      type: 'USER',
      name: recentUser.name,
      phoneNumber: recentUser.phoneNumber,
      email: recentUser.email,
    };

    setFavorites([newFavorite, ...favorites]);
    // Remove from recent users list after adding
    setRecentUsers(recentUsers.filter((u) => u.id !== recentUser.id));
    Alert.alert('Added!', `${recentUser.name} has been added to favorites`);
  };

  // Filter out recent users who are already favorites
  const availableRecentUsers = recentUsers.filter(
    (recent) => !favorites.some(
      (f) => f.type === 'USER' && (f as FavoriteUser).phoneNumber === recent.phoneNumber
    )
  );

  const handleInviteToEvent = (favorite: Favorite) => {
    Alert.alert(
      'Invite to Event',
      `Invite ${favorite.name} to an event?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create Event',
          onPress: () => {
            // Navigate to CreateEvent with favorite pre-selected
            // navigation.navigate('CreateEvent', { invitees: [favorite] });
            Alert.alert('Coming Soon', 'Create event with favorite');
          },
        },
      ]
    );
  };

  const filteredFavorites = favorites.filter((f) => {
    if (filter === 'all') return true;
    if (filter === 'users') return f.type === 'USER';
    if (filter === 'groups') return f.type === 'GROUP';
    return true;
  });

  const userCount = favorites.filter((f) => f.type === 'USER').length;
  const groupCount = favorites.filter((f) => f.type === 'GROUP').length;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.backgroundSecondary,
    },
    content: {
      padding: SIZES.lg,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: SIZES.lg,
    },
    title: {
      fontSize: SIZES.textXl,
      fontWeight: '700',
      color: theme.colors.text,
    },
    subtitle: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
      marginTop: SIZES.xs,
    },
    addButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: SIZES.radiusFull,
      padding: SIZES.md,
    },
    filterTabs: {
      flexDirection: 'row',
      marginBottom: SIZES.lg,
      backgroundColor: theme.colors.surface,
      borderRadius: SIZES.radiusMd,
      padding: SIZES.xs,
    },
    filterTab: {
      flex: 1,
      paddingVertical: SIZES.sm,
      alignItems: 'center',
      borderRadius: SIZES.radiusSm,
    },
    filterTabActive: {
      backgroundColor: theme.colors.primary,
    },
    filterTabText: {
      fontSize: SIZES.textSm,
      fontWeight: '500',
      color: theme.colors.textSecondary,
    },
    filterTabTextActive: {
      color: '#fff',
    },
    favoriteCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: SIZES.md,
      backgroundColor: theme.colors.surface,
      borderRadius: SIZES.radiusMd,
      marginBottom: SIZES.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    favoriteIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
    },
    userIcon: {
      backgroundColor: theme.colors.surfaceSecondary,
    },
    favoriteInfo: {
      flex: 1,
      marginLeft: SIZES.md,
    },
    favoriteName: {
      fontSize: SIZES.textBase,
      fontWeight: '600',
      color: theme.colors.text,
    },
    favoriteSubtext: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
      marginTop: SIZES.xs,
    },
    favoriteNickname: {
      fontSize: SIZES.textXs,
      color: theme.colors.primary,
      fontWeight: '500',
      marginTop: SIZES.xs,
    },
    favoriteActions: {
      flexDirection: 'row',
      gap: SIZES.sm,
    },
    actionIcon: {
      padding: SIZES.sm,
    },
    typeBadge: {
      position: 'absolute',
      bottom: -2,
      right: -2,
      backgroundColor: theme.colors.primary,
      borderRadius: 10,
      width: 20,
      height: 20,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: theme.colors.surface,
    },
    emptyState: {
      alignItems: 'center',
      padding: SIZES.xxl,
    },
    emptyText: {
      fontSize: SIZES.textMd,
      color: theme.colors.textSecondary,
      marginTop: SIZES.md,
      textAlign: 'center',
    },
    modalContainer: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: SIZES.lg,
      paddingTop: 60,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    modalTitle: {
      fontSize: SIZES.textLg,
      fontWeight: '600',
      color: theme.colors.text,
    },
    modalDone: {
      fontSize: SIZES.textBase,
      fontWeight: '600',
      color: theme.colors.primary,
    },
    modalContent: {
      padding: SIZES.lg,
    },
    tipCard: {
      backgroundColor: theme.colors.primaryLight + '20',
      borderRadius: SIZES.radiusMd,
      padding: SIZES.md,
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: SIZES.lg,
    },
    tipText: {
      flex: 1,
      marginLeft: SIZES.sm,
      fontSize: SIZES.textSm,
      color: theme.colors.text,
    },
    recentSection: {
      marginBottom: SIZES.lg,
    },
    recentHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: SIZES.md,
    },
    recentTitle: {
      fontSize: SIZES.textBase,
      fontWeight: '600',
      color: theme.colors.text,
    },
    recentSubtitle: {
      fontSize: SIZES.textXs,
      color: theme.colors.textSecondary,
    },
    viewAllButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SIZES.xs,
    },
    viewAllText: {
      fontSize: SIZES.textSm,
      color: theme.colors.primary,
      fontWeight: '500',
    },
    recentScroll: {
      paddingBottom: SIZES.sm,
    },
    recentCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: SIZES.radiusMd,
      padding: SIZES.md,
      marginRight: SIZES.sm,
      width: 160,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    recentCardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: SIZES.sm,
    },
    recentAvatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.colors.surfaceSecondary,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: SIZES.sm,
    },
    recentName: {
      fontSize: SIZES.textSm,
      fontWeight: '600',
      color: theme.colors.text,
      flex: 1,
    },
    recentEventInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SIZES.xs,
      marginBottom: SIZES.sm,
    },
    recentEventText: {
      fontSize: SIZES.textXs,
      color: theme.colors.textSecondary,
      flex: 1,
    },
    recentAddButton: {
      backgroundColor: theme.colors.primary + '15',
      borderRadius: SIZES.radiusSm,
      paddingVertical: SIZES.xs,
      alignItems: 'center',
    },
    recentAddText: {
      fontSize: SIZES.textSm,
      color: theme.colors.primary,
      fontWeight: '600',
    },
    recentModalCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: SIZES.md,
      backgroundColor: theme.colors.surface,
      borderRadius: SIZES.radiusMd,
      marginBottom: SIZES.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    recentModalInfo: {
      flex: 1,
      marginLeft: SIZES.md,
    },
    recentModalName: {
      fontSize: SIZES.textBase,
      fontWeight: '600',
      color: theme.colors.text,
    },
    recentModalEvent: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
      marginTop: SIZES.xs,
    },
    recentModalDate: {
      fontSize: SIZES.textXs,
      color: theme.colors.textTertiary,
      marginTop: SIZES.xs,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Favorites</Text>
            <Text style={styles.subtitle}>
              {userCount} people • {groupCount} groups
            </Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={() => setShowAddModal(true)}>
            <MaterialIcons name="person-add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Recent Users Section */}
        {availableRecentUsers.length > 0 && (
          <View style={styles.recentSection}>
            <View style={styles.recentHeader}>
              <View>
                <Text style={styles.recentTitle}>Recent People</Text>
                <Text style={styles.recentSubtitle}>From your past events</Text>
              </View>
              <TouchableOpacity
                style={styles.viewAllButton}
                onPress={() => setShowRecentModal(true)}
              >
                <Text style={styles.viewAllText}>View All</Text>
                <MaterialIcons name="chevron-right" size={16} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recentScroll}
            >
              {availableRecentUsers.slice(0, 5).map((recent) => (
                <View key={recent.id} style={styles.recentCard}>
                  <View style={styles.recentCardHeader}>
                    <View style={styles.recentAvatar}>
                      <MaterialIcons name="person" size={20} color={theme.colors.icon} />
                    </View>
                    <Text style={styles.recentName} numberOfLines={1}>
                      {recent.name}
                    </Text>
                  </View>
                  <View style={styles.recentEventInfo}>
                    <MaterialIcons name="event" size={12} color={theme.colors.textTertiary} />
                    <Text style={styles.recentEventText} numberOfLines={1}>
                      {recent.lastEventName}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.recentAddButton}
                    onPress={() => handleAddFromRecent(recent)}
                  >
                    <Text style={styles.recentAddText}>+ Add to Favorites</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Filter Tabs */}
        <View style={styles.filterTabs}>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.filterTabText, filter === 'all' && styles.filterTabTextActive]}>
              All ({favorites.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'users' && styles.filterTabActive]}
            onPress={() => setFilter('users')}
          >
            <Text style={[styles.filterTabText, filter === 'users' && styles.filterTabTextActive]}>
              People ({userCount})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'groups' && styles.filterTabActive]}
            onPress={() => setFilter('groups')}
          >
            <Text style={[styles.filterTabText, filter === 'groups' && styles.filterTabTextActive]}>
              Groups ({groupCount})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Favorites List */}
        {filteredFavorites.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="star-outline" size={64} color={theme.colors.iconLight} />
            <Text style={styles.emptyText}>
              {filter === 'all'
                ? 'No favorites yet.\nAdd people and groups for quick access!'
                : filter === 'users'
                ? 'No favorite people yet.'
                : 'No favorite groups yet.'}
            </Text>
          </View>
        ) : (
          filteredFavorites.map((favorite) => (
            <TouchableOpacity
              key={favorite.id}
              style={styles.favoriteCard}
              onPress={() => handleInviteToEvent(favorite)}
            >
              <View style={{ position: 'relative' }}>
                <View
                  style={[
                    styles.favoriteIcon,
                    favorite.type === 'USER'
                      ? styles.userIcon
                      : { backgroundColor: (favorite as FavoriteGroup).color },
                  ]}
                >
                  <MaterialIcons
                    name={
                      favorite.type === 'USER'
                        ? 'person'
                        : ((favorite as FavoriteGroup).icon as keyof typeof MaterialIcons.glyphMap)
                    }
                    size={24}
                    color={favorite.type === 'USER' ? theme.colors.icon : '#fff'}
                  />
                </View>
                <View style={styles.typeBadge}>
                  <MaterialIcons
                    name={favorite.type === 'USER' ? 'person' : 'groups'}
                    size={12}
                    color="#fff"
                  />
                </View>
              </View>

              <View style={styles.favoriteInfo}>
                <Text style={styles.favoriteName}>{favorite.name}</Text>
                {favorite.type === 'USER' && (favorite as FavoriteUser).phoneNumber && (
                  <Text style={styles.favoriteSubtext}>
                    {(favorite as FavoriteUser).phoneNumber}
                  </Text>
                )}
                {favorite.type === 'GROUP' && (
                  <Text style={styles.favoriteSubtext}>
                    {(favorite as FavoriteGroup).memberCount} members
                  </Text>
                )}
                {favorite.nickname && (
                  <Text style={styles.favoriteNickname}>"{favorite.nickname}"</Text>
                )}
              </View>

              <View style={styles.favoriteActions}>
                <TouchableOpacity
                  style={styles.actionIcon}
                  onPress={() => handleInviteToEvent(favorite)}
                >
                  <MaterialIcons name="event" size={20} color={theme.colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionIcon}
                  onPress={() => handleRemoveFavorite(favorite.id)}
                >
                  <MaterialIcons name="star" size={20} color="#F59E0B" />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Add Contact Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <MaterialIcons name="close" size={24} color={theme.colors.icon} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add to Favorites</Text>
            <TouchableOpacity onPress={handleAddContact}>
              <Text style={styles.modalDone}>Add</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.tipCard}>
              <MaterialIcons name="lightbulb" size={24} color={theme.colors.primary} />
              <Text style={styles.tipText}>
                Add people you frequently invite to events for quick access when creating new events.
              </Text>
            </View>

            <Input
              label="Name"
              placeholder="Enter name"
              value={newContactName}
              onChangeText={setNewContactName}
            />

            <Input
              label="Phone Number (optional)"
              placeholder="+1 (555) 123-4567"
              value={newContactPhone}
              onChangeText={setNewContactPhone}
              keyboardType="phone-pad"
            />

            <Input
              label="Nickname (optional)"
              placeholder="e.g., Best Friend, Coworker"
              value={newContactNickname}
              onChangeText={setNewContactNickname}
            />

            <Button
              title="Or Select from Groups"
              variant="outline"
              onPress={() => {
                setShowAddModal(false);
                navigation.navigate('Groups');
              }}
              style={{ marginTop: SIZES.lg }}
            />

            {/* Recent Users in Add Modal */}
            {availableRecentUsers.length > 0 && (
              <>
                <Text style={[styles.recentTitle, { marginTop: SIZES.xl, marginBottom: SIZES.md }]}>
                  Or add from recent events:
                </Text>
                {availableRecentUsers.slice(0, 3).map((recent) => (
                  <TouchableOpacity
                    key={recent.id}
                    style={styles.recentModalCard}
                    onPress={() => {
                      handleAddFromRecent(recent);
                      setShowAddModal(false);
                    }}
                  >
                    <View style={styles.recentAvatar}>
                      <MaterialIcons name="person" size={20} color={theme.colors.icon} />
                    </View>
                    <View style={styles.recentModalInfo}>
                      <Text style={styles.recentModalName}>{recent.name}</Text>
                      <Text style={styles.recentModalEvent}>{recent.lastEventName}</Text>
                      <Text style={styles.recentModalDate}>{recent.lastEventDate}</Text>
                    </View>
                    <MaterialIcons name="add-circle" size={24} color={theme.colors.primary} />
                  </TouchableOpacity>
                ))}
              </>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* Recent Users Modal */}
      <Modal
        visible={showRecentModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowRecentModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowRecentModal(false)}>
              <MaterialIcons name="close" size={24} color={theme.colors.icon} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Recent People</Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.tipCard}>
              <MaterialIcons name="history" size={24} color={theme.colors.primary} />
              <Text style={styles.tipText}>
                People from your recent events. Tap to add them to your favorites for quick access!
              </Text>
            </View>

            {availableRecentUsers.length === 0 ? (
              <View style={styles.emptyState}>
                <MaterialIcons name="people-outline" size={48} color={theme.colors.iconLight} />
                <Text style={styles.emptyText}>
                  All recent people have been added to favorites!
                </Text>
              </View>
            ) : (
              availableRecentUsers.map((recent) => (
                <TouchableOpacity
                  key={recent.id}
                  style={styles.recentModalCard}
                  onPress={() => handleAddFromRecent(recent)}
                >
                  <View style={[styles.recentAvatar, { width: 44, height: 44, borderRadius: 22 }]}>
                    <MaterialIcons name="person" size={24} color={theme.colors.icon} />
                  </View>
                  <View style={styles.recentModalInfo}>
                    <Text style={styles.recentModalName}>{recent.name}</Text>
                    {recent.phoneNumber && (
                      <Text style={styles.favoriteSubtext}>{recent.phoneNumber}</Text>
                    )}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                      <MaterialIcons name="event" size={12} color={theme.colors.textTertiary} />
                      <Text style={styles.recentModalDate}>
                        {recent.lastEventName} • {recent.lastEventDate}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleAddFromRecent(recent)}
                    style={{ padding: SIZES.sm }}
                  >
                    <MaterialIcons name="star-outline" size={24} color={theme.colors.primary} />
                  </TouchableOpacity>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
