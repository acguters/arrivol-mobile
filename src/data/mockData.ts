/**
 * Mock Data for Mobile App
 * Used for development and testing
 */

export interface MockEvent {
  id: string;
  name: string;
  description?: string;
  eventTime: string;
  location: {
    name?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
  };
  participantCount: number;
  totalInvited: number;
  status: 'ACTIVE' | 'UPCOMING' | 'COMPLETED';
  isCreator: boolean;
  isAdmin: boolean; // Is current user an admin of this event
  isAdminOnly: boolean; // If true, only admins can see participant list
  createdAt: string;
}

export interface MockRecentEvent {
  id: string;
  name: string;
  description?: string;
  eventTime: string;
  completedAt?: string;
  location: {
    name?: string;
    address?: string;
  };
  participantCount: number;
  arrivedOnTime: number;
  allOnTime: boolean;
  isCreator: boolean;
}

export interface MockSavedLocation {
  id: string;
  name: string;
  address?: string;
  latitude: number;
  longitude: number;
  isDefault: boolean;
  color: string;
  icon: string;
}

export interface MockGroupMember {
  id: string;
  name: string;
  phoneNumber: string;
  isAdmin?: boolean;
}

export interface MockGroup {
  id: string;
  name: string;
  description?: string;
  memberCount: number;
  lastActive?: string;
  icon: string;
  color: string;
  members: MockGroupMember[];
}

export interface MockCurrentEvent {
  id: string;
  name: string;
  eventTime: string;
  location: {
    name?: string;
    address?: string;
  };
  participants: Array<{
    id: string;
    name: string;
    status: string;
    eta?: string; // ETA when on the way (e.g., "8 min")
    distance?: string; // Distance when on the way (e.g., "2.3 mi")
  }>;
  totalInvited: number;
  userStatus: string;
  isCreator: boolean;
  isAdmin: boolean; // Is current user an admin of this event
  isAdminOnly: boolean; // If true, only admins can see participant list
  userEta?: string; // Current user's ETA to the destination (e.g., "12 min")
  userDistance?: string; // Current user's distance to the destination (e.g., "3.5 mi")
}

export interface MockParticipant {
  id: string;
  name: string;
  phoneNumber: string;
  status: 'INVITED' | 'ON_MY_WAY' | 'ARRIVED' | 'DECLINED' | 'NO_RESPONSE';
  eta?: string;
  distance?: string;
}

export interface MockEventDetail extends MockEvent {
  destinationAddress: string;
  participants: MockParticipant[];
  admins: string[]; // Array of admin user IDs
}

// Helper to create dates relative to now
const hoursFromNow = (hours: number): string => {
  const date = new Date();
  date.setHours(date.getHours() + hours);
  return date.toISOString();
};

const minutesFromNow = (minutes: number): string => {
  const date = new Date();
  date.setMinutes(date.getMinutes() + minutes);
  return date.toISOString();
};

const daysAgo = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
};

// Mock Upcoming Events
export const mockUpcomingEvents: MockEvent[] = [
  {
    id: '1',
    name: 'Friday Game Night',
    description: 'Board games and snacks at my place',
    eventTime: hoursFromNow(2),
    location: {
      name: 'Mike\'s Place',
      address: '123 Oak Street, San Francisco, CA',
      latitude: 37.7749,
      longitude: -122.4194,
    },
    participantCount: 4,
    totalInvited: 6,
    status: 'ACTIVE',
    isCreator: true,
    isAdmin: true,
    isAdminOnly: false, // Everyone can see participants
    createdAt: daysAgo(2),
  },
  {
    id: '2',
    name: 'Brunch @ Café Luna',
    description: 'Weekend brunch with the crew',
    eventTime: hoursFromNow(26),
    location: {
      name: 'Café Luna',
      address: '456 Mission St, San Francisco, CA',
      latitude: 37.7849,
      longitude: -122.4094,
    },
    participantCount: 3,
    totalInvited: 5,
    status: 'UPCOMING',
    isCreator: false,
    isAdmin: false,
    isAdminOnly: true, // Only admins can see full participant list
    createdAt: daysAgo(1),
  },
  {
    id: '3',
    name: 'Team Standup',
    eventTime: hoursFromNow(48),
    location: {
      name: 'WeWork SOMA',
      address: '600 California St, San Francisco, CA',
    },
    participantCount: 8,
    totalInvited: 10,
    status: 'UPCOMING',
    isCreator: false,
    isAdmin: true, // User is admin but not creator
    isAdminOnly: true,
    createdAt: daysAgo(3),
  },
];

