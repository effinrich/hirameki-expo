# PROJECT HANDOFF & AGENT BRIEFING: TANGLE (ADHD Brain Dump & Priority Flow)

**Date**: September 28, 2026  
**Primary Architect**: Google AI Studio Build Agent  
**Current User / Owner**: [richtillman@gmail.com](mailto:richtillman@gmail.com)  
**Applet ID**: `0e6f0f3e-28a1-4517-8b78-5d76b556f7c7`  
**Firestore Database**: `ai-studio-remixtangleadhdb-0e6f0f3e-28a1-4517-8b78-5d76b556f7c7`  
**Firebase Project (live applet)**: `gen-lang-client-0667057417` — AI Studio rewrites this at build time; the committed `firebase-applet-config.json` says `auth-synth-503906`, which is what local `bun run web` / native builds use. Deploy Firestore rules to the live project explicitly (see AGENTS.md > Data > Firebase projects).  
**Auth Domain (live applet)**: `gen-lang-client-0667057417.firebaseapp.com`

---

## 1. Executive Summary & Product Vision

### The Problem

Traditional to-do apps fail individuals with ADHD and executive dysfunction because they demand high upfront organization, trigger decision paralysis, and show overwhelming walls of text with zero initiation friction reduction.

### The Solution: Hira

Hira is a neurodivergent-friendly productivity workspace designed around:

1. **Frictionless Brain Dumping**: Voice dictation or free-form text dumps without initial organization.
2. **AI Micro-Step & Priority Area Slicing**: Automatically decomposes messy thoughts into concrete tasks categorized by priority areas (**Work**, **Personal**, **Health**, **Finance / Admin**, **Errands**, **Creative**) with explicit **"Immediate Physical First Steps"** (e.g. _"Pick up the blue mug by your monitor"_ or _"Open Chrome and search for John's email"_).
3. **Mental Battery & Energy-Level Matching**: Tasks are tagged with energy levels (`low`, `medium`, `high`) and can be sorted to match the user's current cognitive state (e.g., _Low Energy First_ when foggy/exhausted, _Hyperfocus First_ when energized).
4. **"One Thing Radar"**: Fullscreen single-task focus sprint with synthetic brown noise and a **Mental Parking Lot** to catch intrusive fleeting thoughts mid-sprint without getting derailed.
5. **Executive Dysfunction "Unstick Me" Assistant**: A 2-minute non-judgmental contract to break task freeze.

---

## 2. Current Architecture & Implementation State

The repository is one **Expo Router app (Expo SDK 52)** at the root. On web, `app/index.tsx` renders the React DOM UI in `src/` through an Expo DOM component (`components/web-app.tsx`); on iOS/Android it renders the React Native screens in `screens/`. API routes, config, and the lockfile are shared.

### Web Architecture (`src/` + `app/api/`)

- **Backend (**`app/api/`**)**: Expo Router API routes, one `+api.ts` file per endpoint, served with prerendered HTML (`web.output: "static"` plus `apiRoutes: true` on the `expo-router` plugin in `app.json`). `GEMINI_API_KEY` is read server-side only. The shared Gemini client lives in `server/gemini.ts`. AI routes verify a Clerk session JWT.
  - Endpoints:
    - `POST /api/untangle` (`app/api/untangle+api.ts`): Slices raw brain dumps into categorized micro-tasks using `gemini-3.8-flash`.
    - `POST /api/transcribe-audio` (`app/api/transcribe-audio+api.ts`): Transcribes microphone audio payloads using `gemini-3.5-transcribe`.
    - `POST /api/breakdown-task` (`app/api/breakdown-task+api.ts`): Decomposes overwhelming tasks into sub-2-minute micro-steps.
    - `POST /api/unstick-me` (`app/api/unstick-me+api.ts`): Evaluates current emotional friction and chooses the lowest-resistance starter task.
    - `POST /api/firebase-session` (`app/api/firebase-session+api.ts`): Verifies the Clerk session and mints a Firebase custom token with `uid` = Clerk `sub`.
