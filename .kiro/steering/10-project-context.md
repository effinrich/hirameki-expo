---
inclusion: always
---

# Project context: Untangle

## Apps

This repo is one Expo Router app at the root. There is no Vite app, no Express `server.ts` / `routes/`, and no separate `mobile/` package.

- **Web**: React DOM in `src/`, mounted by `components/web-app.tsx` (`'use dom'`). Features in `src/features/<feature>/<component>/`. App shell: `src/web-app/app.tsx`. Existing app-level code stays in `src/services/`, `src/types/`, `src/data/`; new cross-feature code goes in `src/shared/`.
- **Native**: `screens/<screen>/<screen>.tsx`, re-exported by `app/<route>.native.tsx`. Unsuffixed `app/<route>.tsx` is the web fallback (`components/web-app.tsx`). Shared native code in `components/`, `hooks/`, `services/`, `theme/`, `utils/`.
- **API**: `app/api/*+api.ts`; shared Gemini client in `server/gemini.ts`. Cloudflare Worker (`worker/index.ts`) imports those handlers.
- **Data**: Firebase (Auth + Firestore), not Convex. Web: `src/services/{firebase,auth,tasks,parking-lot}.ts`. Native: `services/firebase.ts` and `services/db/`. Rules: `firestore.rules`. Ignore Convex, Supabase, or Prisma guidance here.

Web and native are parallel implementations. Keep JSON contracts aligned; do not merge the trees in a feature change.

## Commands (root `package.json`, bun)

- `bun install`. This repo uses bun (`bun.lock`), not npm.
- `bun run web`: web UI + API (Expo; commonly port 8081). `bun run start` / `android` / `ios`: native.
- `bun run lint` / `lint:fix`: oxlint (type-aware). `bun run fmt` / `fmt:fix`: oxfmt (sorted imports).
- `bunx tsc --noEmit`: one app, root tsconfig. Do not point tsc at `mobile/`.
- `bun run test`: `bun:test` excluding `firestore-tests/`. `bun run test:firestore` needs Java.
- `node scripts/verify-gates.mjs`: lint, tsc, and feature layout. Writes `_workspace/gates.json`. There is no `bun run verify:gates` script.
- `bun run worker:assets` / `worker:dev` / `worker:deploy`: Cloudflare Worker. Do not deploy unless the issue says to.

## Secrets

- `.env*` is git-ignored; `.env.example` lists the variable names. Never write secret values or `.env` contents into code, docs, or rules.
- Never print Gemini, OAuth, Cloudflare, or EAS tokens. Do not change `firestore.rules`, OAuth clients, `app.json` identifiers, or EAS settings without a prominent PR note. See `AGENTS.md`.
