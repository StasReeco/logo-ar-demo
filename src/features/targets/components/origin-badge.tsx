import { StyleSheet, Text, View } from 'react-native';

import { palette, radii, spacing, typography } from '@/constants/theme';
import type { TargetOrigin } from '@/features/targets/types';

const labels: Record<TargetOrigin, string> = {
  bundled: 'Bundled',
  server: 'From server',
  device: 'Edited on device',
};

export function OriginBadge({ origin }: { origin: TargetOrigin }) {
  return (
    <View style={[styles.badge, styles[origin]]}>
      <Text style={[styles.label, labelStyles[origin]]}>{labels[origin]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
  },
  label: {
    ...typography.micro,
  },
  bundled: {
    backgroundColor: palette.stroke,
  },
  server: {
    backgroundColor: palette.infoSoft,
  },
  device: {
    backgroundColor: palette.accentSoft,
  },
});

const labelStyles = StyleSheet.create({
  bundled: {
    color: palette.textMuted,
  },
  server: {
    color: palette.info,
  },
  device: {
    color: palette.accent,
  },
});
