import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(join(process.cwd(), "components/option-row/option-row.tsx"), "utf8")

describe("OptionRow selected treatment", () => {
  test("uses selected tokens instead of accent or text-primary chrome", () => {
    expect(source).toContain("bg-selected")
    expect(source).toContain("border-selected-border")
    expect(source).toContain("bg-selected-border")
    expect(source).toContain('colors["on-selected"]')
    expect(source).not.toContain("border-text-primary")
    expect(source).not.toContain("bg-accent")
  })

  test("draws a radio as a dot and keeps the check glyph for checkboxes", () => {
    expect(source).toContain("isRadio")
    expect(source).toContain("rounded-full")
    expect(source).toContain("w-2.5 h-2.5 rounded-full bg-selected-border")
    expect(source).toContain("selected && !isRadio")
  })
})
