import type { Ref } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export type ArVideoTarget = {
  id: string;
  imageUri: string;
  videoUri: string;
  widthMeters: number;
};

export type AnchorMode = 'pinned' | 'detach';

export type SessionState =
  | 'initializing'
  | 'running'
  | 'limited'
  | 'interrupted'
  | 'failed'
  | 'unsupported';

export type TargetStatus = 'loading' | 'ready' | 'lowQuality' | 'failed';

export type PlaybackMode = 'anchored' | 'floating' | 'paused';

export type SessionStateEvent = {
  state: SessionState;
  reason?: string | null;
};

export type TargetStatusEvent = {
  id: string;
  status: TargetStatus;
  message?: string | null;
};

export type TrackingEvent = {
  id: string;
  isTracked: boolean;
};

export type PlaybackEvent = {
  id: string;
  mode: PlaybackMode;
};

type NativeEvent<T> = (event: { nativeEvent: T }) => void;

export type ArVideoViewRef = {
  resetSession: () => Promise<void>;
};

export type ArVideoViewProps = {
  ref?: Ref<ArVideoViewRef>;
  targets: ArVideoTarget[];
  anchorMode?: AnchorMode;
  muted?: boolean;
  floatingBottomInset?: number;
  onSessionStateChange?: NativeEvent<SessionStateEvent>;
  onTargetStatusChange?: NativeEvent<TargetStatusEvent>;
  onTrackingChange?: NativeEvent<TrackingEvent>;
  onPlaybackChange?: NativeEvent<PlaybackEvent>;
  style?: StyleProp<ViewStyle>;
};
