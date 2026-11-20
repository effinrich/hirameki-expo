---
inclusion: always
---

# Testing and verification

Full text: `AGENTS.md`.

## Tests

- Runner is `bun:test`. `bun run test` skips `firestore-tests/`. Colocate tests beside the code: `screens/main-screen/utils.test.ts`, `server/gemini.test.ts`.
- Firestore rules: `bun run test:firestore` (emulators, needs Java). Required when `firestore.rules` changes.
- No Storybook. Do not invent a second runner. Component tests need a runner before they can exist; propose that as its own change.

## Verify every change

- `bun run lint`, `bunx tsc --noEmit`, `bun run test`. Prefer `node scripts/verify-gates.mjs` (writes `_workspace/gates.json`). Those three are pass only when that file says `pass`. Do not write the file by hand.
- Never loosen, disable, or suppress oxlint rules to reduce warnings or errors. Fix the code.
- Web UI changes: exercise the changed flow on Expo web (`bun run web`, commonly port 8081) and attach a screenshot to the PR. Reuse a running server. A green build is not done.
- Native-only UI cannot be visually verified here; say so in the PR **Verified** list.