// Mock Recent/Completed Events
export const mockRecentEvents: MockRecentEvent[] = [
  {
    id: '101',
    name: 'Sarah\'s Birthday Dinner',
    eventTime: daysAgo(1),
    completedAt: daysAgo(1),
    location: {
      name: 'The Italian Place',
      address: '789 Market St',
    },
    participantCount: 8,
    arrivedOnTime: 7,
    allOnTime: false,
    isCreator: false,
  },
  {
    id: '102',
    name: 'Movie Night',
    eventTime: daysAgo(3),
    completedAt: daysAgo(3),
    location: {
      name: 'AMC Metreon',
    },
    participantCount: 4,
    arrivedOnTime: 4,
    allOnTime: true,
    isCreator: true,
  },
  {
    id: '103',
    name: 'Coffee Catch-up',
    eventTime: daysAgo(5),
    completedAt: daysAgo(5),
    location: {
      name: 'Blue Bottle Coffee',
    },
    participantCount: 2,
    arrivedOnTime: 2,
    allOnTime: true,
    isCreator: true,
  },
];

// Mock Saved Locations
export const mockSavedLocations: MockSavedLocation[] = [
  {
    id: 'loc1',
    name: 'Home',
    address: '123 Oak Street, San Francisco, CA',
    latitude: 37.7749,
    longitude: -122.4194,
    isDefault: true,
    color: '#4CAF50',
    icon: 'home',
  },
  {
    id: 'loc2',
    name: 'Work',
    address: '600 California St, San Francisco, CA',
    latitude: 37.7929,
    longitude: -122.4050,
    isDefault: false,
    color: '#2196F3',
    icon: 'work',
  },
  {
    id: 'loc3',
    name: 'Gym',
    address: '450 Fitness Ave, San Francisco, CA',
    latitude: 37.7800,
    longitude: -122.4100,
    isDefault: false,
    color: '#FF5722',
    icon: 'fitness-center',
  },
  {
    id: 'loc4',
    name: 'Café Luna',
    address: '456 Mission St, San Francisco, CA',
    latitude: 37.7849,
    longitude: -122.4094,
    isDefault: false,
    color: '#795548',
    icon: 'local_cafe',
  },
];

// Mock Groups
export const mockGroups: MockGroup[] = [
  {
    id: 'grp1',
    name: 'Work Team',
    description: 'Engineering team at Acme Corp',
    memberCount: 4,
    lastActive: hoursFromNow(-2),
    icon: 'groups',
    color: '#3B82F6',
    members: [
      { id: 'p1', name: 'Sarah Johnson', phoneNumber: '+1 (555) 123-4567', isAdmin: true },
      { id: 'p2', name: 'Mike Chen', phoneNumber: '+1 (555) 234-5678' },
      { id: 'p4', name: 'Emily Davis', phoneNumber: '+1 (555) 456-7890' },
      { id: 'p12', name: 'John Smith', phoneNumber: '+1 (555) 777-8888' },
    ],
  },
  {
    id: 'grp2',
    name: 'Game Night Crew',
    description: 'Friday night board games',
    memberCount: 4,
    lastActive: daysAgo(1),
    icon: 'sports-esports',
    color: '#9C27B0',
    members: [
      { id: 'p3', name: 'Alex Rodriguez', phoneNumber: '+1 (555) 345-6789', isAdmin: true },
      { id: 'p6', name: 'Lisa Anderson', phoneNumber: '+1 (555) 678-9012' },
      { id: 'p1', name: 'Sarah Johnson', phoneNumber: '+1 (555) 123-4567' },
      { id: 'p2', name: 'Mike Chen', phoneNumber: '+1 (555) 234-5678' },
    ],
  },
  {
    id: 'grp3',
    name: 'Family',
    memberCount: 4,
    lastActive: daysAgo(3),
    icon: 'home',
    color: '#10B981',
    members: [
      { id: 'p7', name: 'Rachel Green', phoneNumber: '+1 (555) 111-2222' },
      { id: 'p9', name: 'Monica Bing', phoneNumber: '+1 (555) 333-4444' },
      { id: 'p10', name: 'Chandler Bing', phoneNumber: '+1 (555) 444-5555' },
      { id: 'p11', name: 'Joey Tribbiani', phoneNumber: '+1 (555) 555-6666' },
    ],
  },
];

