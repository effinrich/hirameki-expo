# Implementer notes: Focus hybrid redesign (cocoon → cockpit)

## Tools available this session
Read, StrReplace (edit), Write, Grep, Glob, Shell, browser MCP (cursor-ide-browser: navigate, click, press_key, CDP, screenshot). Edit was available; no whole-file rewrite was used to dodge it (whole-file Writes were used only for partials whose markup was replaced end to end).

## Scope correction
`01_architect_scope.md` "Files" says "See architect response" but lists no paths. I used the live tree: web `src/features/focus/focus/**`, native `screens/focus/**`, and created the partials it names (`focus-start-cue`, `focus-finish`). Native had no `consts.ts`/`types.ts`; I created them.

## Files changed

### Web (`src/features/focus/`)
| File | Change |
| --- | --- |
| `use-focus-dialog.ts` (new, feature-root hook) | Native `<dialog>` + `showModal()` (browser-native inert background + top layer), Tab trap, Escape on keydown (with `cancel` fallback), focus restore on close, re-focus of the last `[data-focus-initial]` element on phase change. |
| `use-claim-undo.ts` (new, feature-root hook) | Soft undo: `claim` / `undo` / `commit`. Commit runs once after `UNDO_WINDOW_MS`, on explicit commit (leave), or on unmount; refs guard against double commit (incl. StrictMode). |
| `consts.ts` (new, feature root) | `UNDO_WINDOW_MS = 5000`, `FOCUSABLE_SELECTOR`. |
| `focus/focus.tsx` | Markup + wiring only. `<dialog aria-labelledby=title aria-describedby=spark>`. Pinned header (top bar + spark) + scrolling body. Cocoon renders `FocusStartCue` + quiet `FocusFinish`; cockpit renders `FocusTimer` + `FocusAmbientBar` + primary `FocusFinish`. |
| `focus/hooks.ts` | `useFocusSession` now composes `useFocusTimer` (adds `hasStarted`, `start()`, no auto-run/no start sound on open), `useAmbientSound` (stops on close and unmount), `useClaimUndo`; exposes `claim`, `undoClaim`, `leave`. `useParkingThought` owns the lot open state and focuses the input when it opens. |
| `focus/consts.ts` | `PARKING_LOT_LABEL`, `FOCUS_RING`, `FOCUS_SECONDARY_BUTTON`; confetti gets `disableForReducedMotion: true`. |
| `focus/utils.ts` | `getTimerStatus()` (gentle copy at zero). |
| `focus/partials/focus-start-cue.tsx` (new) | "Start {n}-min sprint" (only place the duration shows in cocoon) + one-line non-judgmental helper. |
| `focus/partials/focus-finish.tsx` (new) | Three states: quiet text button in cocoon, primary in cockpit, pending `<output>` "Marked done. Nice work." + Undo. |
| `focus/partials/focus-task-spark.tsx` | Spark is the hero (`text-2xl/3xl`, `neutral-50`) in cocoon, compact in cockpit; title demoted to small neutral-400 context; eyebrow quieted to sentence case "First physical step" (no uppercase/tracking kicker). |
| `focus/partials/focus-timer.tsx` | Only mounted after Start. `role="timer"`, `aria-live` status, accessible names for +5 and reset, 44px targets, focus rings. |
| `focus/partials/focus-ambient-bar.tsx` | Collapsed disclosure ("Background sound: Off"), one toggle with `aria-expanded`/`aria-controls`, `aria-pressed` options, labelled volume slider. |
| `focus/partials/focus-parking-lot.tsx` | Heading "Thought Parking Lot", labelled input, list semantics, remove buttons with accessible names, contrast raised (neutral-500 → neutral-400 text). |
| `focus/partials/focus-top-bar.tsx` | "ONE THING RADAR" → quiet "One thing" (hidden < sm), toggle with `aria-expanded`/`aria-controls`, close button `aria-label="Leave focus"`. |

