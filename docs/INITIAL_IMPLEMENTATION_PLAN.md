# Initial Implementation Plan

Goal: ship a working Expo demo of TrueWorkoutTimer with the three timer modes from the README, verified locally on web (and optionally phone/emulator).

## Product scope (MVP)

| Mode | Behavior | Audio cues |
|------|----------|------------|
| **Standard** | Count down once, then stop | Double beep at end |
| **Repeat** | Same work interval forever | Double beep at end of each round |
| **Work / Rest** | Alternating work and rest | Single beep starts work; double beep ends work / starts rest |

Must-haves for “initial implementation done”:

- Home screen: pick mode, set durations, open timer
- Timer screen: ring countdown, start / pause / resume / reset, phase + round labels
- Beeps (+ haptics on native where available)
- Keep screen awake while the timer screen is open
- Runs via Expo on **web** at minimum; Android via Expo Go or emulator is the stretch target for this phase

Out of scope for this phase:

- Saved presets / history / accounts
- Background or lock-screen audio
- App Store / Play Store submission
- EAS production builds (optional follow-up after demo works)

## Current status

The MVP UI and timer engine are already in the repo:

| Area | Location | Status |
|------|----------|--------|
| Mode definitions | `src/constants/modes.ts` | Done |
| Home / setup | `src/app/index.tsx` | Done |
| Timer session | `src/app/timer.tsx` | Done |
| Timer engine | `src/hooks/useWorkoutTimer.ts` | Done |
| Beeps / haptics | `src/hooks/useBeeps.ts` + `assets/sounds/` | Done |
| UI pieces | `src/components/*`, `src/lib/theme.ts` | Done |
| Expo config | `app.json`, `package.json` | Done |
| Local Node toolchain | machine dependency | **Done** (Node v26.13.1, npm 12.2.3; `npm install` OK) |
| Verified demo run | web / Expo Go | **Done** (web :3847 + Android emulator Expo Go) |
| Lint + typecheck gate | `npm run lint`, `npm run typecheck` | **Done** (eslint-config-expo installed; TimerRing lint fix) |

## Phases

### Phase 0 — Local toolchain ✅

1. [x] Install Node.js LTS from https://nodejs.org (includes npm).
2. [x] Restart the terminal / Cursor so `node` and `npm` are on `PATH`.
3. [x] Confirm:

```powershell
node -v
npm -v
```

Verified: `v26.13.1` / `12.2.3`.

4. [x] From the project root:

```powershell
cd C:\Users\johnm\AndroidStudioProjects\TrueWorkoutTimer
npm install
```

**Exit criteria:** `npm install` completes; `node_modules` exists. ✅ Met.

### Phase 1 — Demo smoke test (web first) ✅

1. [x] Start the web demo:

```powershell
npm run web
```

Running at `http://localhost:3847`.

2. Manual checklist in the browser (port **3847**):
   - [x] Brand / home loads; all three modes selectable
   - [x] Duration steppers update work (and rest for Work / Rest)
   - [x] **Standard**: counts down, double beep, shows complete, stops
   - [x] **Repeat**: restarts after each round with double beep
   - [x] **Work / Rest**: single beep into work, double beep into rest, then next round
   - [x] Pause / resume preserves remaining time; reset returns to ready
3. Optional phone path: `npm start` → scan QR with Expo Go (same Wi‑Fi). *(Deferred; web exit criteria met.)*

**Fix applied during smoke test:** `activateKeepAwakeAsync` rejection on web (“Wake Lock permission request denied”) is caught in `src/app/timer.tsx` so the timer screen still loads.

**Exit criteria:** All three modes behave as in the table above on web. ✅ Met.

### Phase 2 — Quality gate ✅

1. [x] Run:

```powershell
npm run typecheck
npm run lint
```

2. [x] Fix any failures from the smoke test or these commands.
   - `expo lint` auto-installed `eslint` + `eslint-config-expo` and created `eslint.config.js`
   - Fixed `src/components/TimerRing.tsx` (`useRef(...).current` during render → `useState(() => new Animated.Value(1))`)
3. [x] Re-run the Phase 1 checklist after fixes. (Home + Standard complete path re-verified on web.)

**Exit criteria:** Typecheck and lint clean; smoke checklist still passes. ✅ Met.

### Phase 3 — Optional native check (Windows) ✅

Ran on emulator **Medium_Phone_API_36.1** with Expo Go SDK 58 (`npx expo-go download android 58` + `adb install`).

```powershell
npx expo start --android --port 8081
```

Verified on device:

- [x] Home loads (**True Workout Timer**, modes, Open timer)
- [x] **Standard** runs to Complete
- [x] **Repeat** advances rounds (observed Round 13+)
- [x] **Work / Rest** enters Rest phase
- [x] Audio path active (`AudioMix` wakelock while beeping)
- [x] Screen stay-awake held (`SCREEN_BRIGHT_WAKE_LOCK` via Expo Go)

Fixes from this phase:

- Modes uses `router.replace('/')` (deep-linked timer had no back stack)
- Timer session remounts on param key; stopped sessions reseat when mode/durations change

**Exit criteria:** Same mode behaviors on Android, or explicitly deferred with a note in this doc. ✅ Met.

### Phase 4 — Close the initial implementation ✅

1. [x] Update `README.md` if run steps or known limitations changed.
   - Documented web + Android verification, Expo Go SDK 58 note, wake-lock / iOS Exit / background-audio limitations, and lint script.
2. [x] Mark the checklist below complete.
3. Commit when ready (separate step; only when requested).

**Initial implementation: complete.**

## Done checklist

- [x] Node.js installed; `npm install` succeeds
- [x] Web demo runs via `npm run web`
- [x] Standard / Repeat / Work–Rest verified with correct beeps
- [x] Pause, resume, reset verified
- [x] `npm run typecheck` and `npm run lint` pass
- [x] (Optional) Android Expo Go / emulator verified

## Suggested follow-ups (after MVP)

Not required to finish the initial implementation:

1. [x] Persist last-used mode and durations (`@react-native-async-storage/async-storage` via `useTimerPreferences`)
2. Round-count limit for Repeat and Work / Rest
3. [x] Pre-start countdown (3-2-1) with enable/disable option (default on)
4. Background-safe cues (`enableBackgroundPlayback` + audio mode changes)
5. EAS development / preview builds (`eas.json`, `npx eas-cli@latest build`)
6. [x] Automated tests around `useWorkoutTimer` phase transitions (`npm test`)

## Commands reference

| Command | Purpose |
|---------|---------|
| `npm install` | Install dependencies |
| `npm start` | Expo dev server (QR / platform picker) |
| `npm run web` | Web demo on port 3847 |
| `npm run android` | Open on Android |
| `npm run build` | Static web export (`expo export -p web`) |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | Expo lint |
| `npm test` | Jest unit tests |
