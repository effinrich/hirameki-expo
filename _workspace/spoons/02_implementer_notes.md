# Implementer notes: spoons (no budget)

## Mapping
`EnergyLevel` is `"low" | "medium" | "high"`. Canonical in-memory field is `spoons: 1 | 2 | 3`. Map on read via `parseSpoons` / `spoonsFields` in `src/shared/utils/spoons.ts`. Dual-write both fields so existing Firestore/local docs keep working. No server-side task store, no migration.

low=1, medium=2, high=3. Invalid present values `logWarn` and fall back.

## Surfaces
- API: `app/api/untangle+api.ts` schema/prompt/validation emit `spoons`; still writes `energyLevel` on the response. `userSpoonsPreference` with leftover `userEnergyPreference` fallback. Unstick payload sends `spoons`.
- Web: tap 1–3 on the step (`TaskCardSpoons`); dump preference select; sort/filter copy.
- Native: tap 1–3 on the card (`TaskSpoons`, outside the focus Pressable); sort sheet copy.
- Data: Firestore `hasOnly` includes optional `spoons` in `[1,2,3]`; `energyLevel` still allowed.

## Out of scope (not in this diff)
Daily spoon budget, totals readout, settings, time estimates, medical claims.
