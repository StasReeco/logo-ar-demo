import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

const MAX_VIDEO_DURATION_MS = 60_000;

export class VideoTooLongError extends Error {
  constructor() {
    super('Videos must be 60 seconds or shorter');
  }
}

export type PickedVideo = {
  uri: string;
  title: string;
};

function persistAsset(uri: string, prefix: string) {
  const directory = new Directory(Paths.document, 'logo-ar-media');
  if (!directory.exists) {
    directory.create({ intermediates: true, idempotent: true });
  }
  const source = new File(uri);
  const destination = new File(directory, `${prefix}-${Date.now()}${source.extension}`);
  source.copySync(destination);
  return destination.uri;
}

export async function pickLogoImage(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  });
  if (result.canceled) {
    return null;
  }
  return persistAsset(result.assets[0].uri, 'logo');
}

export async function pickTeamVideo(): Promise<PickedVideo | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['videos'],
    videoMaxDuration: MAX_VIDEO_DURATION_MS / 1000,
    allowsEditing: true,
  });
  if (result.canceled) {
    return null;
  }
  const asset = result.assets[0];
  if ((asset.duration ?? 0) > MAX_VIDEO_DURATION_MS) {
    throw new VideoTooLongError();
  }
  return {
    uri: persistAsset(asset.uri, 'video'),
    title: asset.fileName ?? 'Uploaded video',
  };
}
