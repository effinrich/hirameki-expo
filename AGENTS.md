# Agent instructions

Canonical instructions for any agent. `CLAUDE.md` is only `@AGENTS.md`. `.cursor/rules/` mirrors this file for tools that do not load it (`00-core-principles`, `10-project-context`, `20-frontend`, `30-testing`). Change a rule here and in the `.cursor/rules/` copy in the same edit.

> **Architecture skill, required:** follow the feature-based-architecture skill for new projects and for structural refactors (creating, moving, or splitting a component or feature file, or extracting types/consts/hooks/helpers). Use `.agents/skills/feature-based-architecture/SKILL.md` in this repo; outside it, the same skill is installed at `~/.agents/skills/feature-based-architecture/SKILL.md`.

> **Native UI skills:** when designing or polishing native screens, follow `.agents/skills/appllama-app-design-skill/SKILL.md` (Apple HIG, semantic light/dark color, native controls, 44pt targets, motion, simulator loop) and `.agents/skills/react-native-best-practices/SKILL.md` (lists, TextInput, barrels, Reanimated — measure before memoizing). Cursor and Claude Code also load copies from `.cursor/skills/` and `.claude/skills/`. Rule mirror: `.cursor/rules/40-native-app-design.mdc`.

> **NativeWind / React Native skills:** when styling or building native screens, follow `.agents/skills/vercel-react-native-skills/SKILL.md` (NativeWind, lists, animations, UI patterns). Cursor and Claude Code also load copies from `.cursor/skills/` and `.claude/skills/`. Do **not** treat `rules/ui-styling.md` as Hira’s visual spec — that stays Appllama + `theme/palettes.js`.

> **TypeSafe, a direction (not yet a hard rule):** we want to lean on the TypeSafe skill (`.agents/skills/typesafe-ai`) for typed judgments — routing, ranking, extraction, verification, anything that reaches a conclusion — rather than ad-hoc LLM prompt-and-parse. Prefer it where it clearly fits and raise it when unsure. This is a direction we're growing into; it is not a mandate to force into every decision.

## Apps

This repo is **one Expo Router app** at the root (`package.json` `"main": "expo-router/entry"`). There is no Vite app, no Express `server.ts` / `routes/`, and no separate `mobile/` package. A leftover `mobile/node_modules` on disk is not the app.

