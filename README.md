# AR Science

AR Science is a phone app that helps upper elementary and middle school students learn about cells and their parts. A student points the camera at a flat surface, a 3D model appears on it, and the student can move, turn and zoom it.

Team: Vibe Tribe (Zachary Yandell, Guillermo, Kyle Wick, Damian Licona)

## Status (Sprint 3)

Working today, on placeholder models (a robot and a dog):

- A menu screen with a Start AR button
- An AR view that detects a flat surface and places the model on it
- Drag the model, tap it to turn it 90 degrees, pinch to zoom (0.5x to 3x)
- Reset model and Show dog / Show robot buttons, and a Back button

Not built yet: real cell models, part names and descriptions, lessons, quizzes, hosted sessions, accounts and the module editor. See `docs/` for the requirements.

## Tech

- Expo SDK 57 with expo-router, React Native 0.86, React 19, TypeScript
- ReactVision Viro (`@reactvision/react-viro`) for AR, on top of Google ARCore (Android)
- EAS Build to produce the Android APK

The earlier Unity project (AR-Science-Unity-Link) is deprecated.

## Run it

You need Node.js, Yarn and an Android phone that supports ARCore. AR does not run in Expo Go or in an emulator, so use a development build on a real phone.

```bash
yarn install
yarn android        # builds and runs on a connected phone (expo run:android)
yarn lint           # expo lint
```

To make an installable APK in the cloud:

```bash
npx eas-cli build --profile preview --platform android
```

## Project layout

- `app/` screens: `index.tsx` (menu), `ar.tsx` (AR view and buttons), `settings.tsx`
- `components/ar-scenes/AutoPlaneScene.tsx` the scene the app uses (surface detection and the model)
- `components/ar-scenes/` other Viro scenes from the starter kit that the app does not use yet
- `contexts/SettingsContext.tsx` app settings
- `assets/models/` placeholder 3D models (`robot.glb`, `dog.glb`)

## Documents

The Sprint 3 documents are in `docs/`: reflection report, requirements, design, test plan, test plan tracker and changes document.

## Testing

There are no automated tests yet. Testing is manual on a phone with the tracker in `docs/`. The planned automated tests are listed in the test plan.
