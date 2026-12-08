import { StyleSheet, Text } from 'react-native';

import { GlassSurface } from '@/components/glass/glass-surface';
import { palette, radii, spacing, typography } from '@/constants/theme';
import type { TargetHealth } from '@/features/scan/hooks/use-scan-session';

type TargetHealthSummaryProps = {
  total: number;
  health: Record<string, TargetHealth>;
};

export function TargetHealthSummary({ total, health }: TargetHealthSummaryProps) {
  const values = Object.values(health);
  const ready = values.filter((item) => item.status === 'ready').length;
  const lowQuality = values.filter((item) => item.status === 'lowQuality').length;
  const failed = values.filter((item) => item.status === 'failed').length;
  const loading = values.some((item) => item.status === 'loading');
  const parts = [`${ready}/${total} logos ready`];
  if (lowQuality > 0) {
    parts.push(`${lowQuality} too simple to track`);
  }
  if (failed > 0) {
    parts.push(`${failed} failed`);
  }
  if (loading) {
    parts.push('loading…');
  }
  return (
    <GlassSurface variant="clear" style={styles.container}>
      <Text style={[styles.text, lowQuality + failed > 0 && styles.warning]}>{parts.join(' · ')}</Text>
    </GlassSurface>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
  },
  text: {
    ...typography.micro,
    color: palette.textMuted,
  },
  warning: {
    color: palette.warning,
  },
});
