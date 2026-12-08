import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { palette, radii, spacing, typography } from '@/constants/theme';
import type { SyncState } from '@/features/targets/types';

function describe(sync: SyncState) {
  switch (sync.status) {
    case 'idle':
      return 'Waiting to sync';
    case 'syncing':
      return 'Fetching latest videos from /api/targets';
    case 'synced':
      return `Synced with server · ${new Date(sync.syncedAt).toLocaleTimeString()}`;
    case 'offline':
      return `Offline · using bundled content (${sync.message})`;
  }
}

export function SyncBanner({ sync }: { sync: SyncState }) {
  return (
    <View style={styles.banner}>
      {sync.status === 'syncing' ? (
        <ActivityIndicator size="small" color={palette.textMuted} />
      ) : (
        <AppIcon
          name={sync.status === 'offline' ? 'offline' : 'synced'}
          size={15}
          color={sync.status === 'offline' ? palette.warning : palette.info}
        />
      )}
      <Text style={styles.text} numberOfLines={2}>
        {describe(sync)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    borderCurve: 'continuous',
    backgroundColor: palette.surface,
    borderColor: palette.stroke,
    borderWidth: StyleSheet.hairlineWidth,
  },
  text: {
    ...typography.caption,
    flex: 1,
    color: palette.textMuted,
  },
});
