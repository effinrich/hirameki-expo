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

## Layout: web vs native vs shared

- **Web**: `src/` (React DOM). App shell `src/web-app/app.tsx`, features in `src/features/<feature>/<component>/`, rendered through `components/web-app.tsx`.
- **Native**: `screens/<screen>/<screen>.tsx`, re-exported by `app/<route>.native.tsx`. App-level native code lives in root `components/`, `hooks/`, `services/`, `utils/`, and `theme/`.
- **Shared**: `src/shared/` (mostly `src/shared/utils`) is imported by web, native, `server/`, `worker/`, and the API routes. API logic lives in `app/api/*+api.ts` and `server/`.
- **Two Tailwind setups**: web uses Tailwind v4 (installed as `tailwindcss-v4`; `src/index.css`, `postcss.config.js` with `@tailwindcss/postcss`). Native uses NativeWind on Tailwind v3 (`tailwindcss`; `global.css`, `tailwind.config.js`, tokens in `theme/colors.js`). `metro.config.js` drops `global.css` from the web bundle so the two never mix.
- **Two hosting targets**: production is the Cloudflare Worker (`worker/index.ts`, `wrangler.jsonc`; see below). The Vercel adapter (`api/index.js`, `vercel.json`) stays until cutover.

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

`app.json` already has `ios.bundleIdentifier` and `android.package` (`com.untangle.adhd`). `eas.json` defines `development`, `preview`, `preview-simulator`, and `production` profiles. Native `android/` and `ios/` dirs are generated (gitignored); do not commit them.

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

`development` produces a debug simulator build (needs Metro); `preview` produces an internal installable build. For a Simulator `.app` with the JS bundle embedded (no packager):

```bash
npx eas-cli build -p ios --profile preview-simulator
```

EAS CLI offers to install the resulting `.app` on the Simulator; you can also extract the tar.gz and drag the `.app` onto the Simulator. No paid Apple Developer account is required. Do not set `developmentClient` unless you also add `expo-dev-client` — local JS still uses Expo Go as above.

---

## Deploy on Cloudflare Workers

One Worker serves the exported web client (`dist/client`, SPA fallback to `index.html`) and the four AI routes under `/api/*`. Expo stays on SDK 52; the Worker imports the `+api.ts` handlers directly instead of using Expo's workerd adapter (SDK 54+).

`vercel.json` and `api/index.js` stay in the repo so you can cut over when ready. Remove them after the Worker is the production host.

### 1. Cloudflare account

1. Create a Cloudflare account and a Workers Free (or Paid) plan. Durable Objects on the Free plan require the **SQLite** storage backend (`new_sqlite_classes` in `wrangler.jsonc`).
2. From this repo:

```bash
bunx wrangler login
bunx wrangler secret put GEMINI_API_KEY
```

3. In Google AI Studio / Cloud, set a **daily quota** on that Gemini key so a leaked or looping client cannot run up an unbounded bill.

### 2. Deploy the web app and API together

```bash
bun run worker:deploy
```

That runs `expo export -p web`, copies the prerendered HTML from `dist/server` into `dist/client` (Expo's server export keeps `index.html` next to the API bundles), and `wrangler deploy`. After the first deploy, Cloudflare prints a `*.workers.dev` URL. Do not commit that URL.

For a local Worker (API + exported web app):

```bash
bun run worker:assets   # expo export + copy HTML into dist/client
bun run worker:dev
```

### 3. Point clients at the Worker

- **Web**: same-origin after this deploy. Leave `EXPO_PUBLIC_API_BASE_URL` unset.
- **Native release**: set `EXPO_PUBLIC_API_BASE_URL` to the Worker URL in EAS secrets / the build env. Do not put a `workers.dev` host in `app.json`.
- Add the Worker hostname under Firebase Console → Authentication → Settings → Authorized domains.

Gemini rejects requests from unsupported regions (`User location is not supported`). `wrangler.jsonc` pins the **API Worker** to `placement.region = "aws:us-east-1"` ([Placement](https://developers.cloudflare.com/workers/configuration/placement/)). Static assets still serve from the data center nearest the user (`run_worker_first` is only `/api/*`).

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
├── server/            # Shared AI guard, Firebase ID-token check, Gemini client
├── worker/            # Cloudflare Worker: routes /api/* and CORS
├── wrangler.jsonc     # Worker, static assets, SQLite Durable Object, placement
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
