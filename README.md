# Untangle (Expo Router)

ADHD Brain Dump & Next Steps built as one **Expo SDK 52** / **Expo Router** app for web, iOS, and Android.

---

## Architecture & Shared Backend

- **One app, two UIs**: On web, the unsuffixed `app/index.tsx` renders the React DOM UI in `src/` (Tailwind v4) through an Expo DOM component (`components/web-app.tsx`). On iOS/Android, `app/index.native.tsx` renders the React Native screens in `screens/` (NativeWind v4).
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
- **Two hosting targets**: the recommended public web host is **Vercel** (`vercel.json`, `api/index.js`; see below). The Cloudflare Worker (`worker/index.ts`, `wrangler.jsonc`) stays as a supported alternate. Do not delete leftover Cloud Run / AI Studio infra.

---

## How to Run Locally

### 1. Install Dependencies

```bash
bun install
# or: npm install
```

Put `GEMINI_API_KEY` in `.env` (see `.env.example`).

**Firebase Auth authorized domains:** add `localhost` (for local web) and the production hostname under Firebase Console → Authentication → Settings → Authorized domains. Set `EXPO_PUBLIC_APP_URL` on the production web build once the custom domain is live (see `.env.example`). Google sign-in fails with a friendly banner until those are set. Auth is **Firebase + Google**, not Supabase.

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

`app.json` already has `ios.bundleIdentifier` and `android.package` (`app.untangle.adhd`). `eas.json` defines `development`, `preview`, `preview-simulator`, and `production` profiles. Native `android/` and `ios/` dirs are generated (gitignored); do not commit them.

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

## Deploy the web app on Vercel (recommended)

This is the same Expo web app (capture + plan), not a new project and not the marketing site (`hira-site` / gethira.app). The marketing site stays on its own Vercel project.

`vercel.json` exports the web client (`expo export -p web` → `dist/client`). Static assets are served from `dist/client`; unmatched paths go through the Expo server adapter (`api/index.js`) so `/api/untangle` and the other AI routes keep working. The function region is `iad1` (Washington, D.C.) so Gemini is not called from an unsupported location. Do not switch the framework preset to Vite.

The Cloudflare Worker and any leftover GCP Cloud Run / AI Studio trigger stay in place. Cloud Run fails when `dist/` is missing because that pipeline expected a prebuilt folder; leave the trigger disabled rather than deleting it.

### 1. Vercel project

1. Import this repo as a **new** Vercel project (not `hira-site`). Framework Preset: Other. Root directory: repo root.
2. Env, Production (and Preview if you want AI on preview URLs):
   - `GEMINI_API_KEY` (required for AI routes)
   - `EXPO_PUBLIC_APP_URL` — the public origin, no trailing slash, **after** the domain is registered. Leave unset on Preview so the app uses `window.location.origin`.
   - Do **not** set `EXPO_PUBLIC_API_BASE_URL` if the API stays same-origin on this project.
3. Attach the app hostname in Vercel (the `app.` subdomain of the product domain) once DNS exists. Vercel will give you the CNAME target.

`EXPO_PUBLIC_*` values are inlined at **build** time. After changing `EXPO_PUBLIC_APP_URL`, redeploy.

### 2. What Rich must do by hand

The product domain is **not registered yet**. Do not hard-code it in the app. When it is:

**DNS**

- [ ] Register the product domain.
- [ ] Add the app hostname in the Vercel project and create the CNAME (or ALIAS) Vercel shows.
- [ ] Keep the marketing site (`hira-site`) on the apex/www host; this app is the `app.` subdomain.

**Vercel**

- [ ] Production env: `GEMINI_API_KEY`, `EXPO_PUBLIC_APP_URL` (the `https://` origin of the app hostname).
- [ ] Confirm SSL on the custom domain.

**Firebase Console** (`auth-synth-503906`) — this is Firebase Auth, not Supabase

- [ ] Authentication → Settings → Authorized domains: add the app hostname, `localhost`, and any Vercel preview host you care about (`*.vercel.app` is often already listed).
- [ ] Confirm the Google sign-in provider is enabled.

**Google Cloud Console** (OAuth 2.0 Web client from `firebase-applet-config.json` `oAuthClientId`)

- [ ] Authorized JavaScript origins: `http://localhost:8081` (Expo web), the Vercel preview origin(s), and `https://<app-hostname>` once live.
- [ ] Authorized redirect URIs: keep the Firebase handler, typically `https://auth-synth-503906.firebaseapp.com/__/auth/handler`. Do **not** point `authDomain` at the Vercel host; popup auth uses the Firebase handler origin, and the app origin only needs to be in Authorized domains / JS origins.
- [ ] Native iOS/Android clients are unchanged by this web domain (see PR #54 for the restored native redirect schemes).

**Leave alone**

- [ ] Cloudflare Worker (`bun run worker:deploy`) — still valid; add its hostname to Firebase authorized domains if you serve web from it.
- [ ] GCP Cloud Run / AI Studio trigger — do not delete; leave disabled so it does not fail on a missing `dist/`.
- [ ] Native EAS (`eas.json`) — unchanged. Native release still needs `EXPO_PUBLIC_API_BASE_URL` pointing at whichever host serves `/api/*` (this Vercel project or the Worker).

### 3. Local check

```bash
bun run web     # http://localhost:8081
```

On a wide viewport, Workspace is two panes (dump | plan). `/` or Cmd/Ctrl+K focuses the dump; Cmd/Ctrl+Enter submits; Esc blurs. Add `localhost` to Firebase authorized domains before testing Google sign-in.

---

## Deploy on Cloudflare Workers (alternate)

One Worker serves the exported web client (`dist/client`, SPA fallback to `index.html`) and the four AI routes under `/api/*`. Expo stays on SDK 52; the Worker imports the `+api.ts` handlers directly instead of using Expo's workerd adapter (SDK 54+).

`vercel.json` and `api/index.js` are the recommended production path for the public web app. Keep the Worker as an alternate; do not delete either.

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
│   ├── index.tsx / index.native.tsx
│   │                       # Web DOM app (unsuffixed) / native main screen
│   ├── focus.tsx / focus.native.tsx
│   ├── unstick.tsx / unstick.native.tsx
│   ├── onboarding.tsx / onboarding.native.tsx
│   ├── [...rest].tsx  # Unknown paths. Web: components/web-app (HTTP 200); native: link home
│   ├── _sitemap.tsx   # Replaces Expo's sitemap with [...rest]
│   └── api/           # Gemini API routes (+api.ts)
├── server/            # Shared AI guard, Firebase ID-token check, Gemini client
├── worker/            # Cloudflare Worker: routes /api/* and CORS
├── wrangler.jsonc     # Worker, static assets, SQLite Durable Object, placement
├── vercel.json        # Recommended public web host: expo export + Expo server adapter
├── src/               # Web UI (React DOM, Tailwind v4)
├── screens/
│   ├── main-screen/   # Brain-dump composer, task list, sort & filter sheet (+ hooks, partials)
│   ├── focus/         # Focus modal: large timer & persistent parking lot (+ hooks, partials)
│   ├── unstick/       # Mood picker; the API picks the easiest step for a 2-minute spark
│   └── onboarding/    # Three-page intro, then guest or Google sign-in
├── components/
│   ├── web-app.tsx    # 'use dom' entry for the web UI
│   ├── task-card-mobile/ # Native task item: tap to focus, swipe to delete, haptics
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