// Mock Event Details (for EventDetailScreen)
export const mockEventDetails: Record<string, MockEventDetail> = {
  '1': {
    id: '1',
    name: 'Friday Game Night',
    description: 'Board games and snacks at my place',
    eventTime: hoursFromNow(2),
    location: {
      name: 'Mike\'s Place',
      address: '123 Oak Street, San Francisco, CA',
      latitude: 37.7749,
      longitude: -122.4194,
    },
    destinationAddress: '123 Oak Street, San Francisco, CA',
    participantCount: 4,
    totalInvited: 6,
    status: 'ACTIVE',
    isCreator: true,
    isAdmin: true,
    isAdminOnly: false,
    createdAt: daysAgo(2),
    admins: ['currentUser', 'p1'], // Current user and Sarah are admins
    participants: [
      {
        id: 'p1',
        name: 'Sarah Johnson',
        phoneNumber: '+1 (555) 123-4567',
        status: 'ARRIVED',
      },
      {
        id: 'p2',
        name: 'Mike Chen',
        phoneNumber: '+1 (555) 234-5678',
        status: 'ON_MY_WAY',
        eta: '8 min',
        distance: '2.3 mi',
      },
      {
        id: 'p3',
        name: 'Alex Rodriguez',
        phoneNumber: '+1 (555) 345-6789',
        status: 'ON_MY_WAY',
        eta: '15 min',
        distance: '4.1 mi',
      },
      {
        id: 'p4',
        name: 'Emily Davis',
        phoneNumber: '+1 (555) 456-7890',
        status: 'INVITED',
      },
      {
        id: 'p5',
        name: 'James Wilson',
        phoneNumber: '+1 (555) 567-8901',
        status: 'DECLINED',
      },
      {
        id: 'p6',
        name: 'Lisa Anderson',
        phoneNumber: '+1 (555) 678-9012',
        status: 'NO_RESPONSE',
      },
    ],
  },
  '2': {
    id: '2',
    name: 'Brunch @ Café Luna',
    description: 'Weekend brunch with the crew',
    eventTime: hoursFromNow(26),
    location: {
      name: 'Café Luna',
      address: '456 Mission St, San Francisco, CA',
      latitude: 37.7849,
      longitude: -122.4094,
    },
    destinationAddress: '456 Mission St, San Francisco, CA',
    participantCount: 3,
    totalInvited: 5,
    status: 'UPCOMING',
    isCreator: false,
    isAdmin: false, // User is NOT admin of this event
    isAdminOnly: true, // Participants hidden from non-admins
    createdAt: daysAgo(1),
    admins: ['p7'], // Rachel is the only admin
    participants: [
      {
        id: 'p7',
        name: 'Rachel Green',
        phoneNumber: '+1 (555) 111-2222',
        status: 'INVITED',
      },
      {
        id: 'p8',
        name: 'Ross Geller',
        phoneNumber: '+1 (555) 222-3333',
        status: 'INVITED',
      },
      {
        id: 'p9',
        name: 'Monica Bing',
        phoneNumber: '+1 (555) 333-4444',
        status: 'INVITED',
      },
      {
        id: 'p10',
        name: 'Chandler Bing',
        phoneNumber: '+1 (555) 444-5555',
        status: 'INVITED',
      },
      {
        id: 'p11',
        name: 'Joey Tribbiani',
        phoneNumber: '+1 (555) 555-6666',
        status: 'NO_RESPONSE',
      },
    ],
  },
  '3': {
    id: '3',
    name: 'Team Standup',
    eventTime: hoursFromNow(48),
    location: {
      name: 'WeWork SOMA',
      address: '600 California St, San Francisco, CA',
    },
    destinationAddress: '600 California St, San Francisco, CA',
    participantCount: 8,
    totalInvited: 10,
    status: 'UPCOMING',
    isCreator: false,
    isAdmin: true, // User IS admin
    isAdminOnly: true, // Admin-only event but user can see participants
    createdAt: daysAgo(3),
    admins: ['currentUser', 'p12'], // Current user and John are admins
    participants: [
      {
        id: 'p12',
        name: 'John Smith',
        phoneNumber: '+1 (555) 777-8888',
        status: 'INVITED',
      },
      {
        id: 'p13',
        name: 'Jane Doe',
        phoneNumber: '+1 (555) 888-9999',
        status: 'INVITED',
      },
      {
        id: 'p14',
        name: 'Bob Builder',
        phoneNumber: '+1 (555) 999-0000',
        status: 'INVITED',
      },
    ],
  },
};

