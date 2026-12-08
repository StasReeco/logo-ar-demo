# Logo AR

Point your phone at a team logo and a video plays on top of it, anchored to the logo as you move.

Logo AR is a React Native (Expo) demo of AR image tracking with video playback on iOS and Android. Teams have a logo and a short video. The app recognises the logo through the camera and plays that team's video on it. Logos and videos are loaded at runtime, so content can change without an app update.

<p align="center">
https://github.com/user-attachments/assets/f7ba16ac-2977-4391-b152-d151945400af
  <img src="docs/screenshots/targets.png" width="260" alt="List of team logos with their assigned videos" />
  <img src="docs/screenshots/editor.png" width="260" alt="Editor sheet to replace a logo or video" />
  <img src="docs/screenshots/logo-display.png" width="260" alt="Full-screen logo ready to be scanned" />
</p>

<p align="center">
  <a href="https://drive.google.com/file/d/1KJSDRxUuJLgljfySBFJ3qjxpxKeP_fo_/view"><b>▶ Watch the demo video</b></a> (scanning a logo on a real iPhone)
</p>

## Features

- **Video anchored on the scanned logo.** The video plane is sized to the logo's physical width and follows it in 3D.
- **Pinned or keep playing.** In pinned mode the video stops when the logo leaves the frame. In keep-playing mode the same player moves into a floating card and continues without restarting, then snaps back when the logo is found again.
- **Content from the server.** `GET /api/targets` returns the current video for each logo. Each logo has one video, which can be replaced at any time.
- **Upload your own.** Add a logo and a video (up to 60 seconds) from Photos. The logo becomes scannable immediately.
- **Logo quality check.** Every logo is validated by ARKit/ARCore before scanning. Logos with too little visual detail are reported instead of failing silently.
- **Explicit camera and session states.** Initializing, running, limited (with the reason), interrupted and failed, so the camera never just hangs on "Initializing".
- **Streaming.** Progressive MP4 and adaptive HLS.
- **Native UI.** Liquid Glass controls on iOS 26 via `expo-glass-effect`, with a translucent fallback elsewhere, and SwiftUI/Compose form controls via `@expo/ui`.

## How it works

```
React Native (Expo Router)
  ├─ Targets list ── /api/targets (Expo Router API route)
  ├─ Editor sheet ── expo-image-picker + expo-file-system (persisted on device)
  └─ Scan screen ─── <ArVideoView targets anchorMode muted ... />
                         │
              modules/ar-video (local Expo module)
                ├─ iOS:     ARKit ARImageTrackingConfiguration
                │           + AVPlayer on a SceneKit plane
                └─ Android: ARCore Augmented Images
                            + SceneView (Filament) VideoNode with MediaPlayer
```

`<ArVideoView>` receives a list of targets (`id`, `imageUri`, `videoUri`, `widthMeters`). For each target the native side:

1. Downloads the logo and builds a reference image at runtime (`ARReferenceImage` / `AugmentedImageDatabase`).
2. Validates it and reports `ready`, `lowQuality` or `failed`.
3. Prepares a video player for the target's video URL.
4. On detection, attaches the player's output to a plane on the image anchor. When tracking is lost, it pauses the video or hands the player to the floating card, depending on `anchorMode`.

It emits `onSessionStateChange`, `onTargetStatusChange`, `onTrackingChange` and `onPlaybackChange`, which drive the glass HUD.

## Tech stack

| Area | Choice |
| --- | --- |
| App | Expo SDK 58, React Native 0.88, React 19, TypeScript, Expo Router |
| AR (iOS) | ARKit, SceneKit, AVFoundation (Swift) |
| AR (Android) | ARCore 1.54, SceneView 4.18, Jetpack Compose (Kotlin) |
| Native bridge | Expo Modules API, local module with a config plugin |
| UI | `expo-glass-effect`, `@expo/ui`, `expo-symbols`, Reanimated |
| Data | Expo Router API route, `expo-file-system`, `expo-asset` |

## Project structure

```
modules/ar-video/        Native AR module (Swift, Kotlin, TS API, config plugin)
src/app/                 Routes: list, scan, target/[id] sheet, logo/[id], api/targets
src/features/targets/    Mock data, video library, store, persistence, media import
src/features/scan/       Scan HUD components and session hook
src/components/glass/    Liquid Glass primitives
assets/targets/          Sample logos (three trackable crests, one deliberately flat logo)
```

## Running it

AR needs a physical device with ARKit (iPhone) or ARCore (Android). Simulators and emulators show a "not available" screen. The app uses custom native code, so it runs in a development build, not in Expo Go.

Install dependencies, then build and install the app on a connected device (iOS or Android):

```bash
npm install
npx expo run:ios --device
npx expo run:android --device
```

After the first install, start the dev server and open the app. JavaScript changes reload live:

```bash
npx expo start
```

Then:

1. On another screen, open a logo from `assets/targets/`, or open **Show logo full screen** from the editor on a second phone. Printing at about 15 cm wide also works.
2. Tap **Scan a logo** and point the camera at it.
3. Switch between **Pin to logo** and **Keep playing**, then move the camera away to see the difference.
4. Change the video in the editor, scan again, and the new video plays on the same logo.

The scan HUD shows how many logos are ready. "Rovers (flat logo)" is intentionally too simple and is reported as untrackable.

## Scripts

```bash
npm run lint
npm run typecheck
```

## Sample media

Videos stream from public test sources: [test-videos.co.uk](https://test-videos.co.uk) (Big Buck Bunny, Jellyfish, Sintel), MDN's CC0 sample clip and Apple's HLS example stream. The logos are fictional and generated for this demo.
