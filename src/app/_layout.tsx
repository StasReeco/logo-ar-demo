import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { type ComponentProps, useEffect } from 'react';
import { StyleSheet } from 'react-native';

import { palette } from '@/constants/theme';
import { targetsActions } from '@/features/targets/store/targets-store';

type ScreenOptions = ComponentProps<typeof Stack.Screen>['options'];
type StackOptions = ComponentProps<typeof Stack>['screenOptions'];

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: palette.accent,
    background: palette.ink,
    card: palette.ink,
    text: palette.text,
    border: palette.stroke,
  },
};

const styles = StyleSheet.create({
  content: {
    backgroundColor: palette.ink,
  },
});

const rootOptions: StackOptions = {
  contentStyle: styles.content,
  headerTintColor: palette.text,
};

const listOptions: ScreenOptions = {
  title: 'Logo AR',
  headerLargeTitle: true,
  headerTransparent: true,
};

const scanOptions: ScreenOptions = {
  headerShown: false,
  presentation: 'fullScreenModal',
  animation: 'fade',
};

const editorOptions: ScreenOptions = {
  headerShown: false,
  presentation: 'formSheet',
  sheetAllowedDetents: [0.92],
  sheetGrabberVisible: true,
  sheetCornerRadius: 28,
};

const logoOptions: ScreenOptions = {
  headerShown: false,
  presentation: 'fullScreenModal',
  animation: 'fade',
};

export default function RootLayout() {
  useEffect(() => {
    targetsActions.sync();
  }, []);

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style="light" />
      <Stack screenOptions={rootOptions}>
        <Stack.Screen name="index" options={listOptions} />
        <Stack.Screen name="scan" options={scanOptions} />
        <Stack.Screen name="target/[id]" options={editorOptions} />
        <Stack.Screen name="logo/[id]" options={logoOptions} />
      </Stack>
    </ThemeProvider>
  );
}