`types.ts` (`FocusProps`) is unchanged. `src/web-app/app.tsx` is untouched.

### Native (`screens/focus/`)
| File | Change |
| --- | --- |
| `hooks.ts` | `useFocusTimer` starts paused (`isRunning=false`), adds `hasStarted` + `start()`; the notification effect only requests permission/schedules when running, so the permission prompt is deferred to Start. Sprint length syncs to the loaded task until Start. New `useClaimUndo(onCommit(reason))`. Zero-reached haptic now fires once (`&& isRunning` guard). |
| `types.ts` (new) | `ClaimCommitReason = "timeout" | "leave" | "unmount"`. |
| `consts.ts` (new) | `UNDO_WINDOW_MS = 5000`, `PARKING_LOT_LABEL`. |
| `focus.tsx` | Header button "Close" → "Leave focus". Cocoon: `FocusSpark` hero + `FocusStartCue` + quiet finish. Cockpit: compact spark + `FocusTimer` + "Mark done". Claim → success haptic immediately, write deferred; leave during window commits once; unmount (swipe/hardware back) commits without a second `router.back()`. |
| `partials/focus-spark.tsx` (new) | Title (callout, secondary) + "First physical step" + spark (`text-title1` hero / `text-body` compact). |
| `partials/focus-start-cue.tsx` (new) | Primary "Start {n}-min sprint" + helper line. |
| `partials/focus-finish.tsx` (new) | Quiet ghost / success "Mark done" / pending "Marked done. Nice work." + Undo. |
| `partials/focus-timer.tsx` | "Mark done" moved out to `focus-finish`; gentle zero status copy. |
| `partials/focus-parking-lot.tsx` | Heading "Parking lot" → "Thought Parking Lot". |

## Research citations for decisions
- **Hybrid phases; no auto-run; `hasStarted` not `isRunning`; reset stays in cockpit** — CHI 2026 neurodivergent distraction-blocker study (control stays with the user, nothing starts on its own); FOQUS flexible Pomodoro (the timer is a start cue, not performance pressure). Implemented as `useFocusTimer.hasStarted` (web + native); start sound and native notification permission move behind Start.
- **Spark elevated, timer demoted until Start, duration only in Start label** — AJST task-initiation assistive UI (surface the concrete first action at initiation); Chalmers ADHD productivity thesis (initiation, not duration, is the barrier). Spark is the largest/highest-contrast text in cocoon; `FocusTimer`, +5 and reset do not mount until Start.
- **Ambient after Start, collapsed** — FOQUS (split up controls) and ASSETS 2025 contextual tasks (show controls in the context they apply). Web-only disclosure, closed by default, `aria-expanded`.
- **One "Thought Parking Lot" name; spark visible while lot is open** — adhd.info Parking Lot and Mindboop (quick capture that keeps task context in view). Pinned header layout; input auto-focuses on open.
- **Soft undo, non-punitive exits** — Chalmers + ADHD design-ethics guidance (gentle recovery). 5 s window, reward immediate, write deferred.
- **Restrained motion** — canvas-confetti `disableForReducedMotion`; button press scale now `motion-safe:` only; chevron rotation `motion-safe:`.
- **design-taste Operate transfer only** — subject-first (spark), one visual system (single `FOCUS_RING`, one secondary-button style), no hero/photo/marketing treatments.
- **Impeccable craft floor** — small text ≥ neutral-400 on neutral-900 (neutral-500 removed), visible focus rings, ≥36–48px targets, named icon buttons, quieter eyebrow, no shouty mono kicker.

