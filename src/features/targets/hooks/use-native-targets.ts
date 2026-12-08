import { Asset } from 'expo-asset';
import { useEffect, useState } from 'react';

import type { ArVideoTarget } from '@modules/ar-video';
import type { LogoSource, LogoTarget } from '@/features/targets/types';

async function resolveLogoUri(logo: LogoSource): Promise<string> {
  if (typeof logo !== 'number') {
    return logo.uri;
  }
  const asset = await Asset.fromModule(logo).downloadAsync();
  return asset.localUri ?? asset.uri;
}

export function useNativeTargets(targets: LogoTarget[]): ArVideoTarget[] {
  const [resolved, setResolved] = useState<ArVideoTarget[]>([]);

  useEffect(() => {
    let isActive = true;
    Promise.all(
      targets.map(async (target) => ({
        id: target.id,
        imageUri: await resolveLogoUri(target.logo),
        videoUri: target.videoUrl,
        widthMeters: target.widthMeters,
      })),
    )
      .then((next) => {
        if (isActive) {
          setResolved(next);
        }
      })
      .catch(() => {
        if (isActive) {
          setResolved([]);
        }
      });
    return () => {
      isActive = false;
    };
  }, [targets]);

  return resolved;
}
