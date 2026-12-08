import { StyleSheet, View } from 'react-native';

import { GlassButton } from '@/components/glass/glass-button';
import { GlassGroup } from '@/components/glass/glass-group';
import { spacing } from '@/constants/theme';
import type { AnchorMode } from '@modules/ar-video';

type ScanControlsProps = {
  anchorMode: AnchorMode;
  onAnchorModeChange: (mode: AnchorMode) => void;
  onReset: () => void;
};

export function ScanControls({ anchorMode, onAnchorModeChange, onReset }: ScanControlsProps) {
  return (
    <GlassGroup spacing={spacing.md} style={styles.row}>
      <View style={styles.modes}>
        <GlassButton
          icon="pin"
          label="Pin to logo"
          selected={anchorMode === 'pinned'}
          onPress={() => onAnchorModeChange('pinned')}
        />
        <GlassButton
          icon="float"
          label="Keep playing"
          selected={anchorMode === 'detach'}
          onPress={() => onAnchorModeChange('detach')}
        />
      </View>
      <GlassButton icon="reset" accessibilityLabel="Restart tracking" onPress={onReset} />
    </GlassGroup>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  modes: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
