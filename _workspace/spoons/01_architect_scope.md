# Scope: replace energy tags with spoons

## Intent
Replace per-step energy tags (`low` | `medium` | `high`) with spoon theory counts (1–3). AI assigns spoons. Users can tap to edit. No daily budget, no totals readout, no new settings.

## Verified model
`EnergyLevel` is `"low" | "medium" | "high"` on `MicroTask.energyLevel` (web `src/types/index.ts`, native `services/api.ts`). Worker `app/api/untangle+api.ts` (served by `worker/index.ts`) emits and clamps that enum. Stored on the client in Firestore / local cache; there is no server-side task store. 1:1 map: low=1, medium=2, high=3.

## Surfaces
- web: yes — task rows, quick-add, brain-dump preference, copy
- native: yes — task cards, sort sheet, copy
- api: yes — Worker untangle schema/prompt/validation; unstick payload
- data: yes — map on read; dual-write `spoons` + `energyLevel` so existing docs keep working without a migration

## Out of scope
Daily spoon budget, totals meter, settings, time estimates, medical/pacing copy.
