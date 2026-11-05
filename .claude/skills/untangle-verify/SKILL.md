---
name: untangle-verify
description: >
  Runs Untangle verification: contract comparison, oxlint, tsc, feature
  layout validate, and the changed web flow in the browser. Use after
  an implementation or fix pass, or when the user asks to verify, QA,
  or check a feature. Do not use for implementing the feature, for
  Firestore emulator work unless rules changed, or as a substitute
  for reading a single failing log line.
---

# Untangle verify

A file that exists is not a working contract. Compare both sides, then
run the commands. Skip a command only when its surface did not change,
and write that skip in the report.

## Contract pass

Read [references/contracts.md](references/contracts.md) and open every
pair the diff touched. Check:

1. Response shape vs the type the client actually reads.
2. Field names (camelCase throughout this app).
3. Who unwraps arrays. `data.tasks` vs `data` as the list is a common miss.
4. Route files vs `href` / native modal links.
5. Guest vs signed-in writes, if data changed.

Do not treat `fetchJson<T>()` or `as` casts as proof the wire shape is T.

## Commands

Run from the repo root. Existing oxlint warnings may stay; errors may not.

```bash
bun run verify:gates
```

That script runs lint, `tsc --noEmit`, and the feature-layout check, then writes `_workspace/gates.json`. Quote that file. Do not write it yourself. A missing file, or a verdict other than `pass`, is a fail for these three checks. Re-run the script to confirm a file you did not just produce.

- There is no separate mobile tsconfig. Do not point tsc at `mobile/`.
- If `firestore.rules` or `firestore-tests/` changed, also run
  `bun run test:firestore` (needs Java and network for the emulator).
- Format only the files this change touched if lint reports format noise:
  `bun run fmt`.

## Web UI

When the change affects what a user sees or clicks on web:

1. List the running terminals. Reuse a server on the Expo web port.
   Do not start a second `bun run web`.
2. If none is running, start one and wait until it is reachable.
3. Exercise the changed flow the way a user would: click, type, submit,
   navigate. A screenshot is not enough.
4. Open every other view that reads the same state (task list, focus,
   unstick, stats) if the write path changed.
5. Check empty and error paths the change can hit.

If no browser tool is available, say so and record curl or compile
evidence instead.

## Native

This harness does not drive a simulator. For native-only changes, report
what you could not tap, and still run lint, tsc, and contract reads.

## Report

Write `_workspace/03_qa_report.md` using the QA agent's template. A
skipped check is not a pass.
