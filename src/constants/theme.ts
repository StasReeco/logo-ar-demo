export const palette = {
  ink: '#05070D',
  surface: '#0D111D',
  surfaceRaised: '#151A2B',
  stroke: 'rgba(255,255,255,0.10)',
  strokeStrong: 'rgba(255,255,255,0.22)',
  text: '#F5F7FF',
  textMuted: 'rgba(235,240,255,0.62)',
  textFaint: 'rgba(235,240,255,0.38)',
  accent: '#7CF7C8',
  accentInk: '#03140D',
  warning: '#FFC857',
  danger: '#FF6B6B',
  info: '#8AB4FF',
  infoSoft: 'rgba(138,180,255,0.16)',
  accentSoft: 'rgba(124,247,200,0.16)',
  warningSoft: 'rgba(255,200,87,0.16)',
  scrim: 'rgba(5,7,13,0.55)',
  glassFallback: 'rgba(18,22,36,0.82)',
  glassTint: 'rgba(124,247,200,0.18)',
} as const;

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

export const radii = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  body: {
    fontSize: 15,
    fontWeight: '500',
  },
  caption: {
    fontSize: 13,
    fontWeight: '600',
  },
  micro: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
} as const;
