---
target: focus screen
total_score: 23
max_score: 40
na_heuristics:
p0_count: 1
p1_count: 2
target_identity: "file:D:\\documents-from-c\\GitHub\\untangle-expo\\src\\features\\focus\\focus\\focus.tsx"
target_fingerprint: "sha256:518497fffe6d40538cbb20861897de495a5d36d0befa424f9e1546f760ce8e84"
target_path: "D:\\documents-from-c\\GitHub\\untangle-expo\\src\\features\\focus\\focus\\focus.tsx"
timestamp: 2026-11-12T02-59-12Z
slug: src-features-focus-focus-focus-tsx
---

# Critique: Focus (ONE THING RADAR)

Target: src/features/focus/focus/focus.tsx
Mode: Operate
Score: 23/40 (Acceptable)

## Heuristics

1 Visibility of System Status — 3 — Timer clear; ambient/micro-step progress weak
2 Match System / Real World — 3 — Strong ADHD vernacular; Radar is insider jargon
3 User Control and Freedom — 2 — Unlabeled close; no focus trap; complete/close lack undo
4 Consistency and Standards — 2 — Thought vs Mental Parking Lot; dual primary colors
5 Error Prevention — 2 — One-tap complete/close; reset easy to mis-tap
6 Recognition Rather Than Recall — 3 — First physical step shown; other micro-steps absent
7 Flexibility and Efficiency — 2 — No keyboard path; parking behind toggle
8 Aesthetic and Minimalist Design — 2 — Noise strip + timer controls + loud finish fight one-thing promise
9 Error Recovery — 2 — Accidental complete has no recovery
10 Help and Documentation — 2 — Microcopy helps; no first-run cue

## Design specificity

Partially specific: ADHD copy/concepts over a generic dark pomodoro modal. Spark is the differentiator but visually secondary to the clock.

## Detector

CLI detect on src/features/focus/focus: exit 0, []. Browser overlay on /focus hit main shell (22 findings) — out of scope / false positives for this modal target.

## Priority issues

P0 — Focus cocoon leaks: no focus trap; unlabeled close (X) in focus-top-bar.tsx
P1 — Timer (text-6xl/7xl) is visual hero; spark (text-sm / 11px label) is mid-tier
P1 — Choice overload: always-on ambient + Pause/+5/Reset + Finish + Parking
P2 — Parking expand displaces spark; Thought vs Mental naming inconsistency
P2 — Destructive exits without confirm/undo

## Personas

ADHD first-timer: may fidget with noise/timer instead of yellow spark box
Overwhelmed multitasker: parking displaces spark when needed most
Power user: no keyboard/shortcuts for timer or parking

## Cognitive load

Failed 5/8: single focus, hierarchy, one-at-a-time, minimal choices, working memory
