import { useMemo } from 'react';

import { mockTargets } from '@/features/targets/data/mock-targets';
import { useTargetsState } from '@/features/targets/store/targets-store';
import type { BaseTarget, LogoTarget, RemoteAssignment, TargetOverride } from '@/features/targets/types';

function applyRemote(target: BaseTarget, assignment: RemoteAssignment | undefined): LogoTarget {
  if (!assignment) {
    return { ...target, origin: 'bundled' };
  }
  return {
    ...target,
    videoUrl: assignment.videoUrl,
    videoTitle: assignment.videoTitle,
    updatedAt: assignment.updatedAt,
    origin: 'server',
  };
}

function applyOverride(target: LogoTarget, override: TargetOverride | undefined): LogoTarget {
  if (!override) {
    return target;
  }
  return {
    ...target,
    team: override.team ?? target.team,
    logo: override.logo ?? target.logo,
    videoUrl: override.videoUrl ?? target.videoUrl,
    videoTitle: override.videoTitle ?? target.videoTitle,
    anchorMode: override.anchorMode ?? target.anchorMode,
    updatedAt: override.updatedAt,
    origin: 'device',
  };
}

export function useTargets(): LogoTarget[] {
  const remote = useTargetsState((current) => current.remote);
  const overrides = useTargetsState((current) => current.overrides);
  const custom = useTargetsState((current) => current.custom);
  return useMemo(
    () =>
      [...mockTargets, ...custom].map((target) =>
        applyOverride(applyRemote(target, remote[target.id]), overrides[target.id]),
      ),
    [remote, overrides, custom],
  );
}

export function useTarget(id: string | undefined): LogoTarget | undefined {
  const targets = useTargets();
  return targets.find((target) => target.id === id);
}

export function useSyncState() {
  return useTargetsState((current) => current.sync);
}

export function useHasOverride(id: string | undefined) {
  return useTargetsState((current) => (id ? Boolean(current.overrides[id]) : false));
}

export function isCustomTarget(id: string) {
  return !mockTargets.some((target) => target.id === id);
}
