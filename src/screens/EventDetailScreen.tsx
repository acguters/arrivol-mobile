/**
 * Event Detail Screen
 * Shows event details, participants, and live ETAs
 * Supports 3 view modes: list, cards, compact
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  TouchableOpacity,
  FlatList,
  Animated,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ScreenHeader } from '../components/ScreenHeader';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { ParticipantCard } from '../components/ParticipantCard';
// StatusBadge removed - using ETA-focused inline badges instead
import { SIZES, COLORS, PARTICIPANT_STATUS, PARTICIPANT_STATUS_COLORS } from '../constants';
import { mockEventDetails, mockGroups, MockGroup } from '../data/mockData';

type EventDetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'EventDetail'>;
type EventDetailScreenRouteProp = RouteProp<RootStackParamList, 'EventDetail'>;

interface Props {
  navigation: EventDetailScreenNavigationProp;
  route: EventDetailScreenRouteProp;
}

type ViewMode = 'list' | 'cards' | 'compact' | 'dense';

interface Participant {
  id: string;
  name: string;
  phoneNumber: string;
  email?: string;
  status: keyof typeof PARTICIPANT_STATUS;
  eta?: string;
  distance?: string;
}

interface EventData {
  id: string;
  name: string;
  eventTime: string;
  destinationAddress: string;
  participants: Participant[];
  isAdmin: boolean; // Is current user an admin of this event
  isAdminOnly: boolean; // If true, only admins can see participant list
  isCreator: boolean;
}


export default function EventDetailScreen({ navigation, route }: Props) {
  const { theme, isDark } = useTheme();
  const { eventId } = route.params;
  const [event, setEvent] = useState<EventData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userStatus, setUserStatus] = useState<keyof typeof PARTICIPANT_STATUS>('INVITED');
  const [viewMode, setViewMode] = useState<ViewMode>('compact');
  const [activeTab, setActiveTab] = useState<'people' | 'details'>('people');
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  const staggerAnims = useRef<Map<string, Animated.Value>>(new Map()).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;

  // Pulse animation for on-the-way participants
  useEffect(() => {
    pulseAnim.setValue(0);
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  const getStaggerAnim = (key: string): Animated.Value => {
    if (!staggerAnims.has(key)) {
      staggerAnims.set(key, new Animated.Value(1));
    }
    return staggerAnims.get(key)!;
  };

  const runStaggerReveal = (groupId: string, participantCount: number) => {
    const anims: Animated.CompositeAnimation[] = [];
    for (let i = 0; i < participantCount; i++) {
      const key = `${groupId}-${i}`;
      const anim = getStaggerAnim(key);
      anim.setValue(0);
      anims.push(
        Animated.timing(anim, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        })
      );
    }
    Animated.stagger(70, anims).start();
  };

  const toggleGroupCollapse = (groupId: string) => {
    const isCurrentlyCollapsed = collapsedGroups.has(groupId);
    setCollapsedGroups(prev => {
      const next = new Set(prev);
      if (isCurrentlyCollapsed) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
    // Trigger stagger reveal after expanding (setTimeout lets React render first)
    if (isCurrentlyCollapsed) {
      const sections = event ? groupParticipantsByUserGroup(event.participants) : [];
      const section = sections.find(s => s.id === groupId);
      if (section) {
        setTimeout(() => runStaggerReveal(groupId, section.participants.length), 16);
      }
    }
  };

  const fetchEventDetails = async () => {
    try {
      // Use mock data for development
      const mockEvent = mockEventDetails[eventId];

      if (mockEvent) {
        setEvent({
          id: mockEvent.id,
          name: mockEvent.name,
          eventTime: mockEvent.eventTime,
          destinationAddress: mockEvent.destinationAddress,
          participants: mockEvent.participants,
          isAdmin: mockEvent.isAdmin,
          isAdminOnly: mockEvent.isAdminOnly,
          isCreator: mockEvent.isCreator,
        });

        // Find current user's status (simplified for now - using first participant)
        const currentParticipant = mockEvent.participants[0];
        if (currentParticipant) {
          setUserStatus(currentParticipant.status as keyof typeof PARTICIPANT_STATUS);
        }
      } else {
        Alert.alert('Error', 'Event not found');
      }
    } catch (error) {
      console.error('Error fetching event:', error);
      Alert.alert('Error', 'Failed to load event details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load view preference from settings
  useEffect(() => {
    // In production: fetch from api.getUserSettings(userId)
    // For now, use default 'cards' mode
    const loadViewPreference = async () => {
      // const settings = await api.getUserSettings(userId);
      // setViewMode(settings.participantViewMode || 'cards');
    };
    loadViewPreference();
  }, []);

  useEffect(() => {
    fetchEventDetails();

    // Set up polling for live updates every 30 seconds
    const interval = setInterval(fetchEventDetails, 30000);
    return () => clearInterval(interval);
  }, [eventId]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchEventDetails();
  };

  const handleUpdateStatus = async (newStatus: keyof typeof PARTICIPANT_STATUS) => {
    try {
      // Update status via API
      // await api.updateParticipantStatus(eventId, userId, newStatus);
      setUserStatus(newStatus);
      fetchEventDetails();
    } catch (error) {
      console.error('Error updating status:', error);
      Alert.alert('Error', 'Failed to update status');
    }
  };

  const handleViewModeChange = async (mode: ViewMode) => {
    setViewMode(mode);
    // Persist preference
    // await api.updateParticipantViewMode(userId, mode);
  };

  const handleParticipantPress = (participant: Participant) => {
    navigation.navigate('ParticipantDetail', {
      participant,
      eventId,
    });
  };

  const handlePingParticipant = (participant: Participant) => {
    // Only allow ping for non-arrived/on-way participants
    if (participant.status === 'ARRIVED' || participant.status === 'ON_MY_WAY') {
      return;
    }
    
    Alert.alert(
      'Send Nudge',
      `Send a friendly reminder to ${participant.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send',
          onPress: () => {
            // In production: await api.pingParticipant(eventId, participant.id);
            Alert.alert('Sent', `${participant.name} will receive a notification`);
          },
        },
      ]
    );
  };

  const formatEventTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Get ETA-first display text
  const getStatusDisplay = (participant: Participant) => {
    const hasEta = participant.status === 'ON_MY_WAY' && participant.eta;
    if (hasEta) return participant.eta?.replace(' min', 'm').replace(' hour', 'h').replace(' hr', 'h');
    switch (participant.status) {
      case 'ARRIVED': return 'Here';
      case 'ON_MY_WAY': return 'En route';
      case 'INVITED': return 'Pending';
      case 'DECLINED': return 'Declined';
      default: return 'Invited';
    }
  };

  // Group participants by user groups
  interface UserGroupSection {
    id: string;
    name: string;
    icon: string;
    color: string;
    participants: Participant[];
  }

  const groupParticipantsByUserGroup = (participants: Participant[]): UserGroupSection[] => {
    const sections: UserGroupSection[] = [];
    const assignedIds = new Set<string>();

    // Match participants to each user group
    for (const group of mockGroups) {
      const groupMemberIds = new Set(group.members.map(m => m.id));
      const matched = participants.filter(p => groupMemberIds.has(p.id));
      if (matched.length > 0) {
        sections.push({
          id: group.id,
          name: group.name,
          icon: group.icon,
          color: group.color,
          participants: matched,
        });
        matched.forEach(p => assignedIds.add(p.id));
      }
    }

    // General bucket for unassigned participants
    const unassigned = participants.filter(p => !assignedIds.has(p.id));
    if (unassigned.length > 0) {
      sections.push({
        id: 'general',
        name: 'General',
        icon: 'people-outline',
        color: '#94A3B8',
        participants: unassigned,
      });
    }

    return sections;
  };

  // Get status counts for summary
  const getStatusCounts = (participants: Participant[]) => {
    const counts = { arrived: 0, onTheWay: 0, pending: 0, declined: 0 };
    for (const p of participants) {
      switch (p.status) {
        case 'ARRIVED': counts.arrived++; break;
        case 'ON_MY_WAY': counts.onTheWay++; break;
        case 'INVITED': case 'NO_RESPONSE': counts.pending++; break;
        case 'DECLINED': counts.declined++; break;
      }
    }
    return counts;
  };

  // Render participant list item (list view) - ETA focused  
  const renderListItem = (participant: Participant, index: number) => {
    const hasEta = participant.status === 'ON_MY_WAY' && participant.eta;
    const statusColor = PARTICIPANT_STATUS_COLORS[participant.status] || '#94A3B8';
    const canPing = event?.isAdmin && (participant.status === 'INVITED' || participant.status === 'NO_RESPONSE');

    return (
      <TouchableOpacity
        key={participant.id}
        style={[
          styles.listItem,
          index === (event?.participants.length ?? 0) - 1 && styles.listItemLast,
        ]}
        onPress={() => handleParticipantPress(participant)}
      >
        <View>
          {participant.status === 'ON_MY_WAY' && (
            <Animated.View style={[styles.listItemAvatarPulse, {
              borderColor: statusColor,
              opacity: pulseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.6, 0, 0.6] }),
              transform: [{ scale: pulseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.5, 1] }) }],
            }]} />
          )}
          <View style={[styles.listItemAvatar, { backgroundColor: statusColor }]}>
            <Text style={styles.listItemAvatarText}>{getInitials(participant.name)}</Text>
          </View>
        </View>
        <View style={styles.listItemInfo}>
          <Text style={styles.listItemName}>{participant.name}</Text>
        </View>
        <View style={styles.listItemRight}>
          {/* ETA-focused badge */}
          <View style={[
            styles.listItemEtaBadge,
            hasEta && styles.listItemEtaBadgeActive,
            participant.status === 'ARRIVED' && styles.listItemEtaBadgeSuccess,
          ]}>
            {hasEta && (
              <MaterialIcons name="directions-car" size={12} color={COLORS.primary} style={{ marginRight: 4 }} />
            )}
            {participant.status === 'ARRIVED' && (
              <MaterialIcons name="check" size={12} color="#10B981" style={{ marginRight: 4 }} />
            )}
            <Text style={[
              styles.listItemEtaText,
              hasEta && { color: COLORS.primary, fontWeight: '700' },
              participant.status === 'ARRIVED' && { color: '#10B981' },
            ]}>
              {getStatusDisplay(participant)}
            </Text>
          </View>
          {/* Ping button */}
          {canPing && (
            <TouchableOpacity
              style={styles.pingButton}
              onPress={(e) => {
                e.stopPropagation();
                handlePingParticipant(participant);
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MaterialIcons name="notifications-none" size={18} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          )}
          <MaterialIcons name="chevron-right" size={20} color={theme.colors.iconLight} />
        </View>
      </TouchableOpacity>
    );
  };

  // Render participant card (cards view)
  const renderCardItem = (participant: Participant) => {
    const canPing = event?.isAdmin && (participant.status === 'INVITED' || participant.status === 'NO_RESPONSE');
    
    return (
      <TouchableOpacity
        key={participant.id}
        onPress={() => handleParticipantPress(participant)}
        activeOpacity={0.7}
      >
        <ParticipantCard
          name={participant.name}
          phoneNumber={participant.phoneNumber}
          status={participant.status}
          eta={participant.eta}
          renderAction={canPing ? () => (
            <TouchableOpacity
              style={styles.cardPingButton}
              onPress={(e) => {
                e.stopPropagation();
                handlePingParticipant(participant);
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MaterialIcons name="notifications-none" size={16} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          ) : undefined}
        />
      </TouchableOpacity>
    );
  };

  // Render compact card (compact view - 4 columns) - ETA focused
  const renderCompactItem = (participant: Participant) => {
    const hasEta = participant.status === 'ON_MY_WAY' && participant.eta;
    const statusColor = PARTICIPANT_STATUS_COLORS[participant.status] || '#94A3B8';
    const canPing = event?.isAdmin && (participant.status === 'INVITED' || participant.status === 'NO_RESPONSE');
    const nameParts = participant.name.split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

    return (
      <View key={participant.id} style={styles.compactCardWrapper}>
        <TouchableOpacity
          style={styles.compactCard}
          onPress={() => handleParticipantPress(participant)}
          activeOpacity={0.7}
        >
          {/* Ping bell for pending invites */}
          {canPing && (
            <TouchableOpacity
              style={styles.compactPingBell}
              onPress={(e) => {
                e.stopPropagation();
                handlePingParticipant(participant);
              }}
              hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
            >
              <MaterialIcons name="notifications-none" size={16} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          )}
          <View>
            {participant.status === 'ON_MY_WAY' && (
              <Animated.View style={[styles.compactAvatarPulse, {
                borderColor: statusColor,
                opacity: pulseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.6, 0, 0.6] }),
                transform: [{ scale: pulseAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.5, 1] }) }],
              }]} />
            )}
            <View style={[styles.compactAvatar, { backgroundColor: statusColor }]}>
              <Text style={styles.compactAvatarText}>{getInitials(participant.name)}</Text>
            </View>
          </View>
          <Text style={styles.compactName} numberOfLines={1}>
            {firstName}
          </Text>
          {lastName.length > 0 && (
            <Text style={styles.compactLastName} numberOfLines={1}>
              {lastName}
            </Text>
          )}
          {/* ETA-focused badge */}
          <View style={[
            styles.compactEtaBadge,
            hasEta && styles.compactEtaBadgeActive,
            participant.status === 'ARRIVED' && styles.compactEtaBadgeSuccess,
          ]}>
            {hasEta && (
              <MaterialIcons name="directions-car" size={10} color={COLORS.primary} style={{ marginRight: 2 }} />
            )}
            {participant.status === 'ARRIVED' && (
              <MaterialIcons name="check" size={10} color="#10B981" style={{ marginRight: 2 }} />
            )}
          <Text style={[
            styles.compactEtaText,
            hasEta && { color: COLORS.primary, fontWeight: '700' },
            participant.status === 'ARRIVED' && { color: '#10B981' },
          ]}>
            {getStatusDisplay(participant)}
          </Text>
        </View>
        </TouchableOpacity>
      </View>
    );
  };

  // Render dense tile (5-column grid) - status as background color
  const renderDenseTile = (participant: Participant) => {
    const statusColor = PARTICIPANT_STATUS_COLORS[participant.status] || '#94A3B8';
    const hasEta = participant.status === 'ON_MY_WAY' && participant.eta;
    const isDimmed = participant.status === 'DECLINED' || participant.status === 'NO_RESPONSE';

    const nameParts = participant.name.split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

    return (
      <TouchableOpacity
        key={participant.id}
        style={[styles.denseTile, { backgroundColor: `${statusColor}20` }]}
        onPress={() => handleParticipantPress(participant)}
        activeOpacity={0.7}
      >
        {/* Thin strip or ETA banner */}
        {hasEta ? (
          <View style={[styles.denseTileEtaBanner, { backgroundColor: statusColor }]}>
            <Text style={styles.denseTileEtaText}>{participant.eta?.replace(' min', 'm')}</Text>
          </View>
        ) : (
          <View style={[styles.denseTileStrip, { backgroundColor: statusColor }]} />
        )}
        <Text
          style={[styles.denseTileName, isDimmed && styles.denseTileNameDimmed]}
          numberOfLines={1}
        >
          {firstName}
        </Text>
        {lastName.length > 0 && (
          <Text
            style={[styles.denseTileLastName, isDimmed && styles.denseTileNameDimmed]}
            numberOfLines={1}
          >
            {lastName}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  // Wrap item in stagger animation
  const withStagger = (groupId: string, index: number, child: React.ReactNode, style?: any) => {
    const anim = getStaggerAnim(`${groupId}-${index}`);
    return (
      <Animated.View
        key={`stagger-${groupId}-${index}`}
        style={[{
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
        }, style]}
      >
        {child}
      </Animated.View>
    );
  };

  // Render group section content based on view mode
  const renderGroupContent = (participants: Participant[], groupId: string) => {
    switch (viewMode) {
      case 'list':
        return (
          <Card noPadding>
            {participants.map((participant, index) =>
              withStagger(groupId, index, renderListItem(participant, index))
            )}
          </Card>
        );
      case 'cards':
        return participants.map((participant, index) => withStagger(groupId, index, renderCardItem(participant)));
      case 'compact': {
        const compactCols = 4;
        const rows: Participant[][] = [];
        for (let i = 0; i < participants.length; i += compactCols) {
          rows.push(participants.slice(i, i + compactCols));
        }
        return rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.compactRow}>
            {row.map((participant, colIndex) => withStagger(groupId, rowIndex * compactCols + colIndex, renderCompactItem(participant), { flex: 1 }))}
            {row.length < compactCols &&
              Array(compactCols - row.length)
                .fill(null)
                .map((_, i) => <View key={`empty-${i}`} style={styles.compactCardEmpty} />)}
          </View>
        ));
      }
      case 'dense': {
        const cols = 5;
        const rows: Participant[][] = [];
        for (let i = 0; i < participants.length; i += cols) {
          rows.push(participants.slice(i, i + cols));
        }
        return rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.denseRow}>
            {row.map((participant, colIndex) => withStagger(groupId, rowIndex * 5 + colIndex, renderDenseTile(participant), { flex: 1 }))}
            {row.length < cols &&
              Array(cols - row.length)
                .fill(null)
                .map((_, i) => <View key={`empty-${i}`} style={styles.denseTileEmpty} />)}
          </View>
        ));
      }
      default:
        return null;
    }
  };

  // Render participants grouped by user group
  const renderParticipants = () => {
    if (!event) return null;

    if (event.isAdminOnly && !event.isAdmin) {
      return (
        <View style={styles.restrictedState}>
          <MaterialIcons name="lock" size={48} color={theme.colors.iconLight} />
          <Text style={styles.restrictedTitle}>Private Event</Text>
          <Text style={styles.restrictedText}>
            Participant list is private
          </Text>
        </View>
      );
    }

    if (event.participants.length === 0) {
      return (
        <View style={styles.emptyState}>
          <MaterialIcons name="people-outline" size={48} color={theme.colors.iconLight} />
          <Text style={styles.emptyText}>No participants yet</Text>
        </View>
      );
    }

    const sections = groupParticipantsByUserGroup(event.participants);

    return sections.map(section => {
      const isCollapsed = collapsedGroups.has(section.id);
      const sectionCounts = getStatusCounts(section.participants);
      return (
        <View key={section.id} style={styles.groupSection}>
          <TouchableOpacity
            style={[styles.groupSectionHeader, isCollapsed && styles.groupSectionHeaderCollapsed]}
            onPress={() => toggleGroupCollapse(section.id)}
            activeOpacity={0.7}
          >
            <View style={styles.groupSectionLeft}>
              <View style={[styles.groupSectionIcon, { backgroundColor: `${section.color}18` }]}>
                <MaterialIcons name={section.icon as any} size={16} color={section.color} />
              </View>
              <Text style={styles.groupSectionName}>{section.name}</Text>
              <View style={styles.groupSectionStatusDots}>
                {sectionCounts.arrived > 0 && (
                  <View style={styles.statusSummaryItem}>
                    <MaterialIcons name="check-circle" size={13} color={PARTICIPANT_STATUS_COLORS.ARRIVED} />
                    <Text style={styles.statusSummaryText}>{sectionCounts.arrived}</Text>
                  </View>
                )}
                {sectionCounts.onTheWay > 0 && (
                  <View style={styles.statusSummaryItem}>
                    <MaterialIcons name="directions-car" size={13} color={PARTICIPANT_STATUS_COLORS.ON_MY_WAY} />
                    <Text style={styles.statusSummaryText}>{sectionCounts.onTheWay}</Text>
                  </View>
                )}
                {sectionCounts.pending > 0 && (
                  <View style={styles.statusSummaryItem}>
                    <MaterialIcons name="schedule" size={13} color={PARTICIPANT_STATUS_COLORS.INVITED} />
                    <Text style={styles.statusSummaryText}>{sectionCounts.pending}</Text>
                  </View>
                )}
                {sectionCounts.declined > 0 && (
                  <View style={styles.statusSummaryItem}>
                    <MaterialIcons name="cancel" size={13} color={PARTICIPANT_STATUS_COLORS.DECLINED} />
                    <Text style={styles.statusSummaryText}>{sectionCounts.declined}</Text>
                  </View>
                )}
              </View>
            </View>
            <MaterialIcons
              name={isCollapsed ? 'expand-more' : 'expand-less'}
              size={22}
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
          {!isCollapsed && (
            <View style={styles.groupSectionContent}>
              {renderGroupContent(section.participants, section.id)}
            </View>
          )}
        </View>
      );
    });
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      paddingHorizontal: SIZES.lg,
      paddingBottom: 100,
    },
    // Segmented control
    segmentedControl: {
      flexDirection: 'row',
      backgroundColor: theme.colors.backgroundTertiary,
      borderRadius: 12,
      padding: 4,
      marginBottom: 20,
      gap: 4,
    },
    segmentButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 10,
      borderRadius: 10,
    },
    segmentButtonActive: {
      backgroundColor: theme.colors.card,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: isDark ? 0.3 : 0.1,
      shadowRadius: 3,
      elevation: 2,
    },
    segmentText: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    segmentTextActive: {
      color: COLORS.primary,
    },
    segmentBadge: {
      backgroundColor: theme.colors.borderLight,
      borderRadius: 10,
      paddingHorizontal: 7,
      paddingVertical: 1,
    },
    segmentBadgeActive: {
      backgroundColor: `${COLORS.primary}18`,
    },
    segmentBadgeText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textSecondary,
    },
    segmentBadgeTextActive: {
      color: COLORS.primary,
    },
    // Event info card (below compact header)
    eventInfoCard: {
      backgroundColor: theme.colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.2 : 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    eventInfoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 10,
    },
    eventInfoRowLast: {
      marginBottom: 0,
    },
    eventInfoIcon: {
      width: 32,
      height: 32,
      borderRadius: 8,
      backgroundColor: `${COLORS.primary}12`,
      justifyContent: 'center',
      alignItems: 'center',
    },
    eventInfoText: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      fontWeight: '500',
      flex: 1,
    },
    section: {
      marginBottom: SIZES.xl,
    },
    sectionTitle: {
      fontSize: SIZES.textLg,
      fontWeight: '700',
      color: theme.colors.text,
    },
    eventHeader: {
      marginBottom: SIZES.xl,
    },
    eventName: {
      fontSize: SIZES.text2xl,
      fontWeight: '700',
      color: theme.colors.text,
      marginBottom: SIZES.md,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: SIZES.sm,
    },
    infoText: {
      fontSize: SIZES.textBase,
      color: theme.colors.textSecondary,
      marginLeft: SIZES.sm,
      flex: 1,
    },
    statusCard: {
      marginBottom: 20,
    },
    statusTitle: {
      fontSize: SIZES.textBase,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: SIZES.md,
    },
    statusButtons: {
      flexDirection: 'row',
      gap: SIZES.sm,
      flexWrap: 'wrap',
    },
    statusButton: {
      flex: 1,
      minWidth: 100,
    },
    adminCard: {
      marginBottom: 20,
      backgroundColor: `${COLORS.primary}05`,
      borderWidth: 1,
      borderColor: `${COLORS.primary}20`,
    },
    adminCardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SIZES.sm,
      marginBottom: SIZES.md,
    },
    adminCardTitle: {
      fontSize: SIZES.textLg,
      fontWeight: '600',
      color: theme.colors.text,
    },
    adminActions: {
      gap: SIZES.sm,
    },
    adminActionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: SIZES.md,
      backgroundColor: theme.colors.surface,
      borderRadius: SIZES.radiusMd,
      gap: SIZES.sm,
    },
    adminActionText: {
      fontSize: SIZES.textBase,
      fontWeight: '500',
      color: theme.colors.text,
    },
    participantsHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
    },
    participantsHeaderRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SIZES.md,
    },
    participantCount: {
      fontSize: SIZES.textSm,
      color: theme.colors.textSecondary,
      fontWeight: '500',
    },
    // Status summary (replaces view toggle in People tab header)
    statusSummaryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    statusSummaryItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    statusDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    statusSummaryText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    statusSummaryBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 12,
    },
    statusSummaryBadgeText: {
      fontSize: 13,
      fontWeight: '700',
    },
    // Group sections
    groupSection: {
      marginBottom: 16,
      borderRadius: 16,
      overflow: 'hidden',
      backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
    },
    groupSectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
      backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.01)',
      borderBottomWidth: 1,
      borderBottomColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
    },
    groupSectionHeaderCollapsed: {
      borderBottomWidth: 0,
    },
    groupSectionLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
    },
    groupSectionIcon: {
      width: 32,
      height: 32,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },
    groupSectionName: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.colors.text,
      letterSpacing: 0.1,
    },
    groupSectionStatusDots: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginLeft: 'auto',
      marginRight: 4,
    },
    groupSectionContent: {
      padding: 10,
      paddingTop: 8,
    },
    // View mode in Details tab
    viewModeSection: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 20,
    },
    viewModeLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.text,
    },
    viewModeToggle: {
      flexDirection: 'row',
      backgroundColor: theme.colors.backgroundTertiary,
      borderRadius: SIZES.radiusMd,
      padding: 3,
      gap: 2,
    },
    viewModeButton: {
      paddingHorizontal: SIZES.sm,
      paddingVertical: SIZES.xs,
      borderRadius: SIZES.radiusSm,
    },
    viewModeButtonActive: {
      backgroundColor: theme.colors.background,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    emptyState: {
      padding: SIZES.xl,
      alignItems: 'center',
    },
    emptyText: {
      fontSize: SIZES.textBase,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    restrictedState: {
      padding: SIZES.xl,
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: SIZES.radiusLg,
      marginTop: SIZES.md,
    },
    restrictedTitle: {
      fontSize: SIZES.textLg,
      fontWeight: '600',
      color: theme.colors.text,
      marginTop: SIZES.md,
      marginBottom: SIZES.xs,
    },
    restrictedText: {
      fontSize: SIZES.textBase,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    // List view styles
    listItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 16,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderLight,
    },
    listItemLast: {
      borderBottomWidth: 0,
    },
    listItemAvatar: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: COLORS.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 14,
    },
    listItemAvatarPulse: {
      position: 'absolute',
      width: 42,
      height: 42,
      borderRadius: 21,
      borderWidth: 2,
    },
    listItemAvatarText: {
      fontSize: 15,
      fontWeight: '700',
      color: COLORS.white,
      letterSpacing: 0.5,
    },
    listItemInfo: {
      flex: 1,
      marginRight: 12,
      justifyContent: 'center',
    },
    listItemRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    listItemName: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.text,
      lineHeight: 20,
    },
    listItemSubtext: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      marginTop: 2,
      lineHeight: 16,
    },
    listItemEtaBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 12,
      backgroundColor: theme.colors.surfaceSecondary,
      flexShrink: 0,
    },
    listItemEtaBadgeActive: {
      backgroundColor: theme.colors.badgeBackground,
      shadowColor: COLORS.primary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 2,
    },
    listItemEtaBadgeSuccess: {
      backgroundColor: theme.colors.successBackground,
    },
    listItemEtaText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    pingButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.colors.surfaceSecondary,
      justifyContent: 'center',
      alignItems: 'center',
      flexShrink: 0,
    },
    // Card view styles
    cardItemWrapper: {
      position: 'relative',
    },
    cardPingButton: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: theme.colors.surfaceSecondary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    // Compact view styles
    compactRow: {
      flexDirection: 'row',
      marginBottom: SIZES.md,
      gap: SIZES.sm,
    },
    compactCardWrapper: {
      flex: 1,
      position: 'relative',
    },
    compactCard: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-start',
      paddingVertical: SIZES.lg,
      paddingHorizontal: SIZES.sm,
      backgroundColor: theme.colors.background,
      borderRadius: SIZES.radiusLg,
      borderWidth: 1,
      borderColor: theme.colors.borderLight,
      minHeight: 150,
    },
    compactCardMiddle: {
      // No longer needed since row uses gap
    },
    compactPingBell: {
      position: 'absolute',
      top: 6,
      right: 6,
      zIndex: 1,
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: theme.colors.surfaceSecondary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    compactCardEmpty: {
      flex: 1,
    },
    compactAvatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: SIZES.sm,
    },
    compactAvatarPulse: {
      position: 'absolute',
      width: 48,
      height: 48,
      borderRadius: 24,
      borderWidth: 2,
    },
    compactAvatarText: {
      fontSize: SIZES.textBase,
      fontWeight: '700',
      color: COLORS.white,
    },
    compactName: {
      fontSize: SIZES.textSm,
      fontWeight: '600',
      color: theme.colors.text,
      textAlign: 'center',
      marginBottom: 1,
      width: '100%',
    },
    compactLastName: {
      fontSize: 10,
      fontWeight: '500',
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginBottom: SIZES.sm,
      width: '100%',
    },
    compactEtaBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 10,
      backgroundColor: theme.colors.surfaceSecondary,
      marginTop: SIZES.xs,
    },
    compactEtaBadgeActive: {
      backgroundColor: theme.colors.badgeBackground,
    },
    compactEtaBadgeSuccess: {
      backgroundColor: theme.colors.successBackground,
    },
    compactEtaText: {
      fontSize: 10,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    // Dense tile view (5-column)
    denseRow: {
      flexDirection: 'row',
      gap: 4,
      marginBottom: 4,
    },
    denseTile: {
      flex: 1,
      borderRadius: 8,
      paddingVertical: 8,
      paddingHorizontal: 6,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 48,
      overflow: 'hidden',
    },
    denseTileStrip: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 3,
    },
    denseTileEtaBanner: {
      alignSelf: 'stretch',
      height: 13,
      justifyContent: 'center',
      alignItems: 'center',
      borderTopLeftRadius: 8,
      borderTopRightRadius: 8,
      marginTop: -8,
      marginHorizontal: -6,
      marginBottom: 3,
    },
    denseTileEtaText: {
      fontSize: 9,
      fontWeight: '800',
      color: '#FFFFFF',
    },
    denseTileName: {
      fontSize: 11,
      fontWeight: '600',
      color: theme.colors.text,
      textAlign: 'center',
    },
    denseTileNameDimmed: {
      opacity: 0.45,
    },
    denseTileLastName: {
      fontSize: 9,
      fontWeight: '500',
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginTop: 1,
    },
    denseTileEmpty: {
      flex: 1,
    },
  });

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: theme.colors.textSecondary }}>Loading event details...</Text>
      </View>
    );
  }

  if (!event) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: theme.colors.textSecondary }}>Event not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={COLORS.primary} />
        }
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title={event.name} showBackButton />

        {/* Segmented Control */}
        <View style={styles.segmentedControl}>
          <TouchableOpacity
            style={[styles.segmentButton, activeTab === 'people' && styles.segmentButtonActive]}
            onPress={() => setActiveTab('people')}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name="people"
              size={16}
              color={activeTab === 'people' ? COLORS.primary : theme.colors.textSecondary}
            />
            <Text style={[styles.segmentText, activeTab === 'people' && styles.segmentTextActive]}>
              People
            </Text>
            <View style={[styles.segmentBadge, activeTab === 'people' && styles.segmentBadgeActive]}>
              <Text style={[styles.segmentBadgeText, activeTab === 'people' && styles.segmentBadgeTextActive]}>
                {event.participants.length}
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segmentButton, activeTab === 'details' && styles.segmentButtonActive]}
            onPress={() => setActiveTab('details')}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name="info-outline"
              size={16}
              color={activeTab === 'details' ? COLORS.primary : theme.colors.textSecondary}
            />
            <Text style={[styles.segmentText, activeTab === 'details' && styles.segmentTextActive]}>
              Details
            </Text>
          </TouchableOpacity>
        </View>

        {/* People Tab */}
        {activeTab === 'people' && (
          <View style={styles.section}>
            <View style={styles.participantsHeader}>
              <Text style={styles.sectionTitle}>Participants</Text>
              <View style={styles.statusSummaryRow}>
                {(() => {
                  const counts = getStatusCounts(event.participants);
                  return (
                    <>
                      {counts.arrived > 0 && (
                        <View style={[styles.statusSummaryBadge, { backgroundColor: '#10B98115' }]}>
                          <MaterialIcons name="check-circle" size={14} color="#10B981" />
                          <Text style={[styles.statusSummaryBadgeText, { color: '#10B981' }]}>{counts.arrived}</Text>
                        </View>
                      )}
                      {counts.onTheWay > 0 && (
                        <View style={[styles.statusSummaryBadge, { backgroundColor: '#06B6D415' }]}>
                          <MaterialIcons name="directions-car" size={14} color="#06B6D4" />
                          <Text style={[styles.statusSummaryBadgeText, { color: '#06B6D4' }]}>{counts.onTheWay}</Text>
                        </View>
                      )}
                      {counts.pending > 0 && (
                        <View style={[styles.statusSummaryBadge, { backgroundColor: '#94A3B815' }]}>
                          <MaterialIcons name="schedule" size={14} color="#64748B" />
                          <Text style={[styles.statusSummaryBadgeText, { color: '#64748B' }]}>{counts.pending}</Text>
                        </View>
                      )}
                      {counts.declined > 0 && (
                        <View style={[styles.statusSummaryBadge, { backgroundColor: '#EF444415' }]}>
                          <MaterialIcons name="cancel" size={14} color="#EF4444" />
                          <Text style={[styles.statusSummaryBadgeText, { color: '#EF4444' }]}>{counts.declined}</Text>
                        </View>
                      )}
                    </>
                  );
                })()}
              </View>
            </View>

            {renderParticipants()}
          </View>
        )}

        {/* Details Tab */}
        {activeTab === 'details' && (
          <>
            {/* Event Info Card */}
            <View style={styles.eventInfoCard}>
              <View style={styles.eventInfoRow}>
                <View style={styles.eventInfoIcon}>
                  <MaterialIcons name="schedule" size={18} color={COLORS.primary} />
                </View>
                <Text style={styles.eventInfoText}>{formatEventTime(event.eventTime)}</Text>
              </View>
              <View style={[styles.eventInfoRow, styles.eventInfoRowLast]}>
                <View style={styles.eventInfoIcon}>
                  <MaterialIcons name="place" size={18} color={COLORS.primary} />
                </View>
                <Text style={styles.eventInfoText} numberOfLines={1}>{event.destinationAddress}</Text>
              </View>
            </View>

            {/* View Mode */}
            <View style={styles.viewModeSection}>
              <Text style={styles.viewModeLabel}>View Mode</Text>
              <View style={styles.viewModeToggle}>
                <TouchableOpacity
                  style={[styles.viewModeButton, viewMode === 'list' && styles.viewModeButtonActive]}
                  onPress={() => handleViewModeChange('list')}
                >
                  <MaterialIcons
                    name="view-list"
                    size={SIZES.iconSm}
                    color={viewMode === 'list' ? COLORS.primary : theme.colors.iconLight}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.viewModeButton, viewMode === 'cards' && styles.viewModeButtonActive]}
                  onPress={() => handleViewModeChange('cards')}
                >
                  <MaterialIcons
                    name="view-agenda"
                    size={SIZES.iconSm}
                    color={viewMode === 'cards' ? COLORS.primary : theme.colors.iconLight}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.viewModeButton, viewMode === 'compact' && styles.viewModeButtonActive]}
                  onPress={() => handleViewModeChange('compact')}
                >
                  <MaterialIcons
                    name="grid-view"
                    size={SIZES.iconSm}
                    color={viewMode === 'compact' ? COLORS.primary : theme.colors.iconLight}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.viewModeButton, viewMode === 'dense' && styles.viewModeButtonActive]}
                  onPress={() => handleViewModeChange('dense')}
                >
                  <MaterialIcons
                    name="apps"
                    size={SIZES.iconSm}
                    color={viewMode === 'dense' ? COLORS.primary : theme.colors.iconLight}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Your Status */}
            <Card style={styles.statusCard}>
              <Text style={styles.statusTitle}>Your Status</Text>
              <View style={styles.statusButtons}>
                <Button
                  title="On My Way"
                  onPress={() => handleUpdateStatus('ON_MY_WAY')}
                  variant={userStatus === 'ON_MY_WAY' ? 'primary' : 'outline'}
                  size="sm"
                  style={styles.statusButton}
                />
                <Button
                  title="Arrived"
                  onPress={() => handleUpdateStatus('ARRIVED')}
                  variant={userStatus === 'ARRIVED' ? 'primary' : 'outline'}
                  size="sm"
                  style={styles.statusButton}
                />
                <Button
                  title="Decline"
                  onPress={() => handleUpdateStatus('DECLINED')}
                  variant={userStatus === 'DECLINED' ? 'secondary' : 'outline'}
                  size="sm"
                  style={styles.statusButton}
                />
              </View>
            </Card>

            {/* Admin Controls */}
            {event.isAdmin && (
              <Card style={styles.adminCard}>
                <View style={styles.adminCardHeader}>
                  <MaterialIcons name="admin-panel-settings" size={24} color={COLORS.primary} />
                  <Text style={styles.adminCardTitle}>Admin Controls</Text>
                </View>
                <View style={styles.adminActions}>
                  <TouchableOpacity
                    style={styles.adminActionButton}
                    onPress={() => Alert.alert('Edit Event', 'Edit event details')}
                  >
                    <MaterialIcons name="edit" size={20} color={theme.colors.text} />
                    <Text style={styles.adminActionText}>Edit Event</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.adminActionButton}
                    onPress={() => Alert.alert('Add Participants', 'Invite more people')}
                  >
                    <MaterialIcons name="person-add" size={20} color={theme.colors.text} />
                    <Text style={styles.adminActionText}>Add People</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.adminActionButton}
                    onPress={() =>
                      Alert.alert(
                        'Toggle Privacy',
                        event.isAdminOnly
                          ? 'Make participant list visible to all?'
                          : 'Restrict participant list to admins only?',
                        [
                          { text: 'Cancel', style: 'cancel' },
                          { text: 'Confirm', onPress: () => Alert.alert('Updated', 'Privacy setting changed') }
                        ]
                      )
                    }
                  >
                    <MaterialIcons
                      name={event.isAdminOnly ? 'lock' : 'lock-open'}
                      size={20}
                      color={event.isAdminOnly ? COLORS.warning : theme.colors.text}
                    />
                    <Text style={styles.adminActionText}>
                      {event.isAdminOnly ? 'Private' : 'Public'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.adminActionButton}
                    onPress={() =>
                      Alert.prompt(
                        'Save Participant List',
                        'Enter a name for this participant list:',
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Save',
                            onPress: (listName?: string) => {
                              if (listName?.trim()) {
                                Alert.alert('Saved!', `Participant list "${listName}" has been saved with ${event.participants.length} member${event.participants.length > 1 ? 's' : ''}.`);
                              }
                            },
                          },
                        ],
                        'plain-text',
                        event.name
                      )
                    }
                  >
                    <MaterialIcons name="save" size={20} color={theme.colors.text} />
                    <Text style={styles.adminActionText}>Save List</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
