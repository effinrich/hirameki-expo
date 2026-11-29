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

`bun run verify:gates`

That runs lint, `tsc --noEmit`, and the feature-layout check, and writes `_workspace/gates.json`. Those three are pass only when that file says `pass`. Do not write the file by hand.

PRs also run `bun run check:gate-loosening` (job `gate-loosening`). Do not weaken gates to get green. Only Rich applies `gate-change-approved`.

Web UI changes: exercise the changed flow on the running Expo web server. Reuse it.

## Out

- Feature, surfaces, and verify skills. The loop is this file. The gate is `verify:gates`.
- `typesafe-ai` and `jev-explain`. They do not decide whether a change is done.
- `.agents/tasks/` review writeups. Evidence is the scope, the notes, the QA report, and `gates.json`.
- A second test runner. This repo has none. Firestore rules stay `bun run test:firestore`.
