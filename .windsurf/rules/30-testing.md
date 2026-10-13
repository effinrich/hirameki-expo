---
trigger: always_on
description: Where tests and stories go, how to run them, and how to verify changes in this repo.
---

# Testing and verification

## Stance

- Tests are the default, not an optional extra. Spec first, then red, green, refactor: write the failing test that states the behaviour, make it pass, then clean up.
- Every change carries the test coverage its layer allows. A change that ships without tests says why in the change description.
- Never skip tests because a layer has no runner yet. Say the layer is untested and propose the smallest setup that unblocks it.

## Where tests live

- Beside the code they cover, in its folder: `screens/main-screen/utils.test.ts`, `server/gemini.test.ts`, `src/services/auth.test.ts`, `worker/router.test.ts`. A component test goes beside the component (`focus/focus.test.tsx`).
- No Storybook is configured. If one is added, stories go beside the component too (`focus/focus.stories.tsx`).
- Firestore rules and sync: `firestore-tests/rules.test.ts`, `firestore-tests/sync.test.ts`, with `firestore-tests/emulator.ts` wiring the emulators.

## Running them

- `bun test` is the runner. There is no vitest, jest, or testing-library dependency. `bun run test` skips `firestore-tests/`, which needs the emulators.
- `bun run test:firestore` boots the Firestore and Auth emulators (`firebase-tools@13`, project `demo-untangle`) and runs `firestore-tests/`. Any change to `firestore.rules` must pass this.
- No runner is configured for component tests yet. Adding one is a real change: propose it, do not assume it.

## Verify every change

- `bun run lint`: fix errors and warnings introduced by your changes; unrelated existing warnings in touched files may remain (see the hard rule below).
- `bunx tsc --noEmit`: the root tsconfig.
- `bun run fmt:fix`, then `bunx oxfmt --check`: clean.
- Feature layout: `node .agents/skills/feature-based-architecture/scripts/validate.mjs`.
- Web UI changes: exercise the changed flow in the browser with `bun run web`. Native UI changes: run it in a simulator with `bun run start`. Reuse a running server; do not start a second one.

## Hard rule: no type or lint errors, clean formatting

Applies to every agent on every change, no exceptions.

- Run the configured type, lint, and format checks. Fix errors and warnings introduced by your changes; oxlint warnings are advisory, so unrelated existing findings in touched files may remain—report them rather than expanding scope.
- Do not add suppressions or downgrade rules to evade configured errors; any intentional exception must be narrowly scoped and justified.
- Findings in files you did not touch: list them in your summary instead of passing over them.
