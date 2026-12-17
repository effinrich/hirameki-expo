import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

// Regression: ISSUE-004 — pulse/ping loops do not globally honor prefers-reduced-motion
// Found by /qa on 2026-12-17
// Report: .gstack/qa-reports/run-20261217T231500Z/

const css = readFileSync(join(process.cwd(), "src/index.css"), "utf8")

describe("reduced motion", () => {
  test("pulse and ping animations stop when the user prefers reduced motion", () => {
    expect(css).toContain("prefers-reduced-motion: reduce")
    expect(css).toContain(".animate-pulse")
    expect(css).toContain(".animate-ping")
    expect(css).toContain("animation: none")
  })
})
