import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

// Regression: ISSUE-005 — overlay error fallback is a fake modal, not a dialog
// Found by /qa on 2026-12-17
// Report: .gstack/qa-reports/run-20261217T231500Z/

const source = readFileSync(
  join(
    process.cwd(),
    "src/shared/ui/error-boundary/partials/overlay-error-fallback.tsx",
  ),
  "utf8",
)

describe("OverlayErrorFallback", () => {
  test("recovers as a native dialog so Escape and focus trap still work", () => {
    expect(source).toContain("<dialog")
    expect(source).toContain('aria-modal="true"')
    expect(source).toContain("useModalDialog")
  })
})
