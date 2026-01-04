export interface ThemeType {
  primary: string;
  primaryLight: string;
  secondary: string;
  background: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  notification: string;
  error: string;
  success: string;
  warning: string;
  glass: string;
  glassBorder: string;
  accent: string;
  onPrimary: string;
  shadow: string;
}

export const COLORS: Record<string, ThemeType> = {
  light: {
    primary: '#4F46E5',
    primaryLight: '#A5B4FC',
    secondary: '#06B6D4',
    background: '#F9FAFB',
    card: '#FFFFFF',
    text: '#020617',
    textSecondary: '#475569',
    border: '#E5E7EB',
    notification: '#F43F5E',
    error: '#EF4444',
    success: '#22C55E',
    warning: '#F59E0B',
    glass: 'rgba(255,255,255,0.75)',
    glassBorder: 'rgba(99,102,241,0.25)',
    accent: '#06B6D4',
    onPrimary: '#FFFFFF',
    shadow: 'rgba(0,0,0,0.15)',
  },

  dark: {
    primary: '#6366F1',
    primaryLight: '#818CF8',
    secondary: '#22D3EE',
    background: '#020617',
    card: '#020617',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    border: '#1E293B',
    notification: '#FB7185',
    error: '#F87171',
    success: '#4ADE80',
    warning: '#FACC15',
    glass: 'rgba(15,23,42,0.7)',
    glassBorder: 'rgba(99,102,241,0.25)',
    accent: '#22D3EE',
    onPrimary: '#FFFFFF',
    shadow: 'rgba(0,0,0,0.6)',
  },

  midnight: {
    primary: '#22D3EE',
    primaryLight: '#67E8F9',
    secondary: '#A78BFA',
    background: '#020617',
    card: '#020617',
    text: '#E5E7EB',
    textSecondary: '#9CA3AF',
    border: '#111827',
    notification: '#FB7185',
    error: '#F87171',
    success: '#34D399',
    warning: '#FBBF24',
    glass: 'rgba(2,6,23,0.75)',
    glassBorder: 'rgba(34,211,238,0.35)',
    accent: '#A78BFA',
    onPrimary: '#020617',
    shadow: 'rgba(0,0,0,0.8)',
  },

  forest: {
    primary: '#10B981',
    primaryLight: '#6EE7B7',
    secondary: '#FCD34D',
    background: '#022C22',
    card: '#043F2E',
    text: '#ECFDF5',
    textSecondary: '#A7F3D0',
    border: '#065F46',
    notification: '#FB7185',
    error: '#F87171',
    success: '#4ADE80',
    warning: '#FACC15',
    glass: 'rgba(6,78,59,0.75)',
    glassBorder: 'rgba(16,185,129,0.3)',
    accent: '#FCD34D',
    onPrimary: '#FFFFFF',
    shadow: 'rgba(0,0,0,0.6)',
  },

  ocean: {
    primary: '#0EA5E9',
    primaryLight: '#7DD3FC',
    secondary: '#22D3EE',
    background: '#020617',
    card: '#021526',
    text: '#E0F2FE',
    textSecondary: '#7DD3FC',
    border: '#0C4A6E',
    notification: '#FB7185',
    error: '#F87171',
    success: '#22C55E',
    warning: '#FACC15',
    glass: 'rgba(2,21,38,0.75)',
    glassBorder: 'rgba(14,165,233,0.35)',
    accent: '#38BDF8',
    onPrimary: '#FFFFFF',
    shadow: 'rgba(0,0,0,0.7)',
  },

  sunset: {
    primary: '#FB7185',
    primaryLight: '#FDA4AF',
    secondary: '#F97316',
    background: '#020617',
    card: '#1F0A11',
    text: '#FFF1F2',
    textSecondary: '#FECACA',
    border: '#881337',
    notification: '#FB7185',
    error: '#EF4444',
    success: '#22C55E',
    warning: '#FACC15',
    glass: 'rgba(31,10,17,0.75)',
    glassBorder: 'rgba(251,113,133,0.3)',
    accent: '#F97316',
    onPrimary: '#FFFFFF',
    shadow: 'rgba(0,0,0,0.7)',
  },

  aurora: {
    primary: '#34D399',
    primaryLight: '#6EE7B7',
    secondary: '#22D3EE',
    background: '#020617',
    card: '#022C22',
    text: '#ECFDF5',
    textSecondary: '#A7F3D0',
    border: '#064E3B',
    notification: '#FB7185',
    error: '#F87171',
    success: '#4ADE80',
    warning: '#FACC15',
    glass: 'rgba(2,44,34,0.75)',
    glassBorder: 'rgba(52,211,153,0.3)',
    accent: '#22D3EE',
    onPrimary: '#020617',
    shadow: 'rgba(0,0,0,0.6)',
  },

  rose: {
    primary: '#F43F5E',
    primaryLight: '#FDA4AF',
    secondary: '#FB7185',
    background: '#FFF1F2',
    card: '#FFFFFF',
    text: '#4C0519',
    textSecondary: '#9F1239',
    border: '#FECACA',
    notification: '#E11D48',
    error: '#E11D48',
    success: '#22C55E',
    warning: '#F59E0B',
    glass: 'rgba(255,241,242,0.75)',
    glassBorder: 'rgba(244,63,94,0.25)',
    accent: '#FB7185',
    onPrimary: '#FFFFFF',
    shadow: 'rgba(0,0,0,0.15)',
  },

  cyberpunk: {
    primary: '#22D3EE',
    primaryLight: '#67E8F9',
    secondary: '#F472B6',
    background: '#020617',
    card: '#020617',
    text: '#E5E7EB',
    textSecondary: '#9CA3AF',
    border: '#111827',
    notification: '#F472B6',
    error: '#F87171',
    success: '#4ADE80',
    warning: '#FACC15',
    glass: 'rgba(2,6,23,0.8)',
    glassBorder: 'rgba(244,114,182,0.35)',
    accent: '#F472B6',
    onPrimary: '#020617',
    shadow: 'rgba(0,0,0,0.9)',
  },
};

export const SPACING = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
  xxl: 48,
};

export const FONT_SIZE = {
  xs: 12,
  s: 14,
  m: 16,
  l: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  display: 40,
};

export const BORDER_RADIUS = {
  s: 8,
  m: 12,
  l: 16,
  xl: 24,
  xxl: 32,
  round: 9999
}
