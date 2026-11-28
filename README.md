# TrueWorkoutTimer

Cross-platform workout timer for Android, iOS, and web. Built with Expo and React Native.

Repository: **TrueWorkoutTimer**

## Timer modes

1. **Standard** — counts down once and stops (double beep at the end).
2. **Repeat** — repeats the same work interval forever (double beep at the end of each round).
3. **Work / Rest** — settable work and rest times. Single beep starts work, double beep ends work and begins rest, then the cycle repeats.

## Run locally

```bash
npm install
npm run web      # web preview
npm start        # Expo dev server (scan with Expo Go on a phone)
npm run android  # Android
npm run ios      # iOS (macOS)
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm start` | Expo development server |
| `npm run web` | Web app on port 3847 |
| `npm run build` | Static web export |
| `npm run typecheck` | TypeScript check |

## Stack

- Expo SDK 58 + Expo Router
- `expo-audio` for beep cues
- `expo-keep-awake` so the screen stays on during a session
