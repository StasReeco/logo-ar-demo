import { Button, FieldGroup, Host, Picker, Switch, Text as NativeText } from '@expo/ui';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { palette, radii, spacing, typography } from '@/constants/theme';
import { findLibraryVideo, videoLibrary } from '@/features/targets/data/video-library';
import { isCustomTarget, useHasOverride, useTarget } from '@/features/targets/hooks/use-targets';
import { pickLogoImage, pickTeamVideo } from '@/features/targets/media/import-media';
import { targetsActions } from '@/features/targets/store/targets-store';
import type { LogoSource, LogoTarget } from '@/features/targets/types';
import type { AnchorMode } from '@modules/ar-video';

const NEW_TARGET_ID = 'new';
const UPLOADED_VIDEO = 'uploaded';

type Draft = {
  team: string;
  logo: LogoSource | null;
  videoUrl: string;
  videoTitle: string;
  anchorMode: AnchorMode;
};

function createDraft(target: LogoTarget | undefined): Draft {
  if (target) {
    return {
      team: target.team,
      logo: target.logo,
      videoUrl: target.videoUrl,
      videoTitle: target.videoTitle,
      anchorMode: target.anchorMode,
    };
  }
  const [firstVideo] = videoLibrary;
  return { team: '', logo: null, videoUrl: firstVideo.url, videoTitle: firstVideo.title, anchorMode: 'pinned' };
}

export default function TargetEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const isNew = id === NEW_TARGET_ID;
  const target = useTarget(isNew ? undefined : id);
  const hasOverride = useHasOverride(isNew ? undefined : id);
  const [draft, setDraft] = useState<Draft>(() => createDraft(target));

  const libraryVideo = findLibraryVideo(draft.videoUrl);
  const canSave = draft.team.trim().length > 0 && draft.logo !== null;

  const update = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));

  const chooseLogo = async () => {
    const uri = await pickLogoImage();
    if (uri) {
      update({ logo: { uri } });
    }
  };

  const uploadVideo = async () => {
    try {
      const video = await pickTeamVideo();
      if (video) {
        update({ videoUrl: video.uri, videoTitle: video.title });
      }
    } catch (error) {
      Alert.alert('Video not added', error instanceof Error ? error.message : 'Please try another video.');
    }
  };

  const selectLibraryVideo = (value: string) => {
    const video = videoLibrary.find((item) => item.id === value);
    if (video) {
      update({ videoUrl: video.url, videoTitle: video.title });
    }
  };

  const save = () => {
    if (!canSave || !draft.logo) {
      return;
    }
    if (isNew) {
      targetsActions.addCustom({
        id: `custom-${Date.now()}`,
        team: draft.team.trim(),
        tagline: 'Added on this device',
        logo: draft.logo,
        videoUrl: draft.videoUrl,
        videoTitle: draft.videoTitle,
        widthMeters: 0.16,
        anchorMode: draft.anchorMode,
        updatedAt: new Date().toISOString(),
      });
    } else {
      targetsActions.saveOverride(id, {
        team: draft.team.trim(),
        logo: draft.logo,
        videoUrl: draft.videoUrl,
        videoTitle: draft.videoTitle,
        anchorMode: draft.anchorMode,
      });
    }
    router.back();
  };

  const restore = () => {
    targetsActions.resetOverride(id);
    router.back();
  };

  const remove = () => {
    targetsActions.removeCustom(id);
    router.back();
  };

  return (
    <View style={styles.screen}>
      <View style={styles.toolbar}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" hitSlop={spacing.md}>
          <Text style={styles.toolbarAction}>Cancel</Text>
        </Pressable>
        <Text style={styles.toolbarTitle}>{isNew ? 'New logo' : 'Edit logo'}</Text>
        <Pressable onPress={save} disabled={!canSave} accessibilityRole="button" hitSlop={spacing.md}>
          <Text style={[styles.toolbarAction, styles.toolbarPrimary, !canSave && styles.toolbarDisabled]}>Save</Text>
        </Pressable>
      </View>

      <View style={styles.preview}>
        {draft.logo ? (
          <Image source={draft.logo} style={styles.logo} contentFit="cover" transition={150} />
        ) : (
          <Pressable onPress={chooseLogo} style={styles.logoPlaceholder} accessibilityRole="button">
            <AppIcon name="photo" size={28} color={palette.textMuted} />
          </Pressable>
        )}
        <TextInput
          value={draft.team}
          onChangeText={(team) => update({ team })}
          placeholder="Team name"
          placeholderTextColor={palette.textFaint}
          style={styles.teamInput}
          returnKeyType="done"
        />
      </View>

      <Host style={styles.form}>
        <FieldGroup>
          <FieldGroup.Section title="Logo">
            <Button label="Choose logo from Photos" onPress={chooseLogo} />
            <FieldGroup.SectionFooter>
              <NativeText>
                Detailed, high-contrast artwork tracks best. Flat logos are flagged as too simple while scanning.
              </NativeText>
            </FieldGroup.SectionFooter>
          </FieldGroup.Section>

          <FieldGroup.Section title="Video">
            <Picker
              selectedValue={libraryVideo?.id ?? UPLOADED_VIDEO}
              onValueChange={selectLibraryVideo}
              appearance="menu">
              {videoLibrary.map((video) => (
                <Picker.Item key={video.id} label={video.title} value={video.id} />
              ))}
              {libraryVideo ? null : <Picker.Item label={draft.videoTitle} value={UPLOADED_VIDEO} />}
            </Picker>
            <Button label="Upload a video (up to 60s)" onPress={uploadVideo} />
            <FieldGroup.SectionFooter>
              <NativeText>Streams from the URL at scan time, so replacing it never needs an app update.</NativeText>
            </FieldGroup.SectionFooter>
          </FieldGroup.Section>

          <FieldGroup.Section title="Playback">
            <Switch
              label="Keep playing when the camera moves away"
              value={draft.anchorMode === 'detach'}
              onValueChange={(value) => update({ anchorMode: value ? 'detach' : 'pinned' })}
            />
          </FieldGroup.Section>

          {isNew ? null : (
            <FieldGroup.Section title="Manage">
              <Button label="Show logo full screen" onPress={() => router.push({ pathname: '/logo/[id]', params: { id } })} />
              {hasOverride && !isCustomTarget(id) ? (
                <Button label="Restore server content" onPress={restore} />
              ) : null}
              {isCustomTarget(id) ? <Button label="Delete logo" onPress={remove} /> : null}
            </FieldGroup.Section>
          )}
        </FieldGroup>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.surface,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  toolbarTitle: {
    ...typography.title,
    color: palette.text,
  },
  toolbarAction: {
    ...typography.body,
    color: palette.textMuted,
  },
  toolbarPrimary: {
    color: palette.accent,
    fontWeight: '700',
  },
  toolbarDisabled: {
    color: palette.textFaint,
  },
  preview: {
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  logo: {
    width: 128,
    height: 128,
    borderRadius: radii.lg,
    borderCurve: 'continuous',
  },
  logoPlaceholder: {
    width: 128,
    height: 128,
    borderRadius: radii.lg,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: palette.strokeStrong,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  teamInput: {
    ...typography.title,
    minWidth: 220,
    color: palette.text,
    textAlign: 'center',
    paddingVertical: spacing.sm,
  },
  form: {
    flex: 1,
  },
});
