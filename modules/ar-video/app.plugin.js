const { AndroidConfig, createRunOncePlugin, withAndroidManifest, withInfoPlist } = require('expo/config-plugins');

const DEFAULT_CAMERA_PERMISSION = 'Allow $(PRODUCT_NAME) to use the camera to scan team logos and play their videos.';

const withArVideoInfoPlist = (config, cameraPermission) =>
  withInfoPlist(config, (current) => {
    current.modResults.NSCameraUsageDescription = cameraPermission;
    return current;
  });

const withArVideoManifest = (config) =>
  withAndroidManifest(config, (current) => {
    const manifest = current.modResults.manifest;
    const features = manifest['uses-feature'] ?? [];
    const hasArFeature = features.some((feature) => feature.$['android:name'] === 'android.hardware.camera.ar');
    if (!hasArFeature) {
      features.push({ $: { 'android:name': 'android.hardware.camera.ar', 'android:required': 'false' } });
    }
    manifest['uses-feature'] = features;
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(current.modResults);
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(application, 'com.google.ar.core', 'optional');
    return current;
  });

const withArVideo = (config, props = {}) => {
  const cameraPermission = props.cameraPermission ?? DEFAULT_CAMERA_PERMISSION;
  return withArVideoManifest(withArVideoInfoPlist(config, cameraPermission));
};

module.exports = createRunOncePlugin(withArVideo, 'ar-video', '1.0.0');
