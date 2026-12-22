import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import colors from "./colors"
import { palettes, type Palette } from "./palettes"

const root = process.cwd()

function cssVars(block: string): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const match of block.matchAll(/--color-([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    vars[match[1]] = match[2].toLowerCase()
  }
  return vars
}

function srgbChannel(value: number): number {
  const srgb = value / 255
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
}

function relativeLuminance(hex: string): number {
  const n = hex.replace("#", "")
  const r = srgbChannel(Number.parseInt(n.slice(0, 2), 16))
  const g = srgbChannel(Number.parseInt(n.slice(2, 4), 16))
  const b = srgbChannel(Number.parseInt(n.slice(4, 6), 16))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground)
  const b = relativeLuminance(background)
  const [lighter, darker] = a > b ? [a, b] : [b, a]
  return (lighter + 0.05) / (darker + 0.05)
}

function assertRoles(palette: Palette) {
  expect(palette.accent).not.toBe(palette.selected)
  expect(palette.accent).not.toBe(palette["selected-border"])
  expect(palette.accent).not.toBe(palette.link)
  expect(palette.accent).not.toBe(palette["emphasis-text"])
  expect(palette.selected).not.toBe(palette["text-primary"])
  expect(palette.selected).not.toBe(palette.raised)
  expect(palette["selected-border"]).not.toBe(palette["text-primary"])
}

function assertContrast(palette: Palette) {
  expect(contrastRatio(palette["on-accent"], palette.accent)).toBeGreaterThanOrEqual(4.5)
  expect(contrastRatio(palette["text-primary"], palette.canvas)).toBeGreaterThanOrEqual(4.5)
  expect(contrastRatio(palette["text-primary"], palette.surface)).toBeGreaterThanOrEqual(4.5)
  expect(contrastRatio(palette.link, palette.raised)).toBeGreaterThanOrEqual(4.5)
  expect(contrastRatio(palette["emphasis-text"], palette["emphasis-muted"])).toBeGreaterThanOrEqual(
    4.5,
  )
  expect(contrastRatio(palette["text-primary"], palette.selected)).toBeGreaterThanOrEqual(4.5)
  expect(contrastRatio(palette["on-selected"], palette["selected-border"])).toBeGreaterThanOrEqual(
    4.5,
  )
  expect(contrastRatio(palette["selected-border"], palette.selected)).toBeGreaterThanOrEqual(3)
  expect(contrastRatio(palette["focus-ring"], palette.field)).toBeGreaterThanOrEqual(3)
  expect(contrastRatio(palette["on-success"], palette.success)).toBeGreaterThanOrEqual(4.5)
  expect(contrastRatio(palette["danger-text"], palette["danger-muted"])).toBeGreaterThanOrEqual(4.5)
}

describe("semantic color roles", () => {
  test("default export stays the dark palette", () => {
    expect(colors.canvas).toBe(palettes.dark.canvas)
    expect(colors.accent).toBe(palettes.dark.accent)
  })

  test("keeps accent distinct from selected, link, and emphasis in both themes", () => {
    assertRoles(palettes.dark)
    assertRoles(palettes.light)
  })

  test("meets WCAG AA on the surfaces each token sits on in both themes", () => {
    assertContrast(palettes.dark)
    assertContrast(palettes.light)
    expect(contrastRatio(palettes.dark.accent, palettes.dark.canvas)).toBeGreaterThanOrEqual(4.5)
  })

  test("global.css light and dark copies match palettes.js", () => {
    const css = readFileSync(join(root, "global.css"), "utf8")
    const [lightBlock, darkBlock] = css.split("@media (prefers-color-scheme: dark)")
    const lightVars = cssVars(lightBlock ?? "")
    const darkVars = cssVars(darkBlock ?? "")
    for (const [token, hex] of Object.entries(palettes.light)) {
      expect(lightVars[token]).toBe(hex.toLowerCase())
    }
    for (const [token, hex] of Object.entries(palettes.dark)) {
      expect(darkVars[token]).toBe(hex.toLowerCase())
    }
  })

  test("Tailwind exposes success so bg-success resolves", () => {
    const config = readFileSync(join(root, "tailwind.config.js"), "utf8")
    expect(config).toContain('success: token("success")')
    expect(config).toContain('"on-success": token("on-success")')
  })
})
