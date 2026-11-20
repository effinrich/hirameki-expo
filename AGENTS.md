# Agent instructions

Canonical instructions for any agent (Cursor, Claude Code, Codex, Copilot, Windsurf, Kiro). `CLAUDE.md` points to `@AGENTS.md`. Copies live in `.cursor/rules/` and `.kiro/steering/` (`00-core-principles`, `10-project-context`, `20-frontend`, `30-testing`, `40-agent-workflow`) and in `.windsurf/rules/` (`10-project-context`, `30-testing`, `40-agent-workflow`). Change a rule here and in those copies in the same edit.

Product briefing: `HANDOFF.md`. How to run the app: `README.md`. Feature delivery loop: `HARNESS.md`. File agent work with `.github/ISSUE_TEMPLATE/agent-task.md`.

> **Architecture skill, required:** follow the feature-based-architecture skill for new projects and for structural refactors (creating, moving, or splitting a component or feature file, or extracting types/consts/hooks/helpers). Use `.agents/skills/feature-based-architecture/SKILL.md` in this repo; outside it, the same skill is installed at `~/.agents/skills/feature-based-architecture/SKILL.md`.

> **TypeSafe, a direction (not yet a hard rule):** we want to lean on the TypeSafe skill (`.agents/skills/typesafe-ai`) for typed judgments — routing, ranking, extraction, verification, anything that reaches a conclusion — rather than ad-hoc LLM prompt-and-parse. Prefer it where it clearly fits and raise it when unsure. This is a direction we're growing into; it is not a mandate to force into every decision.

## Intake

- Autonomous / cloud-agent pickup: only GitHub issues labelled `agent-ready`. Do not start issues that lack that label. Do not add `agent-ready` yourself.
- Direct instruction from Rich in chat is assignment. Still no scope creep; still open a PR unless told not to.
- The issue's **Done when** list is completion. Do not expand into polish, refactors, or adjacent bugs.
- **Out of scope** on the issue is a hard wall.
- If you can set labels, add `agent-working` when you start. Missing that label is not a reason to skip the work.

## Git, branches, and PRs

- Branch from `main`: `agent/<issue#>-<slug>` (example: `agent/12-pause-focus-timer`).
- Never push to `main`. Never merge. Rich squash-merges every PR in this repo.
- Commit on the issue branch as you go. Push that branch to open or update the PR.
- Open PRs as **ready for review** unless you were told to open a draft.
- PR title is a conventional commit with the issue ref: `fix(#12): pause focus timer on background`. Use `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, or `style`.
- PR body must include `Closes #N` and a **Verified** list (commands run, UI render or why not).
- Squash merges only. Do not use merge commits or rebase-merge.
- Formatting-only changes (oxfmt, import sort, no behavior) go in their own PR so the squash SHA can be added to `.git-blame-ignore-revs`. Do not mix format-only churn with a behavior change. Note in that PR: after squash-merge, add the SHA to `.git-blame-ignore-revs` (create the file if it is missing).

## Lint and format

- Lint is oxlint with type-aware rules (`oxlint-tsgolint`; `.oxlintrc.json` has `options.typeAware: true`). `bun run lint` / `bun run lint:fix`.
- Never loosen, disable, or suppress oxlint rules (no `oxlint-disable`, no turning `typeAware` off, no downgrading errors) to reduce warnings or errors. Fix the code.
- Format with oxfmt (`.oxfmtrc.json`: no semicolons, double quotes, trailing commas, width 100, `sortImports: true`). `bun run fmt:fix` then `bun run fmt`. Formatting is automatic; do not mass-reformat files you did not need to change.

## Hard boundaries

