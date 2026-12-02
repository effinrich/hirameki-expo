# Implementer notes: api.test.ts auth stub

## Changed

- `src/services/api.test.ts`: `mock.module("./firebase", ...)` exports a fake `auth` whose `currentUser.getIdToken()` resolves `test-id-token` (plus empty `db` / `googleProvider`, same shape as `auth.test.ts`). The untangle test now also asserts `Authorization: Bearer test-id-token`.
- Kept the `requestUrl` / `requestBody` / `stubFetch` helpers as they were.

## Not touched

- `src/services/api.ts`, `.oxlintrc.json`, and the product code.

## Contracts

- None changed.

## Results seen locally

- `bun test src/services/api.test.ts`: 7 pass, 0 fail.
- `bun test src/services/auth.test.ts src/services/api.test.ts`: 11 pass, 0 fail.
- `bunx oxlint src/services/api.test.ts` exit 0. `bunx tsc --noEmit` exit 0. `verify:gates` not run.
