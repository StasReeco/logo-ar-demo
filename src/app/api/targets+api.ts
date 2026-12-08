import { remoteAssignments } from '@/features/targets/data/remote-assignments';
import type { TargetsResponse } from '@/features/targets/types';

export function GET() {
  const body: TargetsResponse = {
    targets: remoteAssignments,
    generatedAt: new Date().toISOString(),
  };
  return Response.json(body, {
    headers: { 'cache-control': 'no-store' },
  });
}