- **Web**: React DOM in `src/`, mounted by `components/web-app.tsx` (`'use dom'`). Features live in `src/features/<feature>/<component>/`. App shell: `src/web-app/app.tsx` (kept out of `src/app/` so it does not collide with Expo Router's `app/`). New cross-feature code goes in `src/shared/{ui,hooks,types,consts,utils}`. Existing app-level web code stays in `src/services/`, `src/types/`, `src/data/`.
- **Native**: screens in `screens/<screen>/<screen>.tsx`, re-exported by `app/*.tsx` when `Platform.OS !== "web"`. Shared native code lives in `components/`, `hooks/`, `services/`, `theme/`, `utils/`.
- **API**: Expo Router routes in `app/api/*+api.ts` (`untangle`, `transcribe-audio`, `breakdown-task`, `unstick-me`, `firebase-session`). Shared Gemini client: `server/gemini.ts`. `GEMINI_API_KEY` stays server-side. AI routes verify a Clerk session JWT. `POST /api/firebase-session` mints a Firebase custom token whose `uid` is the Clerk `sub`.
- **Data**: Firebase Auth + Firestore, not Convex. Sign-in is Clerk (Google on all platforms, Apple on iOS). After Clerk has a session, the client exchanges it for a Firebase custom token so Firestore `request.auth.uid` is the Clerk `user_*` id. Web: `src/services/{firebase,auth,tasks,parking-lot}.ts`. Native: `services/firebase.ts` and `services/db/` (TanStack DB, guest SQLite cache, offline outbox). Guest dumps are discarded on sign-in. Rules: `firestore.rules`. Public Clerk values live in `clerk-public-config.json`, not in GitHub, EAS, or Cloudflare. See `docs/clerk-auth.md`.

### Firebase projects (deploy trap)

`firebase-applet-config.json` is a **template**: AI Studio rewrites `projectId`/`authDomain`/`storageBucket` at applet build time. So two Firebase projects are live, both with the same `firestoreDatabaseId` (`ai-studio-remixtangleadhdb-0e6f0f3e-...`), which is why a rules deploy to the wrong project silently "succeeds" and changes nothing:

- **Live applet** (https://untangle-adhd-brain-dump-micro-task-planner.ai.studio/) runs against `gen-lang-client-0667057417` (the id baked into the deployed bundle).
- **Local `bun run web` / native builds** read the committed file as-is: `auth-synth-503906`.

Do NOT "fix" `projectId` in the committed JSON — it is overridden for the live applet and load-bearing for local/native. To deploy Firestore rules to the LIVE applet, target that project AND the named database explicitly (no `.firebaserc` exists, so a bare `firebase deploy` resolves ambiguously):

```
npx -y firebase-tools@13 deploy \
  --only "firestore:ai-studio-remixtangleadhdb-0e6f0f3e-28a1-4517-8b78-5d76b556f7c7" \
  --project gen-lang-client-0667057417
```

A successful release prints `compiled successfully` + `released rules firestore.rules to cloud.firestore`. If those lines are absent, the deploy hit nothing. (The Firebase Web `apiKey` in the config is public by design — Firestore rules do the gating — so it is not a secret.)

Web and native are parallel implementations of the same product, not copies. Keep JSON contracts aligned; do not merge the two trees in a feature change.

## React structure

- One React component per file, named after the component in kebab-case: `TaskCard` -> `task-card.tsx`. Each component or screen lives in a like-named folder (`task-list/task-list.tsx`); partials stay flat in `partials/`. `bun run lint` enforces one-per-file and kebab-case as errors (`react/no-multi-comp`, `unicorn/filename-case`).
- Keep files under ~200 lines. Refactors move code without changing behavior, and are incremental: bring the files you touch into line; leave untouched files where they are.
- Sibling files are unprefixed (`types.ts`, `consts.ts`, `hooks.ts`, `utils.ts`), never `task-list.types.ts`. Component files are markup plus wiring.
- Features never import from a sibling feature.
- Name a screen's folder and file after its feature (`focus/focus.tsx`), not a descriptive variant like `focus-radar-modal`.
- Worked example: `src/features/tasks/task-list/`.
- When a file moves or is renamed, update every doc that names the old path (`HANDOFF.md`, `README.md`, `PLAN.md`, this file, the rule folders) in the same change.

## Commands (root `package.json`, bun)

- `bun run web`: web UI + API (Expo; commonly port 8081).
- `bun run start` / `android` / `ios`: native.
- `bun run build`: `expo export -p web` into `dist/`. `bun run worker:assets` copies prerendered HTML into `dist/client` for the Worker. `worker:dev` / `worker:dry-run` / `worker:staging` / `worker:deploy` wrap wrangler. Push to main updates staging (`wrangler preview --name staging`); production is the Promote Worker workflow, which also attaches the Custom Domain in `wrangler.jsonc` `routes[0].pattern` (`app.gethira.app` until Rich picks a final subdomain).
- `bun run lint` / `lint:fix`: oxlint. `bun run fmt` / `fmt:fix`: oxfmt.
- `bunx tsc --noEmit`: one app, root tsconfig. Do not point tsc at `mobile/`.
- `bun run verify:gates`: lint, tsc, and feature layout. Writes `_workspace/gates.json`. Those three are pass only when that file says pass.
- Firestore rules: `bun run test:firestore` (needs Java).
- Storybook: `bun run storybook` / `bun run test:storybook` (Vitest + Playwright Chromium; `parameters.a11y.test = 'error'`).
- Web UI changes: exercise the changed flow in the browser against the running Expo web server. Reuse it; do not start a second one.
- Native iOS on this Linux VM: Expo Simulators (`npx --yes eas-cli@latest simulator:start`, REST `POST /v2/device-run-sessions`). Needs `EXPO_TOKEN`. Follow `docs/eas-simulator.md`. The old `eas simulator --platform ios` command is gone.
- Do not commit or push unless asked.

## Secrets

`.env*` is git-ignored; `.env.example` lists the names. Never write secret values or `.env` contents into code, docs, or rules.

## Harness: Untangle feature delivery

**Goal:** Ship product changes on the live Expo surfaces (web, native, API, data) and verify contracts, not only compile.

**Agents:** `harness-architect` → `harness-implementer` → `harness-qa` (from `@forgekit.cloud/agent-harness`). They hold no product rules; they read this file and `HARNESS.md`.

**Product rules the loop must keep:**

- Keep ADHD friction low. No added setup, extra decisions, or walls of configuration in a flow that should start from a dump, a mood, or one task.
- First physical steps stay concrete. Energy tags stay `low | medium | high`. Unstick stays a short, non-judgmental start.

**Invoke when:** the user asks to add, change, ship, implement, or port an Untangle feature, or to rerun, update, fix, patch, or improve a previous feature result. Follow `HARNESS.md`. Answer a simple question directly.

**Voice:** Ponytail stays on full. It shortens how an agent writes. It does not decide done.

**Changelog:**

| Date       | Change                                                           | Target  | Why                                                                                     |
| ---------- | ---------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------- |
| 2026-10-24 | Harness v2 first build                                           | all     | No agents or orchestrator existed; `jev-explain` stayed in place                        |
| 2026-10-24 | AGENTS.md is the single source of truth                          | docs    | CLAUDE.md imports only this file; rules and harness follow the live Expo tree           |
| 2026-11-05 | `bun run verify:gates` owns the lint, tsc, and layout verdict    | gates   | Agents were able to report pass without a command result                                |
| 2026-11-05 | Ponytail stays on full                                           | voice   | Optional voice let agents drift back to long replies                                    |
| 2026-11-06 | Loop lives in `HARNESS.md`                                       | harness | Feature, surfaces, verify, TypeSafe, and jev-explain skills were a second harness       |
| 2026-12-07 | Staging Preview on main; production is a manual promote          | web     | Durable Objects block Version URLs; `wrangler preview --name staging` is the stable URL |
| 2026-12-17 | Vendored appllama-app-design-skill + Callstack RN best practices | native  | Agents were designing native UI without a HIG/performance skill in-repo                 |
| 2026-12-18 | Vendored Vercel Labs vercel-react-native-skills                  | native  | Agents styling native UI had no in-repo NativeWind skill                                |
| 2026-12-21 | Native iOS verify uses Expo Simulators `simulator:start` / REST  | native  | Linux agents have no Xcode; the old `eas simulator` command is gone                     |
| 2026-12-27 | Clerk sign-in; Firestore uid is Clerk `user_*`; guest dumps discarded | auth | Firebase Auth Google/Apple and uid mapping are gone; see `docs/clerk-auth.md` |

## Learned Workspace Facts

- `AGENTS.md` is the canonical agent instruction file; `CLAUDE.md` only imports it with `@AGENTS.md`.
- Voice/dictation uses `expo-audio` (not `expo-av`); recording helpers live in `utils/audio.ts`, `hooks/use-voice-recorder.ts`, and `src/shared/hooks/use-audio-recorder.ts`.
- The focus screen is `src/features/focus/focus/focus.tsx` on web and `screens/focus/focus.tsx` on native (routed by `app/focus.tsx`).
- A day of `mobile/` + Vite work lives on `feature-based-refactor` and was merged into the root by `09def6b` (Unify web and native into one Expo Router app, #5).
