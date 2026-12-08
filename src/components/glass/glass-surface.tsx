import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ColorValue, ViewProps } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { palette } from '@/constants/theme';

const supportsLiquidGlass = isLiquidGlassAvailable();

type GlassSurfaceProps = ViewProps & {
  interactive?: boolean;
  tint?: ColorValue;
  variant?: 'regular' | 'clear';
};

export function GlassSurface({ interactive = false, tint, variant = 'regular', style, children, ...rest }: GlassSurfaceProps) {
  if (supportsLiquidGlass) {
    return (
      <GlassView
        glassEffectStyle={variant}
        isInteractive={interactive}
        tintColor={tint}
        colorScheme="dark"
        style={style}
        {...rest}>
        {children}
      </GlassView>
    );
  }
  return (
    <View style={[styles.fallback, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: palette.glassFallback,
    borderColor: palette.stroke,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
