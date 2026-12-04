# AR Science

AR Science is a phone app that helps upper elementary and middle school students learn about cells and their parts. A student points the camera at a flat surface, a 3D model appears on it, and the student can move, turn and zoom it.

Team: Vibe Tribe (Zachary Yandell, Guillermo, Kyle Wick, Damian Licona)

## Status (Sprint 3)

Working today, on placeholder models (a robot and a dog):

- A menu screen with a Start AR button
- An AR view that detects a flat surface and places the model on it
- Wireframe look: black cards and a cyan outline on the model, with a hint card that says what to do next
- Drag the model, twist two fingers or tap Turn buttons to turn it, pinch or tap - + to zoom (0.5x to 3x)
- New spot (ring follows the middle of the screen, Place here / Cancel), Reset, Show dog / Show robot, and Back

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
- `components/ar-scenes/AutoPlaneScene.tsx` the scene the app uses (surface detection, placement and the model); `WireMaterials.ts` the model outline
- `components/ui/` wireframe styles and `WireButton`
- `components/ar-scenes/` other Viro scenes from the starter kit that the app does not use yet
- `contexts/SettingsContext.tsx` app settings
- `assets/models/` placeholder 3D models (`robot.glb`, `dog.glb`)

## Documents

The Sprint 3 documents are in `docs/`: reflection report, requirements, design, test plan, test plan tracker and changes document.

## Testing

There are no automated tests yet. Testing is manual on a phone with the tracker in `docs/`. The planned automated tests are listed in the test plan.

## Look and feel: the wireframe style

Everything we draw sits on **black** and is edged in one bright color (cyan `#40E6FF`), so it stands
out against any room.

- **3D models:** `components/ar-scenes/WireMaterials.ts`. The model is drawn as normal, plus two copies
  pushed slightly outward with the front faces hidden: a wide black halo and a thin cyan outline.
  Band widths are in meters (`HALO_WIDTH`, `LINE_WIDTH`) and stay the same at any zoom.
  Settings > **Wireframe look** turns it off.
- **Screens:** `components/ui/wire.ts` (colors, card and button styles) and `components/ui/WireButton.tsx`.
- **AR screen** (`app/ar.tsx`): hint card at the top that always says what to do next, the model name,
  and only the buttons that make sense right now at the bottom (design doc wireframe UC-02).

## Moving the model around (AR screen)

| Want to... | Do this |
| --- | --- |
| Put the model down | It appears by itself on the first table or floor the phone finds. |
| Move it a little | Drag it with one finger (it slides along the surface). |
| Put it somewhere else | **New spot**: a ring follows the middle of the screen over tables and floors, and the model previews on it. **Place here** sets it down; **Cancel** goes back. |
| Turn it | Twist two fingers on the screen, or tap **< Turn** / **Turn >** (15° each). |
| Make it bigger / smaller | Pinch, or tap - + (0.5x to 3x). |
| Start over | **Reset**: back to where it was placed, facing its starting way, normal size. |

How it works: `app/ar.tsx` owns the spot, turn and zoom and hands them to the scene through
`PlacementContext`, `TurnContext` and `ZoomContext` (`components/ar-scenes/AutoPlaneScene.tsx`). New spot
uses Viro's `onCameraARHitTest` (only switched on while choosing), preferring known surfaces and
ignoring anything less than 15 cm below the phone (ceilings, walls at eye height).

Check on a phone (not tested on a device yet):
- The outline needs Viro to apply override materials to every mesh in a GLB. Viro's iOS code does this;
  on Android, if the model flickers or looks doubled, turn off **Wireframe look** and tell the team.
- If twisting turns the model the wrong way, flip `TWIST_DIRECTION` in `AutoPlaneScene.tsx`.
- If the New spot ring never appears (for example on Quest), the device may not report hit tests; Cancel
  still works, and the model stays where it was.

Preview mockups of the look (drawn from the code's layout and sizes, not phone screenshots):
[overview](docs/previews/app-overview.png), [menu](docs/previews/app-0-menu.png),
[looking for a surface](docs/previews/app-1-looking.png), [model placed](docs/previews/app-2-dog-placed.png),
[moving the model: overview](docs/previews/app-placement-overview.png), [placed with controls](docs/previews/app-3-placed-controls.png),
[New spot with the ring](docs/previews/app-4-new-spot.png), [New spot, no surface yet](docs/previews/app-5-new-spot-searching.png).
