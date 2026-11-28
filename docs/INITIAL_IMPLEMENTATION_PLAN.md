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
| Verified demo run | web / Expo Go | **Not done** |
| Lint + typecheck gate | `npm run lint`, `npm run typecheck` | **Not done** |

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

### Phase 1 — Demo smoke test (web first)

1. Start the web demo:

```powershell
npm run web
```

2. Manual checklist in the browser (port **3847**):
   - [ ] Brand / home loads; all three modes selectable
   - [ ] Duration steppers update work (and rest for Work / Rest)
   - [ ] **Standard**: counts down, double beep, shows complete, stops
   - [ ] **Repeat**: restarts after each round with double beep
   - [ ] **Work / Rest**: single beep into work, double beep into rest, then next round
   - [ ] Pause / resume preserves remaining time; reset returns to ready
3. Optional phone path: `npm start` → scan QR with Expo Go (same Wi‑Fi).

**Exit criteria:** All three modes behave as in the table above on web.

### Phase 2 — Quality gate

1. Run:

```powershell
npm run typecheck
npm run lint
```

2. Fix any failures from the smoke test or these commands.
3. Re-run the Phase 1 checklist after fixes.

**Exit criteria:** Typecheck and lint clean; smoke checklist still passes.

### Phase 3 — Optional native check (Windows)

Only if Android Studio + an emulator (or a USB device with Expo Go) is already available:

```powershell
npm run android
```

Confirm beeps and haptics on device; keep-awake keeps the screen on during a short session.

**Exit criteria:** Same mode behaviors on Android, or explicitly deferred with a note in this doc.

### Phase 4 — Close the initial implementation

1. Update `README.md` if run steps or known limitations changed (e.g. “web verified; Android deferred”).
2. Mark the checklist below complete.
3. Commit when ready (separate step; only when requested).

## Done checklist

- [x] Node.js installed; `npm install` succeeds
- [ ] Web demo runs via `npm run web`
- [ ] Standard / Repeat / Work–Rest verified with correct beeps
- [ ] Pause, resume, reset verified
- [ ] `npm run typecheck` and `npm run lint` pass
- [ ] (Optional) Android Expo Go / emulator verified

## Suggested follow-ups (after MVP)

Not required to finish the initial implementation:

1. Persist last-used mode and durations (AsyncStorage / SecureStore as appropriate)
2. Round-count limit for Repeat and Work / Rest
3. Pre-start countdown (3-2-1)
4. Background-safe cues (`enableBackgroundPlayback` + audio mode changes)
5. EAS development / preview builds (`eas.json`, `npx eas-cli@latest build`)
6. Automated tests around `useWorkoutTimer` phase transitions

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
