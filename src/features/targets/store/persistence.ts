import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import type { BaseTarget, TargetOverride } from '@/features/targets/types';

export type PersistedTargets = {
  overrides: Record<string, TargetOverride>;
  custom: BaseTarget[];
};

const emptyState: PersistedTargets = { overrides: {}, custom: [] };

function storeFile() {
  return new File(Paths.document, 'logo-ar-targets.json');
}

export function readPersistedTargets(): PersistedTargets {
  if (Platform.OS === 'web') {
    return emptyState;
  }
  try {
    const file = storeFile();
    if (!file.exists) {
      return emptyState;
    }
    return { ...emptyState, ...(JSON.parse(file.textSync()) as Partial<PersistedTargets>) };
  } catch {
    return emptyState;
  }
}

export function writePersistedTargets(data: PersistedTargets) {
  if (Platform.OS === 'web') {
    return;
  }
  const file = storeFile();
  if (!file.exists) {
    file.create();
  }
  file.writeSync(JSON.stringify(data));
}
