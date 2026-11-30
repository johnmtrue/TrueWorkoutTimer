# True Workout Timer

Cross-platform workout timer for Android, iOS, and web. Built with Expo and React Native.

Repository: **TrueWorkoutTimer**

## Status

Initial implementation is complete and verified:

- **Web** — `npm run web` on port 3847
- **Android** — Expo Go on emulator (SDK 58)

See `docs/INITIAL_IMPLEMENTATION_PLAN.md` for the phased checklist and follow-ups.

## Timer modes

1. **Standard** — counts down once and stops (double beep at the end).
2. **Repeat** — repeats the same work interval forever (double beep at the end of each round).
3. **Work / Rest** — settable work and rest times. Single beep starts work, double beep ends work and begins rest, then the cycle repeats.

Optional **pre-start countdown** (default on): a 3 · 2 · 1 cue before work begins. Toggle it under Options on the home screen.

## Run locally

Requires Node.js LTS and npm.

```bash
npm install
npm run web      # web preview (http://localhost:3847)
npm start        # Expo dev server (scan with Expo Go on a phone)
npm run android  # Android emulator / device with Expo Go
npm run ios      # iOS Simulator (macOS)
```

### Android notes

- Install a matching Expo Go build for SDK 58 if the emulator does not have it yet (`npx expo-go download android 58`, then `adb install`).
- Use an Android emulator or a device on the same network as the Metro host.

### Known limitations

- On **web**, Screen Wake Lock may be denied by the browser; the timer still runs.
- On **iOS**, the Exit control cannot force-quit the app (platform restriction); use the app switcher.
- Background / lock-screen beeps are not enabled yet (`enableBackgroundPlayback` is off).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm start` | Expo development server |
| `npm run web` | Web app on port 3847 |
| `npm run android` | Open on Android |
| `npm run ios` | Open on iOS (macOS) |
| `npm run build` | Static web export |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | Expo ESLint |
| `npm test` | Jest unit tests |
| `npm run test:watch` | Jest in watch mode |

## Stack

- Expo SDK 58 + Expo Router
- `expo-audio` for beep cues
- `expo-keep-awake` so the screen stays on during a session
- `expo-haptics` for native impact feedback with beeps
- `@react-native-async-storage/async-storage` for last-used mode and durations
