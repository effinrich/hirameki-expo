import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

// Regression: ISSUE-001 — parking-lot delete fires with no undo
// Found by /qa on 2026-12-17
// Report: .gstack/qa-reports/run-20261217T231500Z/

const appSource = readFileSync(join(process.cwd(), "src/web-app/app.tsx"), "utf8")
const hookSource = readFileSync(
  join(process.cwd(), "src/shared/hooks/use-parking-lot.ts"),
  "utf8",
)
const focusSource = readFileSync(
  join(process.cwd(), "src/features/focus/focus/focus.tsx"),
  "utf8",
)

describe("parking lot delete undo", () => {
  test("a parking-lot delete is recoverable through the undo bar", () => {
    expect(hookSource).toContain("restoreParkingLotItem")
    expect(appSource).toContain("kind: \"parking-delete\"")
    expect(appSource).toContain("restoreParkingLotItem(undo.item)")
    expect(appSource).toContain('notice={undo?.kind === "parking-delete" ? undoBar : null}')
    expect(focusSource).toContain("{notice}")
  })
})
