import { NativeModule, requireOptionalNativeModule } from 'expo';

declare class ArVideoNativeModule extends NativeModule {
  isSupported(): boolean;
}

const ArVideoModule = requireOptionalNativeModule<ArVideoNativeModule>('ArVideo');

export function isArVideoSupported(): boolean {
  return ArVideoModule?.isSupported() ?? false;
}
