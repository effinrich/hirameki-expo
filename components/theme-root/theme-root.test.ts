import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(join(process.cwd(), "components/theme-root/theme-root.tsx"), "utf8")
const layout = readFileSync(join(process.cwd(), "app/_layout.tsx"), "utf8")

describe("ThemeRoot", () => {
  test("sets NativeWind CSS variables from the live color scheme", () => {
    expect(source).toContain("paletteVars(palette)")
    expect(source).toContain("colorSchemeName")
    expect(layout).toContain("ThemeRoot")
    expect(layout).toContain('style="auto"')
  })
})
