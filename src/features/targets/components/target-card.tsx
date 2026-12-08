import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { palette, radii, spacing, typography } from '@/constants/theme';
import { OriginBadge } from '@/features/targets/components/origin-badge';
import type { LogoTarget } from '@/features/targets/types';

type TargetCardProps = {
  target: LogoTarget;
  onPress: () => void;
};

export function TargetCard({ target, onPress }: TargetCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Edit ${target.team}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Image source={target.logo} style={styles.logo} contentFit="cover" transition={150} />
      <View style={styles.body}>
        <Text style={styles.team} numberOfLines={1}>
          {target.team}
        </Text>
        <Text style={styles.tagline} numberOfLines={1}>
          {target.tagline}
        </Text>
        <View style={styles.videoRow}>
          <AppIcon name="video" size={13} color={palette.textMuted} />
          <Text style={styles.videoTitle} numberOfLines={1}>
            {target.videoTitle}
          </Text>
        </View>
        <View style={styles.chips}>
          <OriginBadge origin={target.origin} />
          <View style={styles.modeChip}>
            <AppIcon name={target.anchorMode === 'pinned' ? 'pin' : 'float'} size={11} color={palette.textMuted} />
            <Text style={styles.modeLabel}>{target.anchorMode === 'pinned' ? 'Pinned' : 'Keeps playing'}</Text>
          </View>
        </View>
      </View>
      <AppIcon name="chevron" size={14} color={palette.textFaint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderCurve: 'continuous',
    backgroundColor: palette.surfaceRaised,
    borderColor: palette.stroke,
    borderWidth: StyleSheet.hairlineWidth,
  },
  pressed: {
    opacity: 0.75,
  },
  logo: {
    width: 84,
    height: 84,
    borderRadius: radii.md,
    borderCurve: 'continuous',
  },
  body: {
    flex: 1,
    gap: spacing.xs,
  },
  team: {
    ...typography.title,
    color: palette.text,
  },
  tagline: {
    ...typography.caption,
    color: palette.textMuted,
  },
  videoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  videoTitle: {
    ...typography.caption,
    flex: 1,
    color: palette.textMuted,
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: palette.stroke,
  },
  modeLabel: {
    ...typography.micro,
    color: palette.textMuted,
  },
});
