import { SymbolView } from 'expo-symbols';
import type { ColorValue } from 'react-native';

import { palette } from '@/constants/theme';

const icons = {
  close: { ios: 'xmark', android: 'close' },
  soundOn: { ios: 'speaker.wave.2.fill', android: 'volume_up' },
  soundOff: { ios: 'speaker.slash.fill', android: 'volume_off' },
  reset: { ios: 'arrow.clockwise', android: 'restart_alt' },
  pin: { ios: 'pin.fill', android: 'push_pin' },
  float: { ios: 'pip.fill', android: 'picture_in_picture' },
  add: { ios: 'plus', android: 'add' },
  scan: { ios: 'viewfinder', android: 'center_focus_strong' },
  photo: { ios: 'photo.on.rectangle', android: 'photo_library' },
  video: { ios: 'film.stack', android: 'movie' },
  ready: { ios: 'checkmark.seal.fill', android: 'check_circle' },
  warning: { ios: 'exclamationmark.triangle.fill', android: 'warning' },
  error: { ios: 'xmark.octagon.fill', android: 'error' },
  loading: { ios: 'hourglass', android: 'hourglass_top' },
  synced: { ios: 'checkmark.icloud.fill', android: 'cloud_done' },
  offline: { ios: 'icloud.slash.fill', android: 'cloud_off' },
  chevron: { ios: 'chevron.right', android: 'chevron_right' },
  fullscreen: { ios: 'arrow.up.left.and.arrow.down.right', android: 'fullscreen' },
  camera: { ios: 'video.fill', android: 'videocam' },
} as const;

export type AppIconName = keyof typeof icons;

type AppIconProps = {
  name: AppIconName;
  size?: number;
  color?: ColorValue;
};

export function AppIcon({ name, size = 18, color = palette.text }: AppIconProps) {
  return <SymbolView name={icons[name]} size={size} tintColor={color} weight="semibold" />;
}
