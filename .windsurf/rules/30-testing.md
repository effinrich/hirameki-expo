---
trigger: always_on
description: Where tests live, how to run them, and how to verify changes in this repo.
---

# Testing and verification

Full text: `AGENTS.md`.

## Stance

- Tests are the default. Spec first, then red, green, refactor when the layer has a runner.
- Every change carries the coverage its layer allows. A change that ships without tests says why in the PR.

## Where tests live

- Beside the code they cover: `screens/main-screen/utils.test.ts`, `server/gemini.test.ts`, `src/services/auth.test.ts`, `worker/router.test.ts`.
- No Storybook is configured. Do not invent a second runner.
- Firestore rules and sync: `firestore-tests/` with `bun run test:firestore`.

## Running them

- `bun run test` is `bun test` without `firestore-tests/`.
- `bun run test:firestore` boots the Firestore and Auth emulators (needs Java).

## Verify every change

- `bun run lint`, `bunx tsc --noEmit`, `bun run test`. Prefer `node scripts/verify-gates.mjs` (writes `_workspace/gates.json`).
- Never loosen, disable, or suppress oxlint rules to reduce warnings or errors. Fix the code.
- `bun run fmt:fix`, then `bun run fmt`.
- Web UI: exercise the flow with `bun run web` and attach a screenshot. A green build is not done. Native-only UI cannot be visually verified here; say so in **Verified**.