// Mock Current Events (happening now or starting very soon)
export const mockCurrentEvents: MockCurrentEvent[] = [
  {
    id: '1',
    name: 'Friday Game Night',
    eventTime: minutesFromNow(-10), // Started 10 minutes ago
    location: {
      name: "Mike's Place",
      address: '123 Oak Street, San Francisco, CA',
    },
    participants: [
      { id: 'p1', name: 'Sarah Johnson', status: 'ARRIVED' },
      { id: 'p2', name: 'Mike Chen', status: 'ON_MY_WAY', eta: '8 min', distance: '2.3 mi' },
      { id: 'p3', name: 'Alex Rodriguez', status: 'ON_MY_WAY', eta: '15 min', distance: '4.1 mi' },
      { id: 'p4', name: 'Emily Davis', status: 'INVITED' },
      { id: 'p5', name: 'James Wilson', status: 'DECLINED' },
    ],
    totalInvited: 6,
    userStatus: 'INVITED',
    isCreator: true,
    isAdmin: true,
    isAdminOnly: false,
    userEta: '12 min',
    userDistance: '3.5 mi',
  },
  {
    id: '2',
    name: 'Brunch @ Cafe Luna',
    eventTime: minutesFromNow(25), // Starts in 25 minutes
    location: {
      name: 'Cafe Luna',
      address: '456 Market St, San Francisco, CA',
    },
    participants: [
      { id: 'p6', name: 'Rachel Green', status: 'ON_MY_WAY', eta: '12 min', distance: '3.0 mi' },
      { id: 'p7', name: 'Lisa Anderson', status: 'INVITED' },
      { id: 'p8', name: 'Tom Harris', status: 'INVITED' },
    ],
    totalInvited: 5,
    userStatus: 'ON_MY_WAY',
    isCreator: false,
    isAdmin: false,
    isAdminOnly: true,
  },
];

// Keep single reference for backwards compatibility
export const mockCurrentEvent: MockCurrentEvent | null = mockCurrentEvents[0] ?? null;

// Mock Contacts/Friends
export interface MockContact {
  id: string;
  name: string;
  phoneNumber: string;
  avatar?: string;
  isFavorite: boolean;
}

export const mockContacts: MockContact[] = [
  { id: 'c1', name: 'Sarah Johnson', phoneNumber: '+1 (555) 123-4567', isFavorite: true },
  { id: 'c2', name: 'Mike Chen', phoneNumber: '+1 (555) 234-5678', isFavorite: true },
  { id: 'c3', name: 'Alex Rodriguez', phoneNumber: '+1 (555) 345-6789', isFavorite: true },
  { id: 'c4', name: 'Emily Davis', phoneNumber: '+1 (555) 456-7890', isFavorite: false },
  { id: 'c5', name: 'James Wilson', phoneNumber: '+1 (555) 567-8901', isFavorite: false },
  { id: 'c6', name: 'Lisa Anderson', phoneNumber: '+1 (555) 678-9012', isFavorite: false },
  { id: 'c7', name: 'Rachel Green', phoneNumber: '+1 (555) 111-2222', isFavorite: true },
  { id: 'c8', name: 'David Kim', phoneNumber: '+1 (555) 222-3333', isFavorite: false },
];

