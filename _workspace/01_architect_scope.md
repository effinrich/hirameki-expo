# Scope

## Intent

Redesign the Focus surface ("One Thing" modal on web, `/focus` screen on native) as a hybrid.

- **Cocoon** before the session starts: the task title and first physical action (the spark) are the hero, with one obvious Start.
- **Cockpit** once started: the timer, controls and ambient sound appear.

Order of work: A (hierarchy), then B (quieter/distill), then C (harden/a11y). Fixes every priority issue from the Impeccable critique. design-taste-frontend is used only for its "Operate" guidance: subject-first hierarchy, one visual system, restrained motion, and the first physical action as the real subject. No marketing-page pipeline.

### Locked constraints (implementer must cite the research in notes)

1. **Hybrid phases.** Focus opens in cocoon. Nothing auto-runs: no timer tick, no focus-start sound, and on native no notification permission prompt. An explicit Start moves to cockpit. Once started, the screen stays in cockpit even when paused; `hasStarted` decides this, not `isRunning`. Reset stays in cockpit, paused at full duration. (CHI 2026 neurodivergent distraction blockers; FOQUS flexible Pomodoro: the timer is a start cue, not performance pressure.)
2. **Spark elevated.** In cocoon the spark is the largest, highest-contrast element. The duration only appears inside the Start label (e.g. "Start 10-min sprint"). The big timer digits, +5 and reset do not render until started. In cockpit the spark stays first in reading order and the timer comes second. (AJST task-initiation assistive UI; Chalmers ADHD productivity thesis.)
3. **Ambient after start.** Web only. Hidden in cocoon. In cockpit it sits behind a collapsed disclosure (closed by default, one toggle with `aria-expanded`). (FOQUS: split up controls; ASSETS 2025 contextual tasks.)
4. **One parking lot name.** Every label, heading and toggle says **"Thought Parking Lot"** on both platforms; "Mental Parking Lot" and "Parking lot" are removed. On web the spark stays visible while the lot is open, including at a 375×667 viewport. (adhd.info Parking Lot; Mindboop.)
5. **a11y.** Web: close button "Leave focus"; real modal dialog with focus trap/inert/Escape/restore. Native: same "Leave focus" wording.
6. **Soft undo for Claim Dopamine.** `UNDO_WINDOW_MS = 5000`. Reward immediate; data write deferred. Undo cancels; leave during window commits once.
7. **Restrained motion.** Confetti respects `prefers-reduced-motion`.

### Decisions

- Finish available in cocoon as quiet secondary under Start.
- No backdrop-click close on web.
- Timer zero: gentle status, no auto-close.

## Surfaces

- web: yes — src/features/focus/focus/**
- native: yes — screens/focus/ (parity phases; no ambient)
- api: no
- data: no

## Files

See architect response: web focus.tsx, hooks, types, utils, consts, partials + focus-start-cue, focus-finish; native hooks, focus.tsx, partials, consts.

## Acceptance

lint 0 errors; tsc; feature validate; FocusProps unchanged; onCompleteTask once after undo window; browser cocoon→cockpit→undo flows; native Start defers notification prompt.

## Out of scope

PRODUCT.md init; marketing taste pipeline; native ambient; API/Firestore; app-level toast undo.

## Open questions

none
