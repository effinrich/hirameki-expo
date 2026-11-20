---
name: Agent task
about: Scoped agent work. Fill every section; then add agent-ready.
title: ""
---

Do **not** add the `agent-ready` label until Context, What to build, Done when, and Out of scope are filled in. The template does not apply that label.

## Context

<!-- Why this exists. Link product docs, screens, or prior PRs. -->

## What to build

<!-- Concrete change. Files or surfaces if known (web `src/features/…`, native `screens/…`, API `app/api/…`, Worker `worker/…`). -->

## Done when

<!-- This list is completion. The agent must not add work beyond it. -->

- [ ] Add the issue-specific completion criteria for this task
- [ ] `bun run lint`, `bunx tsc --noEmit`, and `bun run test` pass
- [ ] UI change: rendered on Expo web (`bun run web`) with a screenshot on the PR — or this is native-only / non-UI and the PR says so

## Out of scope

<!-- Anything the agent must not touch. Example: Firestore rules, OAuth clients, app.json bundle IDs, EAS settings, unrelated refactors. -->
