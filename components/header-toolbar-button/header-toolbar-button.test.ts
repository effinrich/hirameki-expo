import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import { TOOLBAR_BUTTON_HIT_SLOP, TOOLBAR_BUTTON_VISUAL_PT } from "./consts"

const source = readFileSync(
  join(process.cwd(), "components/header-toolbar-button/header-toolbar-button.tsx"),
  "utf8",
)

describe("HeaderToolbarButton hit target", () => {
  test("iOS visual 36pt plus hitSlop is at least 44pt on both axes", () => {
    expect(TOOLBAR_BUTTON_VISUAL_PT + TOOLBAR_BUTTON_HIT_SLOP * 2).toBeGreaterThanOrEqual(44)
    expect(source).toContain("hitSlop={TOOLBAR_BUTTON_HIT_SLOP}")
    expect(source).toContain("width: TOOLBAR_BUTTON_VISUAL_PT")
    expect(source).toContain("height: TOOLBAR_BUTTON_VISUAL_PT")
    expect(source).toContain('accessibilityRole="button"')
  })
})
