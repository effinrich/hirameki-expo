---
inclusion: always
---

# Project context: Untangle

## Apps

This repo is one Expo Router app at the root. There is no Vite app, no Express `server.ts` / `routes/`, and no separate `mobile/` package.

- **Web**: React DOM in `src/`, mounted by `components/web-app.tsx` (`'use dom'`). Features in `src/features/<feature>/<component>/`. App shell: `src/web-app/app.tsx`. Existing app-level code stays in `src/services/`, `src/types/`, `src/data/`; new cross-feature code goes in `src/shared/`.
- **Native**: `screens/<screen>/<screen>.tsx`, re-exported by `app/*.tsx` when not on web. Shared native code in `components/`, `hooks/`, `services/`, `theme/`, `utils/`.
- **API**: `app/api/*+api.ts`; shared Gemini client in `server/gemini.ts`.
- **Data**: Firebase (Auth + Firestore), not Convex. Web: `src/services/{firebase,auth,tasks,parking-lot}.ts`. Native: `services/firebase.ts` and `services/db/`. Rules: `firestore.rules`. Ignore Convex, Supabase, or Prisma guidance here.

Web and native are parallel implementations. Keep JSON contracts aligned; do not merge the trees in a feature change.

## Commands (root `package.json`, bun)

- `bun run web`: web UI + API (Expo; commonly port 8081).
- `bun run start` / `android` / `ios`: native.
- `bun run build`: `expo export -p web` into `dist/`. `bun run worker:assets` copies prerendered HTML into `dist/client` for the Worker. `worker:dev` / `worker:dry-run` / `worker:staging` / `worker:deploy` wrap wrangler. Push to main updates staging; production is the Promote Worker workflow (Custom Domain: `wrangler.jsonc` `routes[0].pattern`).
- `bun run lint` / `lint:fix`: oxlint. `bun run fmt` / `fmt:fix`: oxfmt.
- `bunx tsc --noEmit`: one app, root tsconfig. Do not point tsc at `mobile/`.
- Firestore rules: `bun run test:firestore` (needs Java).

## Secrets

- `.env*` is git-ignored; `.env.example` lists the variable names. Never write secret values or `.env` contents into code, docs, or rules.
