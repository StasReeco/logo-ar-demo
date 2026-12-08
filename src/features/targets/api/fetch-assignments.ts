import type { RemoteAssignment, TargetsResponse } from '@/features/targets/types';

const REQUEST_TIMEOUT_MS = 5000;

export async function fetchRemoteAssignments(): Promise<RemoteAssignment[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch('/api/targets', {
      headers: { accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }
    const body = (await response.json()) as TargetsResponse;
    return body.targets;
  } finally {
    clearTimeout(timeout);
  }
}
