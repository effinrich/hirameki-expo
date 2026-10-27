# Agent instructions

Canonical instructions for any agent. `CLAUDE.md` is only `@AGENTS.md`. `.cursor/rules/` and `.windsurf/rules/` mirror this file for tools that do not load it (`00-core-principles`, `10-project-context`, `20-frontend`, `30-testing`). Change a rule here, in both rule folders, and in the same edit.

> **Architecture skill, required:** follow the feature-based-architecture skill for new projects and for structural refactors (creating, moving, or splitting a component or feature file, or extracting types/consts/hooks/helpers). Use `.agents/skills/feature-based-architecture/SKILL.md` in this repo; outside it, the same skill is installed at `~/.agents/skills/feature-based-architecture/SKILL.md`.

## Apps

This repo is **one Expo Router app** at the root (`package.json` `"main": "expo-router/entry"`). There is no Vite app, no Express `server.ts` / `routes/`, and no separate `mobile/` package. A leftover `mobile/node_modules` on disk is not the app.

- **Web**: React DOM in `src/`, mounted by `components/web-app.tsx` (`'use dom'`). Features live in `src/features/<feature>/<component>/`. App shell: `src/web-app/app.tsx` (kept out of `src/app/` so it does not collide with Expo Router's `app/`). New cross-feature code goes in `src/shared/{ui,hooks,types,consts,utils}`. Existing app-level web code stays in `src/services/`, `src/types/`, `src/data/`.
- **Native**: screens in `screens/<screen>/<screen>.tsx`, re-exported by `app/*.tsx` when `Platform.OS !== "web"`. Shared native code lives in `components/`, `hooks/`, `services/`, `theme/`, `utils/`.
- **API**: Expo Router routes in `app/api/*+api.ts` (`untangle`, `transcribe-audio`, `breakdown-task`, `unstick-me`). Shared Gemini client: `server/gemini.ts`. `GEMINI_API_KEY` stays server-side.
- **Data**: Firebase Auth + Firestore, not Convex. Web: `src/services/{firebase,auth,tasks,parking-lot}.ts`. Native: `services/firebase.ts` and `services/db/` (TanStack DB, guest SQLite cache, offline outbox). Rules: `firestore.rules`.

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
- `bun run lint` / `lint:fix`: oxlint. `bun run fmt` / `fmt:fix`: oxfmt.
- `bunx tsc --noEmit`: one app, root tsconfig. Do not point tsc at `mobile/`.
- Feature layout: `node .agents/skills/feature-based-architecture/scripts/validate.mjs`.
- Firestore rules: `bun run test:firestore` (needs Java).
- Web UI changes: exercise the changed flow in the browser against the running Expo web server. Reuse it; do not start a second one.
- Do not commit or push unless asked.

## Secrets

`.env*` is git-ignored; `.env.example` lists the names. Never write secret values or `.env` contents into code, docs, or rules.

## Harness: Untangle feature delivery

**Goal:** Ship product changes on the live Expo surfaces (web, native, API, data) and verify contracts, not only compile.

**Invoke when:** the user asks to add, change, ship, implement, or port an Untangle feature, or to rerun, update, fix, patch, or improve a previous feature result. Use the `untangle-feature` skill. Answer a simple question directly.

**Changelog:**

| Date | Change | Target | Why |
| --- | --- | --- | --- |
| 2026-10-24 | Harness v2 first build | all | No agents or orchestrator existed; `jev-explain` stayed in place |
| 2026-10-24 | AGENTS.md is the single source of truth | docs | CLAUDE.md imports only this file; rules and harness follow the live Expo tree |

## Learned User Preferences

- Prioritize small, readable files: component files are markup plus wiring; types, consts, hooks, and helpers go in sibling files.
- Keep the feature-based-architecture skill generic, self-contained, and agent-agnostic so it works across models and stays free of project-specific names. Source of truth is GitHub effinrich/agent-skills (`skills/feature-based-architecture`); install with `npx skills add effinrich/agent-skills --skill feature-based-architecture -g`. Skill copies stay identical to that repo. Project agent files (AGENTS.md, CLAUDE.md, .cursor/rules, .windsurf/rules) are copied per project from templates/agent-workflow and stay project-specific.
- Use the TypeSafe skill (`.agents/skills/typesafe-ai`) for typed judgments (routing, ranking, extraction, verification) instead of ad-hoc LLM prompt-and-parse when that fits.

## Learned Workspace Facts

- `AGENTS.md` is the canonical agent instruction file; `CLAUDE.md` only imports it with `@AGENTS.md`.
- Voice/dictation uses `expo-audio` (not `expo-av`); recording helpers live in `utils/audio.ts`, `hooks/use-voice-recorder.ts`, and `src/shared/hooks/use-audio-recorder.ts`.
- The focus screen is `src/features/focus/focus/focus.tsx` on web and `screens/focus/focus.tsx` on native (routed by `app/focus.tsx`).
- A day of `mobile/` + Vite work lives on `feature-based-refactor` and was merged into the root by `09def6b` (Unify web and native into one Expo Router app, #5).
