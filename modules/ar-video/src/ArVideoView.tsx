import { requireNativeView } from 'expo';
import type { ComponentType } from 'react';

import type { ArVideoViewProps } from './ArVideo.types';

const NativeView: ComponentType<ArVideoViewProps> = requireNativeView('ArVideo');

export default function ArVideoView(props: ArVideoViewProps) {
  return <NativeView {...props} />;
}
