import { Stack, useRouter } from 'expo-router';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/app-icon';
import { GlassButton } from '@/components/glass/glass-button';
import { palette, radii, spacing, typography } from '@/constants/theme';
import { SyncBanner } from '@/features/targets/components/sync-banner';
import { TargetCard } from '@/features/targets/components/target-card';
import { useSyncState, useTargets } from '@/features/targets/hooks/use-targets';
import { targetsActions } from '@/features/targets/store/targets-store';
import type { LogoTarget } from '@/features/targets/types';

export default function TargetsScreen() {
  const router = useRouter();
  const targets = useTargets();
  const sync = useSyncState();

  const openEditor = (id: string) => router.push({ pathname: '/target/[id]', params: { id } });

  const renderItem = ({ item }: { item: LogoTarget }) => (
    <TargetCard target={item} onPress={() => openEditor(item.id)} />
  );

  return (
    <View style={styles.screen}>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button icon="plus" accessibilityLabel="Add logo" onPress={() => openEditor('new')} />
      </Stack.Toolbar>
      <FlatList
        data={targets}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={Separator}
        refreshControl={
          <RefreshControl
            refreshing={sync.status === 'syncing'}
            onRefresh={targetsActions.sync}
            tintColor={palette.textMuted}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.intro}>
              Show a logo on another screen or print it, then tap Scan. Each logo plays its own video, served from the
              API and replaceable at any time.
            </Text>
            <SyncBanner sync={sync} />
          </View>
        }
        ListFooterComponent={
          <Pressable
            onPress={() => openEditor('new')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.addRow, pressed && styles.pressed]}>
            <AppIcon name="add" color={palette.accent} />
            <Text style={styles.addLabel}>Add your own logo and video</Text>
          </Pressable>
        }
      />
      <SafeAreaView edges={['bottom']} style={styles.footer} pointerEvents="box-none">
        <GlassButton icon="scan" label="Scan a logo" selected onPress={() => router.push('/scan')} />
      </SafeAreaView>
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.ink,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 140,
  },
  header: {
    gap: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  intro: {
    ...typography.body,
    color: palette.textMuted,
  },
  separator: {
    height: spacing.md,
  },
  addRow: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    borderRadius: radii.lg,
    borderCurve: 'continuous',
    borderColor: palette.strokeStrong,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  addLabel: {
    ...typography.caption,
    color: palette.accent,
  },
  pressed: {
    opacity: 0.7,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingBottom: spacing.lg,
  },
});