- **Frontend (**`src/`**)**:
- `components/web-app.tsx`: `'use dom'` entry that mounts `src/web-app/app.tsx` with Tailwind v4 (`src/index.css`, `postcss.config.js`).
  - `src/web-app/app.tsx`: Central coordinator for the view, Clerk Google SSO, and modal triggers. Task and parking-lot sync (Firestore while signed in; guest localStorage while signed out; guest dumps discarded on sign-in) lives in `src/shared/hooks/use-tasks.ts` and `src/shared/hooks/use-parking-lot.ts`.
  - `src/features/braindump/brain-dump-input/brain-dump-input.tsx`: Input pad with voice dictation via `src/shared/hooks/use-audio-recorder.ts` and template sparks.
  - `src/features/tasks/task-list/task-list.tsx`: Micro-task list featuring:
    - **Mental State & Energy Sort Bar**: Sort options (`energy-asc`, `energy-desc`, `priority-desc`, `newest`).
    - **Priority Area Filter Strip**: Work, Personal, Health, Finance, Errands, Creative.
    - **Quick Add Form & Markdown Exporter**.
  - `src/features/tasks/task-list/partials/task-card.tsx`: Task component rendering physical first step banner, priority badges, category dropdown, and one-click focus launcher.
  - `src/features/focus/focus/focus.tsx`: One-task radar with ambient noise synthesis (`src/services/ambient.ts`), chimes (`src/services/sound.ts`), and Mental Parking Lot drawer.
  - `src/features/unstick/unstick-me-modal/unstick-me-modal.tsx`: Unstick engine for decision fatigue.
  - `src/features/stats/dopamine-tracker/dopamine-tracker.tsx`: Guilt-free momentum ledger tracking minutes in flow and completion percentages across priority areas.
- **Database & Auth (**`src/services/`**)**: `firebase.ts` initializes the app; `auth.ts`, `tasks.ts`, and `parking-lot.ts` hold sign-in and the Firestore reads and writes.
  - Clerk Google sign-in (browser SSO). Apple is iOS-only on native. After Clerk has a session, the client exchanges it for a Firebase custom token so Firestore `request.auth.uid` is the Clerk `user_*` id.
  - Cloud Firestore real-time listeners (`onSnapshot`) syncing to `/users/{userId}/tasks/{taskId}` and `/users/{userId}/parkingLot/{itemId}`.
  - Guest localStorage dumps are discarded on sign-in.
  - Verified and deployed `firestore.rules` enforcing user-scoped read/write invariants and field schemas (`firebase-blueprint.json`).

### Native Architecture (iOS/Android)

- **Framework**: Expo SDK 52 with Expo Router (`app/`) and NativeWind v4 (Tailwind).
- **Core Screens** (route files in `app/` re-export screens from `screens/`):
  - `app/index.tsx` -> `screens/main-screen/main-screen.tsx` (native only; web renders `components/web-app.tsx`): Brain-dump composer (type or speak), task list, and one Sort and filter sheet for energy order and life area. Redirects to onboarding until it is completed.
  - `app/focus.tsx` -> `screens/focus/focus.tsx` (native only; on web `/focus` and `/unstick` render `components/web-app.tsx`): Fullscreen One Thing sprint with timer and mental parking lot.
  - `app/unstick.tsx` -> `screens/unstick/unstick.tsx`: Pick a mood, and `/api/unstick-me` chooses the easiest open step, then starts a 2-minute Focus.
  - `app/onboarding.tsx` -> `screens/onboarding/onboarding.tsx` (native only; web renders `components/web-app.tsx`): Three swipeable pages with Skip, ending in Start as guest or Sign in with Google.
  - Focus and Unstick open as native modals (swipe down or Close). `components/native-stack/native-stack.tsx` holds the Stack options.
- **Native APIs**:
  - `expo-audio` for microphone recording (`hooks/use-voice-recorder.ts`) and `expo-file-system` for base64 encoding (`utils/audio.ts`).
  - `expo-haptics` for tactile dopamine rewards upon completing tasks or starting focus mode.
  - `expo-notifications` for focus-sprint end notifications (`screens/focus/hooks.ts`).
