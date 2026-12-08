import { useSyncExternalStore } from 'react';

import { fetchRemoteAssignments } from '@/features/targets/api/fetch-assignments';
import { readPersistedTargets, writePersistedTargets } from '@/features/targets/store/persistence';
import type { BaseTarget, RemoteAssignment, SyncState, TargetOverride } from '@/features/targets/types';

type TargetsState = {
  remote: Record<string, RemoteAssignment>;
  overrides: Record<string, TargetOverride>;
  custom: BaseTarget[];
  sync: SyncState;
};

const persisted = readPersistedTargets();

let state: TargetsState = {
  remote: {},
  overrides: persisted.overrides,
  custom: persisted.custom,
  sync: { status: 'idle' },
};

const listeners = new Set<() => void>();

function setState(update: (current: TargetsState) => TargetsState) {
  state = update(state);
  listeners.forEach((listener) => listener());
}

function persist() {
  writePersistedTargets({ overrides: state.overrides, custom: state.custom });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTargetsState<T>(selector: (current: TargetsState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state));
}

export const targetsActions = {
  async sync() {
    setState((current) => ({ ...current, sync: { status: 'syncing' } }));
    try {
      const assignments = await fetchRemoteAssignments();
      setState((current) => ({
        ...current,
        remote: Object.fromEntries(assignments.map((assignment) => [assignment.id, assignment])),
        sync: { status: 'synced', syncedAt: new Date().toISOString() },
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Server unavailable';
      setState((current) => ({ ...current, sync: { status: 'offline', message } }));
    }
  },

  saveOverride(id: string, override: Omit<TargetOverride, 'updatedAt'>) {
    setState((current) => ({
      ...current,
      overrides: {
        ...current.overrides,
        [id]: { ...current.overrides[id], ...override, updatedAt: new Date().toISOString() },
      },
    }));
    persist();
  },

  resetOverride(id: string) {
    setState((current) => {
      const { [id]: _removed, ...overrides } = current.overrides;
      return { ...current, overrides };
    });
    persist();
  },

  addCustom(target: BaseTarget) {
    setState((current) => ({ ...current, custom: [...current.custom, target] }));
    persist();
  },

  removeCustom(id: string) {
    setState((current) => {
      const { [id]: _removed, ...overrides } = current.overrides;
      return { ...current, overrides, custom: current.custom.filter((target) => target.id !== id) };
    });
    persist();
  },
};
