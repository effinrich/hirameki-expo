---
inclusion: always
---

# Testing and verification

## Tests and stories

- The repo runs its tests through Storybook's interaction tests: each story's `play` function is the test. So everything from primitive components up to full screens needs a story, and every story exercises its behavior with an interaction test.
- A story sits beside its component in the same folder, named after it: `focus/focus.stories.tsx`.
- Keep pages and screens as thin wrappers around an imported "dumb" UI component. The wrapper holds only the business logic, props, and data fetching; the dumb component takes that data as props and renders it. This lets a story render the dumb component with fixture props and test it in isolation.
- Firestore rules tests are the exception, run on their own: `bun run test:firestore`.

## Verify every change

- `bun run lint`: 0 errors (existing warnings may stay).
- `bunx tsc --noEmit`: root tsconfig (one Expo app). Do not point tsc at `mobile/`.
- Feature layout: `node .agents/skills/feature-based-architecture/scripts/validate.mjs`.
- Web UI changes: exercise the changed flow in the browser against the Expo web server (`bun run web`, commonly port 8081). Reuse a running server; do not start a second one.
