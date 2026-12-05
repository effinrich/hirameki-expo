# Architect scope: instant finish, undo, shake, confetti, timer -5

## Surfaces

- **web**: task list complete, focus dialog complete, undo bar, brain-dump submit, focus timer, empty plan / task meta dashes
- **native**: main list + focus complete, complete-undo toast, shake, confetti overlay, composer submit, focus timer, empty state / task meta dashes
- **api**: none
- **data**: complete still writes `completed` immediately; undo restores `completed: false`. No schema change.

## Shared vs parallel

Web and native keep parallel trees. Shared pure logic lives in `src/shared/utils/` (`dump-text`, `complete-undo`, `shake`, `focus-minutes`, `meta`, web `celebrate`). Native shake/confetti host in `hooks/` + `components/`. JSON task contract unchanged.

## Acceptance

1. Finish a step persists immediately. Undo toast/bar (few seconds, dismissible, no countdown text) restores it.
2. Native shake undoes the latest mark-done via the same undo path. `expo-sensors` Accelerometer, subscribe/unsubscribe in an effect, no-op on web, threshold + debounce.
3. Confetti on finish, restored from git history (`597e976` canvas-confetti options). Skip when reduce-motion is on.
4. Focus timer has `-5 min`, clamped at 0, disabled when it would go below. No task time estimates.
5. Break it down is disabled until `hasEnoughDumpText` (the same trim-not-empty rule as the old error). `accessibilityState.disabled` / `aria-disabled`.
6. No stray ` · ` / dashed-frame fragments next to/under “Add a step yourself”.

## Out

Task duration fields, scheduling copy, delayed 5s commit, canvas-confetti on RN.
