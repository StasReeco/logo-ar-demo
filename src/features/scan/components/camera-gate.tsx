import * as ImagePicker from 'expo-image-picker';
import type { ReactNode } from 'react';
import { ActivityIndicator, Linking, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon, type AppIconName } from '@/components/app-icon';
import { GlassButton } from '@/components/glass/glass-button';
import { palette, spacing, typography } from '@/constants/theme';
import { isArVideoSupported } from '@modules/ar-video';

type MessageProps = {
  onClose: () => void;
  icon: AppIconName;
  title: string;
  body: string;
  action?: ReactNode;
};

function GateMessage({ onClose, icon, title, body, action }: MessageProps) {
  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.close} edges={['top']}>
        <GlassButton icon="close" accessibilityLabel="Close scanner" onPress={onClose} />
      </SafeAreaView>
      <AppIcon name={icon} size={40} color={palette.textMuted} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      {action}
    </View>
  );
}

type CameraGateProps = {
  onClose: () => void;
  children: ReactNode;
};

export function CameraGate({ onClose, children }: CameraGateProps) {
  const [permission, requestPermission] = ImagePicker.useCameraPermissions();

  if (!isArVideoSupported()) {
    return (
      <GateMessage
        onClose={onClose}
        icon="error"
        title="AR isn't available here"
        body="Image tracking needs ARKit or ARCore on a physical device. Simulators and emulators can't scan logos."
      />
    );
  }

  if (!permission) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={palette.textMuted} />
      </View>
    );
  }

  if (!permission.granted) {
    const canAsk = permission.canAskAgain;
    return (
      <GateMessage
        onClose={onClose}
        icon="camera"
        title="Camera access needed"
        body="The camera is used only to recognise team logos and anchor their videos. Nothing is recorded."
        action={
          <GlassButton
            icon={canAsk ? 'camera' : 'chevron'}
            label={canAsk ? 'Allow camera' : 'Open Settings'}
            onPress={canAsk ? requestPermission : Linking.openSettings}
          />
        }
      />
    );
  }

  return children;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xxl,
    backgroundColor: palette.ink,
  },
  close: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.lg,
  },
  title: {
    ...typography.title,
    color: palette.text,
    textAlign: 'center',
  },
  body: {
    ...typography.body,
    color: palette.textMuted,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
});
