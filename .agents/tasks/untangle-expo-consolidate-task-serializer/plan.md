# Implementation Plan — Consolidate Firestore task serializers

Goal: collapse the three drifting MicroTask-to-Firestore-document shapes onto the single canonical serializer `toTaskDoc` in `services/db/doc-shapes.ts`. The "web" path (`saveTaskToFirestore`) and the hand-copied test mirror (`webTaskDoc`) both start reusing `toTaskDoc`, so they can no longer drift from the rules whitelist `isValidMicroTask`.

All paths are absolute under the worktree:
`d:\documents-from-c\GitHub\untangle-expo\.worktrees\consolidate-task-serializer`

## Decision record (made during exploration, grounded in the code)

- **Canonical serializer = `toTaskDoc`** (given by the task; confirmed correct and already tested by `firestore-tests/rules.test.ts`). The web path and the test mirror reuse it; `toTaskDoc` itself is NOT modified. Rationale: it is the stricter, rules-aligned shape (omits `completedAt` when not completed, caps `category` at 50, clamps `estimatedMinutes` to 0..1440, coerces `energyLevel`/`priority` enums, narrows substeps to `{id,text,completed}` capped at 50).

- **MicroTask type compatibility CONFIRMED.** `src/services/tasks.ts` imports `MicroTask` from `../types` (`src/types/index.ts`); `toTaskDoc` declares `MicroTask` from `services/api.ts`. The two interfaces are structurally identical field-for-field:
  - `src/types/index.ts`: uses aliases `EnergyLevel = "low"|"medium"|"high"` and `PriorityLevel = "high"|"medium"|"low"`.
  - `services/api.ts`: inlines the same unions.
  - All other fields (`id`, `userId?`, `title`, `firstPhysicalStep`, `estimatedMinutes`, `category`, `whyItMatters`, `substeps:{id,text,completed}[]`, `completed`, `completedAt?`, `createdAt`) match exactly.
  Structural typing makes a `src/types` MicroTask assignable to `toTaskDoc(task: MicroTask /* api */, userId)` with no cast or error. So we just import `toTaskDoc` and call it — no type adapter needed.

- **Relative import path CONFIRMED by resolution.** From `src/services/tasks.ts` the path to `services/db/doc-shapes.ts` is `../../services/db/doc-shapes` (verified: `src/services/` → up two → repo root → `services/db/doc-shapes.ts`).

- **`createdAt` fallback drop is behavior-preserving (accepted).** The old inline web shape wrote `createdAt: task.createdAt || new Date().toISOString()`; `toTaskDoc` writes `task.createdAt` with no fallback. Every caller of `saveTaskToFirestore` (`src/shared/hooks/use-tasks.ts`: seed, toggle, substep, edit, add, untangle, reset) supplies a task whose `createdAt` is already set — `INITIAL_SEED_TASKS`, `createTask` (sets `createdAt`), localStorage-restored tasks, and `api.ts`-built untangled tasks all carry it. The fallback never fired in practice, so dropping it changes no observed behavior and aligns the web path with the native path. This is the intended consolidation, not a new deviation.

- **No change to `toTaskDoc` is needed** to serve both callers; both the native and web callers pass a full MicroTask + userId. `fromTaskDoc` (strips null/absent `completedAt`) is untouched.

- **Scope: 2 source edits, no new deps, no `firestore.rules` change.** This is a tightly-coupled single unit of work; it does not decompose into separable features, so this single plan file is the deliverable and the existing implement/review loop will carry it out.

## Items

- [ ] 1. Rewrite `saveTaskToFirestore` in `src/services/tasks.ts` to build its document via `toTaskDoc(task, userId)` instead of the inline `sanitizedTask` object.
      Add the import `import { toTaskDoc } from "../../services/db/doc-shapes"` alongside the existing imports. Inside `saveTaskToFirestore`, delete the whole `const sanitizedTask = { ... }` literal and change the write to `await setDoc(taskDocRef, toTaskDoc(task, userId), { merge: true })`. Leave everything else unchanged: the `path` string, `const taskDocRef = doc(db, "users", userId, "tasks", task.id)`, the `{ merge: true }` option, and the `catch`/`handleFirestoreError(error, OperationType.WRITE, path)` error handling. Do not touch `subscribeToUserTasks` or `deleteTaskFromFirestore`.
      Files: `d:\documents-from-c\GitHub\untangle-expo\.worktrees\consolidate-task-serializer\src\services\tasks.ts`
      Verify: `bunx tsc --noEmit` (run in the worktree root) reports no new errors — this proves the `src/types` MicroTask is accepted by `toTaskDoc` and the relative import resolves.

- [ ] 2. Remove the hand-copied `webTaskDoc` in `firestore-tests/rules.test.ts` and point its callers at the real `toTaskDoc`.
      Delete the entire `function webTaskDoc(task, userId) { ... }` block and its preceding comment. `toTaskDoc` is already imported in this file (`import { toParkingDoc, toTaskDoc } from "../services/db/doc-shapes"`), so no import change is needed. In the test `"web-shaped task (completedAt: null, merge) is accepted"`, replace both `webTaskDoc(...)` calls with `toTaskDoc(...)`: the first `setDoc` uses `toTaskDoc(task, alice.uid)`, the second uses `toTaskDoc({ ...task, completed: true, completedAt: "2026-09-29T13:00:00.000Z" }, alice.uid)`. Preserve the test's intent (a completed task with `completedAt` is accepted under `merge: true`); keep the `{ merge: true }` option on both `setDoc` calls and keep the test name/body otherwise intact. Confirm no other `webTaskDoc` references remain in the file after the edit.
      Files: `d:\documents-from-c\GitHub\untangle-expo\.worktrees\consolidate-task-serializer\firestore-tests\rules.test.ts`
      Verify: `npm run test:firestore` (worktree root) — the Firestore emulator boots and `bun test firestore-tests` passes all tests, including the updated "web-shaped task ... is accepted" test and the existing native/limits/ghost/cross-tenant tests. All documents still satisfy `isValidMicroTask` in `firestore.rules`.

- [ ] 3. Run the repo's lint/format gates and confirm no `firestore.rules` change.
      Run `bun run lint` and `bun run fmt` (and `bun run fmt:fix` only if formatting differs) in the worktree root per AGENTS.md. Confirm `git status` shows only `src/services/tasks.ts` and `firestore-tests/rules.test.ts` as modified — `firestore.rules`, `services/db/doc-shapes.ts`, `fromTaskDoc`, and the TanStack outbox/migration paths are untouched.
      Files: none created; verification only.
      Verify: `bun run lint` exits 0 with no new findings; `git status --short` lists exactly the two edited files (no `firestore.rules`, no `doc-shapes.ts`).

## Notes / assumptions

- `completedAt` on un-complete: `toggleTaskCompleted` sets `completedAt: undefined` when a task is un-completed; `toTaskDoc` then omits the field. With `merge: true` a previously stored `completedAt` is not deleted by omission, but the rules accept its absence and `fromTaskDoc` strips null/absent values on read — matching the native path's long-standing contract. This is the intended behavior and needs no extra handling.
- tsconfig excludes `firestore-tests`, so `bunx tsc --noEmit` does not typecheck the test file; item 2's correctness is covered by the emulator test run in `npm run test:firestore`.
