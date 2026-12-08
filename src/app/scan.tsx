import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GlassButton } from '@/components/glass/glass-button';
import { palette, spacing } from '@/constants/theme';
import { CameraGate } from '@/features/scan/components/camera-gate';
import { ScanControls } from '@/features/scan/components/scan-controls';
import { ScanReticle } from '@/features/scan/components/scan-reticle';
import { StatusPill } from '@/features/scan/components/status-pill';
import { TargetHealthSummary } from '@/features/scan/components/target-health';
import { useScanSession } from '@/features/scan/hooks/use-scan-session';
import { useNativeTargets } from '@/features/targets/hooks/use-native-targets';
import { useTargets } from '@/features/targets/hooks/use-targets';
import { ArVideoView, type AnchorMode, type ArVideoViewRef } from '@modules/ar-video';

const FLOATING_PLAYER_INSET = 150;

export default function ScanScreen() {
  const router = useRouter();
  const targets = useTargets();
  const nativeTargets = useNativeTargets(targets);
  const { scan, handlers } = useScanSession();
  const arRef = useRef<ArVideoViewRef>(null);
  const [muted, setMuted] = useState(false);
  const [modeOverride, setModeOverride] = useState<AnchorMode | null>(null);

  const activeTarget = targets.find((target) => target.id === scan.activeId);
  const anchorMode = modeOverride ?? activeTarget?.anchorMode ?? 'pinned';
  const isScanning =
    (scan.session.state === 'running' || scan.session.state === 'limited') && scan.playback !== 'anchored';

  return (
    <View style={styles.screen}>
      <CameraGate onClose={() => router.back()}>
        <ArVideoView
          ref={arRef}
          style={StyleSheet.absoluteFill}
          targets={nativeTargets}
          anchorMode={anchorMode}
          muted={muted}
          floatingBottomInset={FLOATING_PLAYER_INSET}
          {...handlers}
        />
        <ScanReticle visible={isScanning && scan.playback !== 'floating'} />
        <SafeAreaView style={styles.hud} pointerEvents="box-none">
          <View style={styles.topRow} pointerEvents="box-none">
            <GlassButton icon="close" accessibilityLabel="Close scanner" onPress={() => router.back()} />
            <StatusPill scan={scan} activeTeam={activeTarget?.team} />
            <GlassButton
              icon={muted ? 'soundOff' : 'soundOn'}
              accessibilityLabel={muted ? 'Unmute video' : 'Mute video'}
              onPress={() => setMuted((current) => !current)}
            />
          </View>
          <TargetHealthSummary total={targets.length} health={scan.health} />
          <View style={styles.spacer} pointerEvents="none" />
          <ScanControls
            anchorMode={anchorMode}
            onAnchorModeChange={setModeOverride}
            onReset={() => arRef.current?.resetSession()}
          />
        </SafeAreaView>
      </CameraGate>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.ink,
  },
  hud: {
    ...StyleSheet.absoluteFill,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  spacer: {
    flex: 1,
  },
});
