import { StyleSheet, Text, View } from 'react-native';

import { GlassSurface } from '@/components/glass/glass-surface';
import { palette, radii, spacing, typography } from '@/constants/theme';
import type { ScanSession } from '@/features/scan/hooks/use-scan-session';

type Tone = 'neutral' | 'live' | 'warning' | 'danger';

const limitedReasons: Record<string, string> = {
  initializing: 'Hold steady…',
  excessiveMotion: 'Moving too fast',
  insufficientFeatures: 'Need more detail in view',
  insufficientLight: 'Need more light',
  relocalizing: 'Relocalizing…',
  badState: 'Recovering tracking…',
  cameraUnavailable: 'Camera unavailable',
};

function describe(scan: ScanSession, activeTeam: string | undefined): { label: string; tone: Tone } {
  const { state, reason } = scan.session;
  if (state === 'unsupported') {
    return { label: 'AR not supported on this device', tone: 'danger' };
  }
  if (state === 'failed') {
    return {
      label: reason === 'cameraUnauthorized' ? 'Camera access denied' : 'AR session failed',
      tone: 'danger',
    };
  }
  if (state === 'interrupted') {
    return { label: 'Camera interrupted', tone: 'warning' };
  }
  if (scan.playback === 'anchored' && activeTeam) {
    return { label: `Playing on ${activeTeam}`, tone: 'live' };
  }
  if (scan.playback === 'floating' && activeTeam) {
    return { label: `Still playing · ${activeTeam}`, tone: 'live' };
  }
  if (state === 'limited') {
    return { label: limitedReasons[reason ?? ''] ?? 'Tracking limited', tone: 'warning' };
  }
  if (state === 'initializing') {
    return { label: 'Starting camera…', tone: 'neutral' };
  }
  return { label: 'Point at a team logo', tone: 'neutral' };
}

export function StatusPill({ scan, activeTeam }: { scan: ScanSession; activeTeam: string | undefined }) {
  const { label, tone } = describe(scan, activeTeam);
  return (
    <GlassSurface style={styles.pill} accessibilityRole="text" accessibilityLiveRegion="polite">
      <View style={[styles.dot, dotStyles[tone]]} />
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </GlassSurface>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexShrink: 1,
    height: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
  },
  label: {
    ...typography.caption,
    flexShrink: 1,
    color: palette.text,
  },
});

const dotStyles = StyleSheet.create({
  neutral: {
    backgroundColor: palette.textMuted,
  },
  live: {
    backgroundColor: palette.accent,
  },
  warning: {
    backgroundColor: palette.warning,
  },
  danger: {
    backgroundColor: palette.danger,
  },
});
