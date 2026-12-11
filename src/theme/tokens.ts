/**
 * Design tokens: the single source of truth for colours, spacing,
 * typography, radii and sizing. Components never hard-code these values.
 */

const palette = {
  teal50: '#E6F4F1',
  teal100: '#C2E5DE',
  teal500: '#14876F',
  teal600: '#0F6E5A',
  teal300: '#5CC2AA',
  coral500: '#E5484D',
  coral300: '#FF8589',
  amber500: '#B7791F',
  white: '#FFFFFF',
  black: '#000000',
  gray50: '#F7F8FA',
  gray100: '#EEF0F3',
  gray200: '#DDE1E6',
  gray400: '#9AA3AE',
  gray500: '#6B7480',
  gray700: '#3A414A',
  gray900: '#14181D',
  night900: '#0E1116',
  night800: '#161B22',
  night700: '#1F2630',
  night600: '#2B3440',
} as const;

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primaryMuted: string;
  onPrimary: string;
  danger: string;
  dangerMuted: string;
  favourite: string;
  favouriteMuted: string;
  warning: string;
  overlay: string;
};

export const lightColors: ThemeColors = {
  background: palette.gray50,
  surface: palette.white,
  surfaceMuted: palette.gray100,
  border: palette.gray200,
  text: palette.gray900,
  textMuted: palette.gray500,
  textInverse: palette.white,
  primary: palette.teal500,
  primaryMuted: palette.teal50,
  onPrimary: palette.white,
  danger: palette.coral500,
  dangerMuted: '#FDECEC',
  favourite: palette.coral500,
  favouriteMuted: '#FDECEC',
  warning: palette.amber500,
  overlay: 'rgba(0,0,0,0.45)',
};

export const darkColors: ThemeColors = {
  background: palette.night900,
  surface: palette.night800,
  surfaceMuted: palette.night700,
  border: palette.night600,
  text: palette.gray50,
  textMuted: palette.gray400,
  textInverse: palette.gray900,
  primary: palette.teal300,
  primaryMuted: '#173A33',
  onPrimary: palette.night900,
  danger: palette.coral300,
  dangerMuted: '#3A1D1F',
  favourite: palette.coral300,
  favouriteMuted: '#3A1D1F',
  warning: '#E9B44C',
  overlay: 'rgba(0,0,0,0.6)',
};

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  label: { fontSize: 14, lineHeight: 18, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 17, fontWeight: '400' },
} as const;

export const sizing = {
  /** Minimum touch target: 48dp on Android, which also covers the 44pt iOS rule. */
  touchTarget: 48,
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  avatar: 40,
  avatarLg: 88,
  flagThumb: { width: 64, height: 44 },
  /** Screens wider than this switch the country grid to two columns. */
  tabletBreakpoint: 700,
  /** Content is centred and capped at this width on large screens. */
  maxContentWidth: 960,
} as const;

export type Theme = {
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  sizing: typeof sizing;
};

export const buildTheme = (isDark: boolean): Theme => ({
  isDark,
  colors: isDark ? darkColors : lightColors,
  spacing,
  radius,
  typography,
  sizing,
});

export const lightTheme = buildTheme(false);
export const darkTheme = buildTheme(true);
