import * as Haptics from 'expo-haptics';
import { useCallback, useState } from 'react';

import type {
  PlaybackEvent,
  PlaybackMode,
  SessionStateEvent,
  TargetStatus,
  TargetStatusEvent,
  TrackingEvent,
} from '@modules/ar-video';

export type TargetHealth = {
  status: TargetStatus;
  message?: string | null;
};

export type ScanSession = {
  session: SessionStateEvent;
  health: Record<string, TargetHealth>;
  activeId: string | null;
  playback: PlaybackMode;
};

const initialSession: ScanSession = {
  session: { state: 'initializing' },
  health: {},
  activeId: null,
  playback: 'paused',
};

export function useScanSession() {
  const [scan, setScan] = useState<ScanSession>(initialSession);

  const onSessionStateChange = useCallback(({ nativeEvent }: { nativeEvent: SessionStateEvent }) => {
    setScan((current) => ({ ...current, session: nativeEvent }));
  }, []);

  const onTargetStatusChange = useCallback(({ nativeEvent }: { nativeEvent: TargetStatusEvent }) => {
    setScan((current) => ({
      ...current,
      health: { ...current.health, [nativeEvent.id]: { status: nativeEvent.status, message: nativeEvent.message } },
    }));
  }, []);

  const onTrackingChange = useCallback(({ nativeEvent }: { nativeEvent: TrackingEvent }) => {
    if (nativeEvent.isTracked) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setScan((current) => (nativeEvent.isTracked ? { ...current, activeId: nativeEvent.id } : current));
  }, []);

  const onPlaybackChange = useCallback(({ nativeEvent }: { nativeEvent: PlaybackEvent }) => {
    setScan((current) => {
      if (nativeEvent.mode === 'paused' && current.activeId !== nativeEvent.id) {
        return current;
      }
      return { ...current, activeId: nativeEvent.id, playback: nativeEvent.mode };
    });
  }, []);

  return {
    scan,
    handlers: { onSessionStateChange, onTargetStatusChange, onTrackingChange, onPlaybackChange },
  };
}
