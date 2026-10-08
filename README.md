# Untangle (Expo Router)

ADHD Brain Dump & Next Steps built as one **Expo SDK 52** / **Expo Router** app for web, iOS, and Android.

---

## Architecture & Shared Backend

- **One app, two UIs**: On web, `app/index.web.tsx` (and the unsuffixed fallback) renders the React DOM UI in `src/` (Tailwind v4) through an Expo DOM component (`components/web-app.tsx`). On iOS/Android, `app/index.native.tsx` renders the React Native screens in `screens/` (NativeWind v4). Expo Router's web context still lists `*.native.tsx` files, so each native screen also has a `.web.tsx` stub that re-exports `WebApp` and Metro stubs `expo-av` / `expo-notifications` / `expo-speech-recognition` on web.
- **API routes**: `app/api/*+api.ts` (`/api/untangle`, `/api/breakdown-task`, `/api/unstick-me`, `/api/transcribe-audio`) run on the Expo server; `GEMINI_API_KEY` stays server-side. Each route requires a Firebase ID token (`Authorization: Bearer`) and rejects oversized bodies (20 KB JSON, 10 MB transcription). There is an in-memory per-uid rate limit (30 requests / 10 minutes) that is **per server instance only**. Native dev builds call them on the Metro host; release builds require a deployed endpoint in `EXPO_PUBLIC_API_BASE_URL` or `app.json` `extra.apiBaseUrl` and fail at startup if neither is set (see `services/api-client.ts`).
- **Voice**: Native iOS/Android transcribe on-device (`expo-speech-recognition`, free). If on-device recognition is unavailable, native falls back to `/api/transcribe-audio`. Web still records and posts to that route.
- **Firebase Firestore**: Web and native use the same Firestore collection (`/users/{userId}/tasks`).
- **Haptic Feedback**: Uses `expo-haptics` for dopamine rewards when completing steps.

---

## How to Run Locally

### 1. Install Dependencies

```bash
bun install
# or: npm install
```

Put `GEMINI_API_KEY` in `.env` (see `.env.example`).

**Firebase Auth authorized domains:** add `localhost` (for local web) and the production hostname under Firebase Console → Authentication → Settings → Authorized domains. Google sign-in fails with a friendly banner until those are set.

AI features (untangle, transcribe, unstick, break down) require a signed-in user. Signed-out clients show “Sign in to use AI” and do not call the routes.

### 2. Start Expo Development Server

```bash
bun run web     # web app + API routes
bun run start   # iOS/Android
```

- **iOS Simulator**: Press `i` in the terminal.
- **Android Emulator**: Press `a` in the terminal.
- **Physical Device**: Scan the QR code using the **Expo Go** app (iOS Camera or Android Expo Go).

### 3. Native Android / iOS builds

`app.json` already has `ios.bundleIdentifier` and `android.package` (`com.untangle.adhd`). `eas.json` defines `development`, `preview`, and `production` profiles. Native `android/` and `ios/` dirs are generated (gitignored); do not commit them.

Local Android debug APK (needs JDK 17+ and Android SDK):

```bash
npx expo prebuild -p android
cd android && ./gradlew assembleDebug
```

iOS needs Xcode (macOS) or EAS Build. After logging into the Expo account that owns this app:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform ios --profile development
```

`development` produces a debug simulator build; `preview` produces an internal installable build. Do not set `developmentClient` unless you also add `expo-dev-client` — local JS still uses Expo Go as above.

---

## Directory Structure

```text
├── app/                # Expo Router routes
│   ├── _layout.tsx    # Web: Head + Slot; native: splash hold, AppProvider, NativeStack
│   ├── +html.tsx      # Web document shell
│   ├── index.tsx / index.web.tsx / index.native.tsx
│   │                       # Web DOM app (unsuffixed + .web) / native main screen
│   ├── focus.tsx / focus.web.tsx / focus.native.tsx
│   ├── unstick.tsx / unstick.web.tsx / unstick.native.tsx
│   ├── onboarding.tsx / onboarding.web.tsx / onboarding.native.tsx
│   ├── [...rest].tsx  # Unknown paths. Web: components/web-app (HTTP 200); native: link home
│   ├── _sitemap.tsx   # Replaces Expo's sitemap with [...rest]
│   └── api/           # Gemini API routes (+api.ts)
├── server/gemini.ts   # Shared Gemini client for API routes
├── src/               # Web UI (React DOM, Tailwind v4)
├── screens/
│   ├── main-screen/   # Brain-dump composer, task list, sort & filter sheet (+ hooks, partials)
│   ├── focus/         # Focus modal: large timer & persistent parking lot (+ hooks, partials)
│   ├── unstick/       # Mood picker; the API picks the easiest step for a 2-minute spark
│   └── onboarding/    # Three-page intro, then guest or Google sign-in
├── components/
│   ├── web-app.tsx    # 'use dom' entry for the web UI
│   ├── task-card-mobile.tsx # Native task item with physical first action & haptics
│   ├── app-provider/  # Native app state + splash hold
│   ├── native-stack/  # Native Stack options (Focus/Unstick as modals)
│   └── button/, text-field/, option-row/, screen/, status-banner/ # Native UI primitives
├── hooks/
│   ├── use-voice-recorder.ts # Native: on-device speech, else record-and-upload
│   ├── use-app-data.ts # Picks guest or signed-in collections; writes, guest migration, sign-out cleanup
│   ├── use-live-data.ts # useLiveQuery reads (tasks, one task, parked thoughts)
│   └── use-auth-session.ts, use-onboarding-flag.ts # Google session; onboarding flag (AsyncStorage)
├── theme/
│   ├── colors.js      # Native semantic color tokens (used by tailwind.config.js)
│   └── icons.ts       # Per-icon lucide imports (keeps the bundle small)
├── utils/
│   ├── audio.ts       # Base64 file reading for recordings
│   ├── haptics.ts     # Haptics wrapper
│   └── focus-href.ts  # Typed link to the Focus modal
├── services/
│   ├── on-device-speech.native.ts # On-device recognition (web stub beside it)
│   ├── api.ts         # Native API calls (untangle, transcribe, unstick)
│   ├── api-client.ts  # Base URL resolution, JSON checks, friendly ApiError
│   ├── firebase.ts    # Firebase app, Firestore, Google sign-in
│   ├── storage.ts     # AsyncStorage onboarding flag
│   └── db/            # TanStack DB collections (guest SQLite-backed, signed-in Firestore mirror), offline outbox, guest migration
├── public/            # Static web assets
├── app.json           # Expo app config (permissions, bundle IDs, icons)
├── package.json       # Dependencies for web, native, and API routes
├── postcss.config.js  # Tailwind v4 for the web UI
└── tailwind.config.js # NativeWind styles
```
