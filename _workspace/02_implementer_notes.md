# Implementer notes

## Instant complete + undo

Removed `useClaimUndo` delayed commit. Finish now writes `setCompleted(id, true)` / `toggleComplete` immediately, then records an undo entry.

- Native: `useCompleteUndo` in AppProvider; toast + confetti hosted above the stack so a closed focus modal still undoes.
- Web: `AppUndoBar` gained `kind: "complete" | "delete"`.

## Shake

`hooks/use-shake-to-undo.ts` uses `Accelerometer` from `expo-sensors` (`isAvailableAsync`, `setUpdateInterval`, `addListener`, `subscription.remove()`). No-op when `Platform.OS === "web"`. Threshold 2.2g, debounce 1.5s, 100ms samples.

## Confetti

Web keeps `canvas-confetti` options from `597e976` (task: 45/55/y 0.75; focus: 60/70/y 0.6), current palette, `disableForReducedMotion` plus `celebrateIfAllowed` (`matchMedia` / `AccessibilityInfo.isReduceMotionEnabled`). Native fires an overlay burst with the same 45-particle task options because canvas-confetti is DOM-only.

## Timer -5

`FOCUS_ADJUST_MINUTES` + `canAdjustFocusMinutes` / `clampFocusSeconds`. Buttons on web and native focus timers only.

## Break it down

`hasEnoughDumpText` is the single trim-not-empty check. Native composer button `disabled={!canSubmit}`; web footer already disabled, now uses the helper + `aria-disabled`.

## Dash fragments

Root causes: native empty-state `border-dashed` under “Add a step yourself”, web empty-plan dashed frame, and ` · ` separators around empty category strings. Empty state no longer uses a dashed frame or ListTodo badge. `joinMeta` drops blank parts; TaskCardMeta only emits dots between present parts.
