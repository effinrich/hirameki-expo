# Consolidate Firestore task serializers onto toTaskDoc

The web write path (`saveTaskToFirestore`) and the hand-copied test mirror (`webTaskDoc`) both stop maintaining their own MicroTask-to-Firestore shapes and start calling the canonical `toTaskDoc` from `services/db/doc-shapes.ts`. This kills the three-way drift that let the web path diverge from the rules whitelist `isValidMicroTask` — the class of bug behind the original "Missing or insufficient permissions" write failure. `toTaskDoc` itself is untouched, `firestore.rules` is untouched, and the change is two source edits plus one dead-import removal. The diff is the shortest form that achieves the consolidation.

Watch for: the web path now applies the stricter serialization (enum coercion, numeric clamping, `completedAt` omitted-not-null, dropped `createdAt` fallback) — this is the intended fix, and the one behavioral shift worth naming is the `completedAt: null` → omitted change under `merge: true` (confirmed, benign under the rules + `fromTaskDoc` contract).

**Verdict**: APPROVED

## High-level view

The consolidation replaces two divergent inline serializers with one call. Before, `saveTaskToFirestore` built a loose object (`completedAt: task.completedAt || null`, no enum coercion, no numeric clamp, a `createdAt` fallback) that was free to drift from what the rules accept; after, it writes exactly what `toTaskDoc` produces, the same shape the native path and the rules tests already exercise. That is the whole point: a single source of truth that cannot drift from `isValidMicroTask`.

The type-compatibility question — `tasks.ts` passes a `MicroTask` from `src/types`, while `toTaskDoc` declares `MicroTask` from `services/api` — resolves cleanly. The two interfaces are field-for-field identical (same optionality on `userId`, `priority`, `completedAt`; same enum unions), so structural typing accepts the call with no cast. `tsc --noEmit` returning exit 0 confirms it.

The one behavioral delta on the web path is `completedAt`: the old shape always wrote the key (`null` when absent), the canonical shape omits it unless the task is completed. Under `merge: true` an omitted key leaves any prior value untouched, and `fromTaskDoc` strips null/absent on read — so this matches the native path's long-standing contract rather than introducing a new one. The dropped `createdAt` fallback is likewise inert: every caller supplies `createdAt` already.

Test coverage preserves the "web-shaped task is accepted" case, including the completed-with-`completedAt` second write, now routed through the real serializer so the test can no longer pass while the production path is wrong. `firestore.rules` is confirmed unchanged, and `git status` shows exactly the two intended files.

<details>
<summary>Issues (0)</summary>

No blocking or non-blocking findings.

</details>

<details>
<summary>Details</summary>

### One serializer instead of three

The `const sanitizedTask = { ... }` literal in `saveTaskToFirestore` is gone, replaced by `setDoc(taskDocRef, toTaskDoc(task, userId), { merge: true })`. The `path` string, the `taskDocRef`, the `{ merge: true }` option, and `handleFirestoreError(error, OperationType.WRITE, path)` are all byte-for-byte unchanged (confirmed against the diff and the full file). `subscribeToUserTasks` and `deleteTaskFromFirestore` are untouched.

The behavioral consequence is that the web path now gets the stricter shape it was missing: `energyLevel`/`priority` coerced to valid enum members (old path: raw `|| "medium"` fallback only on falsy), `estimatedMinutes` clamped to 0..1440 (old path: no upper bound), `category` capped at 50 chars (old path: uncapped), and substeps narrowed to `{id,text,completed}` capped at 50 (old path: passed through whole). Each of these is a case the rules whitelist could reject — which is precisely the drift that produced the permission error. Routing through `toTaskDoc` closes the gap by construction.

### MicroTask type compatibility holds

`tasks.ts` imports `MicroTask` from `../types`; `toTaskDoc` is typed against `MicroTask` from `services/api`. Read side by side, the two interfaces match field for field: `id`, `userId?`, `title`, `firstPhysicalStep`, `estimatedMinutes`, `energyLevel: "low"|"medium"|"high"`, `category`, `priority?: "high"|"medium"|"low"`, `whyItMatters`, `substeps: {id,text,completed}[]`, `completed`, `completedAt?`, `createdAt`. `src/types` names the enums via `EnergyLevel`/`PriorityLevel` aliases; `api.ts` inlines the identical unions — same type either way. Structural typing makes the `src/types` value assignable with no cast, and `npx tsc --noEmit` reporting exit 0 (only the pre-existing unrelated `expo-av` error) is the confirmation that the import resolves and the type is accepted.

### completedAt: null → omitted under merge

This is the only field whose wire behavior changes on the web path. The old shape wrote `completedAt: task.completedAt || null`; `toTaskDoc` writes the key only when `task.completed && task.completedAt`, otherwise omits it. Under `merge: true`, omitting a key does not delete a previously stored value — so an incomplete task no longer stamps `null` over an existing timestamp, and `fromTaskDoc` strips null/absent `completedAt` on read regardless. The net is that the web path now behaves like the native path has all along. The dropped `createdAt: task.createdAt || new Date().toISOString()` fallback is inert for the same class of reason: the plan traced every `saveTaskToFirestore` caller (seed, toggle, substep, edit, add, untangle, reset) and each supplies a task that already carries `createdAt`, so the fallback never fired.

### Test now exercises the real serializer

The hand-copied `webTaskDoc` function (and its comment, and the now-dead `import type { DocumentData }`) are removed from `rules.test.ts`. The "web-shaped task (completedAt: null, merge) is accepted" test routes both `setDoc` calls through `toTaskDoc` — the first plain, the second with `completed: true, completedAt: "2026-09-29T13:00:00.000Z"` — so the completed-with-timestamp acceptance case the task required to preserve is intact, and both writes keep `{ merge: true }`. The value here is that the test can no longer pass against a stale mirror while production drifts; it now asserts against the same bytes production writes. The coder's note records 13/13 `rules.test.ts` tests passing against the emulator.

### Rules contract and scope untouched

`firestore.rules` is not in the diff and `git status` lists exactly `src/services/tasks.ts` and `firestore-tests/rules.test.ts`. `toTaskDoc`/`fromTaskDoc` in `doc-shapes.ts` are unmodified (read directly — the file matches the pre-change serializer). The one `sync.test.ts` failure in the verification note is the pre-declared flaky cache-hydration timeout, unrelated to serialization.

</details>

<details>
<summary>Files changed</summary>

- `src/services/tasks.ts` — `saveTaskToFirestore` writes `toTaskDoc(task, userId)` instead of an inline `sanitizedTask` literal; added the `toTaskDoc` import.
- `firestore-tests/rules.test.ts` — removed the hand-copied `webTaskDoc` mirror and dead `DocumentData` import; the web-shape acceptance test now calls the real `toTaskDoc`.

Full diff: `git -C .worktrees/consolidate-task-serializer diff main...consolidate-task-serializer`

</details>
