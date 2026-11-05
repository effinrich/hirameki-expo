---
name: untangle-feature
description: >
  Orchestrates Untangle feature work across web, native, API, and data.
  Use when the user asks to add, change, ship, implement, or port a
  product feature (brain dump, tasks, focus, unstick, stats, energy
  matching, parking lot, auth/sync), or to rerun, re-run, update, fix,
  patch, complement, redo just one surface, continue from a previous
  result, or improve that result. Use also for "only the web side again"
  and "based on the last QA report". Do not use for a single-file
  explanation, for /jev-explain, for installing TypeSafe, for harness
  retrospectives (use harness:evolve), or for questions that need no
  code change.
---

# Untangle feature orchestrator

Coordinates a small team so a change lands on the live Expo surfaces and
gets checked at the contracts, not only at the compiler.

## Execution mode: mixed

Workflow is not used unless the user asks for it. Default size is three
named agents. Widen only if the user asks for a thorough or full-surface
pass.

| Step | Mode | Why |
| --- | --- | --- |
| 0. Resume | Leader | Decide first run vs partial rerun vs fresh run |
| 1. Scope | Subagent | One architect pass; no standing context needed |
| 2. Implement | Persistent agent | QA will bounce specific files; keep the same implementer |
| 3. Verify | Subagent | Independent contract + command pass |
| 4. Fix loop | Persistent + subagent | At most two QA bounces |

## Agents

| Session name | `subagent_type` | Skills | Artifact |
| --- | --- | --- | --- |
| architect | `untangle-architect` | `untangle-surfaces` | `_workspace/01_architect_scope.md` |
| implementer | `untangle-implementer` | `untangle-surfaces`, feature-based-architecture, typesafe-ai when AI judgments change | product files + `_workspace/02_implementer_notes.md` |
| qa | `untangle-qa` | `untangle-verify` | `_workspace/03_qa_report.md` |

`jev-explain` is unrelated. Leave it alone.

## Data passing

- Scope and reports travel as files under `_workspace/`.
- Name files `{phase}_{agent}_{artifact}.{ext}`.
- The implementer stays named `implementer` so the leader can send a
  fix list without a new agent.
- Final user-facing summary stays in chat. Do not invent a product path
  for the report.

## Step 0 — Resume

1. If `_workspace/` is missing, this is a first run.
2. If `_workspace/` exists and the user wants only part of the work
   redone, rerun that step. Point the agent at the existing artifacts.
3. If `_workspace/` exists and the user gave a new feature, rename the
   folder to `_workspace_{timestamp}/` and start clean.
4. Create `_workspace/00_input/request.md` with the user request and any
   constraints they named.

## Step 1 — Scope

**Execution mode:** subagent delegation

1. Read `.claude/skills/untangle-surfaces/SKILL.md` yourself so you can
   catch a scope that invents `mobile/` or Vite.
2. Call Agent once:

   - `name`: omitted (one-shot)
   - `subagent_type`: `untangle-architect`
   - prompt: the request, the path to `00_input/request.md`, and an
     instruction to return the scope markdown in the final message

3. Write the returned markdown to `_workspace/01_architect_scope.md`.
4. If Open questions block implementation, ask the user. Do not guess
   a surface the architect marked unknown.

## Step 2 — Implement

**Execution mode:** persistent agent

1. Start Agent with `name: "implementer"`, `subagent_type:
   "untangle-implementer"`.
2. Prompt must include the scope path, the request, and "write
   `_workspace/02_implementer_notes.md` when done".
3. Tell the implementer to report the tools it actually has.
4. Freeze the notes file after the implementer reports done:
   hash `_workspace/02_implementer_notes.md` into
   `_workspace/freeze_implement.sha`. Later edits go to
   `02_implementer_notes_v2.md`.

## Step 3 — Verify

**Execution mode:** subagent delegation

1. After each finished surface on a multi-surface change, and once at
   the end, call `untangle-qa` (one-shot).
2. Prompt includes scope path, notes path, and
   `.claude/skills/untangle-verify/SKILL.md`.
3. QA runs `bun run verify:gates` and quotes `_workspace/gates.json`.
   A report that does not quote that file is not a pass. The
   implementer does not write the file. Do not treat "I linted in my
   head" as a report.

## Step 4 — Fix loop

**Execution mode:** persistent implementer, then QA again

1. If verdict is `fail` or `partial` with a fix list, SendMessage to
   `implementer` with the report path and "change only the fix list".
2. Re-run QA as a new one-shot.
3. Stop after two bounces. Report remaining failures to the user.

## Errors

| Case | Action |
| --- | --- |
| Architect or QA fails once | Retry that step once |
| Second failure | Continue without that artifact; say so in the user summary |
| Rate limit, auth expiry, permission denial | Do not retry. Read partial files, write the gap to `_workspace/`, tell the user. Include reset time if it is a rate limit |
| Implementer silent | SendMessage once. If still silent, start `implementer-b` with the same type and the existing paths |
| More than half the steps failed | Stop and ask the user |
| Conflicting evidence | Keep both, with sources |
| Leader filling a gap | Write only facts you opened yourself. Do not invent why an agent skipped a file |

## What you tell the user

- Surfaces touched
- Verdict and remaining fix list
- Commands that did not run, and why
- Doc drift you hit if it changed the plan

## Test scenarios

### Happy path

1. User: "Add a low-energy filter chip on the web task list and the
   native filter sheet."
2. Step 0 creates `_workspace/00_input/request.md`.
3. Architect marks web + native, not API or data. Leader writes the
   scope file.
4. Named implementer edits `src/features/tasks/task-list/` and
   `screens/main-screen/` only, then writes notes.
5. QA compares no API pair, runs lint, tsc, validate, and clicks the
   chip on web. Verdict pass.
6. User sees a summary with both surfaces and a pass.

### Error path

1. Implementer finishes web and skips native without saying so.
2. QA marks native contracts skipped, not passed, because the scope
   required native.
3. Leader SendMessages implementer with that gap.
4. If the second pass still skips native, the user summary says native
   was not shipped.

### Invocation examples

Natural requests that must load this skill, and near-misses that must
not, live in [references/invocation-tests.md](references/invocation-tests.md).
