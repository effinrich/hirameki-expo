import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(
  join(process.cwd(), "components/status-banner/status-banner.tsx"),
  "utf8",
)
const consts = readFileSync(join(process.cwd(), "components/status-banner/consts.ts"), "utf8")

describe("StatusBanner tones", () => {
  test("treats offline as emphasis, not danger", () => {
    expect(consts).toContain("offline:")
    expect(consts).toContain("bg-emphasis-muted border-emphasis-border")
    expect(consts).toContain('iconToken: "emphasis-text"')
    expect(consts).toContain("urgent: true")
    expect(consts).toContain("urgent: false")
  })

  test("announces copy on iOS and keeps a 44pt dismiss target", () => {
    expect(source).toContain("useAccessibleAnnouncement")
    expect(source).toContain("min-h-touch")
    expect(source).not.toContain("hitSlop")
  })
})
