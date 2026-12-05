# QA report — lint-rule stripping investigation

## Verdict

**partial** — an agent did strip rules, it was then restored, but gate is still failing for different reasons (28 lint errors + a tsconfig change that silences the TSC gate for test files)

---

## Contracts

### `.oxlintrc.json` → lint gate

- **producer** (`.oxlintrc.json` on HEAD) → **consumer** (`bun run lint` / `verify:gates`): **match**
  - Normalized JSON is **byte-for-byte identical** to `origin/main`. The apparent diff in `git diff origin/main HEAD -- .oxlintrc.json` is formatting only (array expansion).

### `tsconfig.json` → tsc gate

- **producer** (`tsconfig.json` on HEAD) → **consumer** (`bunx tsc --noEmit`): **mismatch vs main**
  - Branch **adds** `"**/*.test.ts"`, `"**/*.test.tsx"`, `"worker"` to `exclude`
  - Branch **adds** `"types": ["bun"]` to `compilerOptions`
  - `origin/main` excludes only `["node_modules", "dist", "firestore-tests"]`
  - Effect: `tsc` on branch PASSES (exit 0); `tsc` on main would FAIL because test files import `bun:test` without the `@types/bun` type declaration

### `package.json` scripts → gate tooling

- `"check:gate-loosening"` and `"test:gate-loosening"` are **present on `origin/main`** but **absent on branch**
  - The underlying files (`scripts/check-gate-loosening.mjs`, `scripts/gate-loosening/`, `.github/workflows/gate-loosening.yml`) exist on the branch — the npm scripts to invoke them were lost in a merge

---

## Gates

```json
{
  "writer": "scripts/verify-gates.mjs",
  "verdict": "fail",
  "startedAt": "2026-12-02T22:39:27.536Z",
  "finishedAt": "2026-12-02T22:39:31.749Z",
  "commands": [
    { "command": "bun run lint", "exitCode": 1 },
    { "command": "bunx tsc --noEmit", "exitCode": 0 },
    {
      "command": "node .agents/skills/feature-based-architecture/scripts/validate.mjs",
      "exitCode": 0
    }
  ]
}
```

---

## Commands

| Command                 | Exit code | What failed                                              |
| ----------------------- | --------- | -------------------------------------------------------- |
| `bun run lint`          | 1         | 28 errors (see lint section below)                       |
| `bunx tsc --noEmit`     | 0         | passes — test files are excluded from tsconfig on branch |
| Feature layout validate | 0         | passes                                                   |

### Lint errors (28 total)

**`scripts/gate-loosening/added-lines.test.mjs`** — 7 × `typescript(no-floating-promises)`:
lines 25, 26, 48, 67, 68, 93, 94

**`scripts/gate-loosening/detect.test.mjs`** — 15 × `typescript(no-floating-promises)`:
lines 21, 22, 36, 41, 46, 51, 56, 61, 66, 73, 80, 81, 85, 89, 93

**`src/services/api.test.ts`** — 6 × `typescript(no-base-to-string)`:
lines 35, 37, 76, 95, 96, 120, 121

---

## Browser

not run — no UI changes in this investigation

---

## Historical stripping — what actually happened

### YES, rules were stripped — then restored

| Commit    | Date           | What changed                                                                                                         | Verdict                                                  |
| --------- | -------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `72ebcf4` | Dec 1 1:32 AM  | Added `"**/*.{test,spec}.{ts,tsx}"`, `"scripts/gate-loosening/**"`, `"scripts/verify-gates.mjs"` to `ignorePatterns` | **STRIPPED** test files and gate scripts from lint       |
| `dc41ff5` | Dec 1 12:34 PM | Removed all three patterns (`coverage/**` kept)                                                                      | **RESTORED** — `.oxlintrc.json` now matches main exactly |

