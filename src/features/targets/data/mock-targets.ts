import type { BaseTarget } from '@/features/targets/types';
import { videoLibrary } from '@/features/targets/data/video-library';

const [bunny, jellyfish, sintel, flower] = videoLibrary;

export const mockTargets: BaseTarget[] = [
  {
    id: 'harbor-lions',
    team: 'Harbor Lions FC',
    tagline: 'Football club · Est. 1912',
    logo: require('@/assets/targets/harbor-lions.png'),
    videoUrl: bunny.url,
    videoTitle: bunny.title,
    widthMeters: 0.16,
    anchorMode: 'pinned',
    updatedAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'coastal-waves',
    team: 'Coastal Waves',
    tagline: 'Padel academy · Est. 1921',
    logo: require('@/assets/targets/coastal-waves.png'),
    videoUrl: jellyfish.url,
    videoTitle: jellyfish.title,
    widthMeters: 0.16,
    anchorMode: 'detach',
    updatedAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'thunder-volt',
    team: 'Thunder Volt',
    tagline: 'Basketball · Est. 1937',
    logo: require('@/assets/targets/thunder-volt.png'),
    videoUrl: sintel.url,
    videoTitle: sintel.title,
    widthMeters: 0.16,
    anchorMode: 'pinned',
    updatedAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'flat-r',
    team: 'Rovers (flat logo)',
    tagline: 'Low-detail logo · tracking stress test',
    logo: require('@/assets/targets/flat-r.png'),
    videoUrl: flower.url,
    videoTitle: flower.title,
    widthMeters: 0.16,
    anchorMode: 'pinned',
    updatedAt: '2026-12-01T09:00:00.000Z',
  },
];
