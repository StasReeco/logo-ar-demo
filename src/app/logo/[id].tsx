import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { palette, spacing, typography } from '@/constants/theme';
import { useTarget } from '@/features/targets/hooks/use-targets';

export default function LogoDisplayScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const target = useTarget(id);

  return (
    <Pressable style={styles.screen} onPress={() => router.back()} accessibilityLabel="Close logo">
      <SafeAreaView style={styles.content}>
        {target ? <Image source={target.logo} style={styles.logo} contentFit="contain" /> : null}
        <Text style={styles.hint}>Scan this screen from another phone · tap to close</Text>
      </SafeAreaView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.ink,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    padding: spacing.xl,
  },
  logo: {
    width: '100%',
    aspectRatio: 1,
  },
  hint: {
    ...typography.caption,
    color: palette.textFaint,
  },
});