- **Shared Backend Client**: `services/api.ts` posts through `services/api-client.ts`. Dev builds call the Expo dev server API routes (`app/api/*`) on the Metro host (from `expo-constants` `hostUri`); release builds require a deployed endpoint in `EXPO_PUBLIC_API_BASE_URL` or `app.json` `extra.apiBaseUrl` and fail at startup if neither is set. Non-JSON or failed responses throw a typed `ApiError` with a user-facing message.
- **Auth & Sync**: Clerk native Google (`@clerk/expo-google-signin`) and iOS Apple, then a Firebase custom-token session (`services/clerk-firebase.ts`). Profile create-once stays in `services/firebase.ts`. Data sync lives in `services/db/` (below).
- **App state**: `components/app-provider/app-provider.tsx` composes `hooks/use-auth-session.ts`, `hooks/use-app-data.ts`, and `hooks/use-onboarding-flag.ts`, and exposes them through `useAppState()` (`hooks/app-context.ts`). Screens read data with `useLiveQuery` via `hooks/use-live-data.ts` (and the sort/area live query in `screens/main-screen/hooks.ts`), so they never touch Firestore. The onboarding flag stays in AsyncStorage (`services/storage.ts`). The provider holds the splash (`expo-splash-screen`) until these load, with a 4s cap.
- **Data layer (`services/db/`, TanStack DB)**: guests use `localStorageCollection`s (`guest-tasks-collection.ts`, `guest-parking-lot-collection.ts`) stored in `expo-sqlite/kv-store`; the web's `INITIAL_SEED_TASKS` are inserted once per install (a `seeded` flag keeps deleted samples deleted). Guest data from older builds' AsyncStorage keys is imported once before seeding (`legacy-guest-data.ts`). Signed-in users get per-uid collections (`user-tasks-collection.ts`, `user-parking-lot-collection.ts`) that mirror `users/{uid}/tasks` and `users/{uid}/parkingLot` via `onSnapshot`, cached on device; cache-only snapshots (offline start) never delete items or overwrite that cache. Writes go through `@tanstack/offline-transactions` (`outbox.ts`): optimistic, persisted across app kills, replayed when online, committed as one Firestore batch per transaction, rolled back on rules rejections (`firestore-writer.ts`); a failed write shows a banner on the main screen. On sign-in, guest collections are cleared and not uploaded. On sign-out, the user's cache and outbox are deleted from the device and the app returns to guest data.
- **Firestore rules tests**: `bun run test:firestore` runs `firestore-tests/` against the Auth + Firestore emulators (`firebase.json`, demo project; needs Java). Rule changes take effect only after `firebase deploy --only firestore:rules`.
- **Design system**: semantic color tokens in `theme/palettes.js` (light + dark) feed NativeWind CSS variables in `tailwind.config.js` (with an iOS type ramp and 44/48/56pt control heights). `theme/colors.js` re-exports dark. Shared primitives: `components/button/`, `components/text-field/`, `components/option-row/`, `components/screen/`, `components/status-banner/`. Import icons from `theme/icons.ts`, not the `lucide-react-native` barrel, which bundles every icon. Native UI follows `.agents/skills/appllama-app-design-skill/` and `.agents/skills/react-native-best-practices/`.

---

## 3. Key Files & Directory Map

