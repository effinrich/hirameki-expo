# Focus modal redesign (Impeccable critique follow-through)

## User answers

1. Priority: A (hierarchy) → B (quieter/distill) → C (harden/a11y)
2. Intent: research-based; lean Hybrid (cocoon until first action/start, then cockpit)
3. Scope: all priority issues from critique

## Skills in play

- Impeccable: layout → quieter/distill → harden → polish
- design-taste-frontend: Operate transfer only (subject-first hierarchy, one system, restrained motion, real product subject = first physical action). NOT marketing hero/photo-chapters pipeline.
- untangle-feature: web Focus surface; keep native parallel if Focus exists on native, else note gap

## Surfaces

- Web: src/features/focus/focus/**
- Check native screens/focus for parallel JSON/behavior alignment

## ADHD research constraints (must cite in implementer notes)

- Timer as start cue / flexible control, not rigid performance pressure (CHI 2026 neurodivergent distraction blockers; FOQUS flexible Pomodoro)
- Elevate first physical / task initiation (AJST task-initiation assistive UI; Chalmers ADHD productivity thesis)
- Progressive disclosure: fewer simultaneous choices at entry (FOQUS: disaggregate controls; ASSETS 2025 contextual tasks)
- Parking lot: quick capture, hide backlog during focus, keep task context visible (adhd.info Parking Lot; Mindboop)
- Non-punitive exits / gentle recovery (Chalmers; ADHD design ethics guidelines)

## Concrete product changes

P0: aria-label on close; focus trap; inert background while open
P1: Spark is visual hero; timer demoted until session running (hybrid)
P1: Ambient collapsed until session started / under disclosure
P2: Unify Thought/Mental → "Thought Parking Lot"; keep spark pinned when lot open
P2: Soft undo or confirm for Claim Dopamine; distinguish leave vs finish

## Out of scope

- Full PRODUCT.md init (offer after)
- Native redesign unless Focus screen exists and contracts diverge
- Marketing page taste-skill gate pipeline
