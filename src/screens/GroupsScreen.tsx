/**
 * Social Screen
 * Contacts and Groups tabs
 */

import React, { useState, useEffect } from 'react';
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
  Platform,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MaterialIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { SIZES, COLORS as THEME_COLORS } from '../constants';
import { mockContacts, mockGroups as sharedMockGroups, type MockContact, type MockGroup, type MockGroupMember } from '../data/mockData';

type GroupsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Groups'>;

interface Props {
  navigation: GroupsScreenNavigationProp;
}

// Use shared types from mockData
type GroupMember = MockGroupMember;
type Group = MockGroup;

// Tab types
type TabType = 'contacts' | 'groups';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#9C27B0', '#EC4899', '#06B6D4', '#84CC16'];
const ICONS = ['groups', 'home', 'work', 'sports-esports', 'restaurant', 'fitness-center', 'school', 'favorite'];

export default function GroupsScreen({ navigation }: Props) {
  const { theme, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<TabType>('contacts');
  const [groups, setGroups] = useState<Group[]>(sharedMockGroups);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showGroupDetail, setShowGroupDetail] = useState<Group | null>(null);
  const [showAddMember, setShowAddMember] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Create group form
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDescription, setNewGroupDescription] = useState('');
  const [newGroupColor, setNewGroupColor] = useState(COLORS[0]);
  const [newGroupIcon, setNewGroupIcon] = useState(ICONS[0]);

  // Add member form
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberPhone, setNewMemberPhone] = useState('');

  // CSV import state
  const [importedMembers, setImportedMembers] = useState<{ name: string; phoneNumber: string }[]>([]);

  // Parse CSV content
  const parseCSV = (csvContent: string): { name: string; phoneNumber: string }[] => {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 2) return []; // Need header + at least one row

    const headers = lines[0].toLowerCase().split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));

    const nameIndex = headers.findIndex(h => h.includes('name'));
    const phoneIndex = headers.findIndex(h => h.includes('phone') || h.includes('number') || h.includes('mobile'));

    if (nameIndex === -1) {
      throw new Error('CSV must have a "name" column');
    }

    return lines.slice(1).map(line => {
      // Handle quoted values
      const values: string[] = [];
      let current = '';
      let inQuotes = false;

      for (const char of line) {
        if (char === '"' || char === "'") {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      values.push(current.trim());

      return {
        name: values[nameIndex]?.replace(/^["']|["']$/g, '') || '',
        phoneNumber: phoneIndex !== -1 ? values[phoneIndex]?.replace(/^["']|["']$/g, '') || '' : '',
      };
    }).filter(member => member.name.trim());
  };

  // Handle CSV file import
  const handleCSVImport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/comma-separated-values', 'application/csv', '*/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];

      // Check if it's a CSV file
      if (!file.name?.toLowerCase().endsWith('.csv')) {
        Alert.alert('Invalid File', 'Please select a CSV file.');
        return;
      }

      const content = await FileSystem.readAsStringAsync(file.uri);
      const members = parseCSV(content);

      if (members.length === 0) {
        Alert.alert('No Members Found', 'No valid members found in the CSV file. Make sure it has a "name" column.');
        return;
      }

      setImportedMembers(members);
      Alert.alert(
        'Import Successful',
        `Found ${members.length} member${members.length > 1 ? 's' : ''}. Create a group to add them.`,
        [
          { text: 'Cancel', style: 'cancel', onPress: () => setImportedMembers([]) },
          { text: 'Create Group', onPress: () => setShowCreateModal(true) },
        ]
      );
    } catch (error: any) {
      console.error('CSV import error:', error);
      Alert.alert('Import Error', error.message || 'Failed to import CSV file. Make sure it has a "name" column.');
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleCreateGroup = () => {
    if (!newGroupName.trim()) {
      Alert.alert('Error', 'Please enter a group name');
      return;
    }

    // Convert imported members to GroupMember format
    const importedGroupMembers: GroupMember[] = importedMembers.map((m, index) => ({
      id: `imported_${Date.now()}_${index}`,
      name: m.name,
      phoneNumber: m.phoneNumber || undefined,
    }));

    const newGroup: Group = {
      id: `g${Date.now()}`,
      name: newGroupName,
      description: newGroupDescription || undefined,
      color: newGroupColor,
      icon: newGroupIcon,
      memberCount: importedGroupMembers.length,
      members: importedGroupMembers,
    };

    setGroups([newGroup, ...groups]);
    setShowCreateModal(false);
    resetCreateForm();

    const memberMsg = importedGroupMembers.length > 0
      ? ` with ${importedGroupMembers.length} member${importedGroupMembers.length > 1 ? 's' : ''}`
      : '';
    Alert.alert('Success', `Group created${memberMsg}!`);
  };

  const handleDeleteGroup = (groupId: string) => {
    Alert.alert(
      'Delete Group',
      'Are you sure you want to delete this group?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setGroups(groups.filter((g) => g.id !== groupId));
            setShowGroupDetail(null);
          },
        },
      ]
    );
  };

  const handleAddMember = () => {
    if (!newMemberName.trim()) {
      Alert.alert('Error', 'Please enter a name');
      return;
    }

    if (showGroupDetail) {
      const newMember: GroupMember = {
        id: `m${Date.now()}`,
        name: newMemberName,
        phoneNumber: newMemberPhone || undefined,
      };

      const updatedGroup = {
        ...showGroupDetail,
        members: [...showGroupDetail.members, newMember],
        memberCount: showGroupDetail.memberCount + 1,
      };

      setGroups(groups.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));
      setShowGroupDetail(updatedGroup);
      setShowAddMember(false);
      setNewMemberName('');
      setNewMemberPhone('');
      setSearchQuery('');
    }
  };

  const handleAddContact = (contact: MockContact) => {
    if (showGroupDetail) {
      if (showGroupDetail.members.some(m => m.phoneNumber === contact.phoneNumber)) {
        Alert.alert('Already Added', `${contact.name} is already in this group`);
        return;
      }

      const newMember: GroupMember = {
        id: contact.id,
        name: contact.name,
        phoneNumber: contact.phoneNumber,
      };

      const updatedGroup = {
        ...showGroupDetail,
        members: [...showGroupDetail.members, newMember],
        memberCount: showGroupDetail.memberCount + 1,
      };

      setGroups(groups.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));
      setShowGroupDetail(updatedGroup);
      Alert.alert('Success', `${contact.name} added to group`);
    }
  };

  const handleRemoveMember = (memberId: string) => {
    if (showGroupDetail) {
      Alert.alert(
        'Remove Member',
        'Remove this person from the group?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: () => {
              const updatedGroup = {
                ...showGroupDetail,
                members: showGroupDetail.members.filter((m) => m.id !== memberId),
                memberCount: showGroupDetail.memberCount - 1,
              };
              setGroups(groups.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));
              setShowGroupDetail(updatedGroup);
            },
          },
        ]
      );
    }
  };

  const handleFavoriteGroup = (group: Group) => {
    Alert.alert('Added to Favorites', `${group.name} has been added to your favorites!`);
  };

  const handleCreateEventFromGroup = (group: Group) => {
    Alert.alert('Coming Soon', `Create event with ${group.name} members`);
  };

  const handleContactPress = (contact: MockContact) => {
    Alert.alert(
      contact.name,
      `Phone: ${contact.phoneNumber}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Create Event', onPress: () => Alert.alert('Coming Soon', `Create event with ${contact.name}`) },
      ]
    );
  };

  const resetCreateForm = () => {
    setNewGroupName('');
    setNewGroupDescription('');
    setNewGroupColor(COLORS[0]);
    setNewGroupIcon(ICONS[0]);
    setImportedMembers([]);
  };

  // Filter contacts based on search
  const filteredContacts = searchQuery
    ? mockContacts.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phoneNumber.includes(searchQuery)
      )
    : mockContacts;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    tabContainer: {
      flexDirection: 'row',
      backgroundColor: theme.colors.surfaceSecondary,
      borderRadius: 14,
      padding: 4,
    },
    tab: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 10,
      alignItems: 'center',
    },
    activeTab: {
      backgroundColor: theme.colors.card,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    tabText: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    activeTabText: {
      color: THEME_COLORS.primary,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceSecondary,
      borderRadius: SIZES.radiusMd,
      paddingHorizontal: SIZES.md,
      paddingVertical: SIZES.sm,
      marginHorizontal: SIZES.lg,
      marginTop: SIZES.md,
      gap: SIZES.sm,
    },
    searchInput: {
      flex: 1,
      fontSize: SIZES.textBase,
      color: theme.colors.text,
      padding: 0,
    },
    contentWrapper: {
      flex: 1,
    },
    content: {
      padding: SIZES.lg,
      paddingBottom: 100,
    },
    sectionTitle: {
      fontSize: SIZES.textSm,
      fontWeight: '600',
      color: theme.colors.textSecondary,
      marginBottom: SIZES.md,
      marginTop: SIZES.sm,
    },
    contactItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: SIZES.md,
      backgroundColor: theme.colors.surface,
      borderRadius: SIZES.radiusMd,
      marginBottom: SIZES.sm,
      gap: SIZES.md,
    },
    contactAvatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.colors.badgeBackground,
      justifyContent: 'center',
      alignItems: 'center',
    },
    contactAvatarText: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.colors.primary,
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
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: SIZES.lg,
    },
    title: {
      fontSize: SIZES.textLg,
      fontWeight: '600',
      color: theme.colors.text,
    },
    createButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: SIZES.radiusFull,
      padding: SIZES.md,
    },
    importButton: {
      backgroundColor: theme.colors.surfaceSecondary,
      borderRadius: SIZES.radiusFull,
      padding: SIZES.md,
      borderWidth: 1,
      borderColor: theme.colors.primary,
    },
    groupCard: {
      marginBottom: SIZES.md,
    },
    groupHeader: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    groupIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: SIZES.md,
    },
    groupInfo: {
      flex: 1,
    },
    groupName: {
      fontSize: SIZES.textMd,
      fontWeight: '600',
      color: theme.colors.text,
    },
    groupDescription: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
      marginTop: SIZES.xs,
    },
    memberCount: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
      marginTop: SIZES.xs,
    },
    groupActions: {
      flexDirection: 'row',
      gap: SIZES.sm,
      marginTop: SIZES.md,
      paddingTop: SIZES.md,
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderLight,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: SIZES.sm,
      backgroundColor: theme.colors.surfaceSecondary,
      borderRadius: SIZES.radiusSm,
      gap: SIZES.xs,
    },
    actionText: {
      fontSize: SIZES.textSm,
      color: theme.colors.primary,
      fontWeight: '500',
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
      paddingTop: Platform.OS === 'ios' ? 60 : 48,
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
    modalSearchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceSecondary,
      borderRadius: SIZES.radiusMd,
      paddingHorizontal: SIZES.md,
      paddingVertical: SIZES.sm,
      marginBottom: SIZES.md,
      gap: SIZES.sm,
    },
    sectionLabel: {
      fontSize: SIZES.textSm,
      fontWeight: '600',
      color: theme.colors.textSecondary,
      marginBottom: SIZES.md,
      marginTop: SIZES.sm,
    },
    colorPicker: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: SIZES.md,
      marginTop: SIZES.sm,
    },
    colorOption: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    colorOptionSelected: {
      borderWidth: 3,
      borderColor: theme.colors.text,
    },
    iconPicker: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: SIZES.md,
      marginTop: SIZES.sm,
    },
    iconOption: {
      width: 48,
      height: 48,
      borderRadius: SIZES.radiusSm,
      backgroundColor: theme.colors.surfaceSecondary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    iconOptionSelected: {
      backgroundColor: theme.colors.primary,
    },
    memberCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: SIZES.md,
      backgroundColor: theme.colors.surface,
      borderRadius: SIZES.radiusSm,
      marginBottom: SIZES.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    memberInfo: {
      flex: 1,
      marginLeft: SIZES.md,
    },
    memberName: {
      fontSize: SIZES.textBase,
      fontWeight: '500',
      color: theme.colors.text,
    },
    memberPhone: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
      marginTop: SIZES.xs,
    },
    adminBadge: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: SIZES.sm,
      paddingVertical: SIZES.xs,
      borderRadius: SIZES.radiusSm,
    },
    adminText: {
      fontSize: SIZES.textXs,
      color: '#fff',
      fontWeight: '600',
    },
    addMemberButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: SIZES.md,
      backgroundColor: theme.colors.surfaceSecondary,
      borderRadius: SIZES.radiusSm,
      borderWidth: 2,
      borderStyle: 'dashed',
      borderColor: theme.colors.primary,
      marginTop: SIZES.md,
      gap: SIZES.sm,
    },
    addMemberText: {
      fontSize: SIZES.textBase,
      color: theme.colors.primary,
      fontWeight: '500',
    },
    deleteButton: {
      marginTop: SIZES.xl,
    },
    // Imported members styles
    importedMembersPreview: {
      backgroundColor: theme.colors.surfaceSecondary,
      borderRadius: SIZES.radiusSm,
      padding: SIZES.sm,
      marginTop: SIZES.sm,
    },
    importedMemberItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: SIZES.xs,
      gap: SIZES.sm,
    },
    importedMemberName: {
      flex: 1,
      fontSize: SIZES.textSm,
      color: theme.colors.text,
    },
    importedMemberPhone: {
      fontSize: SIZES.textXs,
      color: theme.colors.textSecondary,
    },
    importedMemberMore: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
      fontStyle: 'italic',
      paddingTop: SIZES.xs,
    },
    clearImportButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: SIZES.md,
      gap: SIZES.xs,
    },
    clearImportText: {
      fontSize: SIZES.textSm,
      fontWeight: '500',
    },
    importCSVButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: SIZES.md,
      marginTop: SIZES.lg,
      backgroundColor: theme.colors.surfaceSecondary,
      borderRadius: SIZES.radiusSm,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: theme.colors.primary,
      gap: SIZES.sm,
    },
    importCSVText: {
      fontSize: SIZES.textBase,
      color: theme.colors.primary,
      fontWeight: '500',
    },
  });

  // Render contact item
  const renderContactItem = (contact: MockContact, showRecent?: boolean) => (
    <TouchableOpacity
      key={contact.id}
      style={styles.contactItem}
      onPress={() => handleContactPress(contact)}
    >
      <View style={styles.contactAvatar}>
        <Text style={styles.contactAvatarText}>
          {contact.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
        </Text>
      </View>
      <View style={styles.contactInfo}>
        <Text style={styles.contactName}>{contact.name}</Text>
        <Text style={styles.contactPhone}>{contact.phoneNumber}</Text>
      </View>
      {contact.isFavorite && (
        <MaterialIcons name="star" size={20} color={THEME_COLORS.warning} />
      )}
      {showRecent && !contact.isFavorite && (
        <MaterialIcons name="schedule" size={20} color={theme.colors.textTertiary} />
      )}
    </TouchableOpacity>
  );

  // Render Contacts Tab
  const renderContactsTab = () => (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
    >
      {/* Favorites Section */}
      {!searchQuery && (
        <>
          <Text style={styles.sectionTitle}>FAVORITES</Text>
          {mockContacts.filter(c => c.isFavorite).map(contact => renderContactItem(contact))}
        </>
      )}

      {/* All Contacts Section */}
      <Text style={styles.sectionTitle}>{searchQuery ? 'SEARCH RESULTS' : 'ALL CONTACTS'}</Text>
      {filteredContacts.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="person-search" size={48} color={theme.colors.iconLight} />
          <Text style={styles.emptyText}>No contacts found</Text>
        </View>
      ) : (
        filteredContacts.map(contact => renderContactItem(contact))
      )}
    </ScrollView>
  );

  // Render Groups Tab
  const renderGroupsTab = () => (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
    >
      {/* Section Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{groups.length} {groups.length === 1 ? 'Group' : 'Groups'}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={styles.importButton} onPress={handleCSVImport}>
            <MaterialIcons name="upload-file" size={22} color={theme.colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.createButton} onPress={() => setShowCreateModal(true)}>
            <MaterialIcons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Groups List */}
      {groups.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="group-add" size={64} color={theme.colors.iconLight} />
          <Text style={styles.emptyText}>
            No groups yet.{'\n'}Create one to quickly invite people to events!
          </Text>
        </View>
      ) : (
        groups.map((group) => (
          <Card key={group.id} style={styles.groupCard}>
            <TouchableOpacity onPress={() => setShowGroupDetail(group)}>
              <View style={styles.groupHeader}>
                <View style={[styles.groupIcon, { backgroundColor: group.color }]}>
                  <MaterialIcons
                    name={group.icon as keyof typeof MaterialIcons.glyphMap}
                    size={24}
                    color="#fff"
                  />
                </View>
                <View style={styles.groupInfo}>
                  <Text style={styles.groupName}>{group.name}</Text>
                  {group.description && (
                    <Text style={styles.groupDescription} numberOfLines={1}>
                      {group.description}
                    </Text>
                  )}
                  <Text style={styles.memberCount}>
                    {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={24} color={theme.colors.icon} />
              </View>
            </TouchableOpacity>

            <View style={styles.groupActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleCreateEventFromGroup(group)}
              >
                <MaterialIcons name="event" size={18} color={theme.colors.primary} />
                <Text style={styles.actionText}>Create Event</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleFavoriteGroup(group)}
              >
                <MaterialIcons name="star-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.actionText}>Favorite</Text>
              </TouchableOpacity>
            </View>
          </Card>
        ))
      )}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      {/* Screen Header with Tabs */}
      <ScreenHeader title="Social">
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'contacts' && styles.activeTab]}
            onPress={() => setActiveTab('contacts')}
          >
            <Text style={[styles.tabText, activeTab === 'contacts' && styles.activeTabText]}>
              Contacts
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'groups' && styles.activeTab]}
            onPress={() => setActiveTab('groups')}
          >
            <Text style={[styles.tabText, activeTab === 'groups' && styles.activeTabText]}>
              Groups
            </Text>
          </TouchableOpacity>
        </View>
      </ScreenHeader>

      <View style={styles.contentWrapper}>
        {/* Search Bar (visible for contacts) */}
        {activeTab === 'contacts' && (
          <View style={styles.searchContainer}>
            <MaterialIcons name="search" size={20} color={theme.colors.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search people..."
              placeholderTextColor={theme.colors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <MaterialIcons name="close" size={20} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Tab Content */}
        {activeTab === 'contacts' && renderContactsTab()}
        {activeTab === 'groups' && renderGroupsTab()}
      </View>

      {/* Create Group Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <MaterialIcons name="close" size={24} color={theme.colors.icon} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Create Group</Text>
            <TouchableOpacity onPress={handleCreateGroup}>
              <Text style={styles.modalDone}>Create</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Input
              label="Group Name"
              placeholder="e.g., Work Team, Family, Game Night"
              value={newGroupName}
              onChangeText={setNewGroupName}
            />

            <Input
              label="Description (optional)"
              placeholder="What's this group for?"
              value={newGroupDescription}
              onChangeText={setNewGroupDescription}
            />

            <Text style={styles.sectionLabel}>COLOR</Text>
            <View style={styles.colorPicker}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    newGroupColor === color && styles.colorOptionSelected,
                  ]}
                  onPress={() => setNewGroupColor(color)}
                >
                  {newGroupColor === color && (
                    <MaterialIcons name="check" size={20} color="#fff" />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>ICON</Text>
            <View style={styles.iconPicker}>
              {ICONS.map((icon) => (
                <TouchableOpacity
                  key={icon}
                  style={[
                    styles.iconOption,
                    newGroupIcon === icon && styles.iconOptionSelected,
                  ]}
                  onPress={() => setNewGroupIcon(icon)}
                >
                  <MaterialIcons
                    name={icon as keyof typeof MaterialIcons.glyphMap}
                    size={24}
                    color={newGroupIcon === icon ? '#fff' : theme.colors.icon}
                  />
                </TouchableOpacity>
              ))}
            </View>

            {/* Imported Members Preview */}
            {importedMembers.length > 0 && (
              <>
                <Text style={styles.sectionLabel}>IMPORTED MEMBERS ({importedMembers.length})</Text>
                <View style={styles.importedMembersPreview}>
                  {importedMembers.slice(0, 5).map((member, index) => (
                    <View key={index} style={styles.importedMemberItem}>
                      <MaterialIcons name="person" size={16} color={theme.colors.icon} />
                      <Text style={styles.importedMemberName} numberOfLines={1}>{member.name}</Text>
                      {member.phoneNumber && (
                        <Text style={styles.importedMemberPhone}>{member.phoneNumber}</Text>
                      )}
                    </View>
                  ))}
                  {importedMembers.length > 5 && (
                    <Text style={styles.importedMemberMore}>
                      +{importedMembers.length - 5} more
                    </Text>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.clearImportButton}
                  onPress={() => setImportedMembers([])}
                >
                  <MaterialIcons name="clear" size={16} color={theme.colors.error} />
                  <Text style={[styles.clearImportText, { color: theme.colors.error }]}>Clear imported members</Text>
                </TouchableOpacity>
              </>
            )}

            {/* Import CSV Button (if no members imported yet) */}
            {importedMembers.length === 0 && (
              <TouchableOpacity style={styles.importCSVButton} onPress={handleCSVImport}>
                <MaterialIcons name="upload-file" size={20} color={theme.colors.primary} />
                <Text style={styles.importCSVText}>Import members from CSV</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* Group Detail Modal */}
      <Modal
        visible={showGroupDetail !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowGroupDetail(null)}
      >
        {showGroupDetail && (
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowGroupDetail(null)}>
                <MaterialIcons name="close" size={24} color={theme.colors.icon} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{showGroupDetail.name}</Text>
              <TouchableOpacity onPress={() => handleCreateEventFromGroup(showGroupDetail)}>
                <MaterialIcons name="event" size={24} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              {/* Group Info */}
              <View style={[styles.groupHeader, { marginBottom: SIZES.lg }]}>
                <View style={[styles.groupIcon, { backgroundColor: showGroupDetail.color }]}>
                  <MaterialIcons
                    name={showGroupDetail.icon as keyof typeof MaterialIcons.glyphMap}
                    size={24}
                    color="#fff"
                  />
                </View>
                <View style={styles.groupInfo}>
                  {showGroupDetail.description && (
                    <Text style={styles.groupDescription}>{showGroupDetail.description}</Text>
                  )}
                  <Text style={styles.memberCount}>
                    {showGroupDetail.memberCount} {showGroupDetail.memberCount === 1 ? 'member' : 'members'}
                  </Text>
                </View>
              </View>

              {/* Members */}
              <Text style={styles.sectionLabel}>MEMBERS</Text>
              {showGroupDetail.members.map((member) => (
                <View key={member.id} style={styles.memberCard}>
                  <MaterialIcons name="person" size={24} color={theme.colors.icon} />
                  <View style={styles.memberInfo}>
                    <Text style={styles.memberName}>{member.name}</Text>
                    {member.phoneNumber && (
                      <Text style={styles.memberPhone}>{member.phoneNumber}</Text>
                    )}
                  </View>
                  {member.isAdmin && (
                    <View style={styles.adminBadge}>
                      <Text style={styles.adminText}>Admin</Text>
                    </View>
                  )}
                  {!member.isAdmin && (
                    <TouchableOpacity onPress={() => handleRemoveMember(member.id)}>
                      <MaterialIcons name="close" size={20} color={theme.colors.error} />
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              {/* Add Member Button */}
              <TouchableOpacity
                style={styles.addMemberButton}
                onPress={() => setShowAddMember(true)}
              >
                <MaterialIcons name="person-add" size={20} color={theme.colors.primary} />
                <Text style={styles.addMemberText}>Add Member</Text>
              </TouchableOpacity>

              {/* Delete Group */}
              <Button
                title="Delete Group"
                onPress={() => handleDeleteGroup(showGroupDetail.id)}
                variant="outline"
                style={styles.deleteButton}
              />
            </ScrollView>

            {/* Add Member Modal */}
            <Modal
              visible={showAddMember}
              animationType="slide"
              presentationStyle="pageSheet"
              onRequestClose={() => setShowAddMember(false)}
            >
              <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                  <TouchableOpacity onPress={() => {
                    setShowAddMember(false);
                    setSearchQuery('');
                    setNewMemberName('');
                    setNewMemberPhone('');
                  }}>
                    <MaterialIcons name="close" size={24} color={theme.colors.icon} />
                  </TouchableOpacity>
                  <Text style={styles.modalTitle}>Add Member</Text>
                  <View style={{ width: 24 }} />
                </View>

                <ScrollView style={styles.modalContent}>
                  {/* Search */}
                  <View style={styles.modalSearchContainer}>
                    <MaterialIcons name="search" size={20} color={theme.colors.textSecondary} />
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Search contacts"
                      placeholderTextColor={theme.colors.textTertiary}
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                    />
                  </View>

                  {/* Favorites Section */}
                  {!searchQuery && (
                    <>
                      <Text style={styles.sectionLabel}>Favorites</Text>
                      {mockContacts.filter(c => c.isFavorite).map(contact => (
                        <TouchableOpacity
                          key={contact.id}
                          style={styles.contactItem}
                          onPress={() => handleAddContact(contact)}
                        >
                          <View style={styles.contactAvatar}>
                            <MaterialIcons name="person" size={24} color={theme.colors.textSecondary} />
                          </View>
                          <View style={styles.contactInfo}>
                            <Text style={styles.contactName}>{contact.name}</Text>
                            <Text style={styles.contactPhone}>{contact.phoneNumber}</Text>
                          </View>
                          <MaterialIcons name="star" size={20} color={THEME_COLORS.warning} />
                        </TouchableOpacity>
                      ))}

                      {/* Recent contacts from mockContacts */}
                    </>
                  )}

                  {/* Search Results */}
                  {searchQuery && (
                    <>
                      <Text style={styles.sectionLabel}>Results</Text>
                      {mockContacts
                        .filter(c =>
                          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.phoneNumber.includes(searchQuery)
                        )
                        .map(contact => (
                          <TouchableOpacity
                            key={contact.id}
                            style={styles.contactItem}
                            onPress={() => handleAddContact(contact)}
                          >
                            <View style={styles.contactAvatar}>
                              <MaterialIcons name="person" size={24} color={theme.colors.textSecondary} />
                            </View>
                            <View style={styles.contactInfo}>
                              <Text style={styles.contactName}>{contact.name}</Text>
                              <Text style={styles.contactPhone}>{contact.phoneNumber}</Text>
                            </View>
                            {contact.isFavorite && (
                              <MaterialIcons name="star" size={20} color={THEME_COLORS.warning} />
                            )}
                          </TouchableOpacity>
                        ))}
                    </>
                  )}

                  {/* Manual Entry Section */}
                  <Text style={[styles.sectionLabel, { marginTop: SIZES.xl }]}>Add Manually</Text>
                  <Input
                    label="Name"
                    placeholder="Enter name"
                    value={newMemberName}
                    onChangeText={setNewMemberName}
                  />
                  <Input
                    label="Phone Number (optional)"
                    placeholder="+1 (555) 123-4567"
                    value={newMemberPhone}
                    onChangeText={setNewMemberPhone}
                    keyboardType="phone-pad"
                  />
                  <Button
                    title="Add Member"
                    onPress={handleAddMember}
                    style={{ marginTop: SIZES.md, marginBottom: SIZES.xl }}
                  />
                </ScrollView>
              </View>
            </Modal>
          </View>
        )}
      </Modal>
    </View>
  );
}
