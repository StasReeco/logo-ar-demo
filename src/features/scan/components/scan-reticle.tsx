import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { palette, radii } from '@/constants/theme';

const CORNERS = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'] as const;

export function ScanReticle({ visible }: { visible: boolean }) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [pulse]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: visible ? 0.55 + pulse.value * 0.45 : withTiming(0),
    transform: [{ scale: 1 + pulse.value * 0.04 }],
  }));

  return (
    <View pointerEvents="none" style={styles.container}>
      <Animated.View style={[styles.frame, animatedStyle]}>
        {CORNERS.map((corner) => (
          <View key={corner} style={[styles.corner, cornerStyles[corner]]} />
        ))}
      </Animated.View>
    </View>
  );
}

const SIZE = 240;
const ARM = 36;
const STROKE = 4;

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    width: SIZE,
    height: SIZE,
  },
  corner: {
    position: 'absolute',
    width: ARM,
    height: ARM,
    borderColor: palette.accent,
  },
});

const cornerStyles = StyleSheet.create({
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: STROKE,
    borderLeftWidth: STROKE,
    borderTopLeftRadius: radii.md,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: STROKE,
    borderRightWidth: STROKE,
    borderTopRightRadius: radii.md,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: STROKE,
    borderLeftWidth: STROKE,
    borderBottomLeftRadius: radii.md,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: STROKE,
    borderRightWidth: STROKE,
    borderBottomRightRadius: radii.md,
  },
});
