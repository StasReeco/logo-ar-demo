import type { AnchorMode } from '@modules/ar-video';

export type LogoSource = number | { uri: string };

export type TargetOrigin = 'bundled' | 'server' | 'device';

export type LogoTarget = {
  id: string;
  team: string;
  tagline: string;
  logo: LogoSource;
  videoUrl: string;
  videoTitle: string;
  widthMeters: number;
  anchorMode: AnchorMode;
  updatedAt: string;
  origin: TargetOrigin;
};

export type BaseTarget = Omit<LogoTarget, 'origin'>;

export type RemoteAssignment = {
  id: string;
  videoUrl: string;
  videoTitle: string;
  updatedAt: string;
};

export type TargetsResponse = {
  targets: RemoteAssignment[];
  generatedAt: string;
};

export type TargetOverride = Partial<Pick<LogoTarget, 'team' | 'logo' | 'videoUrl' | 'videoTitle' | 'anchorMode'>> & {
  updatedAt: string;
};

export type SyncState =
  | { status: 'idle' }
  | { status: 'syncing' }
  | { status: 'synced'; syncedAt: string }
  | { status: 'offline'; message: string };
