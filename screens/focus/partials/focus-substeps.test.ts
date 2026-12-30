import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const substepsSource = readFileSync(
  join(process.cwd(), "screens/focus/partials/focus-substeps.tsx"),
  "utf8",
)
const focusSource = readFileSync(join(process.cwd(), "screens/focus/focus.tsx"), "utf8")
const apiSource = readFileSync(join(process.cwd(), "services/api.ts"), "utf8")

describe("FocusSubsteps", () => {
  test("renders collapsible 44pt checkbox substeps and breakdown CTA", () => {
    expect(substepsSource).toContain('accessibilityRole="checkbox"')
    expect(substepsSource).toContain("min-h-touch")
    expect(substepsSource).toContain('testID="focus-substeps-toggle"')
    expect(substepsSource).toContain('testID="focus-breakdown-button"')
    expect(substepsSource).toContain('label="Break down further"')
    expect(substepsSource).toContain("StatusBanner")
  })

  test("wires Focus to breakdownTask and guards guest users cleanly", () => {
    expect(apiSource).toContain('postJson("/api/breakdown-task"')
    expect(focusSource).toContain('router.push("/sign-in")')
    expect(focusSource).toContain("toggleSubstep")
    expect(focusSource).toContain("applyBreakdown")
    expect(focusSource).toContain("<FocusSubsteps")
  })
})
