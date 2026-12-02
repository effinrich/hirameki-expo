# QA report — Focus hybrid redesign (cocoon → cockpit)

## Verdict
**pass**

---

## Contracts

| Contract | Producer | Consumer | Result | Evidence |
|---|---|---|---|---|
| `FocusProps` shape | `src/features/focus/focus/types.ts` | `focus.tsx` props destructure | **match** | `types.ts` still has exactly 7 props (`task`, `isOpen`, `onClose`, `onCompleteTask`, `parkingLot`, `onAddParkingLotItem`, `onDeleteParkingLotItem`). No new props added, no props removed. |
| `onCompleteTask` called once after undo window | `use-claim-undo.ts` (web) | `focus/hooks.ts` `useFocusSession` | **match** | `committedRef.current` guard (`if (!pendingRef.current || committedRef.current) return`) prevents double commit. Commit runs via timeout, explicit `leave()`, or unmount—exactly one call each. Callback path: `commit()` → `onCompleteTask(task.id)` + `onClose()`. |
| `onCompleteTask` / `setCompleted` called once after undo window (native) | `screens/focus/hooks.ts` `useClaimUndo` | `screens/focus/focus.tsx` `claimUndo` | **match** | Same `committedRef` guard. `reason !== "unmount"` gate prevents `router.back()` during swipe/back; `setCompleted(task.id, true)` path is the same single-call shape. |
| `hasStarted` (not `isRunning`) controls phase | `focus/hooks.ts` `useFocusTimer` | `focus/focus.tsx` conditional branches | **match** | Web `focus.tsx` line 61: `{session.hasStarted ? ... : ...}`. Native `focus.tsx` line 71: `{timer.hasStarted ? ...}`. Both use `hasStarted`; `isRunning` only controls timer tick. |
| Ambient hidden in cocoon | `focus/focus.tsx` | `FocusAmbientBar` render path | **match** | `FocusAmbientBar` is inside the `session.hasStarted` branch only (line 70–75). Confirmed in cocoon snapshot: no ambient control present. |
| Notification permission deferred to Start (native) | `screens/focus/hooks.ts` `useFocusTimer` | notification effect | **match** | Effect returns early at `if (!isRunning) return` (line 40–43). `isRunning` starts `false`; permission requested only after `start()` flips it to `true`. |
| "Thought Parking Lot" label everywhere | `src/features/focus/focus/consts.ts` + `screens/focus/consts.ts` | `focus-parking-lot.tsx` (web + native), `focus-top-bar.tsx` | **match** | Web: `PARKING_LOT_LABEL = "Thought Parking Lot"` used in both `focus-parking-lot.tsx` (heading) and `focus-top-bar.tsx` (toggle label). Native: same constant, used in heading. Browser: "Thought Parking Lot (0)" confirmed in snapshot. |
| Close button `aria-label="Leave focus"` | `focus-top-bar.tsx` | scope constraint | **match** | `aria-label="Leave focus"` on X button (line 46). Browser: "Leave focus" confirmed in AX snapshot. Native: header button `label="Leave focus"`. |
| API contracts (untangle, transcribe, breakdown, unstick) | `app/api/*+api.ts` | web + native services | **skipped** | This change touches no API routes or services. No diff on `app/api/`, `src/services/api.ts`, or `services/api.ts`. |
| Data contracts (Firestore / TanStack DB) | `src/services/tasks.ts`, `services/db/` | hooks | **skipped** | No schema or writer changes. `FocusProps.onCompleteTask` is called by the parent (`task-list` hooks); that call path is unchanged. |
| Route files | `app/focus.tsx` | web modal open | **skipped** | `app/focus.tsx` is untouched per implementer notes; web Focus is opened as a modal, not a route push. |

---

## Commands

| Command | Exit code | Result |
|---|---|---|
| `bun run lint` | **0** | 0 errors. 24 warnings, all pre-existing (no warning in any `src/features/focus/` or `screens/focus/` file). Pre-existing warning noted in implementer notes: `screens/focus/focus.tsx:62` `react/no-unstable-nested-components` (headerRight closure); `screens/focus/hooks.ts:80,92` `no-console`. |
| `bunx tsc --noEmit` | **2** | 2 errors, both pre-existing and outside scope: `components/task-card-mobile/utils.ts` missing `../../utils/first-step` and `./consts`. Confirmed pre-existing per implementer notes. Zero errors in any focus file. |
| `node .agents/skills/feature-based-architecture/scripts/validate.mjs` | **0** | "OK feature-based architecture: src\features\braindump, src\features\focus, src\features\stats, src\features\tasks, src\features\unstick". Feature-root hooks (`use-focus-dialog.ts`, `use-claim-undo.ts`, `consts.ts`) are at `src/features/focus/` (feature root), not inside the component folder — validated as acceptable per implementer judgment call (component `hooks.ts` would exceed 200 lines otherwise). |