- Never commit or print secrets: `.env*` values, `GEMINI_API_KEY`, `AI_GATEWAY_API_KEY`, OAuth client secrets, Cloudflare / Wrangler tokens, EAS tokens. Firebase Web `apiKey` in the committed config is public by design; do not print or add config values beyond what is already in the repo. `.env.example` lists names only.
- No spending. Do not run `eas build`, `eas submit`, paid cloud deploys, domain purchases, or any command that bills an account unless the issue says to.
- Do not change Firestore security rules (`firestore.rules`), OAuth client config, `app.json` identifiers / bundle IDs / URL schemes / `extra.eas.projectId`, or EAS project settings (`eas.json`) without saying so **prominently** at the top of the PR.
- Do not "fix" `projectId` in committed `firebase-applet-config.json`. See Firebase projects below.

## Apps

This repo is **one Expo Router app** at the root (`package.json` `"main": "expo-router/entry"`). There is no Vite app, no Express `server.ts` / `routes/`, and no separate `mobile/` package. A leftover `mobile/node_modules` on disk is not the app.

- **Web**: React DOM in `src/`, mounted by `components/web-app.tsx` (`'use dom'`). Features live in `src/features/<feature>/<component>/`. App shell: `src/web-app/app.tsx` (kept out of `src/app/` so it does not collide with Expo Router's `app/`). New cross-feature code goes in `src/shared/{ui,hooks,types,consts,utils}`. Existing app-level web code stays in `src/services/`, `src/types/`, `src/data/`.
- **Native**: screens in `screens/<screen>/<screen>.tsx`, re-exported by `app/<route>.native.tsx`. Unsuffixed `app/<route>.tsx` files are the web fallback and render `components/web-app.tsx`. Shared native code lives in `components/`, `hooks/`, `services/`, `theme/`, `utils/`.
- **API**: Expo Router routes in `app/api/*+api.ts` (`untangle`, `transcribe-audio`, `breakdown-task`, `unstick-me`). Shared Gemini client: `server/gemini.ts`. `GEMINI_API_KEY` stays server-side.
- **Hosting**: public web is typically Vercel (`vercel.json`). The Cloudflare Worker (`worker/index.ts`, `wrangler.jsonc`) is a supported host that imports the `+api.ts` handlers and serves `dist/client`. EAS (`eas.json`) builds iOS/Android.
- **Data**: Firebase Auth + Firestore, not Convex. Web: `src/services/{firebase,auth,tasks,parking-lot}.ts`. Native: `services/firebase.ts` and `services/db/` (TanStack DB, guest SQLite cache, offline outbox). Rules: `firestore.rules`.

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
- UI, look-and-feel, and aesthetic work is exempt from that incremental rule: refactor surface work in broad strokes when the current state is bad. The incremental rule covers logic and architecture, not visual design.
- Sibling files are unprefixed (`types.ts`, `consts.ts`, `hooks.ts`, `utils.ts`), never `task-list.types.ts`. Component files are markup plus wiring.
- Features never import from a sibling feature.
- Name a screen's folder and file after its feature (`focus/focus.tsx`), not a descriptive variant like `focus-radar-modal`.
- Worked example: `src/features/tasks/task-list/`.
- When a file moves or is renamed, update every doc that names the old path (`HANDOFF.md`, `README.md`, `PLAN.md`, this file, the rule folders) in the same change.

## Commands (root `package.json`, bun)

This repo uses **bun**, not npm (`bun.lock`; no `package-lock.json`). There is no `verify:gates` script in `package.json`.

- `bun install`: install deps.
- `bun run web`: `expo start --web` (web UI + API; commonly port 8081). Reuse a running server; do not start a second one.
- `bun run start`: `expo start` (native). `bun run android` / `bun run ios`: `expo run:android` / `expo run:ios`.
- `bun run lint` / `lint:fix`: oxlint (type-aware). `bun run fmt` / `fmt:fix`: oxfmt (sorted imports).
- `bunx tsc --noEmit`: one app, root tsconfig. Do not point tsc at `mobile/`. Not a package.json script.
- `bun run test`: `bun test` excluding `firestore-tests/`. Colocate new tests as `*.test.ts` beside the code. Tests are the default for layers with a runner; a change that ships without tests says why in the PR.
- `bun run test:firestore`: Auth + Firestore emulators (needs Java). Required when `firestore.rules` changes.
- `bun run build`: `expo export -p web` into `dist/`.
- `bun run worker:assets` / `worker:dev` / `worker:deploy`: export for the Cloudflare Worker, run locally, or deploy. Do not deploy unless the issue says to.
- `node scripts/verify-gates.mjs`: lint + `tsc --noEmit` + feature-layout validate. Writes `_workspace/gates.json`. Those three are pass only when that file says `pass`. Do not write the file by hand.

## Secrets

`.env*` is git-ignored; `.env.example` lists the names. Never write secret values or `.env` contents into code, docs, or rules.

## Definition of done

A green build is not done. All of these must be true:

1. Every item in the issue's **Done when** list.
2. `bun run lint`, `bunx tsc --noEmit`, and `bun run test` pass. If you changed `firestore.rules`, `bun run test:firestore` also passes. Prefer `node scripts/verify-gates.mjs` so `_workspace/gates.json` records lint, `tsc --noEmit`, and feature-layout. That file does not cover tests; run `bun run test` separately.
3. Any UI change was **rendered**, not only compiled:
   - Web (or shared web+native): run `bun run web`, exercise the changed flow, attach a screenshot to the PR.
   - Native-only: this environment cannot visually verify iOS/Android. Say that plainly in **Verified**. Do not claim a green typecheck as visual proof.
   - Docs / non-UI: say so in **Verified** (no screenshot).

## Harness: Untangle feature delivery

**Goal:** Ship product changes on the live Expo surfaces (web, native, API, data) and verify contracts, not only compile.

**Invoke when:** the user asks to add, change, ship, implement, or port an Untangle feature, or to rerun, update, fix, patch, or improve a previous feature result. Follow `HARNESS.md`. Answer a simple question directly.

**Voice:** Ponytail stays on full. It shortens how an agent writes. It does not decide done.

**Changelog:**

| Date       | Change                                                        | Target  | Why                                                                               |
| ---------- | ------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------- |
| 2026-10-24 | Harness v2 first build                                        | all     | No agents or orchestrator existed; `jev-explain` stayed in place                  |
| 2026-10-24 | AGENTS.md is the single source of truth                       | docs    | CLAUDE.md imports only this file; rules and harness follow the live Expo tree     |
| 2026-11-05 | `bun run verify:gates` owns the lint, tsc, and layout verdict | gates   | Agents were able to report pass without a command result                          |
| 2026-11-05 | Ponytail stays on full                                        | voice   | Optional voice let agents drift back to long replies                              |
| 2026-11-06 | Loop lives in `HARNESS.md`                                    | harness | Feature, surfaces, verify, TypeSafe, and jev-explain skills were a second harness |
| 2026-11-20 | Intake, PR, lint, secrets, and done-when standards            | agents  | Same rules for Cursor, Claude Code, and Codex; `agent-ready` issues only          |
| 2026-11-20 | Gate command is `node scripts/verify-gates.mjs`               | gates   | `package.json` has no `verify:gates` script; document the real entry              |

## Learned Workspace Facts

- `AGENTS.md` is the canonical agent instruction file; `CLAUDE.md` only imports it with `@AGENTS.md`.
- Voice/dictation uses `expo-audio` (not `expo-av`); recording helpers live in `utils/audio.ts`, `hooks/use-voice-recorder.ts`, and `src/shared/hooks/use-audio-recorder.ts`.
- The focus screen is `src/features/focus/focus/focus.tsx` on web and `screens/focus/focus.tsx` on native (routed by `app/focus.tsx`).
- A day of `mobile/` + Vite work lives on `feature-based-refactor` and was merged into the root by `09def6b` (Unify web and native into one Expo Router app, #5).
