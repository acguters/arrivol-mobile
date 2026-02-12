/**
 * App Constants
 * Centralized configuration for colors, sizes, and other constants
 */

export const COLORS = {
  primary: '#3B82F6',
  primaryDark: '#2563EB',
  primaryLight: '#60A5FA',

  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#06B6D4',

  white: '#FFFFFF',
  black: '#000000',
} as const;

export const SIZES = {
  // Spacing
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,

  // Border radius
  radiusSm: 8,
  radiusMd: 12,
  radiusLg: 16,
  radiusXl: 20,
  radiusFull: 9999,

  // Icon sizes
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  iconXl: 28,

  // Font sizes
  textXs: 10,
  textSm: 12,
  textBase: 14,
  textMd: 16,
  textLg: 18,
  textXl: 20,
  text2xl: 24,
  text3xl: 28,
} as const;

export const PARTICIPANT_STATUS = {
  INVITED: 'INVITED',
  ON_MY_WAY: 'ON_MY_WAY',
  ARRIVED: 'ARRIVED',
  DECLINED: 'DECLINED',
  NO_RESPONSE: 'NO_RESPONSE',
} as const;

export const PARTICIPANT_STATUS_LABELS = {
  [PARTICIPANT_STATUS.INVITED]: 'Invited',
  [PARTICIPANT_STATUS.ON_MY_WAY]: "On My Way",
  [PARTICIPANT_STATUS.ARRIVED]: 'Arrived',
  [PARTICIPANT_STATUS.DECLINED]: 'Declined',
  [PARTICIPANT_STATUS.NO_RESPONSE]: 'No Response',
} as const;

export const PARTICIPANT_STATUS_COLORS = {
  [PARTICIPANT_STATUS.INVITED]: '#94A3B8',
  [PARTICIPANT_STATUS.ON_MY_WAY]: COLORS.info,
  [PARTICIPANT_STATUS.ARRIVED]: COLORS.success,
  [PARTICIPANT_STATUS.DECLINED]: COLORS.error,
  [PARTICIPANT_STATUS.NO_RESPONSE]: '#CBD5E1',
} as const;

export const TRANSPORT_MODES = {
  DRIVING: 'driving',
  WALKING: 'walking',
  TRANSIT: 'transit',
} as const;

export const TRANSPORT_MODE_LABELS = {
  [TRANSPORT_MODES.DRIVING]: 'Driving',
  [TRANSPORT_MODES.WALKING]: 'Walking',
  [TRANSPORT_MODES.TRANSIT]: 'Transit',
} as const;

export const TRANSPORT_MODE_ICONS = {
  [TRANSPORT_MODES.DRIVING]: 'directions-car',
  [TRANSPORT_MODES.WALKING]: 'directions-walk',
  [TRANSPORT_MODES.TRANSIT]: 'directions-transit',
} as const;
