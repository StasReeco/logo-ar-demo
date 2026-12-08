export type LibraryVideo = {
  id: string;
  title: string;
  url: string;
  format: 'mp4' | 'hls';
};

export const videoLibrary: LibraryVideo[] = [
  {
    id: 'bunny',
    title: 'Big Buck Bunny · 10s',
    url: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4',
    format: 'mp4',
  },
  {
    id: 'jellyfish',
    title: 'Jellyfish · 10s',
    url: 'https://test-videos.co.uk/vids/jellyfish/mp4/h264/720/Jellyfish_720_10s_1MB.mp4',
    format: 'mp4',
  },
  {
    id: 'sintel',
    title: 'Sintel trailer cut · 10s',
    url: 'https://test-videos.co.uk/vids/sintel/mp4/h264/720/Sintel_720_10s_1MB.mp4',
    format: 'mp4',
  },
  {
    id: 'flower',
    title: 'Flower (CC0) · 5s',
    url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    format: 'mp4',
  },
  {
    id: 'bipbop',
    title: 'Adaptive HLS stream',
    url: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8',
    format: 'hls',
  },
];

export function findLibraryVideo(url: string) {
  return videoLibrary.find((video) => video.url === url);
}
