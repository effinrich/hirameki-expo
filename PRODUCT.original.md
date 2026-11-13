# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

Adults with ADHD facing activation paralysis and working-memory overload. Their job-to-be-done is to start the next physical step — not to manage a productivity dashboard. Success is initiation and completion of one concrete action, with room to park intrusive thoughts without derailing the session.

## Product Purpose

Hira turns chaotic ADHD brain dumps into short micro-tasks with energy awareness, dopamine-framed rewards, and a single-task Focus surface. It exists to reduce the Wall of Awful between “I should” and “I am doing this with my body right now.”

Success means a user can dump messy thoughts, get a first physical step, enter Focus without auto-start pressure, complete that step, and recover from mis-taps without punishment.

## Positioning

The unit of focus is the **first physical action**, not a timebox. Neighboring timers and to-do apps center clocks, lists, or streaks; Hira centers the next body move (spark), with the timer as an optional nudge after an explicit Start. Brain-dump → micro-task breakdown → Focus cocoon → claim with soft undo is the mechanism a generic list app cannot truthfully copy.

## Operating Context

- **Web Operate UI** (`src/features/`) and **native iOS/Android screens** (`screens/`) are parallel implementations of the same product. Native is the primary product surface; web remains a first-class Operate client.
- Core rituals: brain dump (text/voice), AI breakdown into micro-tasks, energy matching, Focus (One Thing / spark), Thought Parking Lot, Unstick assistance, dopamine/claim feedback.
- Data: Firebase Auth + Firestore (`/users/{userId}/tasks`). AI assists via server Gemini routes (`app/api/*`).
- Focus sessions: cocoon until Start, cockpit after; soft undo on claim; leave must not surprise-save a pending win.

## Capabilities and Constraints

- Confirmed: brain dump, micro-task list, Focus hybrid (cocoon → cockpit), Thought Parking Lot, claim soft undo, ambient sound on web Focus, haptics and end-of-sprint nudge on native, guest/local cache paths on native.
- Constraints: keep web and native JSON contracts aligned; do not merge the two UI trees in a single feature change; `GEMINI_API_KEY` stays server-side; never invent testimonials, metrics, or store rankings.
- Open: full Hira branding migration still in progress in places that formerly said Untangle; domain `gethira.app` is planned and not to be hard-coded as live until registration is confirmed (`docs/hira-branding-migration-2026-11-02.md`).

## Brand Commitments

- Product name: **Hira** (store title form: **Hira: ADHD Brain Dump**). Origin word *hirameki* only in origin-story copy, never as the product name.
- User-facing copy must not say Untangle.
- Voice: direct, non-shaming, dopamine-aware (“claim the win”), initiation-first. Nudges over alarms. Forgiveness over punishment.
- Confirmed design direction for Focus: hybrid cocoon → cockpit; research-backed ADHD decisions when available; Operate mode (scanability and task completion over marketing expression).

## Evidence on Hand

- Live Expo app (web + native) in this repo; Focus critique snapshots under `.impeccable/critique/`.
- Branding migration spec: `docs/hira-branding-migration-2026-11-02.md`.
- Agent/product architecture truth: `AGENTS.md`, `README.md`, `metadata.json`.
- Absences future work must not fabricate: customer testimonials, clinical efficacy claims, App Store rankings, registered-domain guarantees.

## Product Principles

1. **Initiation over performance** — Surface the first physical step before clocks, chrome, or secondary controls.
2. **One loud thing at a time** — Progressive disclosure; Focus opens as a cocoon; cockpit tools appear after Start.
3. **Forgiving exits** — Soft undo, non-punitive leave, no surprise commits on Escape/back during undo.
4. **Externalize, don’t punish** — Parking lot, gentle timers/nudges, and haptics support working memory and time blindness without shame.
5. **Native-first parity** — iOS/Android carry the product quality bar; web stays contract-aligned, not the visual authority for mobile.

## Accessibility & Inclusion

Design for ADHD and executive-dysfunction needs as first-class: low decision load, large targets (≥44pt on native), named controls, focus trapping on web Focus dialog, Dynamic Type–friendly native type, Reduce Motion respected for confetti/celebration, predictable navigation (system back/swipe preserved), and recovery from accidental actions.