## Web vs native parity
| Behavior | Web | Native |
| --- | --- | --- |
| Opens in cocoon, nothing runs | yes | yes (no notification prompt until Start) |
| Start label carries duration | "Start N-min sprint" | same |
| Cockpit stays when paused | yes | yes |
| Reset / +5 min | yes | not present before; not added (out of scope) |
| Ambient | collapsed disclosure | none (scope: no native ambient) |
| Quiet finish in cocoon | "Already done? Mark it finished" | same |
| Soft undo 5 s, commit once | yes | yes (+ unmount commit without extra navigation) |
| "Leave focus" | close button aria-label | header button label |
| "Thought Parking Lot" | yes | yes |
| Contract | `FocusProps` unchanged; `onCompleteTask(task.id)` then `onClose()` once, after window | `setCompleted(task.id, true)` once, after window |

## Deviations / judgment calls
- **`<dialog>` instead of `role="dialog"` + manual inert.** oxlint `jsx-a11y/prefer-tag-over-role` errors on `role="dialog"`; native `showModal()` gives real modal semantics and a browser-native inert background. A Tab trap and focus restore are kept on top.
- **Escape handled on `keydown`** as well as the native `cancel` event (the automation tool sends untrusted key events that never fire `cancel`; `preventDefault` on keydown prevents a double call for real users).
- **Hooks at the feature root** (`use-focus-dialog.ts`, `use-claim-undo.ts`): the validator only allows `hooks.ts` inside a component folder, and the component `hooks.ts` would otherwise pass 200 lines.
- **Copy:** "I Finished This! (Claim Dopamine)" → "I finished this. Claim the win" (cockpit); cocoon quiet link "Already done? Mark it finished". Kept the reward framing, dropped the exclamation/parenthetical.
- **Undo restores the previous running state** (if the timer was running when claimed, it resumes). Claiming pauses the timer.
- **Timer reset on open keyed on `defaultSeconds`, not task identity** (drops a needless dependency; the app remounts Focus per task anyway).
- **Native:** Pause/Resume is now full-width alone (Mark done moved to `focus-finish`). Pending status uses `accessibilityRole="alert"` + `accessibilityLiveRegion`; iOS announcement is not verified on device.
- **Known limit (web):** the pending `<output>` mounts already filled, so some screen readers may not announce "Marked done"; focus moves to Undo, which is announced.

## Verification
- `bun run lint`: **exit 0, 0 errors.** Focus-file warnings are pre-existing (`no-unstable-nested-components` on native `headerRight`; two `no-console` in native `hooks.ts`).
- `bunx tsc --noEmit`: **2 errors, both pre-existing and outside scope**: `components/task-card-mobile/utils.ts` imports `../../utils/first-step` and `./consts`, which don't exist. Nothing in Focus.
- `node .agents/skills/feature-based-architecture/scripts/validate.mjs`: **OK** (all features incl. `src/features/focus`).
- File sizes: largest is `screens/focus/hooks.ts` at 166 lines; all under 200.
- **Browser (reused running Expo web server on :8081):**
  - Cocoon: dialog `open` and `:modal`, focus on "Start 3-min sprint", no `role=timer`, no ambient control.
  - Start: cockpit renders, focus on Pause, "Background sound: Off" collapsed (`aria-expanded=false`).
  - Pause: stays in cockpit, status "Paused. Pick it back up when you're ready."; Reset → 03:00, still cockpit, paused.
  - 375×667 with the lot open: spark at y=152–196 (visible); lot input focused; toggle `aria-expanded=true`.
  - Background textarea `.focus()` is blocked while the dialog is open.
  - Claim → "Marked done. Nice work." with focus on Undo → Undo → finish button back, focus on Pause, no write.
  - Claim → still open at 2 s → closed after 5.6 s, Done 0→1 (one write).
  - Escape (no claim) → closes, focus restored to the "Focus on this" opener, no write.
  - Claim → Escape → closes immediately, Done +1, no second write after the window.
  - Test completions were reverted afterwards (Done back to 0).
- **Native:** not run on a device or simulator. Verified by type-check/lint and by reading the code paths: the notification effect returns early while `!isRunning`, and `isRunning` starts `false`, so no permission request before Start.

## Not committed
No commit or push.
