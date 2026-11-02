# Verification — Consolidate Firestore task serializers

Worktree: `d:\documents-from-c\GitHub\untangle-expo\.worktrees\consolidate-task-serializer`
Branch: `consolidate-task-serializer`

## Changes made (2 files, matches plan scope)

1. `src/services/tasks.ts` — `saveTaskToFirestore` now builds its document via
   `toTaskDoc(task, userId)` (imported from `../../services/db/doc-shapes`) instead of the
   inline `sanitizedTask` object. `setDoc(..., { merge: true })`, the `path` string, the
   `taskDocRef`, and `handleFirestoreError(error, OperationType.WRITE, path)` error handling
   are unchanged. `subscribeToUserTasks` and `deleteTaskFromFirestore` untouched.
2. `firestore-tests/rules.test.ts` — removed the hand-copied `webTaskDoc` function and its
   comment; the "web-shaped task (completedAt: null, merge) is accepted" test now calls the
   real `toTaskDoc` for both `setDoc` calls (first plain, second with
   `completed: true, completedAt: "2026-09-29T13:00:00.000Z"`), preserving the completed-task
   coverage. The now-unused `import type { DocumentData }` was removed.

No change to `firestore.rules`, `doc-shapes.ts` (`toTaskDoc`/`fromTaskDoc`), or any other file.
MicroTask types from `src/types` and `services/api` are structurally identical, so
`toTaskDoc(task, userId)` accepts a `src/types` MicroTask with no cast.

## Commands run

- `npm run lint` (oxlint) — exit 0. Only pre-existing warnings across the repo; none on the
  edited serializer/test lines and no errors.
- `npx tsc --noEmit` — one pre-existing unrelated error only
  (`hooks/use-voice-recorder.ts(3,23): error TS2307: Cannot find module 'expo-av'`). No errors
  in `src/services/tasks.ts` or `services/db/doc-shapes.ts`, confirming the import resolves and
  the type is accepted.
- `npm run test:firestore` — Firebase emulator (firestore+auth) + `bun test firestore-tests`.
  Result: **18 pass / 1 fail**, 31 expect() calls, 19 tests across 2 files.

## Test results

All `rules.test.ts` tests pass (13/13):

- tasks: web-shaped accepted, native create/update/delete accepted, ghost fields denied,
  unauthenticated/cross-tenant reads denied, cross-tenant writes & userId spoofing denied,
  path id mismatch & malformed ids denied, immutable createdAt enforced,
  oversized/bad-enum/too-many-substeps denied.
- parking lot: owner create/delete; ghost fields & cross-tenant writes denied.
- profiles: create-once accepted; merge without createdAt accepted; createdAt rewrite denied.

All `sync.test.ts` outbox/sync/guest-migration tests pass EXCEPT the one known pre-existing
flaky test:

- ✗ `firestore collection > hydrates from the device cache before Firestore answers`
  [5029.83ms] — 5s timeout in `sync.test.ts`, unrelated to serialization. This is the
  pre-declared acceptable flaky failure, not a regression.

## git status (worktree)

```
 M firestore-tests/rules.test.ts
 M src/services/tasks.ts
```

Exactly the two expected files; `firestore.rules` and `doc-shapes.ts` untouched.
