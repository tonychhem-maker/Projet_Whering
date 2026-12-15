// Whering theme — TypeScript mirror of design-system/tokens.json (keep in sync).
// Derived from the current app screenshots only (see docs/design-system.md).

export const colors = {
  primary: '#C7FF00',
  primaryPressed: '#B5E800',
  ink: '#242424',
  inkSoft: '#37363B',
  lavenderLight: '#E6D7FF',
  lavenderMid: '#D3C7F2',
  lavenderStrong: '#CEB4FE',
  lavenderText: '#A693DB',
  bg: '#F6F6F6',
  bgAlt: '#F5F5F5',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F1F1',
  accentOrange: '#FF7415',
  accentOrangeSoft: '#FF7D37',
  accentCyan: '#01C3FF',
  accentPink: '#E177C9',
  infoBg: '#B3E7FF',
  textSecondary: '#8A8A8E',
  textDisabled: '#B9B9BD',
  border: '#E8E8E8',
  disabledBg: '#ECECEC',
  heartInactive: '#DCDCDC',
  chartTrack: '#DEDEDE',
  sliderTrack: '#E3E3E3',
  sparkleCyan: '#38BDF8',
  sparkleOrange: '#FF8A3D',
  sparklePink: '#F05CA8',
  sparkleLavender: '#C4B5FD',
  scrim: 'rgba(36,36,36,0.45)',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  screenPadding: 20,
  cardPadding: 16,
  gridGutter: 12,
} as const;

export const radius = {
  field: 12,
  button: 12,
  card: 18,
  cardLg: 24,
  sheetTop: 24,
  pill: 999,
} as const;

// Family names must match the keys registered with useFonts in App.tsx.
export const fontFamily = {
  displayRegular: 'Recoleta-Regular',
  displayMedium: 'Recoleta-Medium',
  displaySemiBold: 'Recoleta-SemiBold',
  uiRegular: 'Manrope_400Regular',
  uiMedium: 'Manrope_500Medium',
  uiSemiBold: 'Manrope_600SemiBold',
  uiBold: 'Manrope_700Bold',
  monoRegular: 'SpaceMono_400Regular',
  monoBold: 'SpaceMono_700Bold',
} as const;

export const fontSize = {
  displayLg: 36,
  displayMd: 30,
  displaySm: 28,
  heading: 20,
  sheetTitle: 17,
  body: 16,
  bodySm: 14,
  caption: 13,
  micro: 12,
  mono: 14,
  stat: 30,
} as const;

export const shadows = {
  card: {
    shadowColor: '#242424',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  sheet: {
    shadowColor: '#242424',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -6 },
    elevation: 8,
  },
} as const;

export const sizes = {
  iconButtonCircle: 48,
  iconButtonSquare: 56,
  centralButton: 64,
  categoryCircle: 64,
  toggleWidth: 56,
  toggleHeight: 32,
  buttonHeight: 50,
  chipHeight: 38,
  minTouchTarget: 44,
} as const;
