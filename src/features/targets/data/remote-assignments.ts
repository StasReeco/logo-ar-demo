import type { RemoteAssignment } from '@/features/targets/types';
import { videoLibrary } from '@/features/targets/data/video-library';

const [, jellyfish, sintel, , bipbop] = videoLibrary;

export const remoteAssignments: RemoteAssignment[] = [
  {
    id: 'harbor-lions',
    videoUrl: bipbop.url,
    videoTitle: `Matchday stream · ${bipbop.title}`,
    updatedAt: '2026-12-08T10:30:00.000Z',
  },
  {
    id: 'coastal-waves',
    videoUrl: sintel.url,
    videoTitle: `Academy promo · ${sintel.title}`,
    updatedAt: '2026-12-08T10:30:00.000Z',
  },
  {
    id: 'thunder-volt',
    videoUrl: jellyfish.url,
    videoTitle: `Highlights · ${jellyfish.title}`,
    updatedAt: '2026-12-08T10:30:00.000Z',
  },
];
