import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

// Regression: ISSUE-006 — dialogs omit explicit aria-modal
// Found by /qa on 2026-12-17
// Report: .gstack/qa-reports/run-20261217T231500Z/

const files = [
  "src/features/focus/focus/focus.tsx",
  "src/features/unstick/unstick-me-modal/unstick-me-modal.tsx",
  "src/features/tasks/task-list/partials/sort-modal.tsx",
]

describe("modal aria-modal", () => {
  test("every product dialog marks itself modal", () => {
    for (const file of files) {
      const source = readFileSync(join(process.cwd(), file), "utf8")
      expect(source).toContain("<dialog")
      expect(source).toContain('aria-modal="true"')
    }
  })
})