// Recent contacts (recently interacted with)
export const mockRecentContacts: MockContact[] = [
  { id: 'c2', name: 'Mike Chen', phoneNumber: '+1 (555) 234-5678', isFavorite: true },
  { id: 'c4', name: 'Emily Davis', phoneNumber: '+1 (555) 456-7890', isFavorite: false },
  { id: 'c5', name: 'James Wilson', phoneNumber: '+1 (555) 567-8901', isFavorite: false },
  { id: 'c6', name: 'Lisa Anderson', phoneNumber: '+1 (555) 678-9012', isFavorite: false },
];

// Activity Feed Types
export type ActivityType = 'status_update' | 'event_invite' | 'event_reminder' | 'arrival' | 'new_event';

export interface MockActivity {
  id: string;
  type: ActivityType;
  title: string;
  subtitle: string;
  timestamp: string;
  eventId?: string;
  eventName?: string;
  personName?: string;
  icon: string;
  iconColor: string;
  isRead: boolean;
}

// Mock Activity Feed
export const mockActivityFeed: MockActivity[] = [
  {
    id: 'act1',
    type: 'status_update',
    title: 'Mike Chen is on the way',
    subtitle: 'Friday Game Night - ETA 8 min',
    timestamp: minutesFromNow(-2),
    eventId: '1',
    eventName: 'Friday Game Night',
    personName: 'Mike Chen',
    icon: 'directions-car',
    iconColor: '#3B82F6',
    isRead: false,
  },
  {
    id: 'act2',
    type: 'arrival',
    title: 'Sarah Johnson arrived',
    subtitle: 'Friday Game Night',
    timestamp: minutesFromNow(-5),
    eventId: '1',
    eventName: 'Friday Game Night',
    personName: 'Sarah Johnson',
    icon: 'check-circle',
    iconColor: '#10B981',
    isRead: false,
  },
  {
    id: 'act3',
    type: 'status_update',
    title: 'Alex Rodriguez is on the way',
    subtitle: 'Friday Game Night - ETA 15 min',
    timestamp: minutesFromNow(-8),
    eventId: '1',
    eventName: 'Friday Game Night',
    personName: 'Alex Rodriguez',
    icon: 'directions-car',
    iconColor: '#3B82F6',
    isRead: true,
  },
  {
    id: 'act4',
    type: 'event_invite',
    title: 'You were invited',
    subtitle: 'Brunch @ Café Luna - Tomorrow',
    timestamp: hoursFromNow(-3),
    eventId: '2',
    eventName: 'Brunch @ Café Luna',
    icon: 'mail',
    iconColor: '#8B5CF6',
    isRead: true,
  },
  {
    id: 'act5',
    type: 'event_reminder',
    title: 'Event starting soon',
    subtitle: 'Friday Game Night starts in 30 min',
    timestamp: minutesFromNow(-40),
    eventId: '1',
    eventName: 'Friday Game Night',
    icon: 'notifications',
    iconColor: '#F59E0B',
    isRead: true,
  },
];

// ============================================
// Favorite Events & Recurring Events
// ============================================

// Saved Participant List
export interface SavedParticipantList {
  id: string;
  name: string;
  description?: string;
  participants: {
    id: string;
    name: string;
    phoneNumber: string;
  }[];
  createdAt: string;
  lastUsed?: string;
  color: string;
  icon: string;
}

// Favorite Event (template for quick event creation)
export interface FavoriteEvent {
  id: string;
  name: string;
  description?: string;
  location?: {
    name?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
  };
  savedParticipantListId?: string;
  baseParticipants: {
    id: string;
    name: string;
    phoneNumber: string;
  }[];
  createdAt: string;
  lastUsed?: string;
  usageCount: number;
  color: string;
  icon: string;
}

// Recurring Event Types
export type DayOfWeek = 'SUN' | 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT';

export interface RecurringSchedule {
  daysOfWeek: DayOfWeek[];
  time: string; // Format: "HH:MM" (24-hour)
  startDate?: string;
  endDate?: string;
}

