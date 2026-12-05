# QA: spoons (no budget)

## Verdict
Pass on lint, tsc, unit tests, and feature layout. No daily budget, totals readout, or settings surface in the diff.

## Commands
- `bun run lint` — exit 0 (`$ oxlint`)
- `bunx tsc --noEmit` — exit 0
- `bun test` — `206 pass  23 skip  0 fail`
- `bun run verify:gates` — `gates pass 0 0 0 wrote _workspace/gates.json`

Firestore emulator tests skipped (no emulator in this run).

## Coverage
- Mapping/clamp/parse: `src/shared/utils/spoons.test.ts`
- Web sort/filter: `src/features/tasks/task-list/task-list.test.ts`
- Native meta labels: `components/task-card-mobile/utils.test.ts`
- API hydrate: `src/services/api.test.ts`
- Unstick payload: `src/shared/utils/unstick-payload.test.ts`
- Rules allow `spoons` in `[1,2,3]`; deny `spoons: 9`

## Out of scope confirmed absent
Daily spoon budget, settings, totals meter (`7 of 12 spoons` style readout).
