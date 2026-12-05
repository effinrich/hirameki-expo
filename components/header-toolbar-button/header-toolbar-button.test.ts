import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import { TOOLBAR_BUTTON_HIT_TARGET_PT } from "./consts"

const source = readFileSync(
  join(process.cwd(), "components/header-toolbar-button/header-toolbar-button.tsx"),
  "utf8",
)

describe("HeaderToolbarButton hit target", () => {
  test("iOS Pressable is at least 44pt on both axes", () => {
    expect(TOOLBAR_BUTTON_HIT_TARGET_PT).toBe(44)
    expect(source).toContain("minWidth: TOOLBAR_BUTTON_HIT_TARGET_PT")
    expect(source).toContain("minHeight: TOOLBAR_BUTTON_HIT_TARGET_PT")
    expect(source).toContain("width: TOOLBAR_BUTTON_HIT_TARGET_PT")
    expect(source).toContain("height: TOOLBAR_BUTTON_HIT_TARGET_PT")
    expect(source).toContain('accessibilityRole="button"')
    expect(source).not.toContain("hitSlop=")
    expect(source).not.toContain("TOOLBAR_BUTTON_HIT_SLOP")
  })
})
