# Harness

Project rules live in `AGENTS.md`. This file is the loop, the gate, the surfaces, and the contracts.

Installed from [`@forgekit.cloud/agent-harness`](https://github.com/effinrich/agent-harness). Update the shared parts there. Only the Surfaces, Contracts and This repo sections are local.

## Loop

`harness-architect` → `harness-implementer` → `harness-qa`

Agent definitions: `.claude/agents/`. A one-file question skips the loop.

1. Architect writes `_workspace/01_architect_scope.md` (surfaces, files, acceptance). No product edits.
2. Implementer changes only those files and writes `_workspace/02_implementer_notes.md`.
3. QA compares producers and consumers, then runs the gate. Report: `_workspace/03_qa_report.md`.
4. A failed gate goes back to the implementer once, then QA again. Stop after that and report the fail.

## Gates

`bun run verify:gates` (same as `node scripts/verify-gates.mjs`)

Runs every command in `harness.config.json` `gates` and writes `_workspace/gates.json`. The gates pass only when that file says `pass`. Do not write the file by hand; a hook blocks it, and CI (`.github/workflows/gates.yml`) re-runs the gates and is the real verdict.

CI: `.github/workflows/gate-loosening.yml` fails a PR that weakens lint (oxlint, ESLint), tsconfig, test or coverage settings, unless the PR carries the `gate-change-approved` label.

## Surfaces

- web: React DOM in `src/`, mounted by `components/web-app.tsx`. Features in `src/features/<feature>/<component>/`.
- native: `screens/<screen>/`, routed by `app/*.tsx`. Shared native code in `components/`, `hooks/`, `services/`, `theme/`, `utils/`.
- api: `app/api/*+api.ts`, Gemini client in `server/gemini.ts`.
- data: Firebase. Web `src/services/`; native `services/firebase.ts` and `services/db/`; rules in `firestore.rules`.

Web and native are parallel implementations. Touch native only when the behavior is shared or native was asked for. The scope must say what web and native share and what may differ.

## Contracts

| Contract       | Producer                          | Consumer                                              |
| -------------- | --------------------------------- | ----------------------------------------------------- |
| Untangle API   | `app/api/untangle+api.ts`         | `src/services/api.ts`, `services/api.ts`              |
| Transcribe API | `app/api/transcribe-audio+api.ts` | web and native audio hooks                            |
| Breakdown API  | `app/api/breakdown-task+api.ts`   | the client that calls it                              |
| Unstick API    | `app/api/unstick-me+api.ts`       | web unstick modal, `screens/unstick/`                 |
| Tasks          | Firestore / TanStack DB writers   | web `use-tasks`, native `use-app-data` / live queries |
| Routes         | `app/*.tsx`                       | `href`, router pushes, native modal links             |

## This repo

- New or moved React files follow `.agents/skills/feature-based-architecture/SKILL.md`.
- Web UI changes: exercise the changed flow on the running Expo web server (`bun run web`). Reuse it; do not start a second one.
- Firestore rules: `bun run test:firestore` (needs Java). There is no other test runner.
- `typesafe-ai` and `jev-explain` do not decide whether a change is done.

## Out

- A second loop. This file is the loop; `verify-gates.mjs` is the gate.
- Review writeups outside `_workspace/`. Evidence is the scope, the notes, the QA report, and `gates.json`.
