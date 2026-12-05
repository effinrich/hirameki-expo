# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

Adults with ADHD facing activation paralysis + working-memory overload. Job-to-be-done: start next physical step, not manage productivity dashboard. Success = initiate + complete one concrete action, with room to park intrusive thoughts without derailing session.

## Product Purpose

Hira turns chaotic ADHD brain dumps into short micro-tasks with energy awareness, dopamine-framed rewards, single-task Focus surface. Exists to shrink Wall of Awful between "I should" and "I am doing this with my body right now."

Success: user dumps messy thoughts → gets first physical step → enters Focus without auto-start pressure → completes step → recovers from mis-taps without punishment.

## Positioning

Unit of focus = **first physical action**, not timebox. Neighboring timers/to-do apps center clocks, lists, streaks; Hira centers next body move (spark), timer = optional nudge after explicit Start. Brain-dump → micro-task breakdown → Focus cocoon → claim with soft undo = mechanism generic list app can't truthfully copy.

## Operating Context

- **Web Operate UI** (`src/features/`) + **native iOS/Android screens** (`screens/`) = parallel implementations of same product. Native = primary surface; web stays first-class Operate client.
- Core rituals: brain dump (text/voice), AI breakdown into micro-tasks, energy matching, Focus (One Thing / spark), Thought Parking Lot, Unstick assistance, dopamine/claim feedback.
- Data: Firebase Auth + Firestore (`/users/{userId}/tasks`). AI via server Gemini routes (`app/api/*`).
- Focus sessions: cocoon until Start, cockpit after; soft undo on claim; leave must not surprise-save pending win.

## Capabilities and Constraints

- Confirmed: brain dump, micro-task list, Focus hybrid (cocoon → cockpit), Thought Parking Lot, claim soft undo, ambient sound on web Focus, haptics + end-of-sprint nudge on native, guest/local cache paths on native.
- Constraints: keep web + native JSON contracts aligned; don't merge two UI trees in single feature change; `GEMINI_API_KEY` stays server-side; never invent testimonials, metrics, store rankings.
- Open: full Hira branding migration still in progress where Untangle used to appear; domain `gethira.app` planned, not hard-coded as live until registration confirmed (`docs/hira-branding-migration-2026-11-02.md`).

## Brand Commitments

- Product name: **Hira** (store title: **Hira: ADHD Brain Dump**). Origin word _hirameki_ only in origin-story copy, never as product name.
- User-facing copy must not say Untangle.
- Voice: direct, non-shaming, dopamine-aware ("claim the win"), initiation-first. Nudges over alarms. Forgiveness over punishment.
- Confirmed Focus design direction: hybrid cocoon → cockpit; research-backed ADHD decisions when available; Operate mode (scanability + task completion over marketing expression).

## Evidence on Hand

- Live Expo app (web + native) in repo; Focus critique snapshots under `.impeccable/critique/`.
- Branding migration spec: `docs/hira-branding-migration-2026-11-02.md`.
- Agent/product architecture truth: `AGENTS.md`, `README.md`, `metadata.json`.
- Absences future work must not fabricate: customer testimonials, clinical efficacy claims, App Store rankings, registered-domain guarantees.

## Product Principles

1. **Initiation over performance** — Surface first physical step before clocks, chrome, secondary controls.
2. **One loud thing at a time** — Progressive disclosure; Focus opens as cocoon; cockpit tools appear after Start.
3. **Forgiving exits** — Soft undo, non-punitive leave, no surprise commits on Escape/back during undo.
4. **Externalize, don't punish** — Parking lot, gentle timers/nudges, haptics support working memory + time blindness without shame.
5. **Native-first parity** — iOS/Android carry product quality bar; web stays contract-aligned, not visual authority for mobile.

## Accessibility & Inclusion

ADHD + executive-dysfunction needs first-class: low decision load, large targets (≥44pt native), named controls, focus trapping on web Focus dialog, Dynamic Type–friendly native type, Reduce Motion respected for confetti/celebration, predictable navigation (system back/swipe preserved), recovery from accidental actions.
