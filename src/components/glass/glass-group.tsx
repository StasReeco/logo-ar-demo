import { GlassContainer, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ViewProps } from 'react-native';
import { View } from 'react-native';

const supportsLiquidGlass = isLiquidGlassAvailable();

type GlassGroupProps = ViewProps & {
  spacing?: number;
};

export function GlassGroup({ spacing = 12, children, ...rest }: GlassGroupProps) {
  if (supportsLiquidGlass) {
    return (
      <GlassContainer spacing={spacing} {...rest}>
        {children}
      </GlassContainer>
    );
  }
  return <View {...rest}>{children}</View>;
}
