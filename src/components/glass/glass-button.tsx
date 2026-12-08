import type { ColorValue } from 'react-native';
import { Pressable, StyleSheet, Text } from 'react-native';

import { AppIcon, type AppIconName } from '@/components/app-icon';
import { GlassSurface } from '@/components/glass/glass-surface';
import { palette, radii, spacing, typography } from '@/constants/theme';

type GlassButtonProps = {
  icon: AppIconName;
  label?: string;
  onPress: () => void;
  selected?: boolean;
  tint?: ColorValue;
  accessibilityLabel?: string;
};

export function GlassButton({ icon, label, onPress, selected = false, tint, accessibilityLabel }: GlassButtonProps) {
  const color = selected ? palette.accent : palette.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      hitSlop={spacing.sm}>
      <GlassSurface
        interactive
        tint={selected ? palette.glassTint : tint}
        style={label ? styles.pill : styles.round}>
        <AppIcon name={icon} color={color} />
        {label ? <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text> : null}
      </GlassSurface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  round: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    height: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    ...typography.caption,
    color: palette.text,
  },
  labelSelected: {
    color: palette.accent,
  },
});
