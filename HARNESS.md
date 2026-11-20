# Harness

Constraints live in `AGENTS.md`. This file is only the loop, the gate, and what is out.

## Loop

`untangle-architect` → `untangle-implementer` → `untangle-qa`

Agent definitions: `.claude/agents/`. A one-file question skips the loop.

1. Architect writes `_workspace/01_architect_scope.md` (surfaces, files, acceptance). No product edits.
2. Implementer changes only those files and writes `_workspace/02_implementer_notes.md`.
3. QA compares producers and consumers, then runs the gate. Report: `_workspace/03_qa_report.md`.
4. A failed gate goes back to the implementer once, then QA again. Stop after that and report the fail.

New or moved React files follow `.agents/skills/feature-based-architecture/SKILL.md`.

## Gates

`node scripts/verify-gates.mjs`

There is no `bun run verify:gates` script in `package.json`. The script above runs `bun run lint`, `bunx tsc --noEmit`, and the feature-layout check, and writes `_workspace/gates.json`. Those three are pass only when that file says `pass`. Do not write the file by hand.

Web UI changes: exercise the changed flow on the running Expo web server. Reuse it. A green gate is not done for UI work (see `AGENTS.md` > Definition of done).

## Out

- Feature, surfaces, and verify skills. The loop is this file. The gate is `node scripts/verify-gates.mjs`.
- `typesafe-ai` and `jev-explain`. They do not decide whether a change is done.
- `.agents/tasks/` review writeups. Evidence is the scope, the notes, the QA report, and `gates.json`.
- A second test runner. Unit tests are `bun run test` (`bun:test`, colocated `*.test.ts`). Firestore rules stay `bun run test:firestore`.
