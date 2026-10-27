---
trigger: always_on
description: Where tests and stories go, and how to verify changes in this repo.
---

# Testing and verification

## Tests and stories

- When they exist, tests and stories sit beside the component in its folder: `focus/focus.test.tsx`, `focus/focus.stories.tsx`.
- The repo has no test runner and no test script. Do not invent one or add test files unless asked. Firestore rules tests are the exception: `bun run test:firestore`.

## Verify every change

- `bun run lint`: 0 errors (existing warnings may stay).
- `bunx tsc --noEmit`: root tsconfig (one Expo app). Do not point tsc at `mobile/`.
- Feature layout: `node .agents/skills/feature-based-architecture/scripts/validate.mjs`.
- Web UI changes: exercise the changed flow in the browser against the Expo web server (`bun run web`, commonly port 8081). Reuse a running server; do not start a second one.