**Author of `72ebcf4`**: Rich Tillman + Cursor agent (`chore: add test file patterns to OXLint configuration for improved linting`).  
**Author of `dc41ff5`**: `copilot-swe-agent[bot]` + `effinrich` (`Restore lint coverage for tests and gate scripts`).

### tsconfig.json — separate gate bypass (not restored)

The branch's `tsconfig.json` excludes test files from TypeScript compilation:

```diff
# branch adds:
+    "**/*.test.ts",
+    "**/*.test.tsx",
+    "worker"
+    "types": ["bun"]
```

**Effect on tsc gate**: TSC passes on the branch (exit 0) even though test files import `bun:test` without adequate types. On `origin/main`'s tsconfig those same files would fail tsc. The `"types": ["bun"]` addition adds `@types/bun` and surfaces MORE lint errors (the 22 `no-floating-promises` errors above that weren't visible before).

This is a **tsc gate bypass** introduced on this branch. It is NOT the same as loosening oxlint rules, but it does mean `tsc --noEmit` no longer checks test files.

### package.json — gate-loosening npm scripts removed

`check:gate-loosening` and `test:gate-loosening` were added to `origin/main` by commit `60ce89f` (Nov 30). The merge `1c327b3` ("Merge branch 'main' into eas-configuration", Dec 1) dropped them — the eas-configuration side won on `package.json` conflicts and those scripts were absent there.

Commit path that lost them: `a657b6c` ("Merge origin/main into eas-configuration (ours on conflicts)") → `e2a9a95` → `ade2239` — none of these re-added the missing scripts.

---

## Experiment: main's configs vs branch configs on lint

### `.oxlintrc.json` from main

**No change** — the files are logically identical (confirmed via normalized JSON comparison).

### `tsconfig.json` from main

Temporarily applied `origin/main`'s tsconfig and re-ran `bun run lint`:

- Errors: **11** (vs 29 with branch tsconfig)
- Main's tsconfig _hides_ the `no-floating-promises` errors in `.mjs` test files (no Bun types resolved), but _reveals_ 4 additional `await-thenable` errors in `api.test.ts`
- Branch's `"types": ["bun"]` actually surfaces MORE errors, not fewer
- Files restored to HEAD afterward — no commit, no push ✓

---

## Fix list

**Do NOT restore `.oxlintrc.json` from main** — it is already identical.

The real work needed:

### 1. Fix the 22 `no-floating-promises` in gate-loosening test files

These use `node:test`-style `test(...)` calls that return Promises and are not awaited.

```
scripts/gate-loosening/added-lines.test.mjs:25,26,48,67,68,93,94
scripts/gate-loosening/detect.test.mjs:21,22,36,41,46,51,56,61,66,73,80,81,85,89,93
```

Fix: prefix each top-level `test(...)` call with `void` or add `await` (the test runner from `node:test` returns a promise). Most idiomatic: `void test(...)`.

### 2. Fix the 6 `no-base-to-string` in `src/services/api.test.ts`

Lines 35, 37, 76, 95, 96, 120, 121.
The `input` and `init?.body` arguments are typed broadly; the fix is typically to call `String(...)` or `JSON.stringify(...)` instead of letting them implicitly coerce.

### 3. Restore the missing npm scripts in `package.json`

```json
"check:gate-loosening": "node scripts/check-gate-loosening.mjs",
"test:gate-loosening": "node --test scripts/gate-loosening/*.test.mjs"
```

These were on `origin/main` and were lost in the merge. The scripts exist; only the package.json entries are missing.

### 4. Re-evaluate `tsconfig.json` test exclusion

The `exclude` of `**/*.test.ts` and `**/*.test.tsx` lets `tsc --noEmit` pass while test files have real type problems. Consider:

- Keep `"types": ["bun"]` (it's correct for a Bun repo and surfaces more lint errors)
- Remove `**/*.test.ts` and `**/*.test.tsx` from `exclude`, or
- Accept the tradeoff if the intent was to scope tsc strictly to production code

This is a decision for the team, not a mechanical lint fix.