```text
â”œâ”€â”€ app/                    # Expo Router routes
â”‚   â”œâ”€â”€ _layout.tsx         # Web: Head + Slot; native: splash hold, AppProvider, NativeStack
â”‚   â”œâ”€â”€ +html.tsx           # Web document shell
â”‚   â”œâ”€â”€ index.tsx           # Web: components/web-app; native: screens/main-screen
â”‚   â”œâ”€â”€ focus.tsx           # Web: components/web-app; native: screens/focus/focus
â”‚   â”œâ”€â”€ unstick.tsx         # Web: components/web-app; native: screens/unstick/unstick
â”‚   â”œâ”€â”€ onboarding.tsx      # Web: components/web-app; native: screens/onboarding/onboarding
â”‚   â”œâ”€â”€ [...rest].tsx       # Unknown paths. Native: link home. Web (Expo): app shell
â”‚   â”œâ”€â”€ +not-found.tsx      # Worker 404.html. Cloudflare serves it with HTTP 404
â”‚   â”œâ”€â”€ _sitemap.tsx        # Replaces Expo's sitemap with [...rest]
â”‚   â””â”€â”€ api/                # untangle, transcribe-audio, breakdown-task, unstick-me, firebase-session
â”œâ”€â”€ server/gemini.ts        # Shared Gemini client for API routes
â”œâ”€â”€ components/
â”‚   â”œâ”€â”€ web-app.tsx         # 'use dom' entry; ClerkProvider wraps src/web-app/app.tsx
â”‚   â”œâ”€â”€ clerk-provider/     # Native ClerkProvider + token cache
â”‚   â”œâ”€â”€ task-card-mobile.tsx
â”‚   â”œâ”€â”€ app-provider/, native-stack/  # Native state provider and Stack config
â”‚   â””â”€â”€ button/, text-field/, option-row/, screen/, status-banner/  # Native UI primitives
â”œâ”€â”€ screens/                # Native UI: main-screen/, focus/, unstick/, onboarding/
â”œâ”€â”€ hooks/                  # Native: voice recorder, auth session, task/parking-lot stores, onboarding flag
â”œâ”€â”€ theme/                  # Native: colors.js tokens, icons.ts
â”œâ”€â”€ utils/                  # audio.ts (base64), haptics.ts, focus-href.ts (native)
â”œâ”€â”€ services/               # api.ts, api-client.ts, firebase.ts, storage.ts (native)
â”œâ”€â”€ public/images/          # Static web assets
â”œâ”€â”€ src/                    # Web UI (React DOM + Tailwind v4)
â”‚   â”œâ”€â”€ web-app/app.tsx     # Main web application container
â”‚   â”œâ”€â”€ types/index.ts      # Universal TypeScript interfaces (MicroTask, EnergyLevel, etc.)
â”‚   â”œâ”€â”€ data/               # categories.ts, seed-data.ts
â”‚   â”œâ”€â”€ services/           # api, firebase, auth, tasks, parking-lot, ambient, sound
â”‚   â”œâ”€â”€ shared/             # Cross-feature hooks, types, consts, utils
â”‚   â””â”€â”€ features/           # braindump/, focus/, stats/, tasks/, unstick/
â”œâ”€â”€ app.json                # Expo config (web server output, permissions)
â”œâ”€â”€ package.json            # Single dependency manifest (bun.lock)
â”œâ”€â”€ metro.config.js         # NativeWind for native; drops global.css on web
â”œâ”€â”€ postcss.config.js       # Tailwind v4 for src/index.css
â”œâ”€â”€ tailwind.config.js      # NativeWind (Tailwind v3) theme for native
â”œâ”€â”€ firebase-applet-config.json # Firestore & Firebase Auth credentials
â”œâ”€â”€ firebase-blueprint.json # Firestore schema definitions
â”œâ”€â”€ firestore.rules         # Hardened Firestore security rules
â””â”€â”€ security_spec.md        # Dirty Dozen attack vectors & validation rules
```

---

## 4. End Goal & Roadmap for Incoming Agents / Developers

### Phase 1: Mobile App Polishing (implemented in code; see `PLAN.md`)

1. **Audio Base64 Encoding for Mobile Dictation**:

- `utils/audio.ts` reads the recording with `FileSystem.readAsStringAsync(uri, { encoding: Base64 })`; `hooks/use-voice-recorder.ts` passes it to `transcribeAudio()`.

2. **Native Firestore Sync**:

- Clerk signs in with Google (and Apple on iOS); `services/clerk-firebase.ts` exchanges the session for a Firebase custom token. Screens read tasks through `hooks/use-live-data.ts`, not Firestore.

3. **Native Push Notifications for Timers**:

- `screens/focus/hooks.ts` schedules an `expo-notifications` notification for the sprint end and cancels it on early exit.

### Phase 2: Enhanced Intelligence & Neurodivergent UX

1. **AI Substep Auto-Completer**:

- When a user finishes the "First Physical Step", offer a gentle micro-prompt to auto-queue the next step.

2. **Context-Aware Calendar / Time-Blocking Integration**:

- Allow dragging micro-tasks directly into open calendar gaps without cluttering primary calendars.

3. **Offline-First Synchronization**:

- Implement local SQLite / MMKV cache in mobile with conflict-free sync to Firestore when reconnecting to Wi-Fi.

---

## 5. Instructions for Running Locally

```bash
bun install
bun run web      # web app + API routes at http://localhost:8081
bun run start    # Expo dev server for iOS/Android
# Press 'i' for iOS Simulator, 'a' for Android, or scan QR with Expo Go app
```
