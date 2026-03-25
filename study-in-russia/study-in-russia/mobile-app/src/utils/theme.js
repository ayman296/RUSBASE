export const COLORS = {
  primary:    '#1A56DB',
  primaryDark:'#1344B3',
  primaryLight:'#EBF0FF',
  secondary:  '#0E9F6E',
  accent:     '#FF5A1F',
  danger:     '#E02424',
  warning:    '#FACA15',
  background: '#F8FAFC',
  card:       '#FFFFFF',
  border:     '#E2E8F0',
  text:       '#1E293B',
  textSecondary: '#64748B',
  textLight:  '#94A3B8',
  white:      '#FFFFFF',
  black:      '#000000',
  // Status colors
  submitted:              '#3B82F6',
  under_review:           '#F59E0B',
  conditionally_accepted: '#8B5CF6',
  complete:               '#10B981',
  rejected:               '#EF4444',
};

export const FONTS = {
  regular: 'System',
  medium:  'System',
  bold:    'System',
  sizes: {
    xs: 11, sm: 13, md: 15, lg: 17, xl: 20, xxl: 24, xxxl: 30,
  },
};

export const SPACING = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32,
};

export const RADIUS = {
  sm: 8, md: 12, lg: 16, xl: 20, full: 999,
};

export const SHADOW = {
  sm: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2 },
  md: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 4 },
  lg: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 16, elevation: 8 },
};

export const STATUS_STYLES = {
  submitted:              { bg: '#EFF6FF', text: '#1D4ED8', label: 'Submitted' },
  under_review:           { bg: '#FFFBEB', text: '#B45309', label: 'Under Review' },
  conditionally_accepted: { bg: '#F5F3FF', text: '#6D28D9', label: 'Conditionally Accepted' },
  complete:               { bg: '#ECFDF5', text: '#065F46', label: 'Complete' },
  rejected:               { bg: '#FEF2F2', text: '#B91C1C', label: 'Rejected' },
};
