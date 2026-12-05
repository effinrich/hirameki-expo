import { describe, expect, test } from "bun:test"

import colors from "./colors"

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

describe("semantic color roles", () => {
  test("keeps accent distinct from selected, link, and emphasis", () => {
    expect(colors.accent).not.toBe(colors.selected)
    expect(colors.accent).not.toBe(colors["selected-border"])
    expect(colors.accent).not.toBe(colors.link)
    expect(colors.accent).not.toBe(colors["emphasis-text"])
    expect(colors.selected).not.toBe(colors["text-primary"])
    expect(colors["selected-border"]).not.toBe(colors["text-primary"])
  })

  test("meets WCAG AA on the surfaces each token sits on", () => {
    expect(contrastRatio(colors.accent, colors.canvas)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(colors["on-accent"], colors.accent)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(colors.link, colors.raised)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(colors["emphasis-text"], colors["emphasis-muted"])).toBeGreaterThanOrEqual(
      4.5,
    )
    expect(contrastRatio(colors["text-primary"], colors.selected)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(colors["on-selected"], colors["selected-border"])).toBeGreaterThanOrEqual(
      4.5,
    )
    expect(contrastRatio(colors["selected-border"], colors.selected)).toBeGreaterThanOrEqual(3)
    expect(contrastRatio(colors["focus-ring"], colors.field)).toBeGreaterThanOrEqual(3)
  })
})