export interface RecurringEvent {
  id: string;
  name: string;
  description?: string;
  location?: {
    name?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
  };
  schedule: RecurringSchedule;
  savedParticipantListId?: string;
  baseParticipants: {
    id: string;
    name: string;
    phoneNumber: string;
  }[];
  isActive: boolean;
  autoCreate: boolean;
  reminderMinutesBefore: number;
  createdAt: string;
  lastEventCreated?: string;
  color: string;
  icon: string;
}

// Day of week constants
export const DAYS_OF_WEEK: { key: DayOfWeek; label: string; short: string }[] = [
  { key: 'SUN', label: 'Sunday', short: 'S' },
  { key: 'MON', label: 'Monday', short: 'M' },
  { key: 'TUE', label: 'Tuesday', short: 'T' },
  { key: 'WED', label: 'Wednesday', short: 'W' },
  { key: 'THU', label: 'Thursday', short: 'T' },
  { key: 'FRI', label: 'Friday', short: 'F' },
  { key: 'SAT', label: 'Saturday', short: 'S' },
];

// Mock Favorite Events
export const mockFavoriteEvents: FavoriteEvent[] = [
  {
    id: 'fe1',
    name: 'Friday Game Night',
    description: 'Weekly board game session',
    location: {
      name: "Mike's Place",
      address: '123 Oak Street, San Francisco, CA',
    },
    baseParticipants: [
      { id: 'p1', name: 'Sarah Johnson', phoneNumber: '+1 (555) 123-4567' },
      { id: 'p2', name: 'Mike Chen', phoneNumber: '+1 (555) 234-5678' },
      { id: 'p3', name: 'Alex Rodriguez', phoneNumber: '+1 (555) 345-6789' },
    ],
    createdAt: new Date().toISOString(),
    usageCount: 12,
    color: '#9C27B0',
    icon: 'sports-esports',
  },
  {
    id: 'fe2',
    name: 'Sunday Brunch',
    description: 'Weekly brunch at our favorite spot',
    location: {
      name: 'Café Luna',
      address: '456 Market St, San Francisco, CA',
    },
    baseParticipants: [
      { id: 'p5', name: 'Lisa Anderson', phoneNumber: '+1 (555) 567-8901' },
      { id: 'p6', name: 'Rachel Green', phoneNumber: '+1 (555) 111-2222' },
    ],
    createdAt: new Date().toISOString(),
    usageCount: 8,
    color: '#F59E0B',
    icon: 'restaurant',
  },
  {
    id: 'fe3',
    name: 'Morning Run',
    description: 'Park running group',
    location: {
      name: 'Golden Gate Park',
    },
    baseParticipants: [
      { id: 'p1', name: 'Sarah Johnson', phoneNumber: '+1 (555) 123-4567' },
      { id: 'p8', name: 'James Wilson', phoneNumber: '+1 (555) 567-8901' },
    ],
    createdAt: new Date().toISOString(),
    usageCount: 24,
    color: '#10B981',
    icon: 'directions-run',
  },
];

// Mock Recurring Events
export const mockRecurringEvents: RecurringEvent[] = [
  {
    id: 're1',
    name: 'Friday Game Night',
    description: 'Weekly board game session',
    location: {
      name: "Mike's Place",
      address: '123 Oak Street, San Francisco, CA',
    },
    schedule: {
      daysOfWeek: ['FRI'],
      time: '19:00',
    },
    baseParticipants: [
      { id: 'p1', name: 'Sarah Johnson', phoneNumber: '+1 (555) 123-4567' },
      { id: 'p2', name: 'Mike Chen', phoneNumber: '+1 (555) 234-5678' },
    ],
    isActive: true,
    autoCreate: true,
    reminderMinutesBefore: 60,
    createdAt: new Date().toISOString(),
    color: '#9C27B0',
    icon: 'sports-esports',
  },
  {
    id: 're2',
    name: 'Sunday Brunch',
    schedule: {
      daysOfWeek: ['SUN'],
      time: '11:00',
    },
    location: {
      name: 'Café Luna',
    },
    baseParticipants: [
      { id: 'p5', name: 'Lisa Anderson', phoneNumber: '+1 (555) 567-8901' },
    ],
    isActive: true,
    autoCreate: false,
    reminderMinutesBefore: 120,
    createdAt: new Date().toISOString(),
    color: '#F59E0B',
    icon: 'restaurant',
  },
];
