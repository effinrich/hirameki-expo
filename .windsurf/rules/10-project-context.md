---
trigger: always_on
description: What this repo is. Web app, mobile app, backend, data layer, and dev commands.
---

# Project context: Untangle

## Apps

Canonical rules: `AGENTS.md`. One Expo Router app on one root `package.json` serves web, iOS, and Android.

- **Web**: the React DOM UI in `src/`, rendered through the Expo DOM component `components/web-app.tsx`. App shell: `src/web-app/app.tsx`. Styled with Tailwind v4 (`tailwindcss-v4` package, `src/index.css`, `postcss.config.js`).
- **Native**: React Native screens in `screens/<screen>/<screen>.tsx`, re-exported by one-line route files `app/<route>.native.tsx`. Unsuffixed `app/<route>.tsx` files are the web fallback and render `components/web-app.tsx`. Styled with NativeWind on Tailwind v3 (`global.css`, `tailwind.config.js`, tokens in `theme/colors.js`). Native app-level code lives in root `hooks/`, `services/`, `utils/`, `theme/`; shared native primitives in `components/`.
- **API**: Expo Router server routes `app/api/*+api.ts` (`untangle`, `breakdown-task`, `unstick-me`, `transcribe-audio`), sharing the Gemini client and guards in `server/` (`server/gemini.ts`).
- **Hosting**: recommended public web host is Vercel (`vercel.json`, `api/index.js`). The Cloudflare Worker (`worker/index.ts`, `wrangler.jsonc`) remains a supported alternate that imports the `+api.ts` handlers and serves `dist/client`. Do not delete leftover Cloud Run / AI Studio config.
- **Data**: Firebase (Auth + Firestore), not Convex. Web: `src/services/firebase.ts`, `auth.ts`, `tasks.ts`, `parking-lot.ts`; native: `services/firebase.ts` plus TanStack DB collections in `services/db/`. Rules: `firestore.rules`. Ignore Convex, Supabase, or Prisma guidance here.

## Web source layout

- Features: `src/features/<feature>/<component>/` (`braindump`, `focus`, `stats`, `tasks`, `unstick`).
- Worked example: `src/features/tasks/task-list/` (`task-list.tsx`, `types.ts`, `consts.ts`, `hooks.ts`, `utils.ts`, `partials/`).
- Focus screen: `src/features/focus/focus/focus.tsx` (native: `screens/focus/focus.tsx`). App shell: `src/web-app/app.tsx`.
- Existing app-level code stays in `src/services/`, `src/types/`, `src/data/`; new cross-feature code goes in `src/shared/`. `src/shared/utils` is also imported by native code, `server/`, `worker/`, and the API routes.

## Commands (root `package.json`, run with bun)

- `bun install`. This repo uses bun (`bun.lock`), not npm.
- `bun run start`: `expo start` (iOS/Android). `bun run web`: `expo start --web` (web app + API routes).
- `bun run ios` / `bun run android`: `expo run:ios` / `expo run:android` (native builds).
- `bun run build`: `expo export -p web` into `dist/`.
- `bun run worker:assets` / `worker:dev` / `worker:deploy`: export the web app for the Worker, run it locally with `wrangler dev`, or deploy it. Do not deploy unless the issue says to.
- `bun run lint` / `bun run lint:fix`: oxlint (type-aware). `bun run fmt` / `bun run fmt:fix`: oxfmt (sorted imports).
- `bunx tsc --noEmit`: one app, root tsconfig.
- `bun run test`: `bun test` without `firestore-tests/`. `bun run test:firestore`: rules and sync tests against the emulators.
- `node scripts/verify-gates.mjs`: lint, tsc, and feature layout. Writes `_workspace/gates.json`. There is no `bun run verify:gates` script.

## Secrets

- `.env*` is git-ignored; `.env.example` lists the variable names. Never write secret values or `.env` contents into code, docs, or rules.
- Never print Gemini, OAuth, Cloudflare, or EAS tokens. Do not change `firestore.rules`, OAuth clients, `app.json` identifiers, or EAS settings without a prominent PR note. See `AGENTS.md`.