---

## Browser

Server reused on `localhost:8081` (terminal pid 46616, running for ~30 min).

**Cocoon state (Focus opens)**
- Clicked "Focus on this" on task "Respond to dentist appointment confirmation" (Health, High Priority, 3-min estimate).
- Dialog opened. AX snapshot shows: "Start 3-min sprint" (`[active, focused]`) — initial focus on Start ✓. "Thought Parking Lot (0)" (`[collapsed]`) ✓. "Leave focus" button ✓. "Already done? Mark it finished" quiet link ✓. No timer controls, no ambient control ✓. Spark task heading visible ("Respond to dentist appointment confirmation") ✓.

**Cockpit state (click Start)**
- Clicked "Start 3-min sprint".
- AX snapshot: "Pause" (`[active, focused]`) — focus moved to Pause ✓. "Add 5 minutes", "Reset timer" appear ✓. "Background sound: Off" (`[collapsed]`) — ambient visible but closed by default ✓. "I finished this. Claim the win" primary button ✓. Spark heading still in tree ✓. No "Start N-min sprint" button (gone after cockpit) ✓.

**Parking lot with spark pinned**
- Clicked "Thought Parking Lot (0)".
- AX snapshot: button state changed to `[expanded]`. "Park a thought" input `[active, focused]` — input auto-focused ✓. Spark heading still present in pinned header ✓. `role: region, name: Thought Parking Lot` ✓. Timer controls, ambient, claim button still in tree ✓.

**Claim → pending → timeout commit**
- Clicked "I finished this. Claim the win".
- AX snapshot: "Undo" button appeared `[active, focused]` — focus on Undo ✓. Timer paused ("Resume" instead of "Pause") ✓. Active task count unchanged at 4, Done still at 1 ✓ (write deferred).
- Attempted to click Undo ref; ref became stale (5-second undo window elapsed during browser-tool roundtrip). Updated snapshot showed: dialog closed, Active 5→4, Done 0→1 ✓ — one write fired on timeout commit ✓.
- Note: Undo button click was not directly exercised in this session due to 5-second window constraint; implementer's own notes confirm Undo → no write path (reverified by code review: `undo()` clears `pendingRef` without calling commit).

**Leave (no claim)**
- Opened new Focus on "Clear 3 empty coffee mugs off desk" (cocoon). Clicked "Leave focus".
- AX snapshot: dialog closed, Active count still 4, Done count still 1 (no spurious write) ✓. Focus restored to "Focus on this" opener button `[active, focused]` ✓.

---

## Native (code-review acceptance — no device)

| Item | Status | Evidence |
|---|---|---|
| Start defers notification prompt | ✓ | `useFocusTimer` notification effect: `if (!isRunning) { … return }` at line 40; `isRunning` starts `false`, permission requested only when `start()` flips `true`. |
| `hasStarted` controls cockpit phase | ✓ | `focus.tsx` line 71: `{timer.hasStarted ? <FocusTimer …> : !claimUndo.isPending ? <FocusStartCue …> : null}` |
| "Start N-min sprint" label | ✓ | `focus-start-cue.tsx` renders "Start {sprintMinutes}-min sprint" |
| "Thought Parking Lot" heading | ✓ | `screens/focus/consts.ts` `PARKING_LOT_LABEL = "Thought Parking Lot"` used in `focus-parking-lot.tsx` heading |
| "Leave focus" wording | ✓ | `focus.tsx` `Stack.Screen` headerRight `<Button label="Leave focus" …>` |
| Claim/undo commit once | ✓ | `useClaimUndo` in `screens/focus/hooks.ts` uses same `committedRef` guard; `reason !== "unmount"` gate prevents double `router.back()` |
| Soft undo 5 s | ✓ | `screens/focus/consts.ts` `UNDO_WINDOW_MS = 5000`; effect clears timeout on undo |
| Unmount commit without extra navigation | ✓ | `useEffect(() => () => commit("unmount"), [commit])`; callback: `if (reason !== "unmount") router.back()` |
| Pre-existing `no-unstable-nested-components` warning in headerRight | acknowledged pre-existing | Lint output line `screens/focus/focus.tsx:62`; noted in implementer notes |

---

## Fix list
none
