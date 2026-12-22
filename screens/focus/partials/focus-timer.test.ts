import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(join(process.cwd(), "screens/focus/partials/focus-timer.tsx"), "utf8")

describe("FocusTimer iOS announcements", () => {
  test("pairs the polite live region with announceForAccessibility", () => {
    expect(source).toContain("useAccessibleAnnouncement(status)")
    expect(source).toContain('accessibilityLiveRegion="polite"')
    expect(source).toContain('accessibilityRole="timer"')
    expect(source).toContain('fontVariant: ["tabular-nums"]')
  })
})
